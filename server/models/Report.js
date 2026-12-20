const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: {
      type: String,
      enum: ['poor lighting', 'road closure', 'harassment', 'theft', 'other'],
      default: 'other',
    },
    safetyLevel: { type: String, enum: ['safe', 'moderate', 'unsafe'], required: true },
    timeOfDay: { type: String, enum: ['day', 'night'], required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);