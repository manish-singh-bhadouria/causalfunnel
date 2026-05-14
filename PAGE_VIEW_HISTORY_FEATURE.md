# Page View History Feature

## 📄 Feature Overview

Added a **Page View History** section to the User Details page that shows the admin a chronological list of all URLs visited by a specific user.

---

## ✨ What Was Added

### Backend Changes

#### 1. New Service Function
**File**: `backend/src/services/eventService.js`

```javascript
/**
 * Get user's page view history
 */
export const getUserPageViews = async (userId) => {
  const pageViews = await Event.find({
    session_id: userId,
    event_type: 'page_view'
  })
    .select('page_url timestamp -_id')
    .sort({ timestamp: 1 })  // Chronological order
    .lean();

  return pageViews.map(event => ({
    page_url: event.page_url,
    timestamp: event.timestamp
  }));
};
```

**What it does**: Queries MongoDB for all `page_view` events for a specific user, sorted chronologically.

---

#### 2. New Controller Function
**File**: `backend/src/controllers/eventController.js`

```javascript
/**
 * GET /api/users/:userId/page-views
 * Get user's page view history
 */
export const getUserPageViews = async (req, res, next) => {
  try {
    const { userId } = req.params;

    // Get page views
    const pageViews = await eventService.getUserPageViews(userId);

    return successResponse(res, {
      user_id: userId,
      total_page_views: pageViews.length,
      page_views: pageViews
    });
  } catch (error) {
    next(error);
  }
};
```

**What it does**: Handles the HTTP request and returns the page view history.

---

#### 3. New API Endpoint
**File**: `backend/src/routes/eventRoutes.js`

```javascript
// User page views - admin only
router.get('/users/:userId/page-views',
  protect,
  restrictTo('admin'),
  eventController.getUserPageViews
);
```

**Endpoint**: `GET /api/users/:userId/page-views`  
**Access**: Admin only  
**Returns**: List of page views with timestamps

---

### Frontend Changes

#### 1. New Service Function
**File**: `frontend/src/services/analyticsService.js`

```javascript
/**
 * Get user's page view history
 */
export const getUserPageViews = async (userId) => {
  const response = await apiClient.get(`/users/${userId}/page-views`);
  return response.data;
};
```

**What it does**: Calls the backend API to fetch page view history.

---

#### 2. Updated UserDetailsPage
**File**: `frontend/src/pages/UserDetailsPage.jsx`

**New Features**:
1. **Page View History Table** - Shows all URLs visited by the user
2. **Chronological Order** - Displays visits in the order they occurred
3. **Formatted Timestamps** - Human-readable date/time format
4. **Total Count** - Shows total number of page views
5. **Loading States** - Separate loading for page views
6. **Error Handling** - Graceful error display with retry option
7. **Empty State** - Shows message when no page views exist

---

## 🎨 UI Components

### Page View History Section

```
┌─────────────────────────────────────────────────────────┐
│ 📄 Page View History                                    │
├─────────────────────────────────────────────────────────┤
│ Total page views: 5                                     │
│                                                          │
│ ┌───┬──────────────┬─────────────────────────────────┐ │
│ │ # │ Page URL     │ Timestamp                       │ │
│ ├───┼──────────────┼─────────────────────────────────┤ │
│ │ 1 │ /home        │ May 13, 10:30:15 AM            │ │
│ │ 2 │ /products    │ May 13, 10:31:22 AM            │ │
│ │ 3 │ /services    │ May 13, 10:32:45 AM            │ │
│ │ 4 │ /about       │ May 13, 10:33:10 AM            │ │
│ │ 5 │ /home        │ May 13, 10:35:30 AM            │ │
│ └───┴──────────────┴─────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

**Features**:
- Sequential numbering (#)
- Page URL in monospace font (blue)
- Formatted timestamp (readable format)
- Hover effect on rows
- Responsive table design

---

## 📊 Data Flow

### 1. User Visits Pages
```
User on /home → trackPageView() → POST /api/events
{
  session_id: "user123",
  event_type: "page_view",
  page_url: "/home",
  timestamp: "2026-05-13T10:30:15.000Z"
}
```

### 2. Admin Views History
```
Admin clicks user → UserDetailsPage loads
                  ↓
fetchPageViews() → GET /api/users/user123/page-views
                  ↓
Backend queries:
Event.find({
  session_id: "user123",
  event_type: "page_view"
}).sort({ timestamp: 1 })
                  ↓
Returns: [
  { page_url: "/home", timestamp: "..." },
  { page_url: "/products", timestamp: "..." },
  ...
]
                  ↓
Display in table
```

---

## 🔍 Example API Response

### Request
```http
GET /api/users/663f1a2b3c4d5e6f7a8b9c0d/page-views
Authorization: Bearer <admin-token>
```

### Response
```json
{
  "success": true,
  "data": {
    "user_id": "663f1a2b3c4d5e6f7a8b9c0d",
    "total_page_views": 5,
    "page_views": [
      {
        "page_url": "/home",
        "timestamp": "2026-05-13T10:30:15.000Z"
      },
      {
        "page_url": "/products",
        "timestamp": "2026-05-13T10:31:22.000Z"
      },
      {
        "page_url": "/services",
        "timestamp": "2026-05-13T10:32:45.000Z"
      },
      {
        "page_url": "/about",
        "timestamp": "2026-05-13T10:33:10.000Z"
      },
      {
        "page_url": "/home",
        "timestamp": "2026-05-13T10:35:30.000Z"
      }
    ]
  }
}
```

---

## 🧪 Testing

### Test Scenario 1: User Navigates Multiple Pages

1. **Login as User**
   - Email: `alice@test.com`
   - Password: `password123`

2. **Navigate to Different Pages**
   - Start at `/home` (auto page view)
   - Click "Products" link → navigates to `/products`
   - Click "Services" link → navigates to `/services`
   - Click "About Us" link → navigates to `/about`
   - Click "Contact" link → navigates to `/contact`

3. **Logout and Login as Admin**
   - Username: `admin`
   - Password: `admin`

4. **View Alice's Page History**
   - Go to Dashboard → Users
   - Click on Alice
   - See "Page View History" section at the top
   - Should show 5+ page views in chronological order

**Expected Result**:
```
# | Page URL   | Timestamp
1 | /home      | May 13, 10:30:15 AM
2 | /products  | May 13, 10:31:22 AM
3 | /services  | May 13, 10:32:45 AM
4 | /about     | May 13, 10:33:10 AM
5 | /contact   | May 13, 10:34:05 AM
```

---

### Test Scenario 2: User with No Page Views

1. **Register New User** (but don't navigate anywhere)
2. **Immediately Logout**
3. **Login as Admin**
4. **View New User's Details**

**Expected Result**:
```
📭 No Page Views
This user hasn't visited any pages yet.
```

---

### Test Scenario 3: User Revisits Same Page

1. **Login as User**
2. **Navigate**: /home → /products → /home → /products
3. **Login as Admin**
4. **View User's History**

**Expected Result**:
```
# | Page URL   | Timestamp
1 | /home      | May 13, 10:30:15 AM
2 | /products  | May 13, 10:31:22 AM
3 | /home      | May 13, 10:32:30 AM  ← Revisit
4 | /products  | May 13, 10:33:15 AM  ← Revisit
```

**Note**: Each visit is logged separately, even if it's the same URL.

---

## 🎯 Key Features

### 1. Chronological Order
- Page views are sorted by timestamp (oldest first)
- Shows the exact order of user navigation
- Helps understand user journey

### 2. Timestamp Formatting
```javascript
const formatTimestamp = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};
```

**Output**: `May 13, 10:30:15 AM`

### 3. Responsive Table
- Scrollable on small screens
- Hover effects on rows
- Clean, professional design

### 4. Loading States
- Separate loading for page views and heatmap
- Doesn't block other sections
- Shows spinner while fetching

### 5. Error Handling
- Displays error message if API fails
- Retry button to try again
- Doesn't crash the page

---

## 📈 Use Cases

### 1. User Journey Analysis
Admin can see:
- Which pages users visit first
- Navigation patterns
- Time spent between pages
- Most visited pages per user

### 2. Behavior Tracking
- Identify drop-off points
- See if users return to certain pages
- Understand user flow through the site

### 3. Debugging
- Verify page view tracking is working
- Check if events are being logged correctly
- Troubleshoot user-reported issues

---

## 🔐 Security

### Access Control
- ✅ Endpoint protected with `protect` middleware (JWT required)
- ✅ Restricted to admin role only (`restrictTo('admin')`)
- ✅ Users cannot view other users' page views
- ✅ Regular users cannot access this endpoint

### Data Privacy
- Only shows page URLs and timestamps
- No sensitive user data exposed
- Admin-only access ensures privacy

---

## 🚀 Performance

### Database Query Optimization
```javascript
Event.find({ session_id: userId, event_type: 'page_view' })
  .select('page_url timestamp -_id')  // Only select needed fields
  .sort({ timestamp: 1 })              // Sort in database
  .lean();                             // Return plain objects (faster)
```

**Optimizations**:
1. **Indexed Query**: Uses `session_id` index
2. **Field Projection**: Only selects needed fields
3. **Database Sorting**: Sorts in MongoDB (faster than JS)
4. **Lean Query**: Returns plain objects (less memory)

### Frontend Performance
- Separate loading states (doesn't block heatmap)
- Efficient re-renders
- No unnecessary API calls

---

## 📝 Summary

### What Admin Can Now See:
1. ✅ **Page View History Table** - All URLs visited by user
2. ✅ **Chronological Order** - Exact navigation sequence
3. ✅ **Timestamps** - When each page was visited
4. ✅ **Total Count** - Number of page views
5. ✅ **Click Heatmap** - Where user clicked (existing feature)

### Complete User Activity View:
```
User Details Page
├── Page View History (NEW)
│   ├── Table of all URLs visited
│   ├── Timestamps
│   └── Total count
├── Click Heatmap
│   ├── Page selector
│   ├── Visual heatmap
│   └── Click count
└── Activity Summary
```

---

## ✅ Feature Complete

The admin can now see:
- **WHERE** users clicked (heatmap)
- **WHICH PAGES** users visited (page view history)
- **WHEN** they visited (timestamps)
- **HOW MANY** times (counts)

This provides a complete picture of user activity! 🎉
