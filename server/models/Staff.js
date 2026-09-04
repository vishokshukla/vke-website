const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  role:     { type: String, required: true, trim: true },
  quantity: { type: Number, required: true, min: 0 },
  icon:     { type: String, default: '👷' },
  order:    { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Staff', staffSchema);
