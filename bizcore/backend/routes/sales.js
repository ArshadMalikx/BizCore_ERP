const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const { Deal } = require('../models');

// GET /api/sales/deals
router.get('/deals', protect, async (req, res) => {
  const { stage, page = 1, limit = 20, search } = req.query;
  const filter = {};
  if (stage) filter.stage = stage;
  if (search) filter.$or = [
    { title:  { $regex: search, $options: 'i' } },
    { client: { $regex: search, $options: 'i' } },
  ];
  const [deals, total] = await Promise.all([
    Deal.find(filter).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(Number(limit)).populate('owner', 'name'),
    Deal.countDocuments(filter),
  ]);
  res.json({ success: true, data: deals, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
});

// GET /api/sales/deals/:id
router.get('/deals/:id', protect, async (req, res) => {
  const deal = await Deal.findById(req.params.id).populate('owner', 'name email');
  if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });
  res.json({ success: true, data: deal });
});

// POST /api/sales/deals
router.post('/deals', protect, [
  body('title').notEmpty(),
  body('client').notEmpty(),
  body('value').isFloat({ min: 0 }),
  body('stage').isIn(['leads','qualified','proposal','negotiation','closing','won','lost']),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  const deal = await Deal.create({ ...req.body, owner: req.body.owner || req.user.id });
  res.status(201).json({ success: true, data: deal });
});

// PUT /api/sales/deals/:id
router.put('/deals/:id', protect, async (req, res) => {
  const deal = await Deal.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });
  res.json({ success: true, data: deal });
});

// DELETE /api/sales/deals/:id
router.delete('/deals/:id', protect, authorize('admin', 'manager'), async (req, res) => {
  const deal = await Deal.findByIdAndDelete(req.params.id);
  if (!deal) return res.status(404).json({ success: false, message: 'Deal not found' });
  res.json({ success: true, message: 'Deal deleted' });
});

// GET /api/sales/pipeline — funnel breakdown
router.get('/pipeline', protect, async (req, res) => {
  const stages = ['leads','qualified','proposal','negotiation','closing','won','lost'];
  const all = await Deal.find();
  const pipeline = stages.map(stage => {
    const stageDeals = all.filter(d => d.stage === stage);
    return { stage, count: stageDeals.length, value: stageDeals.reduce((s, d) => s + d.value, 0) };
  });
  const won = all.filter(d => d.stage === 'won');
  const closed = all.filter(d => ['won','lost'].includes(d.stage));
  res.json({
    success: true,
    data: {
      pipeline,
      pipelineValue: all.filter(d => !['won','lost'].includes(d.stage)).reduce((s, d) => s + d.value, 0),
      winRate: closed.length > 0 ? Math.round(won.length / closed.length * 100) : 0,
      avgDealSize: won.length > 0 ? Math.round(won.reduce((s, d) => s + d.value, 0) / won.length) : 0,
    }
  });
});

module.exports = router;
