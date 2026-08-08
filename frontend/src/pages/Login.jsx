import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, socket } from '../services/api';
import useStore from '../store/useStore';
import { motion } from 'framer-motion';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setUser } = useStore();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { email, password });
      setUser(res.data.user, res.data.token);
      
      // Connect socket
      socket.connect();
      socket.emit('join_role_room', res.data.user.role);

      // Redirect based on role
      switch (res.data.user.role) {
        case 'Citizen': navigate('/citizen'); break;
        case 'Police': navigate('/police'); break;
        case 'Hospital': navigate('/hospital'); break;
        case 'Volunteer': navigate('/volunteer'); break;
        case 'Admin': navigate('/admin'); break;
        default: navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl border border-gray-100"
      >
        <h2 className="text-3xl font-bold text-center text-primary mb-6">EchoSOS</h2>
        <p className="text-center text-gray-500 mb-8">Login to your dashboard</p>
        
        {error && <div className="p-3 mb-4 text-sm text-danger bg-red-100 rounded-lg">{error}</div>}
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input 
              type="email" 
              className="w-full px-4 py-2 mt-1 border rounded-lg focus:ring-secondary focus:border-secondary outline-none"
              value={email} onChange={(e) => setEmail(e.target.value)} required 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input 
              type="password" 
              className="w-full px-4 py-2 mt-1 border rounded-lg focus:ring-secondary focus:border-secondary outline-none"
              value={password} onChange={(e) => setPassword(e.target.value)} required 
            />
          </div>
          <button 
            type="submit" 
            className="w-full py-3 text-white bg-secondary rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Sign In
          </button>
        </form>
        <div className="mt-6 text-center text-sm text-gray-600">
          Don't have an account? <a href="/register" className="text-secondary hover:underline">Register</a>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
