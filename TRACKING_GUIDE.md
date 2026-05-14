# Event Tracking Guide

Complete guide for registering and tracking events in the User Analytics Application.

## Table of Contents
1. [Quick Start](#quick-start)
2. [Backend Setup](#backend-setup)
3. [Frontend Setup](#frontend-setup)
4. [Tracking Methods](#tracking-methods)
5. [Testing](#testing)

---

## Quick Start

### 1. Seed Sample Data (Backend)

Generate 100 sample events across 5 sessions:

```bash
cd backend
npm run seed
```

This will create sample data with:
- 5 different sessions
- Random page views and clicks
- Events across 6 different pages
- Timestamps within the last 24 hours

### 2. Use Test Events Page (Frontend)

Navigate to `http://localhost:3000/test-events` in your browser to:
- View your current session ID
- Track custom events manually
- Generate 20 random sample events
- Start a new session

---

## Backend Setup

### API Endpoint

**POST** `/api/events`

Track user interaction events.

### Request Format

```json
{
  "session_id": "string (required)",
  "event_type": "page_view | click (required)",
  "page_url": "string (required)",
  "timestamp": "ISO 8601 date string (required)",
  "coordinates": {
    "x": "number (required for click events)",
    "y": "number (required for click events)"
  }
}
```

### Example: Track Page View

```bash
curl -X POST http://localhost:5000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "user_session_123",
    "event_type": "page_view",
    "page_url": "/home",
    "timestamp": "2026-05-12T10:00:00Z"
  }'
```

### Example: Track Click

```bash
curl -X POST http://localhost:5000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "user_session_123",
    "event_type": "click",
    "page_url": "/products",
    "timestamp": "2026-05-12T10:05:00Z",
    "coordinates": {
      "x": 250,
      "y": 400
    }
  }'
```

---

## Frontend Setup

### Method 1: Automatic Tracking (Recommended)

Add automatic tracking to your app by initializing analytics in `main.jsx`:

```javascript
import { initAnalytics } from './utils/analytics';

// Initialize analytics tracking
initAnalytics();
```

This will automatically:
- Track all page views
- Track all clicks with coordinates
- Generate and maintain session IDs
- Send events to the backend

### Method 2: Manual Tracking

Import and use tracking functions:

```javascript
import { trackPageView, trackClick } from './utils/analytics';

// Track a page view
trackPageView('/products');

// Track a click
trackClick('/products', 250, 400);
```

### Method 3: Direct API Call

Use the analytics service directly:

```javascript
import { trackEvent } from './services/analyticsService';

await trackEvent({
  session_id: 'my_session_id',
  event_type: 'click',
  page_url: '/products',
  timestamp: new Date().toISOString(),
  coordinates: { x: 250, y: 400 }
});
```

---

## Tracking Methods

### 1. Using the Test Events Page

**URL:** `http://localhost:3000/test-events`

Features:
- **Current Session Info**: View your active session ID
- **Start New Session**: Clear current session and start fresh
- **Generate Sample Data**: Create 20 random events instantly
- **Track Custom Event**: Manually create specific events
- **API Examples**: Copy-paste cURL commands

### 2. Using Backend Seed Script

Generate bulk sample data:

```bash
cd backend
npm run seed
```

This creates:
- 100 events
- 5 sessions (session_001 to session_005)
- Mix of page views and clicks
- Events on 6 different pages

### 3. Using JavaScript in Browser Console

Open browser console on your app and run:

```javascript
// Track a page view
fetch('http://localhost:5000/api/events', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    session_id: 'test_session',
    event_type: 'page_view',
    page_url: '/home',
    timestamp: new Date().toISOString()
  })
});

// Track a click
fetch('http://localhost:5000/api/events', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    session_id: 'test_session',
    event_type: 'click',
    page_url: '/products',
    timestamp: new Date().toISOString(),
    coordinates: { x: 300, y: 200 }
  })
});
```

### 4. Using Postman or Insomnia

**Endpoint:** `POST http://localhost:5000/api/events`

**Headers:**
```
Content-Type: application/json
```

**Body (Page View):**
```json
{
  "session_id": "postman_session",
  "event_type": "page_view",
  "page_url": "/home",
  "timestamp": "2026-05-12T10:00:00Z"
}
```

**Body (Click):**
```json
{
  "session_id": "postman_session",
  "event_type": "click",
  "page_url": "/products",
  "timestamp": "2026-05-12T10:05:00Z",
  "coordinates": {
    "x": 250,
    "y": 400
  }
}
```

---

## Testing

### 1. Verify Backend is Running

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-05-12T10:00:00.000Z"
}
```

### 2. Track a Test Event

```bash
curl -X POST http://localhost:5000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "test_123",
    "event_type": "page_view",
    "page_url": "/test",
    "timestamp": "2026-05-12T10:00:00Z"
  }'
```

Expected response:
```json
{
  "success": true,
  "data": {
    "event_id": "507f1f77bcf86cd799439011",
    "message": "Event tracked successfully"
  }
}
```

### 3. View Sessions

```bash
curl http://localhost:5000/api/sessions
```

### 4. View Session Events

```bash
curl http://localhost:5000/api/sessions/test_123/events
```

### 5. View Heatmap Data

```bash
curl http://localhost:5000/api/heatmap?page=/products
```

---

## Session Management

### How Sessions Work

- **Session ID**: Unique identifier stored in `sessionStorage`
- **Auto-generated**: Created on first visit
- **Persists**: Until browser tab is closed
- **Format**: `session_${timestamp}_${random}`

### Get Current Session

```javascript
import { getCurrentSessionId } from './utils/analytics';

const sessionId = getCurrentSessionId();
console.log('Current session:', sessionId);
```

### Start New Session

```javascript
import { clearSession, getCurrentSessionId } from './utils/analytics';

clearSession();
const newSessionId = getCurrentSessionId();
console.log('New session:', newSessionId);
```

---

## Event Types

### Page View

Tracks when a user views a page.

**Required Fields:**
- `session_id`
- `event_type: "page_view"`
- `page_url`
- `timestamp`

**Example:**
```json
{
  "session_id": "session_123",
  "event_type": "page_view",
  "page_url": "/home",
  "timestamp": "2026-05-12T10:00:00Z"
}
```

### Click

Tracks when a user clicks on the page.

**Required Fields:**
- `session_id`
- `event_type: "click"`
- `page_url`
- `timestamp`
- `coordinates.x`
- `coordinates.y`

**Example:**
```json
{
  "session_id": "session_123",
  "event_type": "click",
  "page_url": "/products",
  "timestamp": "2026-05-12T10:05:00Z",
  "coordinates": {
    "x": 250,
    "y": 400
  }
}
```

---

## Troubleshooting

### Events Not Appearing

1. **Check backend is running:**
   ```bash
   curl http://localhost:5000/health
   ```

2. **Check MongoDB connection:**
   - Look for "MongoDB Connected" in backend logs
   - Verify `.env` has correct `MONGODB_URI`

3. **Check browser console:**
   - Look for network errors
   - Verify API calls are being made

### CORS Errors

If you see CORS errors in browser console:
- Backend has CORS enabled by default
- Check `VITE_API_BASE_URL` in frontend `.env`
- Ensure backend is running on correct port

### Invalid Session ID

- Session IDs are auto-generated
- Check `sessionStorage` in browser DevTools
- Use Test Events page to view current session

---

## Best Practices

1. **Use Automatic Tracking**: Initialize analytics once in `main.jsx`
2. **Consistent Session IDs**: Let the utility manage sessions
3. **Valid Timestamps**: Always use ISO 8601 format
4. **Coordinate Accuracy**: Use actual click coordinates
5. **Error Handling**: Wrap tracking calls in try-catch
6. **Testing**: Use Test Events page for manual testing
7. **Sample Data**: Use seed script for bulk testing

---

## Quick Reference

### Backend Commands
```bash
npm run dev          # Start backend server
npm run seed         # Generate sample data
```

### Frontend Commands
```bash
npm run dev          # Start frontend server
```

### Key URLs
- Backend API: `http://localhost:5000/api`
- Frontend App: `http://localhost:3000`
- Test Events: `http://localhost:3000/test-events`
- Sessions: `http://localhost:3000/`
- Heatmap: `http://localhost:3000/heatmap`

### API Endpoints
- `POST /api/events` - Track event
- `GET /api/sessions` - Get all sessions
- `GET /api/sessions/:id/events` - Get session events
- `GET /api/heatmap?page=/home` - Get heatmap data
- `GET /health` - Health check
