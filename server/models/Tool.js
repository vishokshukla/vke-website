const mongoose = require('mongoose');

// Tools & Tackles — equipment owned by the company, shown in the Company Profile
const toolSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, default: 'General', trim: true, maxlength: 60 },
  quantity: { type: Number, required: true, min: 0, default: 1 },
  icon:     { type: String, default: '🔧', maxlength: 8 },
  note:     { type: String, default: '', trim: true, maxlength: 200 },
  order:    { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Tool', toolSchema);
