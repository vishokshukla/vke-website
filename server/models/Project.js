const mongoose = require('mongoose');

const projectImageSchema = new mongoose.Schema({
  url:       { type: String, required: true },   // base64 data URL or hosted URL
  caption:   { type: String, default: '' },
  isLogo:    { type: Boolean, default: false },   // project logo image
  showInGallery: { type: Boolean, default: true },// false = project-only, not in gallery
}, { timestamps: true });

const projectSchema = new mongoose.Schema({
  no:          { type: Number, required: true },
  name:        { type: String, required: true, trim: true },
  location:    { type: String, required: true, trim: true },
  mapLink:     { type: String, default: '' },     // Google Maps URL
  system:      { type: String, required: true, trim: true },
  tags:        [{ type: String }],
  status:      { type: String, enum: ['completed','ongoing','upcoming'], default: 'completed' },
  year:        Number,
  client:      { type: String, default: '' },
  value:       { type: String, default: '' },     // project value/contract amount
  description: { type: String, default: '' },     // detailed description
  images:      [projectImageSchema],
  isActive:    { type: Boolean, default: true },
  isFeatured:  { type: Boolean, default: false }, // show on home page
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
