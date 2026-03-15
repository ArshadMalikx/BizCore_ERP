// routes/reports.js
const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const { Invoice, Employee, Product, Deal } = require('../models');

// GET /api/reports/generate
router.get('/generate', protect, authorize('admin', 'manager'), async (req, res) => {
  const { type = 'executive', from, to } = req.query;
  const dateFilter = {};
  if (from) dateFilter.$gte = new Date(from);
  if (to)   dateFilter.$lte = new Date(to);

  const [invoices, employees, products, deals] = await Promise.all([
    Invoice.find(from || to ? { createdAt: dateFilter } : {}),
    Employee.find({ isActive: true }),
    Product.find({ isActive: true }),
    Deal.find(from || to ? { createdAt: dateFilter } : {}),
  ]);

  const report = {
    generatedAt: new Date(),
    type,
    period: { from, to },
    finance: {
      totalRevenue:   invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0),
      outstanding:    invoices.filter(i => i.status === 'pending').reduce((s, i) => s + i.total, 0),
      overdue:        invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + i.total, 0),
      invoiceCount:   invoices.length,
    },
    hr: {
      headcount:   employees.length,
      byDept:      employees.reduce((acc, e) => { acc[e.department] = (acc[e.department] || 0) + 1; return acc; }, {}),
    },
    inventory: {
      totalSKUs:  products.length,
      totalValue: products.reduce((s, p) => s + p.unitPrice * p.stockQty, 0),
      lowStock:   products.filter(p => p.stockQty <= p.reorderPoint).length,
    },
    sales: {
      openDeals:    deals.filter(d => !['won','lost'].includes(d.stage)).length,
      wonDeals:     deals.filter(d => d.stage === 'won').length,
      pipelineValue:deals.filter(d => !['won','lost'].includes(d.stage)).reduce((s, d) => s + d.value, 0),
    },
  };

  res.json({ success: true, data: report });
});

module.exports = router;
