import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import useStore from './store/useStore';
import { api, socket } from './services/api';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import CitizenDashboard from './pages/CitizenDashboard';
import PoliceDashboard from './pages/PoliceDashboard';
import HospitalDashboard from './pages/HospitalDashboard';
import VolunteerDashboard from './pages/VolunteerDashboard';
import AdminDashboard from './pages/AdminDashboard';

import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const { setUser, isAuthenticated, user } = useStore();

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('token');
      if (token && !user) {
        try {
          const res = await api.get('/auth/profile');
          setUser(res.data, token);
          socket.connect();
          socket.emit('join_role_room', res.data.role);
        } catch (err) {
          console.error("Profile fetch failed:", err);
          localStorage.removeItem('token');
        }
      }
    };
    fetchProfile();
    
    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={
            user?.role === 'Citizen' ? <Navigate to="/citizen" /> :
            user?.role === 'Police' ? <Navigate to="/police" /> :
            user?.role === 'Hospital' ? <Navigate to="/hospital" /> :
            user?.role === 'Volunteer' ? <Navigate to="/volunteer" /> :
            user?.role === 'Admin' ? <Navigate to="/admin" /> :
            <Navigate to="/login" />
          } />
          
          <Route element={<ProtectedRoute allowedRoles={['Citizen']} />}>
            <Route path="/citizen" element={<CitizenDashboard />} />
          </Route>
          
          <Route element={<ProtectedRoute allowedRoles={['Police']} />}>
            <Route path="/police" element={<PoliceDashboard />} />
          </Route>
          
          <Route element={<ProtectedRoute allowedRoles={['Hospital']} />}>
            <Route path="/hospital" element={<HospitalDashboard />} />
          </Route>
          
          <Route element={<ProtectedRoute allowedRoles={['Volunteer']} />}>
            <Route path="/volunteer" element={<VolunteerDashboard />} />
          </Route>
          
          <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
