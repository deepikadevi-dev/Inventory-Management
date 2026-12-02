const mongoose = require('mongoose');

/**
 * Enquiry stores B2B customer enquiries submitted from the
 * Motobond Industries landing page.
 */
const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    category: { type: String, trim: true, default: 'General Enquiry' },
    message: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Enquiry', enquirySchema);
