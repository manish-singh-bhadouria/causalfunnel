import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getHeatmapData, getUserPageViews } from '../services/analyticsService';
import HeatmapCanvas from '../components/HeatmapCanvas';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';

const UserDetailsPage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [pageUrl, setPageUrl] = useState('/home');
  const [clicks, setClicks] = useState([]);
  const [pageViews, setPageViews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingPageViews, setLoadingPageViews] = useState(false);
  const [error, setError] = useState(null);
  const [pageViewsError, setPageViewsError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const commonPages = [
    '/home',
    '/products',
    '/services',
    '/about',
    '/contact',
    '/pricing',
  ];

  const fetchPageViews = async () => {
    try {
      setLoadingPageViews(true);
      setPageViewsError(null);
      
      const response = await getUserPageViews(userId);
      
      if (response.success) {
        setPageViews(response.data.page_views || []);
      }
    } catch (err) {
      setPageViewsError(err.message || 'Failed to load page views');
    } finally {
      setLoadingPageViews(false);
    }
  };

  const fetchHeatmap = async (url) => {
    try {
      setLoading(true);
      setError(null);
      setHasSearched(true);
      
      // Pass userId to filter clicks for this specific user
      const response = await getHeatmapData(url, userId);
      
      if (response.success) {
        setClicks(response.data.clicks || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load heatmap data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Auto-load heatmap for /home on mount
    fetchHeatmap('/home');
    // Load page views
    fetchPageViews();
  }, [userId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pageUrl.trim()) {
      fetchHeatmap(pageUrl);
    }
  };

  const handleQuickSelect = (url) => {
    setPageUrl(url);
    fetchHeatmap(url);
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div>
      <div className="mb-8">
        <button
          onClick={() => navigate('/users')}
          className="text-blue-600 hover:text-blue-800 mb-4 flex items-center"
        >
          ← Back to Users
        </button>
        <h1 className="text-3xl font-bold text-gray-900">User Activity Details</h1>
        <p className="text-gray-600 mt-2">
          User ID: <span className="font-mono text-blue-600">{userId}</span>
        </p>
      </div>

      {/* Page View History */}
      <div className="card mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">📄 Page View History</h2>
        
        {loadingPageViews ? (
          <Loader text="Loading page views..." />
        ) : pageViewsError ? (
          <ErrorMessage message={pageViewsError} onRetry={fetchPageViews} />
        ) : pageViews.length === 0 ? (
          <EmptyState
            title="No Page Views"
            message="This user hasn't visited any pages yet."
            icon="📭"
          />
        ) : (
          <div>
            <p className="text-sm text-gray-600 mb-4">
              Total page views: <span className="font-semibold">{pageViews.length}</span>
            </p>
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white rounded-lg overflow-hidden">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      #
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Page URL
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Timestamp
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {pageViews.map((view, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="text-sm font-mono text-blue-600">
                          {view.page_url}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                        {formatTimestamp(view.timestamp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Page Selector */}
      <div className="card mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">🗺️ Click Heatmap</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="pageUrl" className="block text-sm font-medium text-gray-700 mb-2">
              Select Page URL
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                id="pageUrl"
                value={pageUrl}
                onChange={(e) => setPageUrl(e.target.value)}
                placeholder="/home"
                className="input flex-1"
              />
              <button type="submit" className="btn-primary">
                Load Heatmap
              </button>
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-600 mb-2">Quick select:</p>
            <div className="flex flex-wrap gap-2">
              {commonPages.map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => handleQuickSelect(page)}
                  className={`px-3 py-1 text-sm rounded-lg border transition-colors ${
                    pageUrl === page
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          </div>
        </form>
      </div>

      {/* Heatmap Display */}
      {loading ? (
        <div className="card">
          <Loader text="Loading heatmap..." />
        </div>
      ) : error ? (
        <ErrorMessage message={error} onRetry={() => fetchHeatmap(pageUrl)} />
      ) : !hasSearched ? (
        <div className="card">
          <EmptyState
            title="Select a Page"
            message="Choose a page URL above to view the click heatmap."
            icon="🗺️"
          />
        </div>
      ) : clicks.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No Click Data"
            message={`This user has no clicks recorded for ${pageUrl}. Try a different page.`}
            icon="🖱️"
          />
        </div>
      ) : (
        <div className="card">
          <div className="mb-4">
            <h2 className="text-xl font-semibold text-gray-800">
              Heatmap for {pageUrl}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {clicks.length} click{clicks.length !== 1 ? 's' : ''} recorded by this user
            </p>
          </div>
          <HeatmapCanvas clicks={clicks} />
        </div>
      )}

      {/* User Stats */}
      <div className="card mt-6 bg-blue-50 border-l-4 border-blue-500">
        <h3 className="font-semibold text-blue-900 mb-2">📊 User Activity Summary</h3>
        <p className="text-sm text-blue-800">
          This page shows all activity for this specific user including their page view history and click heatmaps. 
          The page view history shows the chronological order of pages visited by the user.
        </p>
      </div>
    </div>
  );
};

export default UserDetailsPage;
