import type { QuotationData, StockItem } from '../types/quotation';
import { supabase } from '../lib/supabase';

const STORAGE_KEY_QUOTES = 'chs_quotations_history';
const STORAGE_KEY_STOCK = 'chs_stock_catalog';
const STORAGE_KEY_COUNTER = 'chs_quote_counter';

/** Resizes and compresses an uploaded image file so it fits comfortably in localStorage. */
export function compressImageFile(file: File, maxSize: number = 400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

function formatDbError(error: { message?: string; details?: string; hint?: string }): string {
  return error.message || error.details || error.hint || JSON.stringify(error);
}

function saveStockList(list: StockItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_STOCK, JSON.stringify(list));
  } catch (err) {
    if (err instanceof DOMException && (err.name === 'QuotaExceededError' || err.code === 22)) {
      throw new Error('Browser storage is full. Re-upload or remove older high-resolution images to free space.');
    }
    throw err;
  }
}

export const quotationService = {
  /**
   * Generates the financial year code and auto-incremented sequence number
   * Format: CHS/QUT/<YEAR_CODE>/<SEQ> e.g. CHS/QUT/202627/001
   */
  generateNextQuotationNumber(): string {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-indexed; April is 3

    // Indian Financial Year: April to March
    let startYear = currentYear;
    let endYear = currentYear + 1;
    if (currentMonth < 3) {
      startYear = currentYear - 1;
      endYear = currentYear;
    }
    const yearCode = `${startYear}${endYear.toString().slice(-2)}`;

    // Get current counter
    const storedCounter = parseInt(localStorage.getItem(STORAGE_KEY_COUNTER) || '1', 10);
    const seqStr = storedCounter.toString().padStart(3, '0');

    return `CHS/QUT/${yearCode}/${seqStr}`;
  },

  incrementQuotationCounter(): void {
    const current = parseInt(localStorage.getItem(STORAGE_KEY_COUNTER) || '1', 10);
    localStorage.setItem(STORAGE_KEY_COUNTER, (current + 1).toString());
  },

  getFormattedDate(dateObj: Date = new Date()): string {
    const d = dateObj.getDate().toString().padStart(2, '0');
    const m = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const y = dateObj.getFullYear();
    return `${d}/${m}/${y}`;
  },

  getFormattedValidity(createdDate: Date = new Date(), days: number = 30): string {
    const expiryDate = new Date(createdDate.getTime() + days * 24 * 60 * 60 * 1000);
    const d = expiryDate.getDate().toString().padStart(2, '0');
    const m = (expiryDate.getMonth() + 1).toString().padStart(2, '0');
    const y = expiryDate.getFullYear();
    return `${days} Days (Valid until ${d}/${m}/${y})`;
  },

  /**
   * Initializes a new default quotation object matching CHS IT Solutions specification
   */
  createBlankQuotation(): QuotationData {
    const now = new Date();
    const quotationNo = this.generateNextQuotationNumber();
    const date = this.getFormattedDate(now);
    const validity = this.getFormattedValidity(now, 30);

    return {
      id: `qut_${Date.now()}`,
      quotationNo,
      date,
      validity,
      validityDays: 30,
      toAddress: {
        clientName: '',
        companyName: '',
        location: '',
        phone: '',
        email: '',
      },
      fromAddress: {
        companyName: 'CHS IT Solutions',
        division: 'Remote Order Completion',
        coverage: 'Pan (India)',
      },
      items: [],
      subTotal: 0,
      taxRate: 18,
      taxAmount: 0,
      discount: 0,
      roundOff: 0,
      total: 0,
      featuresAndSpecs: [],
      termsAndConditions: [
        '1. Payment Terms: 50% Advance along with confirmed work order, balance 50% upon successful completion.',
        '2. Warranty: 1-Year standard manufacturer warranty on cameras, router, and active equipment.',
        '3. Exclusions: Physical breakage, water submersion beyond IP rating, fire, or electrical surges are excluded.',
        '4. Quotation Validity: Valid for 30 calendar days from the date of issue.',
        '5. Delivery & Setup: Within 3 to 7 working days upon receipt of advance and site clearance.',
      ],
      contactInfo: {
        phones: '+91 8310153880, +91 6361810881',
        email: 'infochsitsolutions@gmail.com',
        location: 'Mangalore, Karnataka',
      },
      signatoryTitle: 'authorized & signature',
      signatoryName: 'Darshan',
      themeColor: 'blue',
      createdAt: now.toISOString(),
      status: 'DRAFT',
    };
  },

  getStockCatalog(): StockItem[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_STOCK);
      return stored ? (JSON.parse(stored) as StockItem[]) : [];
    } catch {
      return [];
    }
  },

  async fetchStockCatalog(): Promise<StockItem[]> {
    if (!supabase) return this.getStockCatalog();
    const { data, error } = await supabase
      .from('stock_items')
      .select('id, name, category, default_rate, image_url, features')
      .order('created_at', { ascending: true });
    if (error) {
      throw new Error(`Failed to load stock catalog: ${formatDbError(error)}`);
    }
    const mapped: StockItem[] = (data || []).map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category,
      defaultRate: Number(row.default_rate) || 0,
      imageUrl: row.image_url || '',
      features: Array.isArray(row.features) ? row.features : [],
    }));
    saveStockList(mapped);
    return mapped;
  },

  async addStockItem(item: Omit<StockItem, 'id'>): Promise<StockItem> {
    const newItem: StockItem = {
      ...item,
      id: `stock_${Date.now()}`,
    };
    if (supabase) {
      const { error } = await supabase.from('stock_items').insert({
        id: newItem.id,
        name: newItem.name,
        category: newItem.category,
        default_rate: newItem.defaultRate,
        image_url: newItem.imageUrl,
        features: newItem.features ?? [],
      });
      if (error) throw new Error(`Failed to save stock item: ${formatDbError(error)}`);
    }
    const list = this.getStockCatalog();
    list.push(newItem);
    saveStockList(list);
    return newItem;
  },

  async updateStockItem(id: string, updates: Partial<Omit<StockItem, 'id'>>): Promise<StockItem | null> {
    const list = this.getStockCatalog();
    const index = list.findIndex((item) => item.id === id);
    if (index < 0) return null;
    const updated = { ...list[index], ...updates };
    if (supabase) {
      const { error } = await supabase
        .from('stock_items')
        .update({
          name: updated.name,
          category: updated.category,
          default_rate: updated.defaultRate,
          image_url: updated.imageUrl,
          features: updated.features ?? [],
        })
        .eq('id', id);
      if (error) throw new Error(`Failed to update stock item: ${formatDbError(error)}`);
    }
    list[index] = updated;
    saveStockList(list);
    return updated;
  },

  async deleteStockItem(id: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase.from('stock_items').delete().eq('id', id);
      if (error) throw new Error(`Failed to delete stock item: ${formatDbError(error)}`);
    }
    const list = this.getStockCatalog().filter((item) => item.id !== id);
    saveStockList(list);
  },

  async fetchAllQuotations(): Promise<QuotationData[]> {
    if (!supabase) return this.getAllQuotations();
    const { data, error } = await supabase
      .from('quotations')
      .select('data')
      .order('created_at', { ascending: false });
    if (error) {
      throw new Error(`Failed to load quotations: ${formatDbError(error)}`);
    }
    const list = (data || []).map((row) => row.data as QuotationData);
    localStorage.setItem(STORAGE_KEY_QUOTES, JSON.stringify(list));

    // Keep sequential quotation counter synced with cloud records
    const maxSeq = list.reduce((max, q) => {
      const match = q.quotationNo?.match(/\/(\d+)$/);
      const num = match ? parseInt(match[1], 10) : 0;
      return num > max ? num : max;
    }, 0);
    if (maxSeq > 0) {
      const current = parseInt(localStorage.getItem(STORAGE_KEY_COUNTER) || '1', 10);
      if (maxSeq + 1 > current) {
        localStorage.setItem(STORAGE_KEY_COUNTER, String(maxSeq + 1));
      }
    }
    return list;
  },

  async saveQuotation(data: QuotationData): Promise<void> {
    const existingList = this.getAllQuotations();
    const index = existingList.findIndex((q) => q.id === data.id);
    if (supabase) {
      const { error } = await supabase.from('quotations').upsert({
        id: data.id,
        quotation_no: data.quotationNo,
        data,
        updated_at: new Date().toISOString(),
      });
      if (error) throw new Error(`Failed to save quotation: ${error.message}`);
    }
    if (index >= 0) {
      existingList[index] = data;
    } else {
      existingList.unshift(data);
      this.incrementQuotationCounter();
    }
    localStorage.setItem(STORAGE_KEY_QUOTES, JSON.stringify(existingList));
  },

  getAllQuotations(): QuotationData[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_QUOTES);
      if (!stored) return [];
      return JSON.parse(stored) as QuotationData[];
    } catch {
      return [];
    }
  },

  async deleteQuotation(id: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase.from('quotations').delete().eq('id', id);
      if (error) throw new Error(`Failed to delete quotation: ${error.message}`);
    }
    const list = this.getAllQuotations().filter((q) => q.id !== id);
    localStorage.setItem(STORAGE_KEY_QUOTES, JSON.stringify(list));
  },
};

