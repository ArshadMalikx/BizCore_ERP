const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { Invoice, Employee, Product, Deal } = require('../models');

// GET /api/dashboard/kpis
router.get('/kpis', protect, async (req, res) => {
  const [invoices, employees, products, deals] = await Promise.all([
    Invoice.find(),
    Employee.find({ isActive: true }),
    Product.find({ isActive: true }),
    Deal.find(),
  ]);

  const totalRevenue  = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0);
  const inventoryVal  = products.reduce((s, p) => s + p.unitPrice * p.stockQty, 0);
  const openDeals     = deals.filter(d => !['won','lost'].includes(d.stage)).length;
  const pipelineValue = deals.filter(d => !['won','lost'].includes(d.stage)).reduce((s, d) => s + d.value, 0);
  const wonDeals      = deals.filter(d => d.stage === 'won').length;
  const closedDeals   = deals.filter(d => ['won','lost'].includes(d.stage)).length;
  const winRate       = closedDeals > 0 ? Math.round(wonDeals / closedDeals * 100) : 0;
  const lowStock      = products.filter(p => p.stockQty <= p.reorderPoint).length;

  res.json({
    success: true,
    data: {
      totalRevenue,
      activeEmployees: employees.length,
      inventoryValue: inventoryVal,
      openDeals,
      pipelineValue,
      winRate,
      lowStockAlerts: lowStock,
    }
  });
});

// GET /api/dashboard/recent-transactions
router.get('/recent-transactions', protect, async (req, res) => {
  const invoices = await Invoice.find().sort({ createdAt: -1 }).limit(10);
  res.json({ success: true, data: invoices });
});

// GET /api/dashboard/ai-insights
router.get('/ai-insights', protect, async (req, res) => {
  // In production, these would be computed by an ML model or LLM
  const products = await Product.find({ isActive: true });
  const criticalStock = products.filter(p => p.stockQty <= p.reorderPoint * 0.5);
  const insights = [
    { type: 'forecast', color: '#1A6FD4', message: 'Q2 revenue projected at $3.2M based on pipeline velocity — 13% above target.' },
    criticalStock.length > 0
      ? { type: 'alert', color: '#C0392B', message: `${criticalStock.length} item(s) critically low on stock — reorder recommended within 5 days.` }
      : { type: 'ok', color: '#1E7D4E', message: 'All inventory levels are healthy. No immediate reorders needed.' },
    { type: 'hr', color: '#1E7D4E', message: 'Employee satisfaction up 8pts after remote policy change. Retention risk dropped.' },
    { type: 'cost', color: '#6D28D9', message: 'Consolidate 3 SaaS tools — estimated $14K/yr savings opportunity identified.' },
  ];
  res.json({ success: true, data: insights });
});

module.exports = router;
