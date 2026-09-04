const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Service = require('../models/Service');
const { protect, adminOnly } = require('../middleware/auth');

// Public: get all active services
router.get('/', async (req, res) => {
  try {
    const services = await Service.find({ isActive: true }).sort('order no');
    res.json({ success:true, data: services });
  } catch(err) {
    res.status(500).json({ success:false, message:'Failed to fetch services' });
  }
});

// ── Admin CRUD ────────────────────────────────────────────
router.post('/', protect, adminOnly, [
  body('title').trim().notEmpty().withMessage('Title required'),
  body('summary').trim().notEmpty().withMessage('Summary required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success:false, errors: errors.array() });
  try {
    const count = await Service.countDocuments();
    const service = await Service.create({ ...req.body, no: count + 1, order: count + 1 });
    res.status(201).json({ success:true, data: service });
  } catch(err) {
    res.status(500).json({ success:false, message:'Failed to create service' });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new:true, runValidators:true });
    if (!service) return res.status(404).json({ success:false, message:'Not found' });
    res.json({ success:true, data: service });
  } catch(err) {
    res.status(500).json({ success:false, message:'Failed to update service' });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Service.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success:true, message:'Service deleted' });
  } catch(err) {
    res.status(500).json({ success:false, message:'Failed to delete service' });
  }
});

// Reorder
router.put('/:id/order', protect, adminOnly, async (req, res) => {
  try {
    await Service.findByIdAndUpdate(req.params.id, { order: req.body.order });
    res.json({ success:true });
  } catch(err) {
    res.status(500).json({ success:false, message:'Failed to reorder' });
  }
});

module.exports = router;
