import apiClient from '../api/client';

/**
 * Get user's page view history
 */
export const getUserPageViews = async (userId) => {
  const response = await apiClient.get(`/users/${userId}/page-views`);
  return response.data;
};

/**
 * Get heatmap data for a specific page
 */
export const getHeatmapData = async (pageUrl, userId = null) => {
  const params = { page: pageUrl };
  
  // Add userId to query params if provided
  if (userId) {
    params.userId = userId;
  }

  const response = await apiClient.get('/heatmap', { params });
  return response.data;
};

/**
 * Get analytics statistics
 */
export const getAnalyticsStats = async () => {
  const response = await apiClient.get('/stats');
  return response.data;
};

/**
 * Track a new event
 */
export const trackEvent = async (eventData) => {
  const response = await apiClient.post('/events', eventData);
  return response.data;
};
