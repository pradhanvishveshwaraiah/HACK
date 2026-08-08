const express = require('express');
const router = express.Router();
const incidentController = require('../controllers/incidentController');
const { verifyToken, verifyRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Create SOS (Citizen)
router.post('/', verifyToken, upload.array('media', 5), incidentController.createIncident);

// Get Incidents (Police, Hospital, Admin, Volunteer)
router.get('/', verifyToken, incidentController.getAllIncidents);

// Update Status (Police, Hospital, Volunteer, Admin)
router.put('/:id/status', verifyToken, verifyRole(['Police', 'Hospital', 'Volunteer', 'Admin']), incidentController.updateIncidentStatus);

module.exports = router;
