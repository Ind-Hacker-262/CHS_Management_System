import type { QuotationData, StockItem, QuotationItem } from '../types/quotation';
import { supabase } from '../lib/supabase';

const STORAGE_KEY_QUOTES = 'chs_quotations_history';
const STORAGE_KEY_STOCK = 'chs_stock_catalog';
const STORAGE_KEY_COUNTER = 'chs_quote_counter';

// Pre-seeded Stock Hardware Catalog
export const DEFAULT_STOCK_ITEMS: StockItem[] = [
  {
    id: 'stock_1',
    name: 'Hi-Easy AOV 4G Solar PTZ Camera',
    category: 'CCTV',
    defaultRate: 4800,
    imageUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=300&auto=format&fit=crop&q=80',
    features: [
      '4G Solar Powered PTZ with zero cabling required',
      'PIR Human Detection & Automated Mobile Alerts',
      'Color Night Vision & 360° Pan-Tilt Coverage',
    ],
  },
  {
    id: 'stock_2',
    name: 'Geonix 64GB High Endurance Memory Card',
    category: 'ACCESSORIES',
    defaultRate: 450,
    imageUrl: 'https://images.unsplash.com/photo-1628148831252-25e24c6efcfb?w=300&auto=format&fit=crop&q=80',
    features: ['Class 10 UHS-I Video Speed for 24/7 Surveillance Storage'],
  },
  {
    id: 'stock_3',
    name: 'TP-Link TL-MR100 300Mbps 4G LTE Wi-Fi Router',
    category: 'NETWORKING',
    defaultRate: 2450,
    imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=300&auto=format&fit=crop&q=80',
    features: ['Plug and play 4G Micro SIM card slot with 300Mbps Wi-Fi'],
  },
  {
    id: 'stock_4',
    name: 'Hikvision 4MP ColorVu IP Bullet Camera',
    category: 'CCTV',
    defaultRate: 3200,
    imageUrl: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=300&auto=format&fit=crop&q=80',
    features: ['24/7 Vivid Color Imaging with F1.0 Advanced Lens', 'PoE & IP67 Weatherproof'],
  },
  {
    id: 'stock_5',
    name: 'CP PLUS 8-Channel 4K Ultra HD NVR',
    category: 'CCTV',
    defaultRate: 5900,
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=300&auto=format&fit=crop&q=80',
    features: ['Supports up to 8TB SATA HDD with H.265+ Compression'],
  },
  {
    id: 'stock_6',
    name: 'D-Link 8-Port Gigabit PoE Switch (65W)',
    category: 'NETWORKING',
    defaultRate: 2850,
    imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=300&auto=format&fit=crop&q=80',
    features: ['Full Gigabit Ports with Auto-MDI/MDIX and Smart PoE Delivery'],
  },
  {
    id: 'stock_7',
    name: 'D-Link Cat6 305m Solid Copper Cable Box',
    category: 'NETWORKING',
    defaultRate: 6800,
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300&auto=format&fit=crop&q=80',
    features: ['High-speed 250MHz 23AWG 100% Annealed Bare Copper'],
  },
];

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

    const initialItems: QuotationItem[] = [
      {
        id: 'item_1',
        description: 'Hi-Easy AOV 4G Solar PTZ Camera',
        imageUrl: DEFAULT_STOCK_ITEMS[0].imageUrl,
        qty: 2,
        rate: 100,
        amount: 200,
      },
      {
        id: 'item_2',
        description: 'Geonix 64GB Memory Card',
        imageUrl: DEFAULT_STOCK_ITEMS[1].imageUrl,
        qty: 3,
        rate: 250,
        amount: 750,
      },
      {
        id: 'item_3',
        description: 'TP-Link TL-MR100 300Mbps 4G LTE Wi-Fi Router',
        imageUrl: DEFAULT_STOCK_ITEMS[2].imageUrl,
        qty: 1,
        rate: 100,
        amount: 100,
      },
    ];

    const subTotal = initialItems.reduce((acc, curr) => acc + curr.amount, 0);
    const taxRate = 10;
    const taxAmount = (subTotal * taxRate) / 100;
    const total = subTotal + taxAmount;

    return {
      id: `qut_${Date.now()}`,
      quotationNo,
      date,
      validity,
      validityDays: 30,
      toAddress: {
        clientName: 'Th Location',
        location: 'Site Location / Client Address',
        phone: '',
        email: '',
      },
      fromAddress: {
        companyName: 'CHS IT Solutions',
        division: 'Remote Order Completion',
        coverage: 'Pan (India)',
      },
      items: initialItems,
      subTotal,
      taxRate,
      taxAmount,
      discount: 0,
      roundOff: 0,
      total,
      featuresAndSpecs: [
        'Hi-Easy AOV 4G Solar PTZ Camera with Integrated High-Efficiency Solar Panel & Battery Pack',
        'Built-in 4G SIM Connectivity with Real-Time Remote Mobile Viewing via Android & iOS App',
        'PIR Human Motion Sensor with Instant Intrusion Alarm & Spotlight Color Night Vision',
        '64GB Surveillance Grade MicroSD Card for Continuous & Motion-Triggered Recording',
        'TP-Link 4G LTE Router with High-Gain Antennas for Enhanced Wireless Coverage',
      ],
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
      if (!stored) {
        localStorage.setItem(STORAGE_KEY_STOCK, JSON.stringify(DEFAULT_STOCK_ITEMS));
        return DEFAULT_STOCK_ITEMS;
      }
      return JSON.parse(stored) as StockItem[];
    } catch {
      return DEFAULT_STOCK_ITEMS;
    }
  },

  async fetchStockCatalog(): Promise<StockItem[]> {
    if (!supabase) return this.getStockCatalog();
    const { data, error } = await supabase
      .from('stock_items')
      .select('id, name, category, default_rate, image_url, features')
      .order('created_at', { ascending: true });
    if (error) {
      console.error('Supabase fetchStockCatalog error:', error.message);
      return this.getStockCatalog();
    }
    if (!data || data.length === 0) {
      const rows = DEFAULT_STOCK_ITEMS.map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        default_rate: item.defaultRate,
        image_url: item.imageUrl,
        features: item.features ?? [],
      }));
      await supabase.from('stock_items').upsert(rows);
      saveStockList(DEFAULT_STOCK_ITEMS);
      return DEFAULT_STOCK_ITEMS;
    }
    const mapped: StockItem[] = data.map((row) => ({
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

  addStockItem(item: Omit<StockItem, 'id'>): StockItem {
    const list = this.getStockCatalog();
    const newItem: StockItem = {
      ...item,
      id: `stock_${Date.now()}`,
    };
    list.push(newItem);
    saveStockList(list);
    if (supabase) {
      void supabase.from('stock_items').insert({
        id: newItem.id,
        name: newItem.name,
        category: newItem.category,
        default_rate: newItem.defaultRate,
        image_url: newItem.imageUrl,
        features: newItem.features ?? [],
      });
    }
    return newItem;
  },

  updateStockItem(id: string, updates: Partial<Omit<StockItem, 'id'>>): StockItem | null {
    const list = this.getStockCatalog();
    const index = list.findIndex((item) => item.id === id);
    if (index < 0) return null;
    const updated = { ...list[index], ...updates };
    list[index] = updated;
    saveStockList(list);
    if (supabase) {
      void supabase
        .from('stock_items')
        .update({
          name: updated.name,
          category: updated.category,
          default_rate: updated.defaultRate,
          image_url: updated.imageUrl,
          features: updated.features ?? [],
        })
        .eq('id', id);
    }
    return updated;
  },

  deleteStockItem(id: string): void {
    const list = this.getStockCatalog().filter((item) => item.id !== id);
    saveStockList(list);
    if (supabase) {
      void supabase.from('stock_items').delete().eq('id', id);
    }
  },

  async fetchAllQuotations(): Promise<QuotationData[]> {
    if (!supabase) return this.getAllQuotations();
    const { data, error } = await supabase
      .from('quotations')
      .select('data')
      .order('created_at', { ascending: false });
    if (error || !data) {
      if (error) console.error('Supabase fetchAllQuotations error:', error.message);
      return this.getAllQuotations();
    }
    const list = data.map((row) => row.data as QuotationData);
    localStorage.setItem(STORAGE_KEY_QUOTES, JSON.stringify(list));
    return list;
  },

  saveQuotation(data: QuotationData): void {
    const existingList = this.getAllQuotations();
    const index = existingList.findIndex((q) => q.id === data.id);
    if (index >= 0) {
      existingList[index] = data;
    } else {
      existingList.unshift(data);
      this.incrementQuotationCounter();
    }
    localStorage.setItem(STORAGE_KEY_QUOTES, JSON.stringify(existingList));
    if (supabase) {
      void supabase.from('quotations').upsert({
        id: data.id,
        quotation_no: data.quotationNo,
        data,
        updated_at: new Date().toISOString(),
      });
    }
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

  deleteQuotation(id: string): void {
    const list = this.getAllQuotations().filter((q) => q.id !== id);
    localStorage.setItem(STORAGE_KEY_QUOTES, JSON.stringify(list));
    if (supabase) {
      void supabase.from('quotations').delete().eq('id', id);
    }
  },
};

