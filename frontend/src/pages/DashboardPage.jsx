import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAnalyticsStats } from '../services/analyticsService';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import StatsCard from '../components/StatsCard';

const DashboardPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAnalyticsStats();
      
      if (response.success) {
        setStats(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="card">
        <Loader text="Loading dashboard..." />
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchStats} />;
  }

  if (!stats) {
    return null;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Overview of your analytics data
        </p>
      </div>

      {/* Stats Cards - Clickable */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div onClick={() => navigate('/users')} className="cursor-pointer transform hover:scale-105 transition-transform">
          <StatsCard
            title="Total Events"
            value={stats.total_events}
            icon="📊"
            color="blue"
          />
        </div>
        <div onClick={() => navigate('/users')} className="cursor-pointer transform hover:scale-105 transition-transform">
          <StatsCard
            title="Total Sessions"
            value={stats.total_sessions}
            icon="👥"
            color="green"
          />
        </div>
        <div onClick={() => navigate('/users')} className="cursor-pointer transform hover:scale-105 transition-transform">
          <StatsCard
            title="Page Views"
            value={stats.events_by_type?.page_view || 0}
            icon="👁️"
            color="purple"
          />
        </div>
        <div onClick={() => navigate('/users')} className="cursor-pointer transform hover:scale-105 transition-transform">
          <StatsCard
            title="Clicks"
            value={stats.events_by_type?.click || 0}
            icon="👆"
            color="orange"
          />
        </div>
      </div>

      {/* Top Pages */}
      {stats.top_pages && stats.top_pages.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Top Pages</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                    Page URL
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                    Views
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                    Clicks
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">
                    Total Events
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {stats.top_pages.map((page, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-blue-600">
                      {page.page_url}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {page.views}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {page.clicks}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                      {page.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Info Card */}
      <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
        <h3 className="font-semibold text-blue-900 mb-2">💡 Quick Tip</h3>
        <p className="text-sm text-blue-800">
          Click on any stat card above to view detailed user information. Click on a user in the Users page to see their activity heatmap.
        </p>
      </div>
    </div>
  );
};

export default DashboardPage;
