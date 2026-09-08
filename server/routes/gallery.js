const express = require('express');
const router  = express.Router();
const Image   = require('../models/Image');

// PUBLIC: all gallery images (standalone + project images marked showInGallery)
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = { isActive: true, showInGallery: true, source: { $in: ['gallery', 'project'] } };
    if (category && category !== 'all') filter.category = category;

    // Fetch images without base64 data for the list
    const images = await Image.find(filter)
      .sort({ order: 1, createdAt: -1 })
      .select('-data')
      .populate('projectId', 'name');

    // Build response with projectName for project images
    const result = images.map(img => {
      const o = img.toObject();
      if (o.projectId && o.projectId.name) {
        o.projectName = o.projectId.name;
        o.projectId   = o.projectId._id;
      }
      return o;
    });

    const allCategories = await Image.distinct('category', {
      isActive: true, showInGallery: true, source: { $in: ['gallery','project'] }
    });
    const categories = ['all', ...allCategories.filter(Boolean)];

    res.json({ success: true, data: result, categories });
  } catch(err) {
    res.status(500).json({ success: false, message: 'Failed to fetch gallery' });
  }
});

// PUBLIC: single image data (returns base64 for display)
router.get('/:id', async (req, res) => {
  try {
    const img = await Image.findById(req.params.id).select('data mimeType caption');
    if (!img) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: img });
  } catch(err) {
    res.status(500).json({ success: false, message: 'Failed' });
  }
});

module.exports = router;
