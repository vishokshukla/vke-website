const express = require('express');
const router = express.Router();
const Project = require('../models/Project');

// Public: get all active projects
router.get('/', async (req, res) => {
  try {
    const { status, tag } = req.query;
    const filter = { isActive:true };
    if (status) filter.status = status;
    if (tag) filter.tags = tag;
    // Don't send full image data (base64) in list view - just count
    const projects = await Project.find(filter).sort('no').select('-images');
    res.json({ success:true, data: projects });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to fetch projects' }); }
});

// Public: single project with images
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, isActive:true });
    if (!project) return res.status(404).json({ success:false, message:'Project not found' });
    res.json({ success:true, data: project });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to fetch project' }); }
});

// Public: gallery images (showInGallery:true only)
router.get('/gallery/images', async (req, res) => {
  try {
    const projects = await Project.find({ isActive:true, 'images.0':{ $exists:true } }).select('name images');
    const imgs = [];
    projects.forEach(p => {
      p.images.filter(i => i.showInGallery).forEach(i => {
        imgs.push({ ...i.toObject(), projectName:p.name, projectId:p._id });
      });
    });
    res.json({ success:true, data: imgs });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to fetch gallery' }); }
});

module.exports = router;

// Public: featured projects for home page
router.get('/featured', async (req, res) => {
  try {
    const projects = await Project.find({ isActive: true, isFeatured: true }).sort('no').select('-images');
    res.json({ success: true, data: projects });
  } catch(err) { res.status(500).json({ success: false, message: 'Failed to fetch featured projects' }); }
});
