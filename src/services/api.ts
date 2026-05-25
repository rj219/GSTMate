import axios from 'axios';
import type {
  LoginRequest, RegisterRequest, ChangePasswordRequest,
  AuthResponse, UserResponse,
  ClientRequest, ClientResponse, ClientListResponse,
  InvoiceRequest, InvoiceResponse, InvoiceListResponse, DashboardStats,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gstmate_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('gstmate_token');
      localStorage.removeItem('gstmate_user');
      window.location.href = '/login';
    }
    const msg = err.response?.data?.message || err.message || 'Request failed';
    return Promise.reject(new Error(msg));
  }
);

// ─── Auth — POST /api/auth/* ──────────────────────────────────────────────────

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/auth/login', data).then(r => r.data),

  register: (data: RegisterRequest) =>
    api.post<AuthResponse>('/auth/register', data).then(r => r.data),

  me: () =>
    api.get<UserResponse>('/auth/me').then(r => r.data),

  updateProfile: (data: UserResponse) =>
    api.put<UserResponse>('/auth/profile', data).then(r => r.data),

  changePassword: (data: ChangePasswordRequest) =>
    api.post<void>('/auth/change-password', data).then(r => r.data),
};

// ─── Clients — /api/clients/* ─────────────────────────────────────────────────

export const clientApi = {
  getAll: () =>
    api.get<ClientListResponse>('/clients').then(r => r.data),

  getById: (id: string) =>
    api.get<ClientResponse>(`/clients/${id}`).then(r => r.data),

  create: (data: ClientRequest) =>
    api.post<ClientResponse>('/clients', data).then(r => r.data),

  update: (id: string, data: ClientRequest) =>
    api.put<ClientResponse>(`/clients/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    api.delete<void>(`/clients/${id}`).then(r => r.data),

  search: (q: string) =>
    api.get<ClientResponse[]>(`/clients/search?q=${encodeURIComponent(q)}`).then(r => r.data),
};

// ─── Invoices — /api/invoices/* ───────────────────────────────────────────────

export const invoiceApi = {
  getAll: () =>
    api.get<InvoiceListResponse>('/invoices').then(r => r.data),

  getByClient: (clientId: string) =>
    api.get<InvoiceListResponse>(`/invoices/client/${clientId}`).then(r => r.data),

  getById: (id: string) =>
    api.get<InvoiceResponse>(`/invoices/${id}`).then(r => r.data),

  create: (data: InvoiceRequest) =>
    api.post<InvoiceResponse>('/invoices', data).then(r => r.data),

  update: (id: string, data: InvoiceRequest) =>
    api.put<InvoiceResponse>(`/invoices/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    api.delete<void>(`/invoices/${id}`).then(r => r.data),

  markPaid: (id: string) =>
    api.post<InvoiceResponse>(`/invoices/${id}/mark-paid`).then(r => r.data),

  getNextNumber: () =>
    api.get<string>('/invoices/next-number').then(r => r.data),

  getDashboardStats: () =>
    api.get<DashboardStats>('/invoices/dashboard/stats').then(r => r.data),
};

export default api;
