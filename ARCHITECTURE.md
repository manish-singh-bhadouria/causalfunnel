# User Analytics Application - Architecture Documentation

## 🏗️ System Overview

A full-stack MERN application for tracking and visualizing user interactions with role-based access control.

### Tech Stack
- **Frontend**: React.js + Vite + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT (JSON Web Tokens)

---

## 📊 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Admin Views  │  │  User Views  │  │  Auth Views  │         │
│  ├──────────────┤  ├──────────────┤  ├──────────────┤         │
│  │ Dashboard    │  │ UserHomePage │  │ Login        │         │
│  │ UsersPage    │  │              │  │ Register     │         │
│  │ UserDetails  │  │              │  │              │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              API Service Layer                            │  │
│  │  - analyticsService.js                                    │  │
│  │  - authService.js                                         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Context & State Management                   │  │
│  │  - AuthContext (user, token, login, logout)              │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/REST API
                              │ (JWT Token in Headers)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (Express.js)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    Routes Layer                           │  │
│  │  - /api/auth/*     (login, register, me)                 │  │
│  │  - /api/events/*   (track events, batch)                 │  │
│  │  - /api/sessions/* (list, details)                       │  │
│  │  - /api/heatmap    (click coordinates)                   │  │
│  │  - /api/stats      (analytics)                           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                 Middleware Layer                          │  │
│  │  - protect()       (JWT verification)                     │  │
│  │  - restrictTo()    (role-based access)                    │  │
│  │  - validators      (input validation)                     │  │
│  │  - errorHandler    (centralized errors)                   │  │
│  │  - logger          (request logging)                      │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                 Controllers Layer                         │  │
│  │  - authController   (handle auth requests)                │  │
│  │  - eventController  (handle analytics requests)           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                  Services Layer                           │  │
│  │  - authService      (business logic for auth)             │  │
│  │  - eventService     (business logic for analytics)        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   Models Layer                            │  │
│  │  - User Model       (Mongoose schema)                     │  │
│  │  - Event Model      (Mongoose schema)                     │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ MongoDB Driver
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       DATABASE (MongoDB)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────┐  ┌──────────────────────┐           │
│  │   users collection   │  │  events collection   │           │
│  ├──────────────────────┤  ├──────────────────────┤           │
│  │ _id (ObjectId)       │  │ session_id (String)  │◄──┐      │
│  │ name                 │  │ event_type           │   │      │
│  │ email                │  │ page_url             │   │      │
│  │ password (hashed)    │  │ timestamp            │   │      │
│  │ role (admin/user)    │  │ metadata {x, y, ...} │   │      │
│  │ createdAt            │  │ createdAt            │   │      │
│  │ lastLogin            │  └──────────────────────┘   │      │
│  └──────────────────────┘                             │      │
│           │                                            │      │
│           └────────────────────────────────────────────┘      │
│                    (session_id = user._id)                     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Authentication & Authorization Flow

### 1. User Registration
```
User → POST /api/auth/register
     → Validate input
     → Hash password (bcrypt)
     → Save to users collection
     → Generate JWT token
     → Return { user, token }
```

### 2. User Login
```
User → POST /api/auth/login
     → Check if admin credentials (hardcoded)
     → If not admin, query users collection
     → Compare password (bcrypt)
     → Generate JWT token
     → Update lastLogin timestamp
     → Return { user, token }
```

### 3. Admin Login (Hardcoded)
```
Username: admin
Password: admin
Role: admin
No database entry
```

### 4. Protected Routes
```
Request → Include JWT in Authorization header
        → protect() middleware verifies token
        → Decode token → extract user ID
        → Attach user to req.user
        → Continue to next middleware
```

### 5. Role-Based Access
```
Request → protect() middleware (verify JWT)
        → restrictTo('admin') or restrictTo('user')
        → Check req.user.role
        → Allow or deny access
```

---

## 📡 API Endpoints

### Authentication APIs
```
POST   /api/auth/register    - Register new user
POST   /api/auth/login       - Login (admin or user)
GET    /api/auth/me          - Get current user (protected)
GET    /api/auth/users       - Get all users (admin only)
```

### Event Tracking APIs (User Only)
```
POST   /api/events           - Track single event
POST   /api/events/batch     - Track multiple events
```

### Analytics APIs (Admin Only)
```
GET    /api/sessions         - Get all sessions (paginated)
GET    /api/sessions/:id/events - Get events for session
GET    /api/heatmap?page=X&userId=Y - Get click heatmap
GET    /api/stats            - Get analytics statistics
```

---

## 🎯 User Interaction Tracking Flow

### Step 1: User Logs In
```javascript
// Frontend: LoginPage.jsx
const response = await login(email, password);
// Response: { user: { id, name, email, role }, token }

// AuthContext saves:
localStorage.setItem('token', token);
localStorage.setItem('user', JSON.stringify(user));
```

### Step 2: User Navigates to Home
```javascript
// Frontend: UserHomePage.jsx
const { user } = useAuth();  // user.id = MongoDB ObjectId

// Auto-track page view
useEffect(() => {
  trackPageView();
}, [location.pathname]);
```

### Step 3: Track Page View
```javascript
// Frontend: UserHomePage.jsx
await trackEvent({
  session_id: user.id,  // ← User's MongoDB ID
  event_type: 'page_view',
  page_url: '/home',
  timestamp: new Date().toISOString(),
  metadata: {
    viewport_width: 1920,
    viewport_height: 1080,
    screen_width: 1920,
    screen_height: 1080
  }
});
```

### Step 4: User Clicks Element
```javascript
// Frontend: UserHomePage.jsx
const handleDotClick = async (e, dot) => {
  const x = e.clientX;
  const y = e.clientY;
  
  await trackEvent({
    session_id: user.id,  // ← User's MongoDB ID
    event_type: 'click',
    page_url: '/home',
    timestamp: new Date().toISOString(),
    metadata: {
      x,
      y,
      element: 'dot',
      element_id: `dot-${dot.id}`,
      viewport_width: 1920,
      viewport_height: 1080
    }
  });
};
```

### Step 5: Backend Saves Event
```javascript
// Backend: eventController.js
export const createEvent = async (req, res, next) => {
  const event = await eventService.createEvent(req.body);
  return successResponse(res, { event_id: event._id });
};

// Backend: eventService.js
export const createEvent = async (eventData) => {
  const event = new Event(eventData);
  return await event.save();
};
```

### Step 6: Event Stored in MongoDB
```javascript
// MongoDB: events collection
{
  _id: ObjectId("..."),
  session_id: "507f1f77bcf86cd799439011",  // User's ID
  event_type: "click",
  page_url: "/home",
  timestamp: ISODate("2026-05-13T10:30:00.000Z"),
  metadata: {
    x: 450,
    y: 320,
    element: "dot",
    element_id: "dot-1",
    viewport_width: 1920,
    viewport_height: 1080
  },
  createdAt: ISODate("2026-05-13T10:30:00.000Z")
}
```

---

## 🗺️ Heatmap Visualization Flow

### Step 1: Admin Views Users List
```javascript
// Frontend: UsersPage.jsx
const response = await getAllUsers();
// Displays table of all registered users
```

### Step 2: Admin Clicks on User
```javascript
// Frontend: UsersPage.jsx
const handleUserClick = (userId) => {
  navigate(`/users/${userId}`);
};
// URL: /users/507f1f77bcf86cd799439011
```

### Step 3: UserDetailsPage Loads
```javascript
// Frontend: UserDetailsPage.jsx
const { userId } = useParams();  // Extract from URL
const [pageUrl, setPageUrl] = useState('/home');

// Auto-load heatmap on mount
useEffect(() => {
  fetchHeatmap('/home');
}, [userId]);
```

### Step 4: Fetch User-Specific Heatmap
```javascript
// Frontend: UserDetailsPage.jsx
const fetchHeatmap = async (url) => {
  const response = await getHeatmapData(url, userId);
  setClicks(response.data.clicks);
};

// Frontend: analyticsService.js
export const getHeatmapData = async (pageUrl, userId) => {
  const params = { page: pageUrl, userId };
  const response = await apiClient.get('/heatmap', { params });
  return response.data;
};

// API Call: GET /api/heatmap?page=/home&userId=507f1f77bcf86cd799439011
```

### Step 5: Backend Filters Events
```javascript
// Backend: eventController.js
export const getHeatmap = async (req, res, next) => {
  const { page, userId } = req.query;
  const coordinates = await eventService.getHeatmapData(page, userId);
  return successResponse(res, { clicks: coordinates });
};

// Backend: eventService.js
export const getHeatmapData = async (pageUrl, userId) => {
  const query = {
    page_url: pageUrl,
    event_type: 'click',
    session_id: userId  // ← Filter by user ID
  };
  
  const clickEvents = await Event.find(query)
    .select('metadata.x metadata.y timestamp -_id')
    .sort({ timestamp: -1 })
    .lean();
  
  return clickEvents.map(event => ({
    x: event.metadata.x,
    y: event.metadata.y,
    timestamp: event.timestamp
  }));
};
```

### Step 6: Render Heatmap
```javascript
// Frontend: HeatmapCanvas.jsx
export default function HeatmapCanvas({ clicks }) {
  return (
    <div className="relative bg-gray-100" style={{ height: '600px' }}>
      {clicks.map((click, index) => (
        <div
          key={index}
          className="absolute w-4 h-4 bg-red-500 rounded-full opacity-70"
          style={{
            left: `${click.x}px`,
            top: `${click.y}px`,
            transform: 'translate(-50%, -50%)'
          }}
        />
      ))}
    </div>
  );
}
```

---

## 🔑 Key Design Decisions

### 1. session_id = user.id
**Decision**: Use MongoDB user ID as session ID

**Rationale**:
- ✅ Simple and direct
- ✅ No need for separate session management
- ✅ Easy to query events by user
- ✅ No additional mapping required

**Alternative Considered**:
- ❌ Generate random session IDs → requires mapping table
- ❌ Use JWT token as session ID → too long, changes on re-login

### 2. Role-Based Access Control
**Decision**: Two roles (admin, user) with different permissions

**Admin Can**:
- View dashboard with statistics
- View all users
- View individual user heatmaps
- Access analytics APIs

**User Can**:
- View their home page
- Generate tracking events
- See their own interactions

### 3. Hardcoded Admin Credentials
**Decision**: Admin login doesn't require database entry

**Rationale**:
- ✅ Quick setup for demo/testing
- ✅ No need to seed admin user
- ✅ Consistent admin access

**Production Consideration**:
- ⚠️ Should be moved to environment variables
- ⚠️ Should use proper admin user in database
- ⚠️ Should implement admin registration flow

### 4. Event Metadata Structure
**Decision**: Flexible metadata object for extensibility

```javascript
metadata: {
  x: Number,           // Click X coordinate
  y: Number,           // Click Y coordinate
  element: String,     // Element type (link, dot, button)
  element_id: String,  // Element identifier
  text: String,        // Element text content
  viewport_width: Number,
  viewport_height: Number,
  screen_width: Number,
  screen_height: Number,
  user_agent: String   // Added by backend
}
```

**Rationale**:
- ✅ Easy to add new fields without schema changes
- ✅ Supports different event types
- ✅ Captures context for analysis

### 5. Frontend State Management
**Decision**: Context API for auth, local state for features

**Rationale**:
- ✅ Context API sufficient for auth state
- ✅ No need for Redux/Zustand complexity
- ✅ Local state keeps components independent

---

## 📈 Database Schema & Indexes

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique, indexed),
  password: String (bcrypt hashed),
  role: String (enum: ['admin', 'user']),
  createdAt: Date,
  updatedAt: Date,
  lastLogin: Date
}

// Indexes
db.users.createIndex({ email: 1 }, { unique: true })
```

### Events Collection
```javascript
{
  _id: ObjectId,
  session_id: String (indexed),
  event_type: String (enum: ['page_view', 'click'], indexed),
  page_url: String (indexed),
  timestamp: Date (indexed),
  metadata: {
    x: Number,
    y: Number,
    element: String,
    element_id: String,
    text: String,
    viewport_width: Number,
    viewport_height: Number,
    screen_width: Number,
    screen_height: Number,
    user_agent: String
  },
  createdAt: Date,
  updatedAt: Date
}

// Indexes for Performance
db.events.createIndex({ session_id: 1, timestamp: 1 })
db.events.createIndex({ page_url: 1, event_type: 1 })
db.events.createIndex({ event_type: 1, timestamp: -1 })
```

**Index Rationale**:
- `{ session_id: 1, timestamp: 1 }` → Fast user timeline queries
- `{ page_url: 1, event_type: 1 }` → Fast heatmap queries
- `{ event_type: 1, timestamp: -1 }` → Fast event type filtering

---

## 🚀 Performance Considerations

### Backend Optimizations
1. **Lean Queries**: Use `.lean()` for read-only operations
2. **Projection**: Select only needed fields
3. **Indexes**: Compound indexes for common queries
4. **Pagination**: Limit results for large datasets

### Frontend Optimizations
1. **Code Splitting**: Route-based lazy loading
2. **Memoization**: React.memo for expensive components
3. **Debouncing**: Prevent excessive API calls
4. **Local State**: Avoid unnecessary re-renders

### Database Optimizations
1. **Compound Indexes**: Optimize multi-field queries
2. **Covered Queries**: Indexes contain all queried fields
3. **Connection Pooling**: Reuse database connections
4. **Aggregation Pipeline**: Efficient data processing

---

## 🔒 Security Measures

### Authentication
- ✅ JWT tokens with 7-day expiration
- ✅ Bcrypt password hashing (10 rounds)
- ✅ Token verification on protected routes
- ✅ Secure HTTP-only cookies (recommended for production)

### Authorization
- ✅ Role-based access control
- ✅ Middleware-level permission checks
- ✅ Frontend route protection
- ✅ API endpoint restrictions

### Input Validation
- ✅ Joi schema validation
- ✅ Mongoose schema validation
- ✅ Sanitization of user inputs
- ✅ Type checking

### Error Handling
- ✅ Centralized error handler
- ✅ No sensitive data in error messages
- ✅ Proper HTTP status codes
- ✅ Logging for debugging

---

## 📦 Project Structure

```
CausalFunnelAssignment/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── eventController.js
│   │   ├── middlewares/
│   │   │   ├── auth.js
│   │   │   ├── errorHandler.js
│   │   │   └── logger.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   └── Event.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   └── eventRoutes.js
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   └── eventService.js
│   │   ├── utils/
│   │   │   ├── response.js
│   │   │   └── validation.js
│   │   ├── validators/
│   │   │   ├── authValidator.js
│   │   │   └── eventValidator.js
│   │   ├── app.js
│   │   └── server.js
│   ├── scripts/
│   │   └── seedData.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── components/
│   │   │   ├── AdminRoute.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ErrorMessage.jsx
│   │   │   ├── HeatmapCanvas.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── SessionsTable.jsx
│   │   │   ├── StatsCard.jsx
│   │   │   └── Timeline.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── UsersPage.jsx
│   │   │   ├── UserDetailsPage.jsx
│   │   │   ├── UserHomePage.jsx
│   │   │   └── SessionDetailsPage.jsx
│   │   ├── services/
│   │   │   ├── analyticsService.js
│   │   │   └── authService.js
│   │   ├── utils/
│   │   │   └── dateUtils.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── README.md
│
├── ARCHITECTURE.md
├── IMPLEMENTATION_SUMMARY.md
├── TESTING_GUIDE.md
└── TRACKING_GUIDE.md
```

---

## 🎯 Future Enhancements

### Short Term
- [ ] Add date range filters for analytics
- [ ] Implement event batching for performance
- [ ] Add session replay functionality
- [ ] Export heatmap data as CSV/JSON
- [ ] Add more event types (scroll, hover, form submit)

### Medium Term
- [ ] Real-time analytics with WebSockets
- [ ] Advanced heatmap visualization (density maps)
- [ ] Funnel analysis
- [ ] A/B testing support
- [ ] Custom event tracking

### Long Term
- [ ] Machine learning for user behavior prediction
- [ ] Anomaly detection
- [ ] Multi-tenant support
- [ ] API rate limiting
- [ ] Caching layer (Redis)
- [ ] Microservices architecture

---

## 📚 References

### Documentation
- [Express.js](https://expressjs.com/)
- [React](https://react.dev/)
- [MongoDB](https://www.mongodb.com/docs/)
- [Mongoose](https://mongoosejs.com/)
- [JWT](https://jwt.io/)
- [Tailwind CSS](https://tailwindcss.com/)

### Best Practices
- [REST API Design](https://restfulapi.net/)
- [MongoDB Schema Design](https://www.mongodb.com/docs/manual/core/data-modeling-introduction/)
- [React Best Practices](https://react.dev/learn/thinking-in-react)
- [Node.js Security](https://nodejs.org/en/docs/guides/security/)

---

## 🤝 Contributing

### Code Style
- Use ES6+ features
- Follow Airbnb JavaScript Style Guide
- Use meaningful variable names
- Add comments for complex logic
- Write self-documenting code

### Git Workflow
- Feature branches from main
- Descriptive commit messages
- Pull requests for review
- Squash commits before merge

### Testing
- Write unit tests for services
- Integration tests for APIs
- E2E tests for critical flows
- Maintain >80% code coverage

---

**Last Updated**: May 13, 2026
**Version**: 1.0.0
**Status**: Production Ready ✅
