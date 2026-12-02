const express = require('express');
const Enquiry = require('../models/Enquiry');

const router = express.Router();

// POST /api/enquiries - save landing page contact enquiry
router.post('/', async (req, res) => {
  try {
    const { name, company, email, phone, category, message } = req.body;
    if (!name || !company || !email || !message) {
      return res.status(400).json({ message: 'Name, company, email, and message are required.' });
    }

    const enquiry = await Enquiry.create({
      name: name.trim(),
      company: company.trim(),
      email: email.trim(),
      phone: (phone || '').trim(),
      category: (category || 'General Enquiry').trim(),
      message: message.trim(),
    });

    res.status(201).json({
      message: 'Thank you! Your enquiry has been received by Motobond Industries.',
      enquiry,
    });
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to submit enquiry' });
  }
});

// GET /api/enquiries - list enquiries for Admin review
router.get('/', async (req, res) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 }).limit(50).lean();
    res.json({ enquiries });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load enquiries', error: error.message });
  }
});

module.exports = router;
