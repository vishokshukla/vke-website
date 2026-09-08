// Central image management route
// All image CRUD goes through here — projects, gallery, avatars
const express = require('express');
const router  = express.Router();
const Image   = require('../models/Image');
const Project = require('../models/Project');
const User    = require('../models/User');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');

// ── Helper: compress base64 size check ───────────────────────
function getBase64SizeBytes(dataUrl) {
  const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
  return Math.round((base64.length * 3) / 4);
}

// ════════════════════════════════════════════════════════════
// PROJECT IMAGES
// ════════════════════════════════════════════════════════════

// GET all images for a project (public)
router.get('/project/:projectId', async (req, res) => {
  try {
    const images = await Image.find({
      source: 'project',
      projectId: req.params.projectId,
      isActive: true,
    }).sort({ order: 1, createdAt: 1 }).select('-data'); // exclude data for list
    res.json({ success: true, data: images });
  } catch(err) { res.status(500).json({ success: false, message: 'Failed to fetch images' }); }
});

// GET single image data (by id) — returns full base64
router.get('/:id/data', async (req, res) => {
  try {
    const img = await Image.findById(req.params.id).select('data mimeType');
    if (!img) return res.status(404).json({ success: false, message: 'Image not found' });
    res.json({ success: true, data: { _id: img._id, data: img.data, mimeType: img.mimeType } });
  } catch(err) { res.status(500).json({ success: false, message: 'Failed to fetch image' }); }
});

// POST upload image to project (admin only)
router.post('/project/:projectId', protect, adminOnly, async (req, res) => {
  try {
    const { data, caption, isProjectLogo, showInGallery, mimeType, order } = req.body;
    if (!data) return res.status(400).json({ success: false, message: 'Image data required' });

    // Verify project exists
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

    const sizeBytes = getBase64SizeBytes(data);
    if (sizeBytes > 5 * 1024 * 1024)
      return res.status(413).json({ success: false, message: 'Image too large. Max 5MB after compression.' });

    // If setting as logo, unset any existing logo for this project
    if (isProjectLogo) {
      await Image.updateMany(
        { projectId: req.params.projectId, isProjectLogo: true },
        { isProjectLogo: false }
      );
    }

    const img = await Image.create({
      data, caption: caption || '', mimeType: mimeType || 'image/jpeg',
      sizeBytes, source: 'project',
      projectId: req.params.projectId,
      showInGallery: showInGallery !== false,
      isProjectLogo: !!isProjectLogo,
      order: order || 0,
      uploadedBy: req.user._id,
      uploadedByName: req.user.name,
    });

    // Return without data field for performance
    const { data: _d, ...safeImg } = img.toObject();
    res.status(201).json({ success: true, data: { ...safeImg, _id: img._id } });
  } catch(err) {
    console.error('Project image upload error:', err.message);
    res.status(500).json({ success: false, message: 'Upload failed' });
  }
});

// PUT update image metadata (admin only)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { caption, category, order, showInGallery, isProjectLogo, isActive } = req.body;
    const updates = {};
    if (caption      !== undefined) updates.caption      = caption;
    if (category     !== undefined) updates.category     = category;
    if (order        !== undefined) updates.order        = order;
    if (showInGallery!== undefined) updates.showInGallery= showInGallery;
    if (isActive     !== undefined) updates.isActive     = isActive;

    // If setting as logo, unset other logos for same project first
    if (isProjectLogo === true) {
      const img = await Image.findById(req.params.id);
      if (img?.projectId) {
        await Image.updateMany({ projectId: img.projectId, isProjectLogo: true }, { isProjectLogo: false });
      }
      updates.isProjectLogo = true;
    } else if (isProjectLogo === false) {
      updates.isProjectLogo = false;
    }

    const img = await Image.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-data');
    if (!img) return res.status(404).json({ success: false, message: 'Image not found' });
    res.json({ success: true, data: img });
  } catch(err) { res.status(500).json({ success: false, message: 'Failed to update' }); }
});

// DELETE image (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Image.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Image deleted' });
  } catch(err) { res.status(500).json({ success: false, message: 'Failed to delete' }); }
});

// ════════════════════════════════════════════════════════════
// STANDALONE GALLERY IMAGES
// ════════════════════════════════════════════════════════════

// POST upload standalone gallery image (admin only)
router.post('/gallery', protect, adminOnly, async (req, res) => {
  try {
    const { data, caption, category, order, mimeType } = req.body;
    if (!data) return res.status(400).json({ success: false, message: 'Image data required' });

    const sizeBytes = getBase64SizeBytes(data);
    if (sizeBytes > 5 * 1024 * 1024)
      return res.status(413).json({ success: false, message: 'Image too large. Max 5MB.' });

    const img = await Image.create({
      data, caption: caption || '', mimeType: mimeType || 'image/jpeg',
      sizeBytes, source: 'gallery',
      category: category || 'general',
      showInGallery: true,
      order: order || 0,
      uploadedBy: req.user._id,
      uploadedByName: req.user.name,
    });

    const { data: _d, ...safeImg } = img.toObject();
    res.status(201).json({ success: true, data: { ...safeImg, _id: img._id } });
  } catch(err) {
    console.error('Gallery upload error:', err.message);
    res.status(500).json({ success: false, message: 'Upload failed' });
  }
});

// POST bulk gallery upload
router.post('/gallery/bulk', protect, adminOnly, async (req, res) => {
  try {
    const { images } = req.body;
    if (!Array.isArray(images) || images.length === 0)
      return res.status(400).json({ success: false, message: 'No images provided' });

    const docs = images.map((img, i) => ({
      data: img.data, caption: img.caption || '',
      mimeType: img.mimeType || 'image/jpeg',
      sizeBytes: getBase64SizeBytes(img.data),
      source: 'gallery', category: img.category || 'general',
      showInGallery: true, order: i,
      uploadedBy: req.user._id, uploadedByName: req.user.name,
    }));

    const saved = await Image.insertMany(docs);
    res.status(201).json({ success: true, count: saved.length });
  } catch(err) {
    res.status(500).json({ success: false, message: 'Bulk upload failed' });
  }
});

// GET all standalone gallery images (admin management)
router.get('/gallery/admin', protect, adminOnly, async (req, res) => {
  try {
    const images = await Image.find({ source: 'gallery', isActive: true })
      .sort({ order: 1, createdAt: -1 })
      .select('-data'); // never send base64 in list views
    res.json({ success: true, data: images });
  } catch(err) { res.status(500).json({ success: false, message: 'Failed to fetch' }); }
});

// ════════════════════════════════════════════════════════════
// USER AVATAR
// ════════════════════════════════════════════════════════════

// POST upload user avatar
router.post('/avatar', protect, async (req, res) => {
  try {
    const { data, mimeType } = req.body;
    if (!data) return res.status(400).json({ success: false, message: 'Image data required' });
    if (!data.startsWith('data:image/'))
      return res.status(400).json({ success: false, message: 'Invalid image format' });

    const sizeBytes = getBase64SizeBytes(data);
    if (sizeBytes > 2 * 1024 * 1024)
      return res.status(413).json({ success: false, message: 'Photo too large. Max 2MB.' });

    // Delete old avatar
    await Image.deleteMany({ source: 'avatar', userId: req.user._id });

    const img = await Image.create({
      data, mimeType: mimeType || 'image/jpeg',
      sizeBytes, source: 'avatar',
      userId: req.user._id,
      showInGallery: false,
      uploadedBy: req.user._id,
      uploadedByName: req.user.name,
    });

    // Store image _id reference on user (not the base64)
    await User.findByIdAndUpdate(req.user._id, { avatarImageId: img._id });

    res.json({ success: true, imageId: img._id, message: 'Avatar uploaded' });
  } catch(err) {
    res.status(500).json({ success: false, message: 'Avatar upload failed' });
  }
});

// GET user avatar by userId (public)
router.get('/avatar/:userId', async (req, res) => {
  try {
    const img = await Image.findOne({ source: 'avatar', userId: req.params.userId, isActive: true })
      .select('data mimeType');
    if (!img) return res.status(404).json({ success: false, message: 'No avatar' });
    res.json({ success: true, data: { data: img.data, mimeType: img.mimeType } });
  } catch(err) { res.status(500).json({ success: false, message: 'Failed' }); }
});

module.exports = router;
