// Load .env for standalone use
const express = require('express');
const router  = express.Router();
const jwt     = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { OAuth2Client } = require('google-auth-library');
const User    = require('../models/User');
const { protect } = require('../middleware/auth');
const { sendWelcomeEmail, sendEmail } = require('../utils/notify');
const { isValidPhone, isValidEmail, normalisePhone, validateCredential, validatePassword } = require('../utils/validate');

const gClient  = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const respond = (res, user, code = 200) =>
  res.status(code).json({ success: true, token: signToken(user._id), user: user.toSafeObject() });

// ── REGISTER ──────────────────────────────────────────────
router.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body;

  // Manual validation (centralised rules)
  const errs = [];
  if (!name || !name.trim())    errs.push({ field:'name',     msg:'Name is required' });
  if (!email && !phone)         errs.push({ field:'email',    msg:'Email or phone is required' });
  if (email  && !isValidEmail(email))             errs.push({ field:'email', msg:'Invalid email address' });
  if (phone  && !isValidPhone(phone))             errs.push({ field:'phone', msg:'Invalid Indian mobile number (10 digits, starts 6-9)' });
  const pwErrs = validatePassword(password);
  pwErrs.forEach(msg => errs.push({ field:'password', msg }));

  if (errs.length) return res.status(400).json({ success:false, errors: errs });

  try {
    const normPhone = phone ? normalisePhone(phone) : undefined;
    const normEmail = email ? email.toLowerCase().trim() : undefined;

    // Check duplicates
    const orQuery = [];
    if (normEmail) orQuery.push({ email: normEmail });
    if (normPhone) orQuery.push({ phone: normPhone });
    const existing = orQuery.length ? await User.findOne({ $or: orQuery }) : null;
    if (existing) {
      const field = existing.email === normEmail ? 'email' : 'phone';
      return res.status(409).json({ success:false, errors:[{ field, msg:`An account already exists with this ${field}` }] });
    }

    const user = await User.create({ name: name.trim(), email: normEmail, phone: normPhone, password, isVerified: true });
    try { await sendWelcomeEmail(user); } catch(e) { /* non-blocking */ }
    respond(res, user, 201);
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success:false, message:'Registration failed. Please try again.' });
  }
});

// ── LOGIN ─────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  const { identifier, password } = req.body;

  const credErrs = validateCredential(identifier);
  if (credErrs.length)  return res.status(400).json({ success:false, errors:[{ field:'identifier', msg:credErrs[0] }] });
  if (!password)        return res.status(400).json({ success:false, errors:[{ field:'password',   msg:'Password is required' }] });

  try {
    const id = identifier.trim();
    const looksLikePhone = /^\+?[\d\s\-().]+$/.test(id);
    const normId = looksLikePhone ? normalisePhone(id) : id.toLowerCase();

    const user = await User.findOne(
      looksLikePhone ? { phone: normId } : { email: normId }
    ).select('+password');

    if (!user || !user.password)
      return res.status(401).json({ success:false, message:'Invalid credentials' });

    const valid = await user.comparePassword(password);
    if (!valid)
      return res.status(401).json({ success:false, message:'Invalid credentials' });

    if (!user.isActive)
      return res.status(403).json({ success:false, message:'Your account has been suspended. Contact support.' });

    user.lastLogin = new Date();
    await user.save();
    respond(res, user);
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success:false, message:'Login failed. Please try again.' });
  }
});

// ── GOOGLE OAUTH ──────────────────────────────────────────
router.post('/google', async (req, res) => {
  const { credential } = req.body;
  if (!credential) return res.status(400).json({ success:false, message:'Google credential missing' });
  if (!process.env.GOOGLE_CLIENT_ID)
    return res.status(503).json({ success:false, message:'Google Sign-In is not configured on this server.' });

  try {
    const ticket  = await gClient.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    if (!email || !isValidEmail(email))
      return res.status(400).json({ success:false, message:'Could not retrieve a valid email from Google.' });

    let user = await User.findOne({ $or: [{ googleId }, { email: email.toLowerCase() }] });
    if (user) {
      if (!user.googleId) { user.googleId = googleId; user.avatar = picture; }
      user.lastLogin = new Date();
      await user.save();
    } else {
      user = await User.create({ name, email: email.toLowerCase(), googleId, avatar: picture, isVerified: true });
      try { await sendWelcomeEmail(user); } catch(e) {}
    }
    respond(res, user);
  } catch (err) {
    console.error('Google auth error:', err.message);
    res.status(401).json({ success:false, message:'Google authentication failed. Please try again.' });
  }
});

// ── GET ME ────────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  res.json({ success:true, user: req.user.toSafeObject() });
});

// ── UPDATE PROFILE ────────────────────────────────────────
router.put('/me', protect, async (req, res) => {
  const { name, phone } = req.body;
  const errs = [];
  if (name  && !name.trim())    errs.push({ field:'name',  msg:'Name cannot be empty' });
  if (phone && !isValidPhone(phone)) errs.push({ field:'phone', msg:'Invalid Indian mobile number' });
  if (errs.length) return res.status(400).json({ success:false, errors: errs });

  try {
    const updates = {};
    if (name)  updates.name  = name.trim();
    if (phone) updates.phone = normalisePhone(phone);
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new:true });
    res.json({ success:true, user: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ success:false, message:'Failed to update profile' });
  }
});

// ── CHANGE PASSWORD ───────────────────────────────────────
router.put('/change-password', protect, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const pwErrs = validatePassword(newPassword);
  if (pwErrs.length) return res.status(400).json({ success:false, errors: pwErrs.map(msg=>({ field:'newPassword', msg })) });

  try {
    const user = await User.findById(req.user._id).select('+password');
    if (user.password) {
      if (!currentPassword)
        return res.status(400).json({ success:false, errors:[{ field:'currentPassword', msg:'Current password is required' }] });
      const valid = await user.comparePassword(currentPassword);
      if (!valid) return res.status(401).json({ success:false, errors:[{ field:'currentPassword', msg:'Current password is incorrect' }] });
    }
    user.password = newPassword;
    await user.save();
    res.json({ success:true, message:'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ success:false, message:'Failed to update password' });
  }
});

// ── FORGOT PASSWORD ───────────────────────────────────────
router.post('/forgot-password', async (req, res) => {
  const SAFE = 'If an account with that email exists, a reset link has been sent.';
  const { identifier } = req.body;

  const credErrs = validateCredential(identifier);
  if (credErrs.length) return res.status(400).json({ success:false, errors:[{ field:'identifier', msg:credErrs[0] }] });

  try {
    const PasswordReset = require('../models/PasswordReset');
    const id = identifier.trim();
    const looksLikePhone = /^\+?[\d\s\-().]+$/.test(id);
    const user = await User.findOne(looksLikePhone ? { phone: normalisePhone(id) } : { email: id.toLowerCase() });

    if (!user || !user.email) return res.json({ success:true, message: SAFE });

    await PasswordReset.deleteMany({ userId: user._id });
    const rawToken = PasswordReset.generateToken();
    await PasswordReset.create({ userId: user._id, token: rawToken, expiresAt: new Date(Date.now() + 60*60*1000) });

    const resetUrl = `${process.env.CLIENT_URL||'http://localhost:3000'}/reset-password?token=${rawToken}`;
    const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
      <div style="background:#0f1623;padding:20px 24px"><div style="color:#29A9E1;font-size:18px;font-weight:bold">🔥 V K ENGINEERING</div></div>
      <div style="padding:28px;background:#fff">
        <h2 style="color:#111;margin:0 0 12px">Reset Your Password</h2>
        <p style="color:#555;line-height:1.6">Hello ${user.name},<br>Click the button below to reset your password. This link expires in <strong>1 hour</strong>.</p>
        <div style="text-align:center;margin:24px 0">
          <a href="${resetUrl}" style="background:#29A9E1;color:#fff;padding:12px 28px;text-decoration:none;border-radius:4px;font-weight:bold;font-size:14px;display:inline-block">Reset Password →</a>
        </div>
        <p style="color:#888;font-size:12px">If you didn't request this, ignore this email.</p>
        <p style="color:#aaa;font-size:11px;word-break:break-all">Link: ${resetUrl}</p>
      </div>
    </div>`;

    await sendEmail('Reset Your VKE Portal Password', html, user.email);
    res.json({ success:true, message: SAFE });
  } catch (err) {
    console.error('Forgot password error:', err.message);
    res.json({ success:true, message: SAFE });
  }
});

// ── RESET PASSWORD ────────────────────────────────────────
router.post('/reset-password', async (req, res) => {
  const { token, password } = req.body;
  if (!token) return res.status(400).json({ success:false, message:'Reset token is required' });

  const pwErrs = validatePassword(password);
  if (pwErrs.length) return res.status(400).json({ success:false, errors: pwErrs.map(msg=>({ field:'password', msg })) });

  try {
    const PasswordReset = require('../models/PasswordReset');
    const reset = await PasswordReset.findOne({ token, used:false, expiresAt:{ $gt:new Date() } });
    if (!reset) return res.status(400).json({ success:false, message:'Reset link is invalid or has expired.' });

    const user = await User.findById(reset.userId);
    if (!user) return res.status(404).json({ success:false, message:'User not found' });

    user.password = password;
    await user.save();
    reset.used = true;
    await reset.save();

    res.json({ success:true, message:'Password reset successfully. You can now log in.' });
  } catch (err) {
    res.status(500).json({ success:false, message:'Failed to reset password' });
  }
});

// ── VERIFY RESET TOKEN ────────────────────────────────────
router.get('/reset-password/verify', async (req, res) => {
  try {
    const PasswordReset = require('../models/PasswordReset');
    const reset = await PasswordReset.findOne({ token:req.query.token, used:false, expiresAt:{ $gt:new Date() } });
    res.json({ success:true, valid:!!reset });
  } catch(err) { res.json({ success:true, valid:false }); }
});


// ── UPLOAD PROFILE PHOTO ──────────────────────────────────
router.post('/me/photo', protect, async (req, res) => {
  try {
    const { photoData } = req.body; // base64 data URL
    if (!photoData) return res.status(400).json({ success: false, message: 'Photo data required' });
    // Validate it's an image
    if (!photoData.startsWith('data:image/')) 
      return res.status(400).json({ success: false, message: 'Invalid image format' });
    // Rough size check — base64 ~1.33x actual size, limit to ~2MB actual
    if (photoData.length > 2800000) 
      return res.status(400).json({ success: false, message: 'Image too large. Please use an image under 2MB.' });
    const user = await User.findByIdAndUpdate(req.user._id, { avatar: photoData }, { new: true });
    res.json({ success: true, user: user.toSafeObject() });
  } catch(err) {
    res.status(500).json({ success: false, message: 'Failed to upload photo' });
  }
});

module.exports = router;
