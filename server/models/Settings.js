const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  key:       { type: String, required: true, unique: true },
  value:     { type: mongoose.Schema.Types.Mixed },
  group:     { type: String, default: 'general' }, // notifications, company, sla
  label:     String,
  sensitive: { type: Boolean, default: false }, // mask in API responses
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
