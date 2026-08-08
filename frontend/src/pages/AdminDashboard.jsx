import { useState, useEffect } from 'react';
import { api } from '../services/api';
import useStore from '../store/useStore';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
  const { user, logout } = useStore();
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/analytics');
      setAnalytics(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (!analytics) return <div className="flex h-screen items-center justify-center">Loading Analytics...</div>;

  return (
    <div className="flex flex-col h-screen bg-background overflow-y-auto">
      <nav className="flex justify-between items-center p-4 bg-gray-900 text-white shadow-md">
        <h1 className="text-2xl font-bold">EchoSOS | System Admin</h1>
        <div className="flex items-center gap-4">
          <span>{user?.name} (Admin)</span>
          <button onClick={logout} className="px-4 py-2 bg-red-600 rounded-md hover:bg-red-700">Logout</button>
        </div>
      </nav>

      <div className="p-8 max-w-7xl mx-auto w-full">
        <h2 className="text-3xl font-bold text-gray-800 mb-8">Platform Overview</h2>

        {/* Top Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="p-6 bg-white rounded-xl shadow border-l-4 border-blue-500">
            <p className="text-sm text-gray-500 font-semibold uppercase">Total Incidents</p>
            <p className="text-4xl font-bold text-gray-800">{analytics.incidents.total}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="p-6 bg-white rounded-xl shadow border-l-4 border-red-500">
            <p className="text-sm text-gray-500 font-semibold uppercase">Critical Incidents</p>
            <p className="text-4xl font-bold text-gray-800">{analytics.incidents.critical}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="p-6 bg-white rounded-xl shadow border-l-4 border-yellow-500">
            <p className="text-sm text-gray-500 font-semibold uppercase">Active Rescues</p>
            <p className="text-4xl font-bold text-gray-800">{analytics.incidents.active}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="p-6 bg-white rounded-xl shadow border-l-4 border-green-500">
            <p className="text-sm text-gray-500 font-semibold uppercase">Resolved</p>
            <p className="text-4xl font-bold text-gray-800">{analytics.incidents.resolved}</p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Resource Distribution */}
          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-xl font-bold mb-4">Active Resources</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1"><span className="text-gray-600">Volunteers</span><span className="font-bold">{analytics.users.volunteers}</span></div>
                <div className="w-full bg-gray-200 rounded-full h-2.5"><div className="bg-orange-500 h-2.5 rounded-full" style={{ width: `${Math.min(analytics.users.volunteers * 10, 100)}%` }}></div></div>
              </div>
              <div>
                <div className="flex justify-between mb-1"><span className="text-gray-600">Police Units</span><span className="font-bold">{analytics.users.police}</span></div>
                <div className="w-full bg-gray-200 rounded-full h-2.5"><div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${Math.min(analytics.users.police * 10, 100)}%` }}></div></div>
              </div>
              <div>
                <div className="flex justify-between mb-1"><span className="text-gray-600">Hospitals</span><span className="font-bold">{analytics.users.hospitals}</span></div>
                <div className="w-full bg-gray-200 rounded-full h-2.5"><div className="bg-green-600 h-2.5 rounded-full" style={{ width: `${Math.min(analytics.users.hospitals * 10, 100)}%` }}></div></div>
              </div>
            </div>
          </div>

          {/* Disasters by Type */}
          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-xl font-bold mb-4">Disaster Distribution</h3>
            <ul className="space-y-3">
              {analytics.disasters.map(d => (
                <li key={d._id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-semibold">{d._id || 'Unclassified'}</span>
                  <span className="px-3 py-1 bg-gray-200 rounded-full text-sm font-bold">{d.count}</span>
                </li>
              ))}
              {analytics.disasters.length === 0 && <p className="text-gray-500">No data available.</p>}
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
