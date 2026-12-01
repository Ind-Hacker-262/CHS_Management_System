export interface DeliveryStockLine {
  stockItemId?: string;
  name: string;
  qty: number;
  imageUrl?: string;
  isAdditional?: boolean;
}

export interface DeliveryVerification {
  id: string;
  trackingCode: string; // Unique 12-char alphanumeric code starting with CHS, e.g. CHS51496BG15
  status: 'DISPATCHED' | 'DELIVERED';
  dispatchPhotoUrl: string;
  stockItems: DeliveryStockLine[];
  additionalItems: DeliveryStockLine[];
  note: string;
  customerName?: string;
  destination?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  receivedPhotoUrl?: string;
  receiverNote?: string;
  confirmedBy?: string;
  confirmedByName?: string;
  confirmedAt?: string;
}
