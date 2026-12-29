const express = require('express');
const router = express.Router();
const Enquiry = require('../models/Enquiry');

router.post('/enquiry', async (req, res) => {
  try {
    const { name, phone, email, movingFrom, movingTo, movingDate, serviceType, propertySize, additionalInfo } = req.body || {};

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ message: 'Please provide your full name.' });
    }
    if (!/^[6-9][0-9]{9}$/.test(String(phone || '').trim())) {
      return res.status(400).json({ message: 'Please provide a valid 10-digit Indian mobile number.' });
    }
    if (!movingFrom || !movingTo) {
      return res.status(400).json({ message: 'Moving from and moving to locations are required.' });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    // Duplicate prevention: same phone + route submitted in the last 24 hours.
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const duplicate = await Enquiry.findOne({
      phone: String(phone).trim(),
      movingFrom: String(movingFrom).trim(),
      movingTo: String(movingTo).trim(),
      createdAt: { $gte: since }
    });

    if (duplicate) {
      return res.status(200).json({
        message: 'We already have your enquiry for this route. Our team will contact you shortly.',
        duplicate: true
      });
    }

    const enquiry = await Enquiry.create({
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: email ? String(email).trim().toLowerCase() : '',
      movingFrom: String(movingFrom).trim(),
      movingTo: String(movingTo).trim(),
      movingDate: movingDate || '',
      serviceType: serviceType || 'Household Shifting',
      propertySize: propertySize || '',
      additionalInfo: additionalInfo || ''
    });

    res.status(201).json({
      message: 'Thank you! Your enquiry has been submitted. Our team will contact you shortly.',
      enquiryId: enquiry._id
    });
  } catch (err) {
    console.error('Enquiry submission error:', err);
    res.status(500).json({ message: 'Server error while submitting your enquiry. Please try again.' });
  }
});

module.exports = router;
