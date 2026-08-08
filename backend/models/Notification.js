const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipientRole: { type: String, enum: ['Citizen', 'Police', 'Hospital', 'Volunteer', 'Admin', 'All'] },
  recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Optional, if meant for a specific user
  title: { type: String, required: true },
  message: { type: String, required: true },
  incidentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident' },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number] } // Optional location for proximity alerts
  },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

notificationSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Notification', notificationSchema);
