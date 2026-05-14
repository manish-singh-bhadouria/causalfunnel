/**
 * Analytics Tracker SDK
 * Lightweight client-side tracking library
 */

import { getSessionId, clearSession } from './session.js';
import { sendEvent, sendBatchEvents } from './api.js';
import { trackPageView } from './events/pageView.js';
import { trackClick } from './events/click.js';
import { debounce, getViewportDimensions, getScreenDimensions } from './utils.js';
import { EVENT_TYPES, CONFIG } from './constants.js';

class AnalyticsTracker {
  constructor(config = {}) {
    this.config = {
      apiUrl: config.apiUrl || CONFIG.DEFAULT_API_URL,
      batchSize: config.batchSize || CONFIG.BATCH_SIZE,
      batchInterval: config.batchInterval || CONFIG.BATCH_INTERVAL,
      autoTrack: config.autoTrack !== false,
      debug: config.debug || false
    };

    this.eventQueue = [];
    this.batchTimer = null;
    this.initialized = false;
    this.lastPageView = null;
  }

  /**
   * Initialize the tracker
   */
  init() {
    if (this.initialized) {
      this.log('Tracker already initialized');
      return;
    }

    this.log('Initializing tracker', this.config);

    if (this.config.autoTrack) {
      this.setupAutoTracking();
    }

    this.startBatchTimer();
    this.initialized = true;

    this.log('Tracker initialized successfully');
  }

  /**
   * Setup automatic tracking
   */
  setupAutoTracking() {
    // Track initial page view
    this.trackPageView();

    // Track clicks
    document.addEventListener('click', (event) => {
      this.trackClick(event);
    });

    // Track page views on navigation (for SPAs)
    this.setupNavigationTracking();

    // Flush queue before page unload
    window.addEventListener('beforeunload', () => {
      this.flush(true);
    });

    // Flush queue when page becomes hidden
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.flush(true);
      }
    });
  }

  /**
   * Setup navigation tracking for SPAs
   */
  setupNavigationTracking() {
    let lastPath = window.location.pathname;

    // Use MutationObserver to detect URL changes
    const observer = new MutationObserver(debounce(() => {
      const currentPath = window.location.pathname;
      if (currentPath !== lastPath) {
        lastPath = currentPath;
        this.trackPageView();
      }
    }, 100));

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Also listen to popstate for browser back/forward
    window.addEventListener('popstate', () => {
      this.trackPageView();
    });
  }

  /**
   * Track a page view
   */
  trackPageView(pageUrl = window.location.pathname) {
    // Prevent duplicate page views
    const now = Date.now();
    if (this.lastPageView && this.lastPageView.url === pageUrl && (now - this.lastPageView.time) < 1000) {
      this.log('Skipping duplicate page view');
      return;
    }

    this.lastPageView = { url: pageUrl, time: now };

    const event = trackPageView(pageUrl);
    this.queueEvent(event);
    this.log('Page view tracked', event);
  }

  /**
   * Track a click event
   */
  trackClick(event) {
    const clickEvent = trackClick(event, window.location.pathname);
    this.queueEvent(clickEvent);
    this.log('Click tracked', clickEvent);
  }

  /**
   * Track a custom event
   */
  track(eventType, data = {}) {
    const event = {
      session_id: getSessionId(),
      event_type: eventType,
      page_url: data.page_url || window.location.pathname,
      timestamp: new Date().toISOString(),
      metadata: {
        ...data.metadata,
        ...getViewportDimensions(),
        ...getScreenDimensions()
      }
    };

    this.queueEvent(event);
    this.log('Custom event tracked', event);
  }

  /**
   * Queue an event for batch sending
   */
  queueEvent(event) {
    this.eventQueue.push(event);

    // Send immediately if batch size reached
    if (this.eventQueue.length >= this.config.batchSize) {
      this.flush();
    }
  }

  /**
   * Start batch timer
   */
  startBatchTimer() {
    if (this.batchTimer) {
      clearInterval(this.batchTimer);
    }

    this.batchTimer = setInterval(() => {
      if (this.eventQueue.length > 0) {
        this.flush();
      }
    }, this.config.batchInterval);
  }

  /**
   * Flush event queue
   */
  async flush(useBeacon = false) {
    if (this.eventQueue.length === 0) {
      return;
    }

    const events = [...this.eventQueue];
    this.eventQueue = [];

    this.log(`Flushing ${events.length} events`, { useBeacon });

    try {
      if (events.length === 1) {
        await sendEvent(events[0], this.config.apiUrl, useBeacon);
      } else {
        await sendBatchEvents(events, this.config.apiUrl, useBeacon);
      }
      this.log('Events sent successfully');
    } catch (error) {
      this.log('Failed to send events', error);
      // Re-queue events on failure (with limit to prevent infinite growth)
      if (this.eventQueue.length < 100) {
        this.eventQueue.unshift(...events);
      }
    }
  }

  /**
   * Get current session ID
   */
  getSessionId() {
    return getSessionId();
  }

  /**
   * Clear current session
   */
  clearSession() {
    clearSession();
    this.lastPageView = null;
    this.log('Session cleared');
  }

  /**
   * Log debug messages
   */
  log(...args) {
    if (this.config.debug) {
      console.log('[Analytics]', ...args);
    }
  }

  /**
   * Destroy tracker
   */
  destroy() {
    if (this.batchTimer) {
      clearInterval(this.batchTimer);
    }
    this.flush(true);
    this.initialized = false;
    this.log('Tracker destroyed');
  }
}

// Create singleton instance
const tracker = new AnalyticsTracker();

// Export for use in browser
if (typeof window !== 'undefined') {
  window.AnalyticsTracker = AnalyticsTracker;
  window.analytics = tracker;
}

export default tracker;
export { AnalyticsTracker };
