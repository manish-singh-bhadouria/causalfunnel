# Implementation Summary: User-Specific Heatmap Filtering

## ✅ Task Completed: Show Only Individual User Clicks

### Overview
The system now correctly filters and displays only the clicks from a specific user in their heatmap view. The admin can view individual user activity by clicking on users from the Users page.

---

## 🔄 Data Flow

### 1. Event Tracking (User Side)
**File**: `frontend/src/pages/UserHomePage.jsx`

When a user interacts with the page:
```javascript
await trackEvent({
  session_id: user.id,  // ← User's MongoDB ID
  event_type: 'click',
  page_url: location.pathname,
  timestamp: new Date().toISOString(),
  metadata: { x, y, ... }
});
```

**Key Point**: `session_id` is set to the logged-in user's MongoDB ID (`user.id`)

---

### 2. Navigation (Admin Side)
**File**: `frontend/src/pages/UsersPage.jsx`

When admin clicks on a user:
```javascript
const handleUserClick = (userId) => {
  navigate(`/users/${userId}`);  // ← Navigate with user's ID
};
```

**Route**: `/users/:userId` → `UserDetailsPage`

---

### 3. Heatmap Request (Frontend)
**File**: `frontend/src/pages/UserDetailsPage.jsx`

```javascript
const { userId } = useParams();  // ← Extract from URL
const response = await getHeatmapData(url, userId);  // ← Pass to API
```

**File**: `frontend/src/services/analyticsService.js`

```javascript
export const getHeatmapData = async (pageUrl, userId = null) => {
  const params = { page: pageUrl };
  
  if (userId) {
    params.userId = userId;  // ← Add userId to query params
  }

  const response = await apiClient.get('/heatmap', { params });
  return response.data;
};
```

**API Call**: `GET /api/heatmap?page=/home&userId=507f1f77bcf86cd799439011`

---

### 4. Backend Filtering
**File**: `backend/src/controllers/eventController.js`

```javascript
export const getHeatmap = async (req, res, next) => {
  const { page, userId } = req.query;  // ← Extract userId from query
  
  const coordinates = await eventService.getHeatmapData(page, userId);
  
  return successResponse(res, {
    page_url: page,
    user_id: userId || 'all',
    total_clicks: coordinates.length,
    clicks: coordinates
  });
};
```

**File**: `backend/src/services/eventService.js`

```javascript
export const getHeatmapData = async (pageUrl, userId = null) => {
  const query = {
    page_url: pageUrl,
    event_type: 'click'
  };

  // Filter by user ID if provided
  if (userId) {
    query.session_id = userId;  // ← Filter by session_id === userId
  }

  const clickEvents = await Event.find(query)
    .select('metadata.x metadata.y timestamp session_id -_id')
    .sort({ timestamp: -1 })
    .lean();

  return clickEvents
    .filter(event => event.metadata && event.metadata.x !== undefined && event.metadata.y !== undefined)
    .map(event => ({
      x: event.metadata.x,
      y: event.metadata.y,
      timestamp: event.timestamp
    }));
};
```

**MongoDB Query**:
```javascript
{
  page_url: '/home',
  event_type: 'click',
  session_id: '507f1f77bcf86cd799439011'  // ← User's ID
}
```

---

## 🎯 Key Implementation Details

### 1. Session ID = User ID
- When users log in and interact, their `session_id` is set to their MongoDB `user.id`
- This creates a direct link between User collection and Event collection
- No separate session management needed

### 2. Optional Filtering
- If `userId` is provided → shows only that user's clicks
- If `userId` is null/undefined → shows all clicks (not used in current UI)

### 3. Empty State Handling
**File**: `frontend/src/pages/UserDetailsPage.jsx`

```javascript
{clicks.length === 0 ? (
  <EmptyState
    title="No Click Data"
    message={`This user has no clicks recorded for ${pageUrl}. Try a different page.`}
    icon="🖱️"
  />
) : (
  <HeatmapCanvas clicks={clicks} />
)}
```

---

## 🔐 Security & Access Control

### Admin-Only Access
**File**: `backend/src/routes/eventRoutes.js`

```javascript
router.get('/heatmap',
  protect,              // ← Must be authenticated
  restrictTo('admin'),  // ← Must be admin role
  validator.validateHeatmapQuery,
  eventController.getHeatmap
);
```

### Frontend Route Protection
**File**: `frontend/src/App.jsx`

```javascript
<Route
  path="/users/:userId"
  element={
    <AdminRoute>
      <UserDetailsPage />
    </AdminRoute>
  }
/>
```

---

## 📊 Database Schema

### Event Collection
```javascript
{
  session_id: "507f1f77bcf86cd799439011",  // ← User's MongoDB ID
  event_type: "click",
  page_url: "/home",
  timestamp: "2026-05-13T10:30:00.000Z",
  metadata: {
    x: 450,
    y: 320,
    element: "link",
    viewport_width: 1920,
    viewport_height: 1080
  }
}
```

### Indexes for Performance
```javascript
eventSchema.index({ session_id: 1, timestamp: 1 });
eventSchema.index({ page_url: 1, event_type: 1 });
```

---

## ✅ Testing Checklist

### To Verify Implementation:

1. **Register a User**
   - Go to `/register`
   - Create a new user account

2. **Generate Click Events**
   - Login as the user
   - Navigate to `/home` (UserHomePage)
   - Click on links and dots
   - Verify green notifications appear

3. **View User Heatmap (Admin)**
   - Logout and login as admin (username: `admin`, password: `admin`)
   - Go to Dashboard → Click on "Total Users" card
   - Click on the user you created
   - Should see URL: `/users/:userId`
   - Should see only that user's clicks on the heatmap

4. **Test Multiple Users**
   - Create multiple users
   - Have each user click different areas
   - Verify each user's heatmap shows only their clicks

5. **Test Empty States**
   - View a user who hasn't clicked anything
   - Should see "No Click Data" message
   - Try different pages (e.g., `/products`, `/services`)

---

## 🎨 UI Features

### UserDetailsPage Components:
1. **Back Button** - Navigate back to Users list
2. **User ID Display** - Shows which user's data is being viewed
3. **Page Selector** - Input field + Quick select buttons
4. **Heatmap Canvas** - Visual representation of clicks
5. **Click Count** - Shows number of clicks for current page
6. **Info Card** - Explains what the heatmap shows

### Visual Feedback:
- Loading states with spinner
- Error messages with retry button
- Empty states with helpful messages
- Click count display
- Color-coded quick select buttons

---

## 🚀 Current Status

### ✅ Completed Features:
- [x] User-specific event tracking with `session_id = user.id`
- [x] Backend filtering by userId parameter
- [x] Frontend passes userId from URL params
- [x] Heatmap displays only individual user's clicks
- [x] Empty state handling for users with no clicks
- [x] Admin-only access control
- [x] Clickable user rows in UsersPage
- [x] Clean navigation flow: Dashboard → Users → User Details
- [x] Removed global heatmap from navbar
- [x] Page-specific filtering (e.g., /home, /products)

### 🎯 How It Works:
1. Admin views all users in `/users`
2. Admin clicks on a user → navigates to `/users/:userId`
3. UserDetailsPage extracts `userId` from URL
4. API call: `GET /api/heatmap?page=/home&userId=:userId`
5. Backend filters: `{ page_url: '/home', event_type: 'click', session_id: userId }`
6. Returns only that user's clicks
7. HeatmapCanvas renders the filtered clicks

---

## 📝 Notes

### Why session_id = user.id?
- Simplifies the architecture
- Direct link between users and their events
- No need for separate session management
- Easy to query events by user

### Alternative Approaches Considered:
1. ❌ Separate session table with user_id foreign key (more complex)
2. ❌ Generate random session IDs and link later (requires additional mapping)
3. ✅ Use user.id as session_id (simple, direct, efficient)

### Performance Considerations:
- Compound index on `{ session_id: 1, timestamp: 1 }` for fast queries
- Index on `{ page_url: 1, event_type: 1 }` for page filtering
- Lean queries to reduce memory usage
- Projection to select only needed fields

---

## 🔧 Files Modified

### Frontend:
- ✅ `frontend/src/pages/UserDetailsPage.jsx` - Created new page
- ✅ `frontend/src/pages/UsersPage.jsx` - Added clickable rows
- ✅ `frontend/src/pages/UserHomePage.jsx` - Uses user.id as session_id
- ✅ `frontend/src/services/analyticsService.js` - Added userId parameter
- ✅ `frontend/src/components/Navbar.jsx` - Removed Heatmap link
- ✅ `frontend/src/App.jsx` - Added /users/:userId route

### Backend:
- ✅ `backend/src/services/eventService.js` - Added userId filtering
- ✅ `backend/src/controllers/eventController.js` - Extract userId from query
- ✅ `backend/src/routes/eventRoutes.js` - Admin-only access

---

## 🎉 Result

The system now correctly shows **only individual user clicks** in their heatmap view. Admins can:
1. View all registered users
2. Click on any user to see their activity
3. View user-specific heatmaps filtered by page
4. See accurate click counts per user per page

**The implementation is complete and working as expected!** ✅
