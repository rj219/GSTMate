// ─── Auth / User ─────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export interface UserResponse {
  id: string;          // UUID
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: UserResponse;
}

// ─── Client ───────────────────────────────────────────────────────────────────

export interface ClientRequest {
  name: string;
  gstin: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface ClientResponse {
  id: string;          // UUID
  name: string;
  gstin: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  totalInvoices: number;
  totalBilled: number;
  createdAt: string;
}

export interface ClientListResponse {
  clients: ClientResponse[];
  total: number;
}

// ─── Invoice ──────────────────────────────────────────────────────────────────

export interface InvoiceItemRequest {
  description: string;
  hsnSac: string;
  quantity: number;
  rate: number;
  gstRate: number;     // 0 | 5 | 12 | 18 | 28
}

export interface InvoiceItemResponse {
  id: string;
  description: string;
  hsnSac: string;
  quantity: number;
  rate: number;
  amount: number;      // quantity * rate
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
}

export interface InvoiceRequest {
  clientId: string;    // UUID
  issueDate: string;   // "YYYY-MM-DD"
  dueDate: string;
  gstType: GstType;    // "CGST_SGST" | "IGST"
  items: InvoiceItemRequest[];
  notes?: string;
}

export interface InvoiceResponse {
  id: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  issueDate: string;
  dueDate: string;
  gstType: GstType;
  subtotal: number;
  gstAmount: number;
  total: number;
  status: InvoiceStatus;
  notes?: string;
  items: InvoiceItemResponse[];
  createdAt: string;
}

export interface InvoiceListResponse {
  invoices: InvoiceResponse[];
  total: number;
}

export interface DashboardStats {
  totalRevenue: number;
  pendingAmount: number;
  totalInvoices: number;
  totalClients: number;
  overdueInvoices: number;
}

// ─── Enums / Literals ─────────────────────────────────────────────────────────

export type GstType = 'CGST_SGST' | 'IGST';
export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED';
export type GstRate = 0 | 5 | 12 | 18 | 28;

// ─── Constants ────────────────────────────────────────────────────────────────

export const GST_RATES: GstRate[] = [0, 5, 12, 18, 28];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry',
  'Andaman and Nicobar Islands', 'Dadra and Nagar Haveli and Daman and Diu', 'Lakshadweep',
];

export const STATUS_CONFIG: Record<InvoiceStatus, { label: string; color: string; bg: string; dot: string }> = {
  DRAFT:     { label: 'Draft',     color: 'text-void-300',  bg: 'bg-void-700/50',   dot: 'bg-void-400' },
  SENT:      { label: 'Sent',      color: 'text-navy-300',  bg: 'bg-navy-800/50',   dot: 'bg-navy-400' },
  PAID:      { label: 'Paid',      color: 'text-emerald-400', bg: 'bg-emerald-900/30', dot: 'bg-emerald-400' },
  OVERDUE:   { label: 'Overdue',   color: 'text-rose-400',  bg: 'bg-rose-900/30',   dot: 'bg-rose-400' },
  CANCELLED: { label: 'Cancelled', color: 'text-void-400',  bg: 'bg-void-800/50',   dot: 'bg-void-500' },
};
