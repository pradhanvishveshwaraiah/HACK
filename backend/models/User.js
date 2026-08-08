const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['Citizen', 'Police', 'Hospital', 'Volunteer', 'Admin'], 
    default: 'Citizen' 
  },
  phone: { type: String },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] } // [longitude, latitude]
  },
  // Specific fields for different roles
  organizationName: { type: String }, // For Police/Hospital
  volunteerPoints: { type: Number, default: 0 }, // For Volunteers
  isAvailable: { type: Boolean, default: true }, // For Volunteers/Hospitals
}, { timestamps: true });

// Create a geospatial index for location-based queries
userSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('User', userSchema);
