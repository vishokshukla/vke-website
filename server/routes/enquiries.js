const express = require('express');
const router  = express.Router();
const { body, validationResult, query } = require('express-validator');
const rateLimit = require('express-rate-limit');
const Enquiry  = require('../models/Enquiry');
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const { notifyNewEnquiry, notifyStatusChange, sendQuotationToUser, notifyEscalation } = require('../utils/notify');
const { isValidPhone, isValidEmail, normalisePhone } = require('../utils/validate');

// 5 submissions per IP per hour
const submitLimiter = rateLimit({
  windowMs: 60*60*1000, max:5,
  message:{ success:false, message:'Too many submissions. Please try again in an hour.' },
  standardHeaders:true, legacyHeaders:false,
});

// ── PUBLIC: Submit enquiry ─────────────────────────────────
router.post('/', submitLimiter, optionalAuth, async (req, res) => {
  const { name, phone, email, location, service, buildingType, company, message } = req.body;

  // Validate
  const errs = [];
  if (!name?.trim())     errs.push({ field:'name',     msg:'Name is required' });
  if (!phone?.trim())    errs.push({ field:'phone',    msg:'Phone is required' });
  else if (!isValidPhone(phone)) errs.push({ field:'phone', msg:'Invalid Indian mobile number (10 digits, starts 6-9)' });
  if (!email?.trim())    errs.push({ field:'email',    msg:'Email is required' });
  else if (!isValidEmail(email)) errs.push({ field:'email', msg:'Invalid email address' });
  if (!location?.trim()) errs.push({ field:'location', msg:'Location is required' });
  if (!service?.trim())  errs.push({ field:'service',  msg:'Please select a service' });
  if (errs.length) return res.status(400).json({ success:false, errors:errs });

  try {
    const enquiry = await Enquiry.create({
      name: name.trim(), company:company?.trim(), phone: normalisePhone(phone),
      email: email.toLowerCase().trim(), location: location.trim(),
      service, buildingType, message: message?.trim(),
      submittedBy: req.user?._id || null,
      source: 'website', ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      statusHistory:[{ to:'new', changedByName:'System', note:'Enquiry submitted' }],
    });

    // Await notifications before responding (Vercel requirement)
    const notifResult = await notifyNewEnquiry(enquiry);
    enquiry.notifications = { ...enquiry.notifications, ...notifResult };
    await enquiry.save();

    res.status(201).json({
      success: true,
      message: 'Enquiry received. We will contact you within 24 hours.',
      enquiryId: enquiry._id,
    });
  } catch (err) {
    console.error('Enquiry submit error:', err);
    res.status(500).json({ success:false, message:'Failed to submit enquiry. Please try again.' });
  }
});

// ── USER PORTAL: My enquiries ──────────────────────────────
router.get('/my', protect, async (req, res) => {
  try {
    const enquiries = await Enquiry.find({ submittedBy: req.user._id })
      .sort({ createdAt:-1 })
      .select('-notifications.errors -userAgent -ipAddress');
    res.json({ success:true, data: enquiries });
  } catch (err) {
    res.status(500).json({ success:false, message:'Failed to fetch enquiries' });
  }
});

// ── USER PORTAL: Escalate ─────────────────────────────────
router.post('/:id/escalate', protect, [
  body('reason').trim().isLength({ min:10 }).withMessage('Please provide a detailed reason (min 10 characters)'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success:false, errors: errors.array() });

  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) return res.status(404).json({ success:false, message:'Enquiry not found' });

    if (enquiry.submittedBy?.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success:false, message:'Not authorized' });

    const recent = enquiry.escalations.find(e => !e.resolved && (Date.now()-e.escalatedAt) < 24*60*60*1000);
    if (recent) return res.status(429).json({ success:false, message:'An escalation is already pending. Please wait 24 hours before escalating again.' });

    enquiry.escalations.push({ reason:req.body.reason, escalatedBy:req.user._id, escalatedByName:req.user.name });
    enquiry.priority = 'urgent';
    await enquiry.save();
    await notifyEscalation(enquiry, req.body.reason, req.user.name);

    res.json({ success:true, message:'Escalation raised. Our team will contact you urgently.' });
  } catch (err) {
    res.status(500).json({ success:false, message:'Failed to escalate' });
  }
});

// ══════════════════════════════════════════════════════════
// ADMIN ROUTES
// ══════════════════════════════════════════════════════════

// Stats
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [total, byStatus, byPriority, recentToday] = await Promise.all([
      Enquiry.countDocuments(),
      Enquiry.aggregate([{ $group:{ _id:'$status', count:{ $sum:1 } } }]),
      Enquiry.aggregate([{ $group:{ _id:'$priority', count:{ $sum:1 } } }]),
      Enquiry.countDocuments({ createdAt:{ $gte:new Date(new Date().setHours(0,0,0,0)) } }),
    ]);
    res.json({ success:true, data:{ total, byStatus, byPriority, recentToday } });
  } catch (err) { res.status(500).json({ success:false, message:'Failed to get stats' }); }
});

// List all (admin)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip  = (page-1)*limit;
    const filter = {};
    if (req.query.status)   filter.status   = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.search) {
      const q = req.query.search;
      filter.$or = [{ name:{$regex:q,$options:'i'} },{ phone:{$regex:q,$options:'i'} },{ email:{$regex:q,$options:'i'} },{ location:{$regex:q,$options:'i'} },{ service:{$regex:q,$options:'i'} }];
    }
    const [enquiries, total] = await Promise.all([
      Enquiry.find(filter).sort({ createdAt:-1 }).skip(skip).limit(limit)
        .populate('submittedBy','name email phone').populate('assignedTo','name'),
      Enquiry.countDocuments(filter),
    ]);
    res.json({ success:true, data:enquiries, pagination:{ page, limit, total, pages:Math.ceil(total/limit) } });
  } catch (err) { res.status(500).json({ success:false, message:'Failed to fetch enquiries' }); }
});

// Single (admin)
router.get('/:id', protect, adminOnly, async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .populate('submittedBy','name email phone')
      .populate('assignedTo','name email')
      .populate('notes.addedBy','name')
      .populate('escalations.escalatedBy','name');
    if (!enquiry) return res.status(404).json({ success:false, message:'Not found' });
    if (enquiry.status === 'new') { enquiry.status='viewed'; enquiry.firstViewedAt=new Date(); await enquiry.save(); }
    res.json({ success:true, data:enquiry });
  } catch (err) { res.status(500).json({ success:false, message:'Failed to fetch enquiry' }); }
});

// Update status/priority (admin) — triggers user notification
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { status, priority, assignedTo, assignedToName, adminNote } = req.body;
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) return res.status(404).json({ success:false, message:'Not found' });

    const prevStatus = enquiry.status;

    if (status && status !== prevStatus) {
      enquiry.statusHistory.push({ from:prevStatus, to:status, changedBy:req.user._id, changedByName:req.user.name, note:adminNote||'' });
      enquiry.status = status;
      if (!['new','viewed'].includes(status) && !enquiry.firstResponseAt) enquiry.firstResponseAt = new Date();
      if (['closed','converted'].includes(status)) enquiry.closedAt = new Date();
    }
    if (priority) enquiry.priority = priority;
    if (assignedTo !== undefined) { enquiry.assignedTo = assignedTo||null; enquiry.assignedToName = assignedToName||''; }

    await enquiry.save();

    // Notify user of status change (non-blocking)
    if (status && status !== prevStatus) {
      notifyStatusChange(enquiry, status, adminNote||'').catch(e => console.error('Status notify err:', e.message));
    }

    res.json({ success:true, data:enquiry });
  } catch (err) { res.status(500).json({ success:false, message:'Failed to update' }); }
});

// Add note
router.post('/:id/notes', protect, adminOnly, [
  body('text').trim().notEmpty().withMessage('Note text is required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success:false, errors:errors.array() });
  try {
    const { text, isInternal = true } = req.body;
    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { $push:{ notes:{ text, addedBy:req.user._id, addedByName:req.user.name, isInternal } } },
      { new:true }
    );
    res.json({ success:true, data:enquiry });
  } catch (err) { res.status(500).json({ success:false, message:'Failed to add note' }); }
});

// Upload attachment
router.post('/:id/attachments', protect, adminOnly, async (req, res) => {
  try {
    const { name, data, mimeType, size, isQuotation } = req.body;
    if (!name || !data) return res.status(400).json({ success:false, message:'File name and data are required' });

    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { $push:{ attachments:{ name, data, mimeType:mimeType||'application/pdf', size, isQuotation:!!isQuotation, uploadedBy:req.user._id, uploadedByName:req.user.name } } },
      { new:true }
    );
    res.json({ success:true, data:enquiry });
  } catch (err) { res.status(500).json({ success:false, message:'Failed to upload attachment' }); }
});

// Send quotation to user
router.post('/:id/send-quotation/:attachmentId', protect, adminOnly, async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) return res.status(404).json({ success:false, message:'Enquiry not found' });

    const attachment = enquiry.attachments.id(req.params.attachmentId);
    if (!attachment) return res.status(404).json({ success:false, message:'Attachment not found' });
    if (!enquiry.email) return res.status(400).json({ success:false, message:'User has no email address' });

    await sendQuotationToUser(enquiry, attachment);

    // Record that quotation was sent
    enquiry.notifications.quotationSentAt = new Date();
    await enquiry.save();

    res.json({ success:true, message:`Quotation "${attachment.name}" sent successfully to ${enquiry.email}. Admin notified.` });
  } catch (err) {
    console.error('Send quotation error:', err.message);
    res.status(500).json({ success:false, message: err.message || 'Failed to send quotation' });
  }
});

// Delete attachment
router.delete('/:id/attachments/:attId', protect, adminOnly, async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    enquiry?.attachments?.id(req.params.attId)?.deleteOne();
    await enquiry?.save();
    res.json({ success:true, data:enquiry });
  } catch (err) { res.status(500).json({ success:false, message:'Failed to delete attachment' }); }
});

// Resolve escalation
router.put('/:id/escalations/:eid/resolve', protect, adminOnly, async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    const esc = enquiry?.escalations?.id(req.params.eid);
    if (!esc) return res.status(404).json({ success:false, message:'Escalation not found' });
    esc.resolved = true; esc.resolvedAt = new Date(); esc.resolvedByName = req.user.name;
    await enquiry.save();
    res.json({ success:true, message:'Escalation resolved' });
  } catch(err) { res.status(500).json({ success:false, message:'Failed to resolve escalation' }); }
});

// Delete enquiry
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try { await Enquiry.findByIdAndDelete(req.params.id); res.json({ success:true, message:'Deleted' }); }
  catch (err) { res.status(500).json({ success:false, message:'Failed to delete' }); }
});

module.exports = router;
