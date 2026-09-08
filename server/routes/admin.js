const express    = require('express');
const router     = express.Router();
const { body, validationResult } = require('express-validator');
const Settings   = require('../models/Settings');
const User       = require('../models/User');
const Project    = require('../models/Project');
const Image      = require('../models/Image');
const Staff      = require('../models/Staff');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

// ── SETTINGS ──────────────────────────────────────────────
router.get('/settings', async (req, res) => {
  try {
    const settings = await Settings.find().sort('group').lean();
    res.json({ success:true, data: settings.map(s => ({ ...s, value: s.sensitive && s.value ? '••••••••' : s.value })) });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to fetch settings' }); }
});

router.put('/settings/:key', [body('value').exists()], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success:false, errors: errors.array() });
  try {
    const { value, group, label, sensitive } = req.body;
    const setting = await Settings.findOneAndUpdate(
      { key: req.params.key },
      { key:req.params.key, value, group:group||'general', label, sensitive:!!sensitive, updatedBy:req.user._id },
      { upsert:true, new:true }
    );
    res.json({ success:true, data: setting });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to save setting' }); }
});

router.post('/settings/bulk', async (req, res) => {
  try {
    const { settings } = req.body;
    if (!Array.isArray(settings)) return res.status(400).json({ success:false, message:'settings must be array' });
    const ops = settings.map(s => ({
      updateOne: { filter:{ key:s.key }, update:{ ...s, updatedBy:req.user._id }, upsert:true }
    }));
    await Settings.bulkWrite(ops);
    res.json({ success:true, message:'Settings saved' });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to save settings' }); }
});

// ── USERS ─────────────────────────────────────────────────
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt:-1 }).select('-password');
    res.json({ success:true, data: users });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to fetch users' }); }
});

router.put('/users/:id', async (req, res) => {
  try {
    const { role, isActive, name } = req.body;
    const updates = {};
    if (role !== undefined)     updates.role     = role;
    if (isActive !== undefined) updates.isActive = isActive;
    if (name)                   updates.name     = name;
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new:true }).select('-password');
    if (!user) return res.status(404).json({ success:false, message:'User not found' });
    res.json({ success:true, data: user });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to update user' }); }
});

router.delete('/users/:id', async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ success:false, message:"Can't delete yourself" });
    await User.findByIdAndDelete(req.params.id);
    // Clean up avatar images
    await Image.deleteMany({ source:'avatar', userId: req.params.id });
    res.json({ success:true, message:'User deleted' });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to delete user' }); }
});

// ── PROJECTS ──────────────────────────────────────────────
router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find({ isActive:true }).sort('no');
    // Attach image count for each project
    const withCounts = await Promise.all(projects.map(async p => {
      const imageCount = await Image.countDocuments({ projectId: p._id, isActive: true });
      return { ...p.toObject(), imageCount };
    }));
    res.json({ success:true, data: withCounts });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to fetch projects' }); }
});

router.post('/projects', [
  body('name').trim().notEmpty(),
  body('location').trim().notEmpty(),
  body('system').trim().notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success:false, errors: errors.array() });
  try {
    const count = await Project.countDocuments();
    const project = await Project.create({ ...req.body, no: req.body.no || count+1 });
    res.status(201).json({ success:true, data: project });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to create project' }); }
});

router.put('/projects/:id', async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new:true, runValidators:true });
    if (!project) return res.status(404).json({ success:false, message:'Not found' });
    res.json({ success:true, data: project });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to update project' }); }
});

router.delete('/projects/:id', async (req, res) => {
  try {
    await Project.findByIdAndUpdate(req.params.id, { isActive:false });
    // Soft-delete associated images too
    await Image.updateMany({ projectId: req.params.id }, { isActive: false });
    res.json({ success:true, message:'Project deleted' });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to delete project' }); }
});

// Toggle featured
router.put('/projects/:id/feature', async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id, { isFeatured: !!req.body.isFeatured }, { new:true }
    );
    if (!project) return res.status(404).json({ success:false, message:'Not found' });
    res.json({ success:true, data: project });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to update' }); }
});

// Get project images (metadata only, no base64)
router.get('/projects/:id/images', async (req, res) => {
  try {
    const images = await Image.find({ projectId: req.params.id, isActive: true })
      .sort({ isProjectLogo: -1, order: 1 })
      .select('-data');
    res.json({ success:true, data: images });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to fetch images' }); }
});

// ── STAFF ─────────────────────────────────────────────────
router.get('/staff', async (req, res) => {
  try {
    const staff = await Staff.find({ isActive:true }).sort('order');
    res.json({ success:true, data: staff });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to fetch staff' }); }
});

router.post('/staff', [body('role').trim().notEmpty(), body('quantity').isInt({ min:0 })], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success:false, errors: errors.array() });
  try {
    const count = await Staff.countDocuments();
    const s = await Staff.create({ ...req.body, order: count+1 });
    res.status(201).json({ success:true, data: s });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to create staff entry' }); }
});

router.put('/staff/:id', async (req, res) => {
  try {
    const s = await Staff.findByIdAndUpdate(req.params.id, req.body, { new:true });
    if (!s) return res.status(404).json({ success:false, message:'Not found' });
    res.json({ success:true, data: s });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to update' }); }
});

router.delete('/staff/:id', async (req, res) => {
  try {
    await Staff.findByIdAndUpdate(req.params.id, { isActive:false });
    res.json({ success:true, message:'Staff entry deleted' });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to delete' }); }
});

// ── GALLERY ADMIN ─────────────────────────────────────────
router.get('/gallery', async (req, res) => {
  try {
    const images = await Image.find({ source:'gallery', isActive:true })
      .sort({ order:1, createdAt:-1 })
      .select('-data');
    res.json({ success:true, data: images });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to fetch gallery' }); }
});

module.exports = router;
