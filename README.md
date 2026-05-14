# User Analytics Application

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Quick Start](#quick-start)
3. [Features](#features)
4. [Architecture](#architecture)
5. [API Documentation](#api-documentation)
6. [Testing](#testing)
7. [Documentation](#documentation)

---

## 🎯 Project Overview

A production-quality full-stack User Analytics Application similar to Hotjar/Mixpanel, built with the MERN stack. Track user interactions, visualize click heatmaps, and analyze user behavior with role-based access control.

### Tech Stack
- **Frontend**: React.js + Vite + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT (JSON Web Tokens)

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

#### 1. Setup Backend
```bash
cd backend
npm install

# Create .env file
cp .env.example .env

# Edit .env with your MongoDB URI
# MONGODB_URI=mongodb://localhost:27017/analytics_db
# JWT_SECRET=your-secret-key
# PORT=5001
```

#### 2. Setup Frontend
```bash
cd frontend
npm install

# Create .env file
cp .env.example .env

# Edit .env
# VITE_API_URL=http://localhost:5001/api
```

#### 3. Start MongoDB
```bash
# macOS with Homebrew
brew services start mongodb-community

# Or manually
mongod --dbpath /path/to/data
```

#### 4. Start Backend Server
```bash
cd backend
npm start
# Server runs on http://localhost:5001
```

#### 5. Start Frontend Server
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:5173
```

#### 6. (Optional) Seed Sample Data
```bash
cd backend
npm run seed
```

### Default Admin Credentials
```
Username: admin
Password: admin
```

---

## ✨ Features

### For Admin Users
- 📊 **Dashboard**: View analytics statistics (total events, users, sessions)
- 👥 **Users Management**: View all registered users
- 🗺️ **User Heatmaps**: Visualize individual user click patterns
- 📈 **Analytics**: Track page views and click events
- 🔍 **User Details**: View individual user activity

### For Regular Users
- 🏠 **Interactive Home Page**: Links and dots to interact with
- 📄 **Automatic Page View Tracking**: Track navigation
- 🖱️ **Click Tracking**: Record click coordinates
- 🔔 **Real-time Notifications**: See what's being tracked
- 🔐 **Secure Authentication**: JWT-based login

### Technical Features
- ✅ Role-based access control (Admin/User)
- ✅ JWT authentication with 7-day expiration
- ✅ Bcrypt password hashing
- ✅ Input validation with Joi
- ✅ Centralized error handling
- ✅ Request logging middleware
- ✅ MongoDB indexes for performance
- ✅ Responsive UI with Tailwind CSS
- ✅ Protected routes (frontend & backend)
- ✅ RESTful API design
- ✅ User-specific heatmap filtering

---

## 🏗️ Architecture

### High-Level Overview
```
Frontend (React) ←→ Backend (Express) ←→ Database (MongoDB)
     │                    │                      │
  Components          Controllers             Collections
  Services            Services                - users
  Context             Middlewares             - events
  Routes              Models
```

### Key Design Decisions

#### 1. session_id = user.id
Events are tracked with `session_id` set to the user's MongoDB ID, creating a direct link between users and their events.

#### 2. Role-Based Access Control
- **Admin**: Access to dashboard, users list, individual user heatmaps
- **User**: Access to home page, can generate tracking events

#### 3. User-Specific Heatmap Filtering
Each user's heatmap shows only their clicks, not all users' clicks. Admin can view individual user heatmaps by clicking on users from the Users page.

For detailed architecture, see [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## 📡 API Documentation

### Base URL
```
http://localhost:5001/api
```

### Authentication Endpoints

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",  // or "admin" for admin
  "password": "password123"
}
```

#### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

#### Get All Users (Admin Only)
```http
GET /auth/users
Authorization: Bearer <token>
```

### Event Tracking Endpoints (User Only)

#### Track Single Event
```http
POST /events
Authorization: Bearer <token>
Content-Type: application/json

{
  "session_id": "user-id",
  "event_type": "click",
  "page_url": "/home",
  "timestamp": "2026-05-13T10:30:00.000Z",
  "metadata": {
    "x": 450,
    "y": 320,
    "element": "button",
    "viewport_width": 1920,
    "viewport_height": 1080
  }
}
```

### Analytics Endpoints (Admin Only)

#### Get Sessions
```http
GET /sessions?page=1&limit=10
Authorization: Bearer <token>
```

#### Get Heatmap Data (User-Specific)
```http
GET /heatmap?page=/home&userId=507f1f77bcf86cd799439011
Authorization: Bearer <token>
```

#### Get Analytics Stats
```http
GET /stats
Authorization: Bearer <token>
```

---

## 🧪 Testing

### Quick Test Flow
1. **Register User** → Create account (e.g., Alice)
2. **Generate Events** → Click links and dots on home page
3. **Logout** → Register another user (e.g., Bob)
4. **Generate Different Events** → Click different areas
5. **Login as Admin** → Use admin/admin
6. **View Users** → Click on "Total Users" card
7. **View Alice's Heatmap** → Click on Alice → See only Alice's clicks
8. **View Bob's Heatmap** → Click on Bob → See only Bob's clicks
9. **Verify Filtering** → Each user's heatmap shows only their clicks

For comprehensive testing instructions, see [TESTING_GUIDE.md](./TESTING_GUIDE.md)

### Database Verification
```bash
mongosh
use analytics_db

# Count events
db.events.countDocuments({ event_type: 'click' })

# View sample event
db.events.findOne({ event_type: 'click' })

# Verify session_id matches user._id
db.events.distinct('session_id')
db.users.find({}, { _id: 1, name: 1 })
```

---

## 📁 Project Structure

```
CausalFunnelAssignment/
├── backend/                 # Express.js backend
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── controllers/    # Request handlers
│   │   ├── middlewares/    # Auth, validation, error handling
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Helper functions
│   │   ├── validators/     # Input validation
│   │   ├── app.js          # Express app setup
│   │   └── server.js       # Server entry point
│   ├── scripts/            # Utility scripts (seed data)
│   └── package.json
│
├── frontend/               # React frontend
│   ├── src/
│   │   ├── api/           # API client setup
│   │   ├── components/    # Reusable components
│   │   ├── context/       # React context (auth)
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service layer
│   │   ├── utils/         # Helper functions
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # Entry point
│   └── package.json
│
├── ARCHITECTURE.md         # Detailed architecture docs
├── IMPLEMENTATION_SUMMARY.md  # Implementation details
├── TESTING_GUIDE.md       # Testing instructions
└── README.md              # This file
```

---

## 📚 Documentation

- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - System architecture, design decisions, data flow
- **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** - User-specific heatmap implementation
- **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** - Comprehensive testing guide with scenarios
- **[Backend README](./backend/README.md)** - Backend-specific documentation
- **[Frontend README](./frontend/README.md)** - Frontend-specific documentation

---

## 🔧 Development

### Available Scripts

#### Backend
```bash
npm start          # Start server (nodemon)
npm run seed       # Seed sample data
```

#### Frontend
```bash
npm run dev        # Start dev server
npm run build      # Build for production
npm run preview    # Preview production build
```

---

## 🐛 Troubleshooting

### Backend won't start
- Check MongoDB is running: `mongosh`
- Verify .env file exists with correct values
- Check port 5001 is not in use: `lsof -i :5001`

### Frontend can't connect to backend
- Verify backend is running on port 5001
- Check VITE_API_URL in frontend/.env
- Check browser console for CORS errors

### Events not being tracked
- Verify user is logged in (check localStorage for token)
- Check browser console for API errors
- Verify backend logs for validation errors

### Heatmap shows no clicks
- Verify user has generated click events
- Check MongoDB: `db.events.find({ event_type: 'click' })`
- Verify userId in URL matches session_id in events
- Ensure you're viewing the correct page (e.g., /home)

### Heatmap shows all clicks instead of user-specific
- Verify URL contains userId: `/users/:userId`
- Check API call includes userId parameter
- Check backend logs for filtering query

---

## 🎯 Key Features Implemented

### ✅ User-Specific Heatmap Filtering
- Each user's heatmap shows **only their clicks**
- Admin can view individual user activity
- Navigation: Dashboard → Users → User Details → Heatmap
- URL structure: `/users/:userId`
- Backend filters events by `session_id === userId`

### ✅ Role-Based Access Control
- **Admin Role**: Dashboard, Users list, User heatmaps
- **User Role**: Home page with interactive elements
- Protected routes on both frontend and backend
- JWT-based authentication

### ✅ Event Tracking
- Automatic page view tracking
- Click tracking with coordinates
- Real-time notifications
- Metadata capture (viewport, screen size, element info)

---

## 🚀 Production Considerations

### Security
- Move admin credentials to environment variables
- Use HTTPS for all communications
- Implement rate limiting
- Add CORS configuration
- Use HTTP-only cookies for tokens

### Performance
- Enable MongoDB connection pooling
- Add Redis caching layer
- Implement CDN for static assets
- Enable gzip compression
- Optimize bundle size

### Monitoring
- Add logging service (Winston, Pino)
- Implement error tracking (Sentry)
- Add performance monitoring
- Set up uptime monitoring

---

## 📞 Support

For issues and questions:
1. Check [TESTING_GUIDE.md](./TESTING_GUIDE.md)
2. Review [ARCHITECTURE.md](./ARCHITECTURE.md)
3. Check browser console and backend logs
4. Verify MongoDB data

---

**Last Updated**: May 13, 2026  
**Version**: 1.0.0  
**Status**: Production Ready ✅

---

## 🎉 Summary

This application successfully implements:
- ✅ Full-stack MERN architecture
- ✅ User authentication with JWT
- ✅ Role-based access control
- ✅ Event tracking system
- ✅ **User-specific heatmap filtering** (shows only individual user clicks)
- ✅ Clean, modular, maintainable code
- ✅ Production-ready features

**The implementation is complete and working as expected!**
# causalfunnel
