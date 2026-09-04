const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  text:        { type: String, required: true },
  addedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  addedByName: String,
  isInternal:  { type: Boolean, default: true }, // false = visible to user
}, { timestamps: true });

const escalationSchema = new mongoose.Schema({
  reason:          { type: String, required: true },
  escalatedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  escalatedByName: String,
  escalatedAt:     { type: Date, default: Date.now },
  resolved:        { type: Boolean, default: false },
  resolvedAt:      Date,
  resolvedByName:  String,
});

const attachmentSchema = new mongoose.Schema({
  name:      { type: String, required: true },  // original filename
  data:      { type: String, required: true },  // base64 data URL
  mimeType:  { type: String, default: 'application/pdf' },
  size:      Number,           // bytes
  isQuotation: { type: Boolean, default: false }, // flagged by admin as quotation to send
  uploadedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  uploadedByName: String,
}, { timestamps: true });

const statusHistorySchema = new mongoose.Schema({
  from:       String,
  to:         { type: String, required: true },
  changedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  changedByName: String,
  note:       String,
}, { timestamps: true });

const enquirySchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  company:      { type: String, trim: true },
  phone:        { type: String, required: true, trim: true },
  email:        { type: String, required: true, lowercase: true, trim: true },
  location:     { type: String, required: true, trim: true },
  service:      { type: String, required: true },
  buildingType: { type: String },
  message:      { type: String, trim: true },

  submittedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

  status: {
    type: String,
    enum: ['new','viewed','in_progress','quoted','converted','closed','spam'],
    default: 'new',
  },
  priority:     { type: String, enum: ['low','medium','high','urgent'], default: 'medium' },
  assignedTo:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  assignedToName: String,

  notes:           [noteSchema],
  escalations:     [escalationSchema],
  attachments:     [attachmentSchema],
  statusHistory:   [statusHistorySchema],

  notifications: {
    emailSent:       { type: Boolean, default: false },
    smsSent:         { type: Boolean, default: false },
    whatsappSent:    { type: Boolean, default: false },
    // user notifications
    userEmailSent:   { type: Boolean, default: false },
    // quotation sent flag
    quotationSentAt: Date,
    errors:          [String],
  },

  source:     { type: String, default: 'website' },
  ipAddress:  String,
  userAgent:  String,

  firstViewedAt:   Date,
  firstResponseAt: Date,
  closedAt:        Date,
}, { timestamps: true });

enquirySchema.virtual('ageDays').get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000*60*60*24));
});
enquirySchema.virtual('isOverdue').get(function() {
  return !this.firstResponseAt && this.ageDays >= 2 && this.status === 'new';
});

enquirySchema.set('toObject', { virtuals: true });
enquirySchema.set('toJSON',   { virtuals: true });

module.exports = mongoose.model('Enquiry', enquirySchema);
