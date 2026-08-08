const mongoose = require('mongoose');

const shelterSchema = new mongoose.Schema({
  name: { type: String, required: true },
  capacity: { type: Number, required: true },
  currentOccupancy: { type: Number, default: 0 },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }
  },
  managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  contactNumber: { type: String },
  facilities: [{ type: String }], // e.g. "Food", "Medical", "Power"
  status: { type: String, enum: ['Open', 'Full', 'Closed'], default: 'Open' }
}, { timestamps: true });

shelterSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Shelter', shelterSchema);
