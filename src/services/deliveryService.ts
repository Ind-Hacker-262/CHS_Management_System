import type { DeliveryVerification } from '../types/delivery';
import { supabase } from '../lib/supabase';

const STORAGE_KEY_DELIVERIES = 'chs_delivery_verifications';
const ALPHANUMERIC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const TRACKING_REGEX = /^CHS[A-Z0-9]{9}$/;

function formatDbError(error: { message?: string; details?: string; hint?: string }): string {
  return error.message || error.details || error.hint || JSON.stringify(error);
}

/** Generates a cryptographically random, unique 12-character alphanumeric code starting with CHS (e.g. CHS51496BG15). */
export function generateUniqueTrackingCode(existingCodes: Set<string>): string {
  const bytes = new Uint8Array(18);
  for (let attempt = 0; attempt < 25; attempt++) {
    crypto.getRandomValues(bytes);
    let suffix = '';
    for (let i = 0; i < bytes.length && suffix.length < 9; i++) {
      // Rejection sampling to avoid modulo bias (252 is largest multiple of 36 <= 255)
      if (bytes[i] < 252) {
        suffix += ALPHANUMERIC[bytes[i] % 36];
      }
    }
    if (suffix.length === 9) {
      const candidate = `CHS${suffix}`;
      if (!existingCodes.has(candidate)) return candidate;
    }
  }
  throw new Error('Could not generate a unique tracking code. Please retry.');
}

/** Normalizes and validates scanned QR or manually entered 12-char CHS tracking code. */
export function parseScannedTrackingCode(raw: string): string | null {
  const cleaned = raw.trim().toUpperCase();
  if (TRACKING_REGEX.test(cleaned)) return cleaned;
  const match = cleaned.match(/CHS[A-Z0-9]{9}/);
  return match ? match[0] : null;
}

function saveLocalDeliveries(list: DeliveryVerification[], ignoreQuota: boolean = false): void {
  try {
    localStorage.setItem(STORAGE_KEY_DELIVERIES, JSON.stringify(list));
  } catch (err) {
    if (err instanceof DOMException && (err.name === 'QuotaExceededError' || err.code === 22)) {
      if (ignoreQuota) {
        // Cache only recent records when Supabase is the primary store so iOS Safari 5MB quota never blocks saving
        try {
          localStorage.setItem(STORAGE_KEY_DELIVERIES, JSON.stringify(list.slice(0, 5)));
        } catch {
          localStorage.removeItem(STORAGE_KEY_DELIVERIES);
        }
        return;
      }
      throw new Error('Browser storage is full. Remove older records or clear local cache.');
    }
    throw err;
  }
}

export const deliveryService = {
  getAll(): DeliveryVerification[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_DELIVERIES);
      return stored ? (JSON.parse(stored) as DeliveryVerification[]) : [];
    } catch {
      return [];
    }
  },

  async fetchAll(): Promise<DeliveryVerification[]> {
    if (!supabase) return this.getAll();
    const { data, error } = await supabase
      .from('delivery_verifications')
      .select('data')
      .order('created_at', { ascending: false });
    if (error) {
      throw new Error(`Failed to load delivery records: ${formatDbError(error)}`);
    }
    const list = (data || []).map((row) => row.data as DeliveryVerification);
    saveLocalDeliveries(list, true);
    return list;
  },

  async findByTrackingCode(rawCode: string): Promise<DeliveryVerification | null> {
    const code = parseScannedTrackingCode(rawCode);
    if (!code) return null;

    if (supabase) {
      const { data, error } = await supabase
        .from('delivery_verifications')
        .select('data')
        .eq('tracking_code', code)
        .maybeSingle();
      if (error) {
        throw new Error(`Failed to verify QR code: ${formatDbError(error)}`);
      }
      if (data?.data) return data.data as DeliveryVerification;
    }

    return this.getAll().find((item) => item.trackingCode === code) || null;
  },

  async createDispatch(
    payload: Omit<DeliveryVerification, 'id' | 'trackingCode' | 'status' | 'createdAt'>
  ): Promise<DeliveryVerification> {
    const localList = this.getAll();
    let existingCodes = new Set(localList.map((d) => d.trackingCode));

    if (supabase) {
      const { data, error } = await supabase
        .from('delivery_verifications')
        .select('tracking_code');
      if (error) {
        throw new Error(`Failed to check existing tracking codes: ${formatDbError(error)}`);
      }
      existingCodes = new Set((data || []).map((row) => row.tracking_code as string));
    }

    const trackingCode = generateUniqueTrackingCode(existingCodes);

    const record: DeliveryVerification = {
      ...payload,
      id: `dlv_${Date.now()}`,
      trackingCode,
      status: 'DISPATCHED',
      createdAt: new Date().toISOString(),
    };

    if (supabase) {
      const { error } = await supabase.from('delivery_verifications').insert({
        id: record.id,
        tracking_code: record.trackingCode,
        status: record.status,
        data: record,
      });
      if (error) {
        throw new Error(`Failed to save delivery dispatch: ${formatDbError(error)}`);
      }
    }

    saveLocalDeliveries([record, ...localList.filter((d) => d.id !== record.id)], Boolean(supabase));
    return record;
  },

  async confirmReceipt(
    id: string,
    confirmation: {
      receivedPhotoUrl: string;
      receiverNote?: string;
      confirmedBy: string;
      confirmedByName: string;
    }
  ): Promise<DeliveryVerification> {
    const localList = this.getAll();
    let baseRecord = localList.find((d) => d.id === id) || null;

    if (supabase) {
      const { data, error } = await supabase
        .from('delivery_verifications')
        .select('data')
        .eq('id', id)
        .maybeSingle();
      if (error) {
        throw new Error(`Failed to load delivery record: ${formatDbError(error)}`);
      }
      if (data?.data) baseRecord = data.data as DeliveryVerification;
    }

    if (!baseRecord) throw new Error('Delivery record not found.');

    const updated: DeliveryVerification = {
      ...baseRecord,
      status: 'DELIVERED',
      receivedPhotoUrl: confirmation.receivedPhotoUrl,
      receiverNote: confirmation.receiverNote?.trim() || '',
      confirmedBy: confirmation.confirmedBy,
      confirmedByName: confirmation.confirmedByName,
      confirmedAt: new Date().toISOString(),
    };

    if (supabase) {
      const { error } = await supabase
        .from('delivery_verifications')
        .update({
          status: updated.status,
          data: updated,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);
      if (error) {
        throw new Error(`Failed to confirm delivery receipt: ${formatDbError(error)}`);
      }
    }

    const nextList = localList.some((d) => d.id === id)
      ? localList.map((d) => (d.id === id ? updated : d))
      : [updated, ...localList];
    saveLocalDeliveries(nextList, Boolean(supabase));
    return updated;
  },

  async deleteDispatch(id: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase.from('delivery_verifications').delete().eq('id', id);
      if (error) {
        throw new Error(`Failed to delete delivery record: ${formatDbError(error)}`);
      }
    }
    const list = this.getAll().filter((d) => d.id !== id);
    saveLocalDeliveries(list, Boolean(supabase));
  },
};

