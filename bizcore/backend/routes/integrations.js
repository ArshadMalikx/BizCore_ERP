const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');

// In-memory integration state (use DB in production)
let integrations = {
  salesforce: { connected: true,  lastSync: new Date(), syncFrequency: 'realtime', recordsSynced: 5406 },
  quickbooks: { connected: true,  lastSync: new Date(Date.now() - 15*60000), syncFrequency: '15min', recordsSynced: 1240 },
  shopify:    { connected: true,  lastSync: new Date(), syncFrequency: 'realtime', recordsSynced: 890 },
  slack:      { connected: true,  lastSync: new Date(), syncFrequency: 'realtime', recordsSynced: 0 },
  microsoft:  { connected: false, lastSync: null },
  stripe:     { connected: false, lastSync: null },
};

// GET /api/integrations
router.get('/', protect, (req, res) => {
  res.json({ success: true, data: integrations });
});

// GET /api/integrations/:name/status
router.get('/:name/status', protect, (req, res) => {
  const int = integrations[req.params.name];
  if (!int) return res.status(404).json({ success: false, message: 'Integration not found' });
  res.json({ success: true, data: int });
});

// POST /api/integrations/:name/sync
router.post('/:name/sync', protect, authorize('admin', 'manager'), (req, res) => {
  const int = integrations[req.params.name];
  if (!int) return res.status(404).json({ success: false, message: 'Integration not found' });
  if (!int.connected) return res.status(400).json({ success: false, message: 'Integration not connected' });
  int.lastSync = new Date();
  int.recordsSynced += Math.floor(Math.random() * 50);
  res.json({ success: true, message: `${req.params.name} sync triggered`, data: int });
});

// PUT /api/integrations/:name/toggle
router.put('/:name/toggle', protect, authorize('admin'), (req, res) => {
  const int = integrations[req.params.name];
  if (!int) return res.status(404).json({ success: false, message: 'Integration not found' });
  int.connected = !int.connected;
  if (int.connected) int.lastSync = new Date();
  res.json({ success: true, data: int });
});

// POST /api/integrations/salesforce/webhook  — receive SF push notifications
router.post('/salesforce/webhook', (req, res) => {
  // Verify Salesforce signature in production
  console.log('Salesforce webhook received:', req.body);
  // Process: update deals, contacts, invoices based on payload
  res.status(200).json({ success: true });
});

module.exports = router;
