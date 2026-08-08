const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  citizenId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  description: { type: String },
  media: [{ type: String }], // Array of file paths/URLs
  
  // Gemini AI Analysis Data
  aiAnalysis: {
    disaster: { type: String, default: 'General Emergency' },
    severity: { type: String, enum: ['Low', 'Moderate', 'High', 'Critical'], default: 'Moderate' },
    medical: { type: Boolean, default: false },
    elderly: { type: Boolean, default: false },
    child: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    priority: { type: Number, default: 3 } // 1 (Highest) to 5 (Lowest)
  },

  status: { 
    type: String, 
    enum: ['Pending', 'Assigned', 'In Progress', 'Resolved', 'False Alarm'], 
    default: 'Pending' 
  },
  
  assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Police, Volunteer, Hospital
  
}, { timestamps: true });

incidentSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Incident', incidentSchema);
