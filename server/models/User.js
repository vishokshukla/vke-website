const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  email:        { type: String, unique: true, sparse: true, lowercase: true, trim: true },
  phone:        { type: String, unique: true, sparse: true, trim: true },
  password:     { type: String, select: false }, // null for Google auth users
  role:         { type: String, enum: ['admin', 'user'], default: 'user' },
  googleId:     { type: String, unique: true, sparse: true },
  avatar:       { type: String },
  isVerified:   { type: Boolean, default: false },
  isActive:     { type: Boolean, default: true },
  lastLogin:    { type: Date },
  loginHistory:   [{ ip: String, device: String, at: Date }],
  avatarImageId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Image', default: null }, // points to Image collection
  avatar:         { type: String, default: null }, // Google OAuth photo URL (external)
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toSafeObject = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.loginHistory;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
