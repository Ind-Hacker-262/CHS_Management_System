export interface QuotationItem {
  id: string;
  description: string;
  imageUrl?: string;
  qty: number;
  rate: number;
  amount: number;
}

export interface StockItem {
  id: string;
  name: string;
  category: 'CCTV' | 'NETWORKING' | 'HARDWARE' | 'ACCESSORIES' | 'SERVICE';
  defaultRate: number;
  imageUrl: string;
  features?: string[];
}

export interface QuotationData {
  id: string;
  quotationNo: string;
  date: string;
  validity: string;
  validityDays: number;
  
  // Addresses
  toAddress: {
    clientName: string;
    companyName?: string;
    location: string;
    phone?: string;
    email?: string;
  };
  
  fromAddress: {
    companyName: string;
    division: string;
    coverage: string;
  };
  
  // Line items
  items: QuotationItem[];
  
  // Financials
  subTotal: number;
  taxRate: number; // percentage, e.g. 10 or 18
  taxAmount: number;
  discount?: number; // subtracted amount
  roundOff?: number; // subtracted amount
  total: number;
  
  // Additional Content
  featuresAndSpecs: string[];
  termsAndConditions: string[];
  
  // Contact & Authorizations
  contactInfo: {
    phones: string;
    email: string;
    location: string;
  };
  signatoryTitle: string;
  signatoryName: string;
  
  createdAt: string;
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'ISSUED' | 'ACCEPTED';
  createdBy?: string;
  createdByName?: string;
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  themeColor?: 'blue' | 'orange';
}

