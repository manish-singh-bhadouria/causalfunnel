/**
 * Validate event payload
 */
export const validateEventPayload = (payload) => {
  const { session_id, event_type, page_url, timestamp, coordinates } = payload;

  // Check required fields
  if (!session_id || typeof session_id !== 'string') {
    return { valid: false, message: 'session_id is required and must be a string' };
  }

  if (!event_type || !['page_view', 'click'].includes(event_type)) {
    return { valid: false, message: 'event_type must be either "page_view" or "click"' };
  }

  if (!page_url || typeof page_url !== 'string') {
    return { valid: false, message: 'page_url is required and must be a string' };
  }

  if (!timestamp) {
    return { valid: false, message: 'timestamp is required' };
  }

  // Validate timestamp
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) {
    return { valid: false, message: 'timestamp must be a valid ISO 8601 date string' };
  }

  // Validate coordinates for click events
  if (event_type === 'click') {
    if (!coordinates || typeof coordinates !== 'object') {
      return { valid: false, message: 'coordinates are required for click events' };
    }

    if (typeof coordinates.x !== 'number' || typeof coordinates.y !== 'number') {
      return { valid: false, message: 'coordinates.x and coordinates.y must be numbers' };
    }
  }

  return { valid: true };
};

/**
 * Validate pagination parameters
 */
export const validatePagination = (page, limit) => {
  const pageNum = parseInt(page) || 1;
  const limitNum = parseInt(limit) || 10;

  if (pageNum < 1) {
    return { valid: false, message: 'page must be greater than 0' };
  }

  if (limitNum < 1 || limitNum > 100) {
    return { valid: false, message: 'limit must be between 1 and 100' };
  }

  return { valid: true, page: pageNum, limit: limitNum };
};
