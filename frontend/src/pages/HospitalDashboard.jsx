import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { api, socket } from '../services/api';
import useStore from '../store/useStore';
import { motion } from 'framer-motion';

const hospitalIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const HospitalDashboard = () => {
  const { user, logout } = useStore();
  const [incidents, setIncidents] = useState([]);

  useEffect(() => {
    fetchIncidents();
    
    socket.on('new_incident', (incident) => {
      if (incident.aiAnalysis?.medical) {
        setIncidents((prev) => [incident, ...prev]);
      }
    });

    return () => socket.off('new_incident');
  }, []);

  const fetchIncidents = async () => {
    try {
      const res = await api.get('/incidents');
      const medicalIncidents = res.data.filter(inc => inc.aiAnalysis?.medical);
      setIncidents(medicalIncidents);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssignAmbulance = async (incidentId) => {
    try {
      const res = await api.put(`/incidents/${incidentId}/status`, {
        status: 'Assigned',
        assignedTo: user._id
      });
      setIncidents(incidents.map(inc => inc._id === incidentId ? res.data : inc));
      alert('Ambulance dispatched!');
    } catch (err) {
      console.error(err);
      alert('Failed to dispatch ambulance');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <nav className="flex justify-between items-center p-4 bg-success text-white shadow-md">
        <h1 className="text-2xl font-bold">EchoSOS | Hospital Command</h1>
        <div className="flex items-center gap-4">
          <span>{user?.name}</span>
          <button onClick={logout} className="px-4 py-2 bg-red-600 rounded-md hover:bg-red-700">Logout</button>
        </div>
      </nav>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        <div className="w-full md:w-1/3 p-4 overflow-y-auto border-r border-gray-200 bg-white">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Medical Emergencies</h2>
          <div className="space-y-4">
            {incidents.map(inc => (
              <motion.div key={inc._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="p-4 rounded-lg border-l-4 border-red-500 shadow-sm bg-gray-50">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-lg text-red-600">⚕️ Medical Emergency</span>
                  <span className="text-xs font-semibold px-2 py-1 rounded-full bg-blue-100 text-blue-800">{inc.status}</span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{inc.description}</p>
                {inc.status === 'Pending' && (
                  <button onClick={() => handleAssignAmbulance(inc._id)} className="w-full py-2 bg-success text-white rounded hover:bg-green-700 transition">
                    Dispatch Ambulance
                  </button>
                )}
              </motion.div>
            ))}
            {incidents.length === 0 && <p className="text-center text-gray-500 mt-8">No medical emergencies.</p>}
          </div>
        </div>

        <div className="w-full md:w-2/3 h-full bg-gray-100 relative">
          <MapContainer center={[0, 0]} zoom={2} className="w-full h-full z-0">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {incidents.map(inc => (
              <Marker key={inc._id} position={[inc.location.coordinates[1], inc.location.coordinates[0]]} icon={hospitalIcon}>
                <Popup>Medical Emergency: {inc.status}</Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default HospitalDashboard;
