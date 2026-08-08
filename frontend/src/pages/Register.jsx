import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { motion } from 'framer-motion';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'Citizen', phone: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl border border-gray-100"
      >
        <h2 className="text-3xl font-bold text-center text-primary mb-6">Create Account</h2>
        
        {error && <div className="p-3 mb-4 text-sm text-danger bg-red-100 rounded-lg">{error}</div>}
        
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input name="name" type="text" className="w-full px-4 py-2 mt-1 border rounded-lg focus:ring-secondary outline-none" onChange={handleChange} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input name="email" type="email" className="w-full px-4 py-2 mt-1 border rounded-lg focus:ring-secondary outline-none" onChange={handleChange} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input name="password" type="password" className="w-full px-4 py-2 mt-1 border rounded-lg focus:ring-secondary outline-none" onChange={handleChange} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Phone</label>
            <input name="phone" type="text" className="w-full px-4 py-2 mt-1 border rounded-lg focus:ring-secondary outline-none" onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <select name="role" className="w-full px-4 py-2 mt-1 border rounded-lg focus:ring-secondary outline-none" onChange={handleChange}>
              <option value="Citizen">Citizen</option>
              <option value="Volunteer">Volunteer</option>
              <option value="Police">Police</option>
              <option value="Hospital">Hospital</option>
            </select>
          </div>
          <button type="submit" className="w-full py-3 text-white bg-primary rounded-lg font-semibold hover:bg-gray-800 transition">
            Register
          </button>
        </form>
        <div className="mt-6 text-center text-sm text-gray-600">
          Already have an account? <a href="/login" className="text-secondary hover:underline">Sign In</a>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
