const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  no:       { type: Number, required: true },
  icon:     { type: String, default: '🔧' },
  title:    { type: String, required: true, trim: true },
  summary:  { type: String, required: true, trim: true },
  body:     { type: String, default: '' },
  tags:     [{ type: String }],
  isActive: { type: Boolean, default: true },
  order:    { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
