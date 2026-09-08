const mongoose = require('mongoose');

// Dedicated images collection — all images stored here regardless of source
// Referenced by projectId, enquiryId, userId, or standalone (galleryOnly)
const imageSchema = new mongoose.Schema({
  // The actual image data
  data:      { type: String, required: true },  // base64 data URL
  mimeType:  { type: String, default: 'image/jpeg' },
  sizeBytes: { type: Number, default: 0 },
  width:     { type: Number, default: 0 },
  height:    { type: Number, default: 0 },

  // Metadata
  caption:    { type: String, default: '' },
  category:   { type: String, default: 'general' },
  order:      { type: Number, default: 0 },

  // Source reference (only one will be set)
  source:     { type: String, enum: ['project','gallery','avatar','attachment'], required: true },
  projectId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null },
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User',    default: null },

  // Gallery flags
  showInGallery: { type: Boolean, default: true },
  isProjectLogo: { type: Boolean, default: false },

  // Who uploaded
  uploadedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  uploadedByName: { type: String, default: '' },

  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Indexes for fast lookups
imageSchema.index({ source: 1, projectId: 1 });
imageSchema.index({ source: 1, showInGallery: 1, isActive: 1 });
imageSchema.index({ userId: 1, source: 1 });

module.exports = mongoose.model('Image', imageSchema);
