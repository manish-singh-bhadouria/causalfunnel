# User Analytics Backend

A clean, modular backend analytics service built with Node.js, Express.js, and MongoDB for tracking user interactions and providing analytics data.

## Features

- Track user events (page views, clicks)
- Session management and analytics
- Heatmap data for click tracking
- Clean REST API design
- Proper validation and error handling
- Pagination support
- MongoDB indexing for performance

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   └── eventController.js   # Request handlers
│   ├── models/
│   │   └── Event.js             # Mongoose schema
│   ├── routes/
│   │   └── eventRoutes.js       # API routes
│   ├── services/
│   │   └── eventService.js      # Business logic
│   ├── middlewares/
│   │   ├── errorHandler.js      # Error handling
│   │   └── logger.js            # Request logging
│   ├── utils/
│   │   ├── response.js          # Response helpers
│   │   └── validation.js        # Input validation
│   ├── app.js                   # Express app setup
│   └── server.js                # Server entry point
├── package.json
├── .env.example
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)

### Installation

1. **Clone or navigate to the project directory**

2. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/analytics
   NODE_ENV=development
   ```

4. **Start MongoDB**
   ```bash
   # macOS with Homebrew
   brew services start mongodb-community
   
   # Or run directly
   mongod --dbpath /path/to/data/directory
   ```

5. **Start the server**
   ```bash
   # Development mode (with auto-reload)
   npm run dev
   
   # Production mode
   npm start
   ```

The server will start on `http://localhost:5000`

## API Endpoints

### 1. Track Event

**POST** `/api/events`

Track user interaction events.

**Request Body:**
```json
{
  "session_id": "abc123",
  "event_type": "click",
  "page_url": "/products",
  "timestamp": "2026-01-01T10:00:00Z",
  "coordinates": {
    "x": 120,
    "y": 340
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "event_id": "507f1f77bcf86cd799439011",
    "message": "Event tracked successfully"
  }
}
```

**Notes:**
- `event_type` must be either `"page_view"` or `"click"`
- `coordinates` are required only for `"click"` events
- `timestamp` must be a valid ISO 8601 date string

---

### 2. Get Sessions

**GET** `/api/sessions?page=1&limit=10`

Retrieve all sessions with aggregated data.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)

**Response:**
```json
{
  "success": true,
  "data": {
    "sessions": [
      {
        "session_id": "abc123",
        "total_events": 15,
        "first_activity": "2026-01-01T10:00:00Z",
        "latest_activity": "2026-01-01T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "pages": 5
    }
  }
}
```

**Notes:**
- Sessions are sorted by latest activity (most recent first)

---

### 3. Get Session Events

**GET** `/api/sessions/:sessionId/events`

Retrieve all events for a specific session in chronological order.

**Response:**
```json
{
  "success": true,
  "data": {
    "session_id": "abc123",
    "events": [
      {
        "event_type": "page_view",
        "page_url": "/home",
        "timestamp": "2026-01-01T10:00:00Z"
      },
      {
        "event_type": "click",
        "page_url": "/products",
        "timestamp": "2026-01-01T10:05:00Z",
        "coordinates": {
          "x": 120,
          "y": 340
        }
      }
    ]
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Session not found"
}
```

---

### 4. Get Heatmap Data

**GET** `/api/heatmap?page=/home`

Retrieve click coordinates for a specific page.

**Query Parameters:**
- `page` (required): Page URL to get heatmap data for

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "x": 120,
      "y": 340
    },
    {
      "x": 220,
      "y": 150
    }
  ]
}
```

**Notes:**
- Returns only `"click"` events
- Empty array if no clicks found for the page

---

### Health Check

**GET** `/health`

Check if the server is running.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-01-01T10:00:00Z"
}
```

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

**Common HTTP Status Codes:**
- `400` - Bad Request (validation errors, malformed data)
- `404` - Not Found (invalid routes, session not found)
- `500` - Internal Server Error (database errors, unexpected errors)

## Database Schema

### Event Model

```javascript
{
  session_id: String,      // Required, indexed
  event_type: String,      // Required, enum: ['page_view', 'click'], indexed
  page_url: String,        // Required, indexed
  timestamp: Date,         // Required, indexed
  coordinates: {
    x: Number,            // Required for click events
    y: Number             // Required for click events
  },
  createdAt: Date,        // Auto-generated
  updatedAt: Date         // Auto-generated
}
```

**Indexes:**
- `session_id` (single)
- `event_type` (single)
- `page_url` (single)
- `timestamp` (single)
- `{ session_id: 1, timestamp: 1 }` (compound)
- `{ page_url: 1, event_type: 1 }` (compound)

## Sample Requests

### Using cURL

**Track a page view:**
```bash
curl -X POST http://localhost:5000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "user123",
    "event_type": "page_view",
    "page_url": "/home",
    "timestamp": "2026-05-12T10:00:00Z"
  }'
```

**Track a click:**
```bash
curl -X POST http://localhost:5000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "user123",
    "event_type": "click",
    "page_url": "/products",
    "timestamp": "2026-05-12T10:05:00Z",
    "coordinates": {
      "x": 250,
      "y": 400
    }
  }'
```

**Get sessions:**
```bash
curl http://localhost:5000/api/sessions?page=1&limit=10
```

**Get session events:**
```bash
curl http://localhost:5000/api/sessions/user123/events
```

**Get heatmap data:**
```bash
curl http://localhost:5000/api/heatmap?page=/products
```

## Assumptions Made

1. **Session Management**: Sessions are identified by `session_id` provided by the client. No server-side session creation or expiration logic.

2. **Timestamp Handling**: Timestamps are provided by the client in ISO 8601 format. Server trusts client timestamps.

3. **Coordinates**: Click coordinates are relative to the viewport/page. No validation of coordinate ranges.

4. **Page URLs**: Page URLs are stored as-is without normalization (e.g., `/home` and `/home/` are treated as different pages).

5. **Pagination**: Default pagination is 10 items per page with a maximum of 100 items per page.

6. **Data Retention**: No automatic data cleanup or archival. All events are stored indefinitely.

7. **Concurrency**: No duplicate event detection. Same event can be tracked multiple times.

8. **Authentication**: No authentication or authorization. All endpoints are publicly accessible.

## Edge Cases Handled

- Missing or invalid required fields
- Invalid event types
- Invalid timestamp formats
- Missing coordinates for click events
- Invalid pagination parameters
- Non-existent session IDs
- Empty heatmap data
- Malformed JSON payloads
- Database connection failures
- Invalid route requests

## Development Notes

- Controllers are kept thin, delegating business logic to services
- Services handle all database operations and aggregations
- Validation is centralized in utility functions
- Response format is consistent across all endpoints
- Error handling is centralized in middleware
- MongoDB indexes are optimized for common query patterns

## Future Enhancements (Optional)

- Rate limiting for event tracking
- Event batching for high-volume tracking
- Real-time analytics with WebSockets
- Data aggregation and caching
- User authentication and API keys
- Event filtering and search
- Data export functionality
- Analytics dashboard
- Event replay functionality

## License

ISC
