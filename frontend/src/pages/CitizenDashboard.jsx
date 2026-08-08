import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { api, socket } from '../services/api';
import useStore from '../store/useStore';
import { motion } from 'framer-motion';
import { FaPhoneAlt, FaCamera, FaVideo, FaExclamationTriangle } from 'react-icons/fa';

// Fix for default Leaflet marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const CitizenDashboard = () => {
  const { user, logout } = useStore();
  const [location, setLocation] = useState(null);
  const [description, setDescription] = useState('');
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeSOS, setActiveSOS] = useState(null);

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.error(err)
      );
    }

    // Listen for SOS updates
    socket.on('new_incident', (data) => {
      // For testing, though citizen doesn't usually see others' SOS here
    });

    return () => {
      socket.off('new_incident');
    };
  }, []);

  const handleSOS = async () => {
    if (!location) return alert('Location not available yet!');
    setLoading(true);

    const formData = new FormData();
    formData.append('coordinates', JSON.stringify([location.lng, location.lat]));
    formData.append('description', description);
    for (let i = 0; i < media.length; i++) {
      formData.append('media', media[i]);
    }

    try {
      const res = await api.post('/incidents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setActiveSOS(res.data);
      alert('SOS Sent successfully!');
      
      // Listen to specific incident update
      socket.on(`incident_update_${res.data._id}`, (updatedIncident) => {
        setActiveSOS(updatedIncident);
        alert(`Update: Rescue status changed to ${updatedIncident.status}`);
      });
      
    } catch (err) {
      console.error(err);
      alert('Failed to send SOS');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Navbar */}
      <nav className="flex justify-between items-center p-4 bg-primary text-white shadow-md">
        <h1 className="text-2xl font-bold">EchoSOS</h1>
        <div className="flex items-center gap-4">
          <span>{user?.name} (Citizen)</span>
          <button onClick={logout} className="px-4 py-2 bg-red-600 rounded-md hover:bg-red-700">Logout</button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Panel: SOS Form */}
        <div className="w-full md:w-1/3 p-6 overflow-y-auto border-r border-gray-200">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="flex justify-center mb-8">
            <button 
              onClick={handleSOS}
              disabled={loading || activeSOS?.status === 'Pending'}
              className={`w-48 h-48 rounded-full flex flex-col items-center justify-center text-white font-bold text-2xl shadow-2xl transition transform hover:scale-105 active:scale-95 ${activeSOS ? 'bg-orange-500' : 'bg-danger animate-pulse'}`}
            >
              <FaExclamationTriangle size={48} className="mb-2" />
              {loading ? 'Sending...' : activeSOS ? 'SOS SENT' : 'SEND SOS'}
            </button>
          </motion.div>

          {activeSOS && (
            <div className="mb-8 p-4 bg-orange-100 border-l-4 border-orange-500 text-orange-700">
              <p className="font-bold">Status: {activeSOS.status}</p>
              <p className="text-sm">Help is on the way. Please stay calm.</p>
              {activeSOS.assignedTo && activeSOS.assignedTo.length > 0 && (
                <p className="text-sm mt-2 font-semibold">Rescuers assigned: {activeSOS.assignedTo.length}</p>
              )}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Description</label>
              <textarea 
                className="w-full p-3 border rounded-lg focus:ring-secondary outline-none"
                rows="4" 
                placeholder="Describe the situation... e.g. Water reached roof level. Grandmother unconscious."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Upload Media (Photos/Videos)</label>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer bg-gray-100 hover:bg-gray-200 p-3 rounded-lg border border-dashed border-gray-400 w-full justify-center text-gray-600 transition">
                  <FaCamera /> <FaVideo />
                  <span>Choose Files</span>
                  <input type="file" multiple accept="image/*,video/*" className="hidden" onChange={(e) => setMedia(e.target.files)} />
                </label>
              </div>
              {media.length > 0 && <p className="text-sm text-green-600 mt-2">{media.length} files selected.</p>}
            </div>
          </div>
        </div>

        {/* Right Panel: Map */}
        <div className="w-full md:w-2/3 h-full bg-gray-100 relative">
          {location ? (
            <MapContainer center={[location.lat, location.lng]} zoom={15} className="w-full h-full z-0">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[location.lat, location.lng]}>
                <Popup>You are here</Popup>
              </Marker>
            </MapContainer>
          ) : (
            <div className="flex h-full items-center justify-center">
              <p className="text-gray-500">Acquiring Location...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CitizenDashboard;
