/**
 * API communication
 */

import { API_ENDPOINTS, CONFIG } from './constants.js';

/**
 * Send a single event
 */
export const sendEvent = async (event, apiUrl = CONFIG.DEFAULT_API_URL, useBeacon = false) => {
  const url = `${apiUrl}${API_ENDPOINTS.EVENTS}`;

  // Use sendBeacon for page unload scenarios
  if (useBeacon && navigator.sendBeacon) {
    const blob = new Blob([JSON.stringify(event)], { type: 'application/json' });
    const sent = navigator.sendBeacon(url, blob);
    
    if (sent) {
      return { success: true };
    }
    // Fall back to fetch if sendBeacon fails
  }

  // Use fetch API
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
    keepalive: useBeacon // Keep connection alive for page unload
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return await response.json();
};

/**
 * Send multiple events in batch
 */
export const sendBatchEvents = async (events, apiUrl = CONFIG.DEFAULT_API_URL, useBeacon = false) => {
  const url = `${apiUrl}${API_ENDPOINTS.BATCH_EVENTS}`;
  const payload = { events };

  // Use sendBeacon for page unload scenarios
  if (useBeacon && navigator.sendBeacon) {
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const sent = navigator.sendBeacon(url, blob);
    
    if (sent) {
      return { success: true };
    }
    // Fall back to fetch if sendBeacon fails
  }

  // Use fetch API
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    keepalive: useBeacon
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return await response.json();
};
