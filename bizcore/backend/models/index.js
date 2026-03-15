const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ── USER ─────────────────────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  name:       { type: String, required: true, trim: true },
  email:      { type: String, required: true, unique: true, lowercase: true },
  password:   { type: String, required: true, minlength: 6, select: false },
  role:       { type: String, enum: ['admin', 'manager', 'employee', 'viewer'], default: 'employee' },
  department: { type: String },
  avatar:     { type: String },
  isActive:   { type: Boolean, default: true },
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
userSchema.methods.matchPassword = function(plain) { return bcrypt.compare(plain, this.password); };

// ── INVOICE ──────────────────────────────────────────────────────────
const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true, unique: true },
  client:        { type: String, required: true },
  amount:        { type: Number, required: true, min: 0 },
  tax:           { type: Number, default: 0 },
  total:         { type: Number },
  status:        { type: String, enum: ['draft', 'pending', 'processing', 'paid', 'overdue'], default: 'pending' },
  issueDate:     { type: Date, default: Date.now },
  dueDate:       { type: Date, required: true },
  paidDate:      { type: Date },
  description:   { type: String },
  createdBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

invoiceSchema.pre('save', function(next) { this.total = this.amount + (this.tax || 0); next(); });

// ── EMPLOYEE ─────────────────────────────────────────────────────────
const employeeSchema = new mongoose.Schema({
  employeeId:  { type: String, unique: true },
  name:        { type: String, required: true },
  email:       { type: String, required: true },
  department:  { type: String, required: true, enum: ['Engineering','Sales','Operations','Finance','HR & Admin','Marketing'] },
  title:       { type: String, required: true },
  salary:      { type: Number },
  startDate:   { type: Date, required: true },
  endDate:     { type: Date },
  isActive:    { type: Boolean, default: true },
  managerId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  performance: { type: Number, min: 1, max: 5 },
}, { timestamps: true });

// ── PRODUCT / SKU ─────────────────────────────────────────────────────
const productSchema = new mongoose.Schema({
  sku:          { type: String, required: true, unique: true, uppercase: true },
  name:         { type: String, required: true },
  description:  { type: String },
  category:     { type: String, required: true, enum: ['Electronics','Raw Materials','Packaging','Components','Finished Goods'] },
  unitPrice:    { type: Number, required: true, min: 0 },
  costPrice:    { type: Number, min: 0 },
  stockQty:     { type: Number, default: 0, min: 0 },
  reorderPoint: { type: Number, default: 0 },
  unit:         { type: String, default: 'units' },
  supplier:     { type: String },
  isActive:     { type: Boolean, default: true },
}, { timestamps: true });

productSchema.virtual('stockStatus').get(function() {
  if (this.stockQty <= 0) return 'out_of_stock';
  if (this.stockQty <= this.reorderPoint * 0.5) return 'critical';
  if (this.stockQty <= this.reorderPoint) return 'low';
  return 'ok';
});

// ── DEAL (CRM) ────────────────────────────────────────────────────────
const dealSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  client:      { type: String, required: true },
  value:       { type: Number, required: true, min: 0 },
  stage:       { type: String, required: true, enum: ['leads','qualified','proposal','negotiation','closing','won','lost'], default: 'leads' },
  probability: { type: Number, min: 0, max: 100, default: 10 },
  closeDate:   { type: Date },
  owner:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes:       { type: String },
  sfOpportunityId: { type: String },
}, { timestamps: true });

// ── STOCK MOVEMENT ────────────────────────────────────────────────────
const stockMovementSchema = new mongoose.Schema({
  product:   { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  type:      { type: String, enum: ['inbound', 'outbound', 'adjustment'], required: true },
  quantity:  { type: Number, required: true },
  reference: { type: String },
  note:      { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = {
  User:          mongoose.model('User', userSchema),
  Invoice:       mongoose.model('Invoice', invoiceSchema),
  Employee:      mongoose.model('Employee', employeeSchema),
  Product:       mongoose.model('Product', productSchema),
  Deal:          mongoose.model('Deal', dealSchema),
  StockMovement: mongoose.model('StockMovement', stockMovementSchema),
};
