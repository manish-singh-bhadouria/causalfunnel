import * as eventService from '../services/eventService.js';
import { successResponse } from '../utils/response.js';

/**
 * POST /api/events
 * Create a new tracking event
 */
export const createEvent = async (req, res, next) => {
  try {
    // Add user agent from request headers
    if (req.headers['user-agent'] && req.body.metadata) {
      req.body.metadata.user_agent = req.headers['user-agent'];
    }

    // Create event
    const event = await eventService.createEvent(req.body);

    return successResponse(res, { 
      event_id: event._id,
      message: 'Event tracked successfully' 
    }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users/:userId/page-views
 * Get user's page view history
 */
export const getUserPageViews = async (req, res, next) => {
  try {
    const { userId } = req.params;

    // Get page views
    const pageViews = await eventService.getUserPageViews(userId);

    return successResponse(res, {
      user_id: userId,
      total_page_views: pageViews.length,
      page_views: pageViews
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/heatmap
 * Get heatmap click data for a specific page
 */
export const getHeatmap = async (req, res, next) => {
  try {
    const { page, userId } = req.query;

    // Get heatmap data with optional user filter
    const coordinates = await eventService.getHeatmapData(page, userId);

    return successResponse(res, {
      page_url: page,
      user_id: userId || 'all',
      total_clicks: coordinates.length,
      clicks: coordinates
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/stats
 * Get analytics statistics
 */
export const getStats = async (req, res, next) => {
  try {
    const stats = await eventService.getAnalyticsStats();
    return successResponse(res, stats);
  } catch (error) {
    next(error);
  }
};
