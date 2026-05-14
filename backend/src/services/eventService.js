import Event from '../models/Event.js';

/**
 * Create a new event
 */
export const createEvent = async (eventData) => {
  const event = new Event(eventData);
  return await event.save();
};

/**
 * Get heatmap data for a specific page
 */
export const getHeatmapData = async (pageUrl, userId = null) => {
  const query = {
    page_url: pageUrl,
    event_type: 'click'
  };

  // Filter by user ID if provided
  if (userId) {
    query.session_id = userId;
  }

  const clickEvents = await Event.find(query)
    .select('metadata.x metadata.y timestamp session_id -_id')
    .sort({ timestamp: -1 })
    .lean();

  // Transform to simple coordinate array
  return clickEvents
    .filter(event => event.metadata && event.metadata.x !== undefined && event.metadata.y !== undefined)
    .map(event => ({
      x: event.metadata.x,
      y: event.metadata.y,
      timestamp: event.timestamp
    }));
};

/**
 * Get user's page view history
 */
export const getUserPageViews = async (userId) => {
  const pageViews = await Event.find({
    session_id: userId,
    event_type: 'page_view'
  })
    .select('page_url timestamp -_id')
    .sort({ timestamp: 1 })
    .lean();

  return pageViews.map(event => ({
    page_url: event.page_url,
    timestamp: event.timestamp
  }));
};

/**
 * Get analytics statistics
 */
export const getAnalyticsStats = async () => {
  const [totalEvents, totalSessions, eventsByType, topPages] = await Promise.all([
    // Total events
    Event.countDocuments(),
    
    // Total unique sessions
    Event.distinct('session_id').then(ids => ids.length),
    
    // Events by type
    Event.aggregate([
      {
        $group: {
          _id: '$event_type',
          count: { $sum: 1 }
        }
      }
    ]),
    
    // Top pages
    Event.aggregate([
      {
        $group: {
          _id: '$page_url',
          views: {
            $sum: { $cond: [{ $eq: ['$event_type', 'page_view'] }, 1, 0] }
          },
          clicks: {
            $sum: { $cond: [{ $eq: ['$event_type', 'click'] }, 1, 0] }
          },
          total: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } },
      { $limit: 10 }
    ])
  ]);

  return {
    total_events: totalEvents,
    total_sessions: totalSessions,
    events_by_type: eventsByType.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {}),
    top_pages: topPages.map(page => ({
      page_url: page._id,
      views: page.views,
      clicks: page.clicks,
      total: page.total
    }))
  };
};
