import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { api, socket } from '../services/api';
import useStore from '../store/useStore';
import { motion } from 'framer-motion';

const volunteerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const VolunteerDashboard = () => {
  const { user, logout } = useStore();
  const [incidents, setIncidents] = useState([]);

  useEffect(() => {
    fetchIncidents();
    socket.on('new_incident', (incident) => {
      setIncidents((prev) => [incident, ...prev]);
    });
    return () => socket.off('new_incident');
  }, []);

  const fetchIncidents = async () => {
    try {
      const res = await api.get('/incidents?status=Pending');
      setIncidents(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAcceptMission = async (incidentId) => {
    try {
      const res = await api.put(`/incidents/${incidentId}/status`, {
        status: 'Assigned',
        assignedTo: user._id
      });
      setIncidents(incidents.filter(inc => inc._id !== incidentId)); // Remove from available missions
      alert('Mission Accepted! Please proceed to the location safely.');
    } catch (err) {
      console.error(err);
      alert('Failed to accept mission');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <nav className="flex justify-between items-center p-4 bg-orange-600 text-white shadow-md">
        <h1 className="text-2xl font-bold">EchoSOS | Volunteer Portal</h1>
        <div className="flex items-center gap-4">
          <span>{user?.name}</span>
          <span className="bg-orange-800 px-3 py-1 rounded-full text-sm font-bold">⭐ {user?.volunteerPoints || 0} Pts</span>
          <button onClick={logout} className="px-4 py-2 bg-red-600 rounded-md hover:bg-red-700">Logout</button>
        </div>
      </nav>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        <div className="w-full md:w-1/3 p-4 overflow-y-auto border-r border-gray-200 bg-white">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Nearby Missions</h2>
          <div className="space-y-4">
            {incidents.map(inc => (
              <motion.div key={inc._id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-4 rounded-lg border border-gray-200 shadow-md bg-white hover:border-orange-500 transition">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-lg">{inc.aiAnalysis?.disaster || 'Emergency Request'}</span>
                  <span className="text-xs font-semibold px-2 py-1 rounded-full bg-red-100 text-red-800">{inc.aiAnalysis?.severity} Priority</span>
                </div>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{inc.description}</p>
                <button onClick={() => handleAcceptMission(inc._id)} className="w-full py-2 bg-orange-500 text-white rounded hover:bg-orange-600 transition font-bold shadow-sm">
                  Accept Mission
                </button>
              </motion.div>
            ))}
            {incidents.length === 0 && (
              <div className="text-center p-8">
                <p className="text-gray-500 text-lg">No active missions nearby.</p>
                <p className="text-sm text-gray-400 mt-2">Thank you for being on standby!</p>
              </div>
            )}
          </div>
        </div>

        <div className="w-full md:w-2/3 h-full bg-gray-100 relative">
          <MapContainer center={[0, 0]} zoom={2} className="w-full h-full z-0">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {incidents.map(inc => (
              <Marker key={inc._id} position={[inc.location.coordinates[1], inc.location.coordinates[0]]} icon={volunteerIcon}>
                <Popup>Mission: {inc.aiAnalysis?.disaster}</Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default VolunteerDashboard;
