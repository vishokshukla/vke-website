const mongoose = require('mongoose');
const crypto = require('crypto');

const resetSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  token:     { type: String, required: true },
  expiresAt: { type: Date, required: true },
  used:      { type: Boolean, default: false },
}, { timestamps: true });

// Auto-delete after 24 hours
resetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

resetSchema.statics.generateToken = () => crypto.randomBytes(32).toString('hex');

module.exports = mongoose.model('PasswordReset', resetSchema);
