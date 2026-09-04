const express = require('express');
const router = express.Router();
const AppLog = require('../models/AppLog');
const { protect, adminOnly } = require('../middleware/auth');

// All log routes are admin-only
router.use(protect, adminOnly);

// GET /api/logs — paginated logs with filters
router.get('/', async (req, res) => {
  try {
    const { level, category, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (level)    filter.level    = level;
    if (category) filter.category = category;

    const [logs, total] = await Promise.all([
      AppLog.find(filter).sort({ createdAt: -1 }).skip((page-1)*limit).limit(parseInt(limit)),
      AppLog.countDocuments(filter),
    ]);
    res.json({ success:true, data:logs, total, page:parseInt(page), pages: Math.ceil(total/limit) });
  } catch(err) {
    res.status(500).json({ success:false, message:'Failed to fetch logs' });
  }
});

// GET /api/logs/stats — summary counts
router.get('/stats', async (req, res) => {
  try {
    const since24h = new Date(Date.now() - 24*60*60*1000);
    const [byLevel, byCategory, recent24h] = await Promise.all([
      AppLog.aggregate([{ $group: { _id: '$level', count: { $sum: 1 } } }]),
      AppLog.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      AppLog.countDocuments({ createdAt: { $gte: since24h } }),
    ]);
    res.json({ success:true, data: { byLevel, byCategory, recent24h, total: await AppLog.countDocuments() } });
  } catch(err) {
    res.status(500).json({ success:false, message:'Failed to get log stats' });
  }
});

// DELETE /api/logs — clear all logs
router.delete('/', async (req, res) => {
  try {
    await AppLog.deleteMany({});
    res.json({ success:true, message:'All logs cleared' });
  } catch(err) {
    res.status(500).json({ success:false, message:'Failed to clear logs' });
  }
});

module.exports = router;
