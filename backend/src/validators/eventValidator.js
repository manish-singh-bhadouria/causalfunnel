/**
 * Event validation middleware
 */

const VALID_EVENT_TYPES = ['page_view', 'click'];
const MAX_URL_LENGTH = 2048;
const MAX_SESSION_ID_LENGTH = 255;

/**
 * Validate event payload
 */
export const validateEvent = (req, res, next) => {
  const { session_id, event_type, page_url, timestamp, metadata, coordinates } = req.body;
  const errors = [];

  // Validate session_id
  if (!session_id) {
    errors.push('session_id is required');
  } else if (typeof session_id !== 'string') {
    errors.push('session_id must be a string');
  } else if (session_id.length > MAX_SESSION_ID_LENGTH) {
    errors.push(`session_id must not exceed ${MAX_SESSION_ID_LENGTH} characters`);
  }

  // Validate event_type
  if (!event_type) {
    errors.push('event_type is required');
  } else if (!VALID_EVENT_TYPES.includes(event_type)) {
    errors.push(`event_type must be one of: ${VALID_EVENT_TYPES.join(', ')}`);
  }

  // Validate page_url
  if (!page_url) {
    errors.push('page_url is required');
  } else if (typeof page_url !== 'string') {
    errors.push('page_url must be a string');
  } else if (page_url.length > MAX_URL_LENGTH) {
    errors.push(`page_url must not exceed ${MAX_URL_LENGTH} characters`);
  }

  // Validate timestamp
  if (!timestamp) {
    errors.push('timestamp is required');
  } else {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) {
      errors.push('timestamp must be a valid ISO 8601 date string');
    } else {
      // Check if timestamp is not too far in the future (allow 1 hour)
      const now = Date.now();
      const maxFuture = now + (60 * 60 * 1000);
      if (date.getTime() > maxFuture) {
        errors.push('timestamp cannot be more than 1 hour in the future');
      }
    }
  }

  // Validate coordinates/metadata for click events
  if (event_type === 'click') {
    const coords = metadata || coordinates;
    
    if (!coords) {
      errors.push('metadata with x and y coordinates is required for click events');
    } else {
      if (typeof coords.x !== 'number') {
        errors.push('metadata.x must be a number');
      } else if (coords.x < 0) {
        errors.push('metadata.x must be non-negative');
      }

      if (typeof coords.y !== 'number') {
        errors.push('metadata.y must be a number');
      } else if (coords.y < 0) {
        errors.push('metadata.y must be non-negative');
      }
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  // Normalize data structure (support both coordinates and metadata)
  if (coordinates && !metadata) {
    req.body.metadata = coordinates;
    delete req.body.coordinates;
  }

  next();
};

/**
 * Validate heatmap query parameters
 */
export const validateHeatmapQuery = (req, res, next) => {
  const { page } = req.query;

  if (!page) {
    return res.status(400).json({
      success: false,
      message: 'page query parameter is required'
    });
  }

  if (typeof page !== 'string' || page.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'page must be a non-empty string'
    });
  }

  next();
};
