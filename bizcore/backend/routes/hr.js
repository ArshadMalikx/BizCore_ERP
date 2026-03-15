const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const { Employee } = require('../models');

// GET /api/hr/employees
router.get('/employees', protect, async (req, res) => {
  const { department, isActive, page = 1, limit = 20, search } = req.query;
  const filter = {};
  if (department) filter.department = department;
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  if (search) filter.$or = [
    { name:  { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
    { title: { $regex: search, $options: 'i' } },
  ];
  const [employees, total] = await Promise.all([
    Employee.find(filter).sort({ name: 1 }).skip((page - 1) * limit).limit(Number(limit)),
    Employee.countDocuments(filter),
  ]);
  res.json({ success: true, data: employees, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
});

// GET /api/hr/employees/:id
router.get('/employees/:id', protect, async (req, res) => {
  const emp = await Employee.findById(req.params.id).populate('managerId', 'name title');
  if (!emp) return res.status(404).json({ success: false, message: 'Employee not found' });
  res.json({ success: true, data: emp });
});

// POST /api/hr/employees
router.post('/employees', protect, authorize('admin', 'manager'), [
  body('name').notEmpty(),
  body('email').isEmail(),
  body('department').notEmpty(),
  body('title').notEmpty(),
  body('startDate').isISO8601(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  const count = await Employee.countDocuments();
  const employeeId = `EMP-${String(count + 1).padStart(5, '0')}`;
  const emp = await Employee.create({ ...req.body, employeeId });
  res.status(201).json({ success: true, data: emp });
});

// PUT /api/hr/employees/:id
router.put('/employees/:id', protect, authorize('admin', 'manager'), async (req, res) => {
  const emp = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!emp) return res.status(404).json({ success: false, message: 'Employee not found' });
  res.json({ success: true, data: emp });
});

// DELETE /api/hr/employees/:id — soft delete
router.delete('/employees/:id', protect, authorize('admin'), async (req, res) => {
  const emp = await Employee.findByIdAndUpdate(req.params.id, { isActive: false, endDate: new Date() }, { new: true });
  if (!emp) return res.status(404).json({ success: false, message: 'Employee not found' });
  res.json({ success: true, message: 'Employee deactivated' });
});

// GET /api/hr/stats
router.get('/stats', protect, async (req, res) => {
  const employees = await Employee.find();
  const active = employees.filter(e => e.isActive);
  const byDept = active.reduce((acc, e) => { acc[e.department] = (acc[e.department] || 0) + 1; return acc; }, {});
  res.json({ success: true, data: { total: active.length, byDepartment: byDept } });
});

module.exports = router;
