const express = require('express');
const router  = express.Router();
const Project = require('../models/Project');
const Image   = require('../models/Image');

// Public: all active projects (no images in list — fast)
router.get('/', async (req, res) => {
  try {
    const { status, tag } = req.query;
    const filter = { isActive: true };
    if (status) filter.status = status;
    if (tag)    filter.tags   = tag;
    const projects = await Project.find(filter).sort('no');
    res.json({ success: true, data: projects });
  } catch(err) { res.status(500).json({ success: false, message: 'Failed to fetch projects' }); }
});

// Public: featured projects for home page
router.get('/featured', async (req, res) => {
  try {
    const projects = await Project.find({ isActive: true, isFeatured: true }).sort('no');
    // Attach logo image for each featured project
    const withLogos = await Promise.all(projects.map(async p => {
      const logo = await Image.findOne({ projectId: p._id, isProjectLogo: true, isActive: true }).select('_id');
      return { ...p.toObject(), logoImageId: logo?._id || null };
    }));
    res.json({ success: true, data: withLogos });
  } catch(err) { res.status(500).json({ success: false, message: 'Failed to fetch featured' }); }
});

// Public: single project with image metadata (not base64)
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, isActive: true });
    if (!project) return res.status(404).json({ success: false, message: 'Not found' });
    // Fetch image list for this project (no base64 — client fetches individually)
    const images = await Image.find({ projectId: req.params.id, isActive: true })
      .sort({ isProjectLogo: -1, order: 1 })
      .select('-data');
    res.json({ success: true, data: { ...project.toObject(), images } });
  } catch(err) { res.status(500).json({ success: false, message: 'Failed to fetch project' }); }
});

module.exports = router;
