# User Analytics Dashboard - Frontend

A clean, responsive analytics dashboard built with React.js and Tailwind CSS for visualizing user interaction data.

## Features

- **Sessions View**: Browse all tracked user sessions with pagination
- **Session Details**: View chronological event timeline for each session
- **Click Heatmap**: Visualize click patterns on different pages
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Clean UI**: Modern, intuitive interface with proper loading and error states

## Tech Stack

- **React 18** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Tailwind CSS** - Utility-first CSS framework
- **Vite** - Fast build tool and dev server

## Project Structure

```
frontend/
├── src/
│   ├── api/
│   │   └── client.js              # Axios instance with interceptors
│   ├── components/
│   │   ├── EmptyState.jsx         # Empty state component
│   │   ├── ErrorMessage.jsx       # Error display component
│   │   ├── HeatmapCanvas.jsx      # Canvas-based heatmap visualization
│   │   ├── Loader.jsx             # Loading spinner
│   │   ├── Navbar.jsx             # Navigation bar
│   │   ├── Pagination.jsx         # Pagination controls
│   │   ├── SessionsTable.jsx      # Sessions data table
│   │   └── Timeline.jsx           # Event timeline component
│   ├── pages/
│   │   ├── SessionsPage.jsx       # Sessions list page
│   │   ├── SessionDetailsPage.jsx # Session detail page
│   │   └── HeatmapPage.jsx        # Heatmap visualization page
│   ├── services/
│   │   └── analyticsService.js    # API service functions
│   ├── styles/
│   │   └── index.css              # Global styles and Tailwind
│   ├── utils/
│   │   └── dateUtils.js           # Date formatting utilities
│   ├── App.jsx                    # Main app component
│   └── main.jsx                   # App entry point
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .env.example
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend API running (see backend README)

### Installation

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file:
   ```
   VITE_API_BASE_URL=http://localhost:5000/api
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

   The app will open at `http://localhost:3000`

5. **Build for production**
   ```bash
   npm run build
   ```

   Production files will be in the `dist/` directory.

6. **Preview production build**
   ```bash
   npm run preview
   ```

## Pages Overview

### 1. Sessions Page (`/`)

Displays all tracked user sessions in a table format.

**Features:**
- Paginated session list (10 per page)
- Session ID, event count, first and latest activity timestamps
- Click on any row to view session details
- Loading states and error handling
- Empty state when no sessions exist

**API Used:** `GET /api/sessions?page=1&limit=10`

---

### 2. Session Details Page (`/sessions/:sessionId`)

Shows a chronological timeline of all events for a specific session.

**Features:**
- Visual timeline with event icons
- Event type badges (page_view, click)
- Page URLs and timestamps
- Click coordinates (when available)
- Back navigation to sessions list
- 404 handling for invalid session IDs

**API Used:** `GET /api/sessions/:sessionId/events`

---

### 3. Heatmap Page (`/heatmap`)

Visualizes click patterns on selected pages.

**Features:**
- Page URL input field
- Quick select buttons for common pages
- Canvas-based heatmap visualization
- Click dots with gradient effect
- Grid background for reference
- Empty state when no clicks found

**API Used:** `GET /api/heatmap?page=/home`

---

## Components

### Reusable Components

**Loader**
- Configurable size (sm, md, lg)
- Optional loading text
- Spinning animation

**EmptyState**
- Customizable icon, title, and message
- Used across all pages for empty data

**ErrorMessage**
- Displays error messages
- Optional retry button
- Consistent error styling

**Pagination**
- Smart page number display
- Previous/Next navigation
- Disabled states for boundaries
- Ellipsis for large page counts

**SessionsTable**
- Responsive table layout
- Clickable rows
- Formatted dates and times
- Event count badges

**Timeline**
- Vertical event timeline
- Color-coded event types
- Icon indicators
- Timestamp formatting

**HeatmapCanvas**
- HTML5 Canvas rendering
- Gradient click visualization
- Grid background
- Responsive sizing

**Navbar**
- Active route highlighting
- Responsive navigation
- Clean, minimal design

---

## API Integration

### API Client (`src/api/client.js`)

Centralized Axios instance with:
- Base URL configuration
- Request/response interceptors
- Error handling
- 10-second timeout

### Analytics Service (`src/services/analyticsService.js`)

Service functions for all API calls:
- `getSessions(page, limit)` - Fetch paginated sessions
- `getSessionEvents(sessionId)` - Fetch session events
- `getHeatmapData(pageUrl)` - Fetch heatmap clicks
- `trackEvent(eventData)` - Track new event (for testing)

---

## Styling

### Tailwind CSS

Custom utility classes defined in `src/styles/index.css`:

```css
.btn-primary    - Primary button style
.btn-secondary  - Secondary button style
.card           - Card container
.input          - Form input style
```

### Responsive Design

- Mobile-first approach
- Responsive tables and layouts
- Touch-friendly click targets
- Optimized for all screen sizes

---

## State Management

Simple state management using:
- React `useState` for local component state
- React `useEffect` for side effects
- No global state library needed (kept simple)

---

## Error Handling

Comprehensive error handling for:
- Network errors
- API errors (4xx, 5xx)
- Invalid data
- Timeout errors
- Malformed responses

All errors display user-friendly messages with retry options.

---

## Loading States

Loading indicators for:
- Initial page loads
- API requests
- Navigation transitions

Uses spinner component with contextual messages.

---

## Edge Cases Handled

✅ No sessions available  
✅ Invalid session IDs (404)  
✅ Failed API calls  
✅ Slow API responses  
✅ Empty heatmap data  
✅ Malformed API responses  
✅ Network disconnection  
✅ Invalid page URLs  
✅ Zero events in session  

---

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

---

## Development Notes

### Code Organization

- **Components**: Small, focused, reusable
- **Pages**: Compose components, handle data fetching
- **Services**: Isolated API logic
- **Utils**: Pure utility functions

### Best Practices

- Functional components with hooks
- Proper prop validation
- Consistent naming conventions
- Clean, readable code
- Minimal component nesting
- Separation of concerns

---

## Sample Usage

### View Sessions
1. Navigate to home page (`/`)
2. Browse paginated session list
3. Click any session row to view details

### View Session Timeline
1. Click a session from the sessions page
2. View chronological event timeline
3. See page views and clicks with timestamps

### View Heatmap
1. Navigate to Heatmap page
2. Enter page URL or use quick select
3. Click "Load Heatmap"
4. View click visualization

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:5000/api` |

---

## Assumptions Made

1. **Backend API**: Assumes backend is running and accessible at configured URL
2. **Date Format**: Backend returns ISO 8601 timestamps
3. **Session IDs**: Session IDs are unique strings
4. **Coordinates**: Click coordinates are relative to viewport (0-based)
5. **Page URLs**: Page URLs start with `/`
6. **Pagination**: Backend handles pagination logic
7. **No Authentication**: No auth required for API access

---

## Future Enhancements (Optional)

- Real-time updates with WebSockets
- Advanced filtering and search
- Date range selection
- Export data functionality
- Dark mode toggle
- Session comparison
- Advanced heatmap (intensity-based)
- Charts and statistics
- User preferences persistence
- Keyboard shortcuts

---

## Troubleshooting

### API Connection Issues

If you see "Network error" messages:
1. Verify backend is running (`http://localhost:5000`)
2. Check `.env` file has correct API URL
3. Ensure CORS is enabled on backend
4. Check browser console for errors

### Build Issues

If build fails:
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
```

### Styling Issues

If Tailwind styles don't apply:
```bash
# Ensure PostCSS and Tailwind are installed
npm install -D tailwindcss postcss autoprefixer

# Restart dev server
npm run dev
```

---

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

---

## License

ISC

---

## Contributing

This is a demonstration project. For production use:
- Add comprehensive testing
- Implement authentication
- Add monitoring and analytics
- Optimize bundle size
- Add accessibility improvements
- Implement proper error tracking
