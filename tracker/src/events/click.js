/**
 * Click event tracking
 */

import { getSessionId } from '../session.js';
import { EVENT_TYPES } from '../constants.js';
import { getViewportDimensions, getScreenDimensions, getElementPath } from '../utils.js';

/**
 * Track a click event
 */
export const trackClick = (event, pageUrl = window.location.pathname) => {
  const x = event.clientX;
  const y = event.clientY;
  const target = event.target;

  return {
    session_id: getSessionId(),
    event_type: EVENT_TYPES.CLICK,
    page_url: pageUrl,
    timestamp: new Date().toISOString(),
    metadata: {
      x,
      y,
      element: target.tagName.toLowerCase(),
      element_id: target.id || undefined,
      element_class: target.className || undefined,
      element_path: getElementPath(target),
      text: target.textContent?.substring(0, 100) || undefined,
      ...getViewportDimensions(),
      ...getScreenDimensions()
    }
  };
};
