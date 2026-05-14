/**
 * Constants and configuration
 */

export const EVENT_TYPES = {
  PAGE_VIEW: 'page_view',
  CLICK: 'click'
};

export const STORAGE_KEYS = {
  SESSION: 'analytics_session'
};

export const CONFIG = {
  DEFAULT_API_URL: 'http://localhost:5001/api',
  BATCH_SIZE: 10,
  BATCH_INTERVAL: 5000, // 5 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000 // 1 second
};

export const API_ENDPOINTS = {
  EVENTS: '/events',
  BATCH_EVENTS: '/events/batch'
};

export const SESSION_DURATION = 30 * 60 * 1000; // 30 minutes
