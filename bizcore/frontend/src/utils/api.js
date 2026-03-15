import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('bizcore_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — redirect to login (except for login request itself)
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      const isLoginRequest = err.config?.url?.includes('/auth/login');
      if (!isLoginRequest) {
        localStorage.removeItem('bizcore_token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// ── Auth
export const login    = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);
export const getMe    = ()     => api.get('/auth/me');

// ── Dashboard
export const getKPIs              = ()       => api.get('/dashboard/kpis');
export const getRecentTransactions= ()       => api.get('/dashboard/recent-transactions');
export const getAIInsights        = ()       => api.get('/dashboard/ai-insights');

// ── Finance
export const getInvoices  = (params) => api.get('/finance/invoices', { params });
export const getInvoice   = (id)     => api.get(`/finance/invoices/${id}`);
export const createInvoice= (data)   => api.post('/finance/invoices', data);
export const updateInvoice= (id, d)  => api.put(`/finance/invoices/${id}`, d);
export const deleteInvoice= (id)     => api.delete(`/finance/invoices/${id}`);
export const getFinanceSummary = ()  => api.get('/finance/summary');

// ── HR
export const getEmployees = (params) => api.get('/hr/employees', { params });
export const getEmployee  = (id)     => api.get(`/hr/employees/${id}`);
export const createEmployee=(data)   => api.post('/hr/employees', data);
export const updateEmployee=(id, d)  => api.put(`/hr/employees/${id}`, d);
export const deleteEmployee=(id)     => api.delete(`/hr/employees/${id}`);
export const getHRStats    = ()      => api.get('/hr/stats');

// ── Inventory
export const getProducts     = (params) => api.get('/inventory/products', { params });
export const getProduct      = (id)     => api.get(`/inventory/products/${id}`);
export const createProduct   = (data)   => api.post('/inventory/products', data);
export const updateProduct   = (id, d)  => api.put(`/inventory/products/${id}`, d);
export const stockMovement   = (data)   => api.post('/inventory/stock-movement', data);
export const getInventoryStats= ()      => api.get('/inventory/stats');

// ── Sales
export const getDeals    = (params) => api.get('/sales/deals', { params });
export const getDeal     = (id)     => api.get(`/sales/deals/${id}`);
export const createDeal  = (data)   => api.post('/sales/deals', data);
export const updateDeal  = (id, d)  => api.put(`/sales/deals/${id}`, d);
export const deleteDeal  = (id)     => api.delete(`/sales/deals/${id}`);
export const getPipeline = ()       => api.get('/sales/pipeline');

// ── Reports
export const generateReport = (params) => api.get('/reports/generate', { params });

// ── Integrations
export const getIntegrations  = ()          => api.get('/integrations');
export const syncIntegration  = (name)      => api.post(`/integrations/${name}/sync`);
export const toggleIntegration= (name)      => api.put(`/integrations/${name}/toggle`);

export default api;
