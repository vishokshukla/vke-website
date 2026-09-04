const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  level:    { type: String, enum: ['info','warn','error'], default: 'info' },
  category: { type: String, default: 'general' }, // auth, enquiry, notification, system
  message:  { type: String, required: true },
  detail:   { type: mongoose.Schema.Types.Mixed }, // stack trace, extra data
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  ip:       String,
  path:     String,
}, { timestamps: true });

// Auto-delete logs older than 30 days
logSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

module.exports = mongoose.model('AppLog', logSchema);
