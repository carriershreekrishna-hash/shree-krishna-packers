const express = require('express');
const router = express.Router();
const Enquiry = require('../models/Enquiry');
const { issueToken, revokeToken, requireAdmin } = require('../middleware/auth');

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const validUser = process.env.ADMIN_USERNAME || 'admin';
  const validPass = process.env.ADMIN_PASSWORD || 'admin123';
  if (username === validUser && password === validPass) {
    return res.json({ token: issueToken() });
  }
  res.status(401).json({ message: 'Invalid username or password.' });
});

router.post('/logout', requireAdmin, (req, res) => {
  const token = req.headers.authorization.slice(7);
  revokeToken(token);
  res.json({ message: 'Logged out.' });
});

// Stats overview
router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const [total, newE, contacted, converted, cancelled] = await Promise.all([
      Enquiry.countDocuments({}),
      Enquiry.countDocuments({ status: 'new' }),
      Enquiry.countDocuments({ status: 'contacted' }),
      Enquiry.countDocuments({ status: 'converted' }),
      Enquiry.countDocuments({ status: 'cancelled' })
    ]);
    res.json({ total, new: newE, contacted, converted, cancelled });
  } catch {
    res.status(500).json({ message: 'Could not load statistics.' });
  }
});

// List enquiries with search / status / date filters
router.get('/enquiries', requireAdmin, async (req, res) => {
  try {
    const filter = {};
    const { q, status, fromDate, toDate } = req.query;
    if (status && ['new', 'contacted', 'converted', 'cancelled'].includes(status)) {
      filter.status = status;
    }
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { phone: rx }, { email: rx }, { movingFrom: rx }, { movingTo: rx }];
    }
    if (fromDate || toDate) {
      filter.createdAt = {};
      if (fromDate) filter.createdAt.$gte = new Date(fromDate);
      if (toDate) filter.createdAt.$lte = new Date(toDate + 'T23:59:59');
    }
    const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 }).limit(500);
    res.json({ enquiries });
  } catch (err) {
    console.error('Admin enquiries error:', err);
    res.status(500).json({ message: 'Could not load enquiries.' });
  }
});

// Update enquiry status
router.patch('/enquiries/:id/status', requireAdmin, async (req, res) => {
  const { status } = req.body || {};
  if (!['new', 'contacted', 'converted', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status.' });
  }
  const updated = await Enquiry.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!updated) return res.status(404).json({ message: 'Enquiry not found.' });
  res.json({ message: 'Status updated.', enquiry: updated });
});

// CSV export
router.get('/enquiries/export', requireAdmin, async (req, res) => {
  try {
    const enquiries = await Enquiry.find({}).sort({ createdAt: -1 });
    const header = ['Name', 'Phone', 'Email', 'Moving From', 'Moving To', 'Moving Date', 'Service Type', 'Property Size', 'Status', 'Created At'];
    const esc = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const rows = enquiries.map((e) =>
      [e.name, e.phone, e.email, e.movingFrom, e.movingTo, e.movingDate, e.serviceType, e.propertySize, e.status, e.createdAt.toISOString()]
        .map(esc).join(',')
    );
    const csv = header.map(esc).join(',') + '\r\n' + rows.join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="shree-krishna-enquiries.csv"');
    res.send('\uFEFF' + csv); // BOM so Excel opens UTF-8 correctly
  } catch (err) {
    res.status(500).json({ message: 'Could not export enquiries.' });
  }
});

module.exports = router;
