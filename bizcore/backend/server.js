const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// ── Security middleware
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// ── Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, message: 'Too many requests, please try again later.' });
app.use('/api/', limiter);

// ── Routes
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/dashboard',    require('./routes/dashboard'));
app.use('/api/finance',      require('./routes/finance'));
app.use('/api/hr',           require('./routes/hr'));
app.use('/api/inventory',    require('./routes/inventory'));
app.use('/api/sales',        require('./routes/sales'));
app.use('/api/reports',      require('./routes/reports'));
app.use('/api/integrations', require('./routes/integrations'));

// ── Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// ── 404 handler
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// ── Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ── Database + start
const PORT = process.env.PORT || 5000;
const { User } = require('./models');

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/bizcore_erp')
  .then(async () => {
    console.log('✅ MongoDB connected');
    // Seed admin user if not already present
    const adminEmail = 'admin@bizcore.com';
    if (!(await User.findOne({ email: adminEmail }))) {
      await User.create({
        name: 'Admin',
        email: adminEmail,
        password: 'password123',
        role: 'admin',
        department: 'Admin',
      });
      console.log('✅ Seeded admin user: admin@bizcore.com / password123');
    }
    app.listen(PORT, () => console.log(`🚀 BizCore ERP server running on port ${PORT}`));
  })
  .catch(err => { console.error('❌ DB connection failed:', err.message); process.exit(1); });

module.exports = app;
