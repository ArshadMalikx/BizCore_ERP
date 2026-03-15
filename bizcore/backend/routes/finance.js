const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const { Invoice } = require('../models');

// GET /api/finance/invoices
router.get('/invoices', protect, async (req, res) => {
  const { status, page = 1, limit = 20, search } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (search) filter.$or = [
    { client: { $regex: search, $options: 'i' } },
    { invoiceNumber: { $regex: search, $options: 'i' } },
  ];
  const [invoices, total] = await Promise.all([
    Invoice.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)),
    Invoice.countDocuments(filter),
  ]);
  res.json({ success: true, data: invoices, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
});

// GET /api/finance/invoices/:id
router.get('/invoices/:id', protect, async (req, res) => {
  const invoice = await Invoice.findById(req.params.id).populate('createdBy', 'name email');
  if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
  res.json({ success: true, data: invoice });
});

// POST /api/finance/invoices
router.post('/invoices', protect, authorize('admin', 'manager'), [
  body('client').notEmpty(),
  body('amount').isNumeric().isFloat({ min: 0 }),
  body('dueDate').isISO8601(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const count = await Invoice.countDocuments();
  const invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
  const invoice = await Invoice.create({ ...req.body, invoiceNumber, createdBy: req.user.id });
  res.status(201).json({ success: true, data: invoice });
});

// PUT /api/finance/invoices/:id
router.put('/invoices/:id', protect, authorize('admin', 'manager'), async (req, res) => {
  const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
  if (req.body.status === 'paid') invoice.paidDate = new Date();
  await invoice.save();
  res.json({ success: true, data: invoice });
});

// DELETE /api/finance/invoices/:id
router.delete('/invoices/:id', protect, authorize('admin'), async (req, res) => {
  const invoice = await Invoice.findByIdAndDelete(req.params.id);
  if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
  res.json({ success: true, message: 'Invoice deleted' });
});

// GET /api/finance/summary
router.get('/summary', protect, async (req, res) => {
  const invoices = await Invoice.find();
  const paid       = invoices.filter(i => i.status === 'paid');
  const overdue    = invoices.filter(i => i.status === 'overdue');
  const pending    = invoices.filter(i => ['pending', 'processing'].includes(i.status));
  const sum = arr => arr.reduce((s, i) => s + i.total, 0);
  res.json({
    success: true,
    data: {
      totalRevenue:       sum(paid),
      outstandingAmount:  sum(pending),
      overdueAmount:      sum(overdue),
      overdueCount:       overdue.length,
      pendingCount:       pending.length,
    }
  });
});

module.exports = router;
