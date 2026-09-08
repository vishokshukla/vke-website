const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  no:          { type: Number, required: true },
  name:        { type: String, required: true, trim: true },
  location:    { type: String, required: true, trim: true },
  mapLink:     { type: String, default: '' },
  system:      { type: String, required: true, trim: true },
  tags:        [{ type: String }],
  status:      { type: String, enum: ['completed','ongoing','upcoming'], default: 'completed' },
  year:        Number,
  client:      { type: String, default: '' },
  value:       { type: String, default: '' },
  description: { type: String, default: '' },
  isFeatured:  { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
  // Images are stored in the Image collection, referenced by projectId
  // No embedded images here — keeps documents small
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
