# Analytics Tracker SDK

Lightweight client-side analytics tracking library for capturing user interactions.

## Features

- 📊 Automatic page view tracking
- 🖱️ Click event tracking with coordinates
- 📦 Event batching for performance
- 💾 Session management with localStorage
- 🚀 sendBeacon support for reliable tracking
- 🔄 Retry logic for failed requests
- 🎯 Zero dependencies
- 📱 Mobile-friendly

## Installation

### Option 1: Direct Include

```html
<script src="analytics-tracker.js"></script>
<script>
  window.analytics.init({
    apiUrl: 'http://localhost:5001/api',
    autoTrack: true,
    debug: true
  });
</script>
```

### Option 2: ES Module

```javascript
import tracker from './tracker/src/index.js';

tracker.init({
  apiUrl: 'http://localhost:5001/api',
  autoTrack: true
});
```

## Configuration

```javascript
tracker.init({
  apiUrl: 'http://localhost:5001/api',  // Backend API URL
  batchSize: 10,                         // Events per batch
  batchInterval: 5000,                   // Batch interval (ms)
  autoTrack: true,                       // Auto-track page views and clicks
  debug: false                           // Enable debug logging
});
```

## Usage

### Automatic Tracking

```javascript
// Initialize with auto-tracking
tracker.init({ autoTrack: true });

// That's it! Page views and clicks are tracked automatically
```

### Manual Tracking

```javascript
// Track page view
tracker.trackPageView('/custom-page');

// Track click (pass event object)
document.getElementById('button').addEventListener('click', (e) => {
  tracker.trackClick(e);
});

// Track custom event
tracker.track('custom_event', {
  page_url: '/page',
  metadata: {
    custom_field: 'value'
  }
});
```

### Session Management

```javascript
// Get current session ID
const sessionId = tracker.getSessionId();

// Clear session (start new session)
tracker.clearSession();
```

### Advanced

```javascript
// Flush event queue immediately
tracker.flush();

// Destroy tracker
tracker.destroy();
```

## Event Structure

### Page View Event

```json
{
  "session_id": "session_1234567890_abc123",
  "event_type": "page_view",
  "page_url": "/home",
  "timestamp": "2026-05-12T10:00:00.000Z",
  "metadata": {
    "referrer": "https://google.com",
    "title": "Home Page",
    "viewport_width": 1920,
    "viewport_height": 1080,
    "screen_width": 1920,
    "screen_height": 1080
  }
}
```

### Click Event

```json
{
  "session_id": "session_1234567890_abc123",
  "event_type": "click",
  "page_url": "/products",
  "timestamp": "2026-05-12T10:05:00.000Z",
  "metadata": {
    "x": 250,
    "y": 400,
    "element": "button",
    "element_id": "buy-now",
    "element_class": "btn btn-primary",
    "element_path": "div.container > button#buy-now",
    "text": "Buy Now",
    "viewport_width": 1920,
    "viewport_height": 1080,
    "screen_width": 1920,
    "screen_height": 1080
  }
}
```

## How It Works

1. **Session Management**: Generates unique session ID stored in localStorage
2. **Event Batching**: Queues events and sends in batches for performance
3. **Auto-Tracking**: Automatically captures page views and clicks
4. **Reliable Delivery**: Uses sendBeacon for page unload scenarios
5. **Retry Logic**: Re-queues failed events for retry

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT
