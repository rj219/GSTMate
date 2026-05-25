# GSTMate UI v2 — Dark Luxury Fintech

> React + Vite + TypeScript frontend, **exactly matched** to your Spring Boot backend.

---

## ✅ Backend API Alignment

Every endpoint, request body, and response type is mapped to your actual DTOs:

### Auth → `UserController` + `UserDto`
| Method | Path | Frontend Call |
|--------|------|---------------|
| POST | `/api/auth/login` | `authApi.login(LoginRequest)` |
| POST | `/api/auth/register` | `authApi.register(RegisterRequest)` |
| GET | `/api/auth/me` | `authApi.me()` |
| PUT | `/api/auth/profile` | `authApi.updateProfile(UserResponse)` |
| POST | `/api/auth/change-password` | `authApi.changePassword(ChangePasswordRequest)` |

### Clients → `ClientController` + `ClientDto`
| Method | Path | Frontend Call |
|--------|------|---------------|
| GET | `/api/clients` | `clientApi.getAll()` → `ClientListResponse` |
| GET | `/api/clients/{id}` | `clientApi.getById(id)` → `ClientResponse` |
| POST | `/api/clients` | `clientApi.create(ClientRequest)` |
| PUT | `/api/clients/{id}` | `clientApi.update(id, ClientRequest)` |
| DELETE | `/api/clients/{id}` | `clientApi.delete(id)` |
| GET | `/api/clients/search?q=` | `clientApi.search(q)` → `ClientResponse[]` |

### Invoices → `InvoiceController` + `InvoiceDto`
| Method | Path | Frontend Call |
|--------|------|---------------|
| GET | `/api/invoices` | `invoiceApi.getAll()` → `InvoiceListResponse` |
| GET | `/api/invoices/client/{clientId}` | `invoiceApi.getByClient(id)` |
| GET | `/api/invoices/{id}` | `invoiceApi.getById(id)` → `InvoiceResponse` |
| POST | `/api/invoices` | `invoiceApi.create(InvoiceRequest)` |
| PUT | `/api/invoices/{id}` | `invoiceApi.update(id, InvoiceRequest)` |
| DELETE | `/api/invoices/{id}` | `invoiceApi.delete(id)` |
| POST | `/api/invoices/{id}/mark-paid` | `invoiceApi.markPaid(id)` |
| GET | `/api/invoices/next-number` | `invoiceApi.getNextNumber()` |
| GET | `/api/invoices/dashboard/stats` | `invoiceApi.getDashboardStats()` → `DashboardStats` |

---

## 🚀 Quick Start

### 1. Extract and install
```bash
unzip gstmate-ui.zip
cd gstmate-ui
npm install
```

### 2. Add CorsConfig to your Spring Boot project
```bash
cp CorsConfig.java /path/to/gstmate/src/main/java/com/mate/gstmate/config/CorsConfig.java
```

### 3. Start both servers

**Terminal 1 — Backend:**
```bash
cd /var/home/janakrathod/softwares/work-space/gstmate
./mvnw spring-boot:run
# Runs on http://localhost:8080
```

**Terminal 2 — Frontend:**
```bash
cd gstmate-ui
npm run dev
# Runs on http://localhost:5173
# /api/* automatically proxied to :8080
```

Open http://localhost:5173 — register an account and start creating invoices.

---

## 📁 Project Structure

```
src/
├── context/
│   └── AuthContext.tsx          # JWT token + user state (localStorage)
├── services/
│   └── api.ts                   # All API calls — authApi, clientApi, invoiceApi
├── types/
│   └── index.ts                 # Exact TypeScript mirror of all your DTOs
├── utils/
│   └── index.ts                 # formatCurrency, GSTIN validation, tax calc, etc.
├── components/
│   ├── ui/index.tsx             # Input, Select, Button, Card, Badge, Modal, StatCard…
│   └── layout/AppLayout.tsx     # Dark sidebar, mobile nav
├── pages/
│   ├── AuthPages.tsx            # LoginPage + RegisterPage
│   ├── DashboardPage.tsx        # Stats + recent invoices
│   ├── InvoicesPage.tsx         # Invoice list with filters + mark-paid
│   ├── InvoiceDetailPage.tsx    # Full invoice view with print
│   ├── InvoiceFormPage.tsx      # Create / Edit invoice
│   ├── ClientPages.tsx          # ClientsPage + ClientFormPage
│   └── SettingsPage.tsx         # Profile + change password
└── App.tsx                      # Routes + auth guard
```

---

## 🎨 Design System

**Theme:** Dark Luxury Fintech
- **Fonts:** Cormorant Garamond (display) + Outfit (body) + IBM Plex Mono
- **Colors:** Deep charcoal (`void-950`) base · Gold (`gold-500`) accents · Teal highlights
- **Effects:** Glassmorphism cards · Gold glow shadows · Shimmer sweep animations
- **Motion:** Stagger reveal on load · Hover lift · Smooth transitions throughout

---

## 🔑 Auth Flow

1. JWT token stored in `localStorage` as `gstmate_token`
2. Every API request sends `Authorization: Bearer <token>` automatically
3. 401 response → auto redirect to `/login`
4. Protected routes redirect unauthenticated users to `/login`

---

## 🏗️ Build for Production

```bash
npm run build
# Output: dist/
# Serve dist/ with nginx or any static host
# Point /api/* to your Spring Boot server
```

**Nginx example:**
```nginx
location /api/ {
    proxy_pass http://localhost:8080;
}
location / {
    root /var/www/gstmate-ui/dist;
    try_files $uri $uri/ /index.html;
}
```
