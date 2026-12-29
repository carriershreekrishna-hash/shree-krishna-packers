const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, match: /^[6-9][0-9]{9}$/ },
    email: { type: String, trim: true, lowercase: true, default: '' },
    movingFrom: { type: String, required: true, trim: true },
    movingTo: { type: String, required: true, trim: true },
    movingDate: { type: String, default: '' },
    serviceType: { type: String, default: 'Household Shifting' },
    propertySize: { type: String, default: '' },
    additionalInfo: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['new', 'contacted', 'converted', 'cancelled'],
      default: 'new'
    }
  },
  { timestamps: true }
);

enquirySchema.index({ phone: 1, movingFrom: 1, movingTo: 1, createdAt: -1 });

module.exports = mongoose.model('Enquiry', enquirySchema);
