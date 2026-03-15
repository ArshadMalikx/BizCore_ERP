const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const { Product, StockMovement } = require('../models');

// GET /api/inventory/products
router.get('/products', protect, async (req, res) => {
  const { category, lowStock, page = 1, limit = 20, search } = req.query;
  const filter = { isActive: true };
  if (category) filter.category = category;
  if (search) filter.$or = [
    { name: { $regex: search, $options: 'i' } },
    { sku:  { $regex: search, $options: 'i' } },
  ];
  let products = await Product.find(filter).sort({ name: 1 }).skip((page - 1) * limit).limit(Number(limit));
  if (lowStock === 'true') products = products.filter(p => p.stockQty <= p.reorderPoint);
  const total = await Product.countDocuments(filter);
  res.json({ success: true, data: products.map(p => ({ ...p.toObject(), stockStatus: p.stockStatus })), pagination: { total } });
});

// GET /api/inventory/products/:id
router.get('/products/:id', protect, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, data: { ...product.toObject(), stockStatus: product.stockStatus } });
});

// POST /api/inventory/products
router.post('/products', protect, authorize('admin', 'manager'), [
  body('sku').notEmpty().trim().toUpperCase(),
  body('name').notEmpty(),
  body('category').notEmpty(),
  body('unitPrice').isFloat({ min: 0 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  if (await Product.findOne({ sku: req.body.sku.toUpperCase() }))
    return res.status(409).json({ success: false, message: 'SKU already exists' });
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, data: product });
});

// PUT /api/inventory/products/:id
router.put('/products/:id', protect, authorize('admin', 'manager'), async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, data: product });
});

// POST /api/inventory/stock-movement  — inbound / outbound / adjustment
router.post('/stock-movement', protect, [
  body('product').notEmpty(),
  body('type').isIn(['inbound', 'outbound', 'adjustment']),
  body('quantity').isInt({ min: 1 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const { product: productId, type, quantity } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

  const delta = type === 'outbound' ? -quantity : quantity;
  if (product.stockQty + delta < 0)
    return res.status(400).json({ success: false, message: 'Insufficient stock for outbound movement' });

  product.stockQty += delta;
  await product.save();
  const movement = await StockMovement.create({ ...req.body, createdBy: req.user.id });
  res.status(201).json({ success: true, data: { movement, updatedStock: product.stockQty } });
});

// GET /api/inventory/movements/:productId
router.get('/movements/:productId', protect, async (req, res) => {
  const movements = await StockMovement.find({ product: req.params.productId })
    .sort({ createdAt: -1 }).limit(50).populate('createdBy', 'name');
  res.json({ success: true, data: movements });
});

// GET /api/inventory/stats
router.get('/stats', protect, async (req, res) => {
  const products = await Product.find({ isActive: true });
  const totalValue   = products.reduce((s, p) => s + p.unitPrice * p.stockQty, 0);
  const lowStock     = products.filter(p => p.stockQty <= p.reorderPoint);
  const critical     = products.filter(p => p.stockQty <= p.reorderPoint * 0.5);
  const byCategory   = products.reduce((acc, p) => { acc[p.category] = (acc[p.category] || 0) + 1; return acc; }, {});
  res.json({ success: true, data: { totalSKUs: products.length, totalValue, lowStockCount: lowStock.length, criticalCount: critical.length, byCategory } });
});

module.exports = router;
