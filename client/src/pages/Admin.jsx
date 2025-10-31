import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Admin() {
  const base = import.meta.env.VITE_BASE_URL || '';
  const [overview, setOverview] = useState({ totalUsers: 0, totalSearches: 0 });
  const [topSearches, setTopSearches] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const res = await fetch(`${base}/auth/status`, { credentials: 'include' });
        const data = await res.json();
        if (!data.isAuthenticated || !data.user || data.user.role !== 'admin') {
          navigate('/search');
          return;
        }

        await Promise.all([fetchOverview(), fetchTop(), fetchRecent()]);
      } catch (err) {
        console.error('admin check failed', err);
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAdmin();
  }, []);

  const fetchOverview = async () => {
    const res = await fetch(`${base}/api/admin/overview`, { credentials: 'include' });
    if (!res.ok) throw new Error('Failed to load overview');
    const data = await res.json();
    setOverview(data);
  };

  const fetchTop = async () => {
    const res = await fetch(`${base}/api/admin/top-searches`, { credentials: 'include' });
    if (!res.ok) throw new Error('Failed to load top searches');
    const data = await res.json();
    setTopSearches(data.top || []);
  };

  const fetchRecent = async () => {
    const res = await fetch(`${base}/api/admin/recent-activity`, { credentials: 'include' });
    if (!res.ok) throw new Error('Failed to load recent activity');
    const data = await res.json();
    setRecent(data.recent || []);
  };

  if (loading) return <div className="p-4">Loading...</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="p-4 bg-white dark:bg-gray-800 rounded shadow">
          <div className="text-sm text-gray-500">Total Users</div>
          <div className="text-3xl font-bold">{overview.totalUsers}</div>
        </div>
        <div className="p-4 bg-white dark:bg-gray-800 rounded shadow">
          <div className="text-sm text-gray-500">Total Searches</div>
          <div className="text-3xl font-bold">{overview.totalSearches}</div>
        </div>
        <div className="p-4 bg-white dark:bg-gray-800 rounded shadow">
          <div className="text-sm text-gray-500">Top Search</div>
          <div className="text-xl font-semibold">{topSearches[0] ? `${topSearches[0].term} (${topSearches[0].count})` : '—'}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-4 bg-white dark:bg-gray-800 rounded shadow">
          <h3 className="font-semibold mb-2">Top Searches</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topSearches} layout="vertical">
                <XAxis type="number" />
                <YAxis dataKey="term" type="category" width={150} />
                <Tooltip />
                <Bar dataKey="count" fill="#3182ce" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-gray-800 rounded shadow overflow-auto">
          <h3 className="font-semibold mb-2">Recent Activity</h3>
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="p-2">User</th>
                <th className="p-2">Term</th>
                <th className="p-2">When</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((r) => (
                <tr key={`${r._id || r.timestamp}-${r.term}`} className="border-t">
                  <td className="p-2">{r.user ? r.user.name || r.user.email : 'Unknown'}</td>
                  <td className="p-2">{r.term}</td>
                  <td className="p-2">{new Date(r.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
