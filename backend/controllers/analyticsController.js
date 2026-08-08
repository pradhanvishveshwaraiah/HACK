const Incident = require('../models/Incident');
const User = require('../models/User');

exports.getAnalytics = async (req, res) => {
  try {
    const totalIncidents = await Incident.countDocuments();
    const resolvedIncidents = await Incident.countDocuments({ status: 'Resolved' });
    const activeIncidents = await Incident.countDocuments({ status: { $in: ['Pending', 'Assigned', 'In Progress'] } });
    const criticalIncidents = await Incident.countDocuments({ 'aiAnalysis.severity': 'Critical' });

    const totalVolunteers = await User.countDocuments({ role: 'Volunteer' });
    const totalPolice = await User.countDocuments({ role: 'Police' });
    const totalHospitals = await User.countDocuments({ role: 'Hospital' });

    // Aggregate by disaster type
    const disasterTypes = await Incident.aggregate([
      { $group: { _id: '$aiAnalysis.disaster', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      incidents: {
        total: totalIncidents,
        resolved: resolvedIncidents,
        active: activeIncidents,
        critical: criticalIncidents
      },
      users: {
        volunteers: totalVolunteers,
        police: totalPolice,
        hospitals: totalHospitals
      },
      disasters: disasterTypes
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
