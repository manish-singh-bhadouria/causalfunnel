/**
 * Page view event tracking
 */

import { getSessionId } from '../session.js';
import { EVENT_TYPES } from '../constants.js';
import { getViewportDimensions, getScreenDimensions } from '../utils.js';

/**
 * Track a page view event
 */
export const trackPageView = (pageUrl = window.location.pathname) => {
  return {
    session_id: getSessionId(),
    event_type: EVENT_TYPES.PAGE_VIEW,
    page_url: pageUrl,
    timestamp: new Date().toISOString(),
    metadata: {
      referrer: document.referrer || undefined,
      title: document.title || undefined,
      ...getViewportDimensions(),
      ...getScreenDimensions()
    }
  };
};
