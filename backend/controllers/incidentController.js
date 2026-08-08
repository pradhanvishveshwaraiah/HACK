const Incident = require('../models/Incident');
const Notification = require('../models/Notification');
const { analyzeEmergency } = require('../utils/gemini');

// Create new Incident (SOS)
exports.createIncident = async (req, res) => {
  try {
    const { coordinates, description } = req.body;
    let parsedCoords = [0, 0];
    if (typeof coordinates === 'string') {
        parsedCoords = JSON.parse(coordinates);
    } else {
        parsedCoords = coordinates;
    }

    const media = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

    // Analyze with Gemini
    let aiAnalysis = {};
    if (description) {
      aiAnalysis = await analyzeEmergency(description);
    }

    const newIncident = new Incident({
      citizenId: req.user.id,
      location: { type: 'Point', coordinates: parsedCoords },
      description,
      media,
      aiAnalysis
    });

    const savedIncident = await newIncident.save();

    // Populate citizen data for broadcast
    await savedIncident.populate('citizenId', 'name phone');

    // Create Notification
    const notification = new Notification({
      recipientRole: 'All', // We can target 'Police', 'Hospital' later based on AI
      title: `🚨 ${aiAnalysis.severity || 'Moderate'} ${aiAnalysis.disaster || 'Emergency'}`,
      message: description || 'SOS Requested',
      incidentId: savedIncident._id,
      location: { type: 'Point', coordinates: parsedCoords }
    });
    await notification.save();

    // Broadcast to relevant dashboards via Socket.io
    // Determine priority rooms
    const targetRooms = ['Police'];
    if (aiAnalysis.medical) targetRooms.push('Hospital');
    targetRooms.push('Volunteer');
    
    targetRooms.forEach(room => {
      req.io.to(room).emit('new_incident', savedIncident);
    });
    req.io.to('Admin').emit('new_incident', savedIncident);

    res.status(201).json(savedIncident);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

// Get all incidents (for Police/Admin dashboards)
exports.getAllIncidents = async (req, res) => {
  try {
    // Optionally filter by severity or status
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.severity) filter['aiAnalysis.severity'] = req.query.severity;

    const incidents = await Incident.find(filter)
      .populate('citizenId', 'name phone email')
      .populate('assignedTo', 'name role')
      .sort({ createdAt: -1 });
    res.status(200).json(incidents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Assign resource (Police/Volunteer taking the case)
exports.updateIncidentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, assignedTo } = req.body; // assignedTo can be a userId to push to the array

    const updateData = {};
    if (status) updateData.status = status;

    const incident = await Incident.findByIdAndUpdate(id, updateData, { new: true });
    
    if (assignedTo) {
      if (!incident.assignedTo.includes(assignedTo)) {
        incident.assignedTo.push(assignedTo);
        await incident.save();
      }
    }
    
    await incident.populate('assignedTo', 'name role');

    // Notify the citizen that help is on the way
    req.io.emit(`incident_update_${incident._id}`, incident); // Specific channel for the incident

    res.status(200).json(incident);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
