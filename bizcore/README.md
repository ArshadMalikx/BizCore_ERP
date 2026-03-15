# BizCore ERP — Unified Business Management Suite

A full-stack ERP web application built with **React + Vite** (frontend) and **Node.js + Express + MongoDB** (backend).

---

## Project Structure

```
bizcore/
├── backend/                  # Node.js / Express REST API
│   ├── server.js             # Entry point
│   ├── middleware/
│   │   └── auth.js           # JWT protect + role-based authorize
│   ├── models/
│   │   └── index.js          # All Mongoose models (User, Invoice, Employee, Product, Deal)
│   ├── routes/
│   │   ├── auth.js           # Register, login, me, change password
│   │   ├── dashboard.js      # KPIs, recent transactions, AI insights
│   │   ├── finance.js        # Invoices CRUD + summary stats
│   │   ├── hr.js             # Employees CRUD + department stats
│   │   ├── inventory.js      # Products CRUD + stock movements
│   │   ├── sales.js          # Deals CRUD + pipeline funnel
│   │   ├── reports.js        # Aggregated report generation
│   │   └── integrations.js   # Salesforce, QuickBooks, Shopify, Slack
│   ├── .env.example          # Environment variable template
│   └── package.json
│
└── frontend/                 # React 18 + Vite SPA
    ├── src/
    │   ├── main.jsx           # React entry point
    │   ├── App.jsx            # Router, layout, global state
    │   ├── context/
    │   │   └── AuthContext.jsx  # JWT auth state (login/logout/me)
    │   ├── hooks/
    │   │   └── useToast.js      # Toast notification hook
    │   ├── utils/
    │   │   └── api.js           # Axios client + all API call functions
    │   ├── components/
    │   │   ├── UI.jsx           # KPICard, DataTable, Badge, Modal, Btn, FormInput, Toast
    │   │   ├── Sidebar.jsx      # Navigation sidebar with NavLink active states
    │   │   ├── Topbar.jsx       # Header with search, date range, notifications
    │   │   ├── NotifPanel.jsx   # Slide-in notifications panel
    │   │   └── AddRecordModal.jsx # Add deal / invoice / employee / product
    │   └── pages/
    │       ├── Login.jsx        # Login page with demo credentials
    │       ├── Dashboard.jsx    # Executive overview — KPIs, charts, AI insights
    │       ├── Finance.jsx      # P&L chart, cost breakdown, invoices with actions
    │       └── OtherPages.jsx   # HR, Inventory, Sales, Reports, Integrations, Settings
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend

```bash
cd backend
cp .env.example .env          # Edit MONGO_URI and JWT_SECRET
npm install
npm run dev                   # Runs on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                   # Runs on http://localhost:3000
```

Open **http://localhost:3000** — the app runs in demo mode with local fallback data even without MongoDB.

---

## REST API Reference

### Auth
| Method | Endpoint              | Description              | Auth |
|--------|-----------------------|--------------------------|------|
| POST   | /api/auth/register    | Create account           | —    |
| POST   | /api/auth/login       | Login → returns JWT      | —    |
| GET    | /api/auth/me          | Get current user         | ✓    |
| PUT    | /api/auth/password    | Change password          | ✓    |

### Dashboard
| Method | Endpoint                              | Description                |
|--------|---------------------------------------|----------------------------|
| GET    | /api/dashboard/kpis                   | Revenue, headcount, deals  |
| GET    | /api/dashboard/recent-transactions    | Last 10 invoices           |
| GET    | /api/dashboard/ai-insights            | AI-generated recommendations|

### Finance  `/api/finance/`
`GET /invoices` · `POST /invoices` · `GET /invoices/:id` · `PUT /invoices/:id` · `DELETE /invoices/:id` · `GET /summary`

### HR  `/api/hr/`
`GET /employees` · `POST /employees` · `GET /employees/:id` · `PUT /employees/:id` · `DELETE /employees/:id` · `GET /stats`

### Inventory  `/api/inventory/`
`GET /products` · `POST /products` · `GET /products/:id` · `PUT /products/:id` · `POST /stock-movement` · `GET /movements/:productId` · `GET /stats`

### Sales  `/api/sales/`
`GET /deals` · `POST /deals` · `GET /deals/:id` · `PUT /deals/:id` · `DELETE /deals/:id` · `GET /pipeline`

### Reports
`GET /api/reports/generate?type=executive&from=2026-01-01&to=2026-03-14`

### Integrations
`GET /api/integrations` · `POST /api/integrations/:name/sync` · `PUT /api/integrations/:name/toggle`

---

## Role-Based Access Control

| Role       | Permissions                                      |
|------------|--------------------------------------------------|
| `admin`    | Full access — create, edit, delete, all modules  |
| `manager`  | Create & edit records, view all modules          |
| `employee` | View own module data, limited edits              |
| `viewer`   | Read-only across all modules                     |

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 18, React Router v6, Vite         |
| Charts    | Chart.js 4 + react-chartjs-2            |
| HTTP      | Axios with JWT interceptor              |
| Backend   | Node.js, Express 4                      |
| Database  | MongoDB with Mongoose ODM               |
| Auth      | JWT (jsonwebtoken) + bcryptjs           |
| Security  | Helmet, CORS, express-rate-limit        |
| Validation| express-validator                       |

---

## Environment Variables (backend/.env)

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/bizcore_erp
JWT_SECRET=your_strong_secret_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

---

## Production Deployment

```bash
# Build frontend
cd frontend && npm run build   # outputs to dist/

# Serve static files from Express (add to server.js):
app.use(express.static(path.join(__dirname, '../frontend/dist')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../frontend/dist/index.html')));
```

Deploy backend to **Railway, Render, or Heroku** and MongoDB to **MongoDB Atlas** (free tier available).
