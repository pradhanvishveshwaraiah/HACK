import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { api, socket } from '../services/api';
import useStore from '../store/useStore';
import { motion } from 'framer-motion';

const incidentIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const PoliceDashboard = () => {
  const { user, logout } = useStore();
  const [incidents, setIncidents] = useState([]);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchIncidents();
    
    socket.on('new_incident', (incident) => {
      setIncidents((prev) => [incident, ...prev]);
    });

    return () => socket.off('new_incident');
  }, []);

  const fetchIncidents = async () => {
    try {
      const res = await api.get('/incidents');
      setIncidents(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssign = async (incidentId) => {
    try {
      const res = await api.put(`/incidents/${incidentId}/status`, {
        status: 'Assigned',
        assignedTo: user._id
      });
      // Update local state
      setIncidents(incidents.map(inc => inc._id === incidentId ? res.data : inc));
      alert('Rescue team assigned successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to assign team');
    }
  };

  const handleComplete = async (incidentId) => {
    try {
      const res = await api.put(`/incidents/${incidentId}/status`, {
        status: 'Resolved'
      });
      setIncidents(incidents.map(inc => inc._id === incidentId ? res.data : inc));
    } catch (err) {
      console.error(err);
    }
  };

  const filteredIncidents = incidents.filter(inc => {
    if (filter === 'All') return true;
    if (filter === 'Active') return ['Pending', 'Assigned', 'In Progress'].includes(inc.status);
    if (filter === 'Resolved') return inc.status === 'Resolved';
    return true;
  });

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Navbar */}
      <nav className="flex justify-between items-center p-4 bg-primary text-white shadow-md">
        <h1 className="text-2xl font-bold">EchoSOS | Police Command</h1>
        <div className="flex items-center gap-4">
          <span>{user?.name}</span>
          <button onClick={logout} className="px-4 py-2 bg-red-600 rounded-md hover:bg-red-700">Logout</button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Panel: Incident Feed */}
        <div className="w-full md:w-1/3 p-4 overflow-y-auto border-r border-gray-200 bg-white">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Incident Feed</h2>
            <select 
              className="border p-2 rounded-md outline-none focus:border-secondary"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div className="space-y-4">
            {filteredIncidents.map(inc => (
              <motion.div 
                key={inc._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-4 rounded-lg border-l-4 shadow-sm bg-gray-50 ${inc.aiAnalysis?.severity === 'Critical' ? 'border-danger' : 'border-warning'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-bold text-lg">{inc.aiAnalysis?.disaster || 'Emergency'}</span>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${inc.status === 'Pending' ? 'bg-red-100 text-red-800' : inc.status === 'Resolved' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                    {inc.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{inc.description}</p>
                <div className="text-xs text-gray-500 mb-3 space-x-2">
                  {inc.aiAnalysis?.medical && <span className="text-red-500 font-bold">⚕️ Medical</span>}
                  {inc.aiAnalysis?.elderly && <span>👵 Elderly</span>}
                  {inc.aiAnalysis?.child && <span>👶 Child</span>}
                </div>
                
                {inc.status === 'Pending' && (
                  <button 
                    onClick={() => handleAssign(inc._id)}
                    className="w-full py-2 bg-secondary text-white rounded hover:bg-blue-700 transition"
                  >
                    Assign Unit
                  </button>
                )}
                {['Assigned', 'In Progress'].includes(inc.status) && (
                  <button 
                    onClick={() => handleComplete(inc._id)}
                    className="w-full py-2 bg-success text-white rounded hover:bg-green-700 transition"
                  >
                    Mark Resolved
                  </button>
                )}
              </motion.div>
            ))}
            {filteredIncidents.length === 0 && (
              <p className="text-center text-gray-500 mt-8">No incidents found.</p>
            )}
          </div>
        </div>

        {/* Right Panel: Map */}
        <div className="w-full md:w-2/3 h-full bg-gray-100 relative">
          <MapContainer center={[0, 0]} zoom={2} className="w-full h-full z-0">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {incidents.filter(i => i.location && i.location.coordinates).map(inc => (
              <Marker 
                key={inc._id} 
                position={[inc.location.coordinates[1], inc.location.coordinates[0]]}
                icon={incidentIcon}
              >
                <Popup>
                  <strong>{inc.aiAnalysis?.disaster}</strong><br/>
                  {inc.description}<br/>
                  Status: {inc.status}
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default PoliceDashboard;
