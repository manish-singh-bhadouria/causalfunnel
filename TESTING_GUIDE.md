# Testing Guide: User-Specific Heatmap Feature

## 🎯 Objective
Verify that the heatmap shows **only individual user clicks**, not all clicks from all users.

---

## 🚀 Prerequisites

### 1. Start Backend Server
```bash
cd backend
npm start
```
Server should run on: `http://localhost:5001`

### 2. Start Frontend Server
```bash
cd frontend
npm run dev
```
Frontend should run on: `http://localhost:5173`

### 3. Ensure MongoDB is Running
```bash
# Check if MongoDB is running
mongosh

# Or start MongoDB if needed
brew services start mongodb-community
```

---

## 📋 Test Scenario: Multiple Users with Different Click Patterns

### Step 1: Create Test User #1 (Alice)

1. Open browser: `http://localhost:5173`
2. Click **Register** (top right)
3. Fill in:
   - Name: `Alice`
   - Email: `alice@test.com`
   - Password: `password123`
4. Click **Register**
5. Should auto-login and redirect to `/home`

### Step 2: Generate Clicks for Alice

1. You should see the UserHomePage with links and dots
2. **Click on these specific areas:**
   - Click "Products" link (top-left area)
   - Click "Services" link (top-right area)
   - Click Dot #1 (blue dot)
   - Click Dot #2 (green dot)
3. **Verify notifications appear:**
   - Green popup should show "🖱️ Click logged at (x, y)!"
   - Should see 4 notifications total
4. **Logout** (click Logout button in navbar)

### Step 3: Create Test User #2 (Bob)

1. Click **Register** again
2. Fill in:
   - Name: `Bob`
   - Email: `bob@test.com`
   - Password: `password123`
3. Click **Register**
4. Should auto-login and redirect to `/home`

### Step 4: Generate Different Clicks for Bob

1. **Click on DIFFERENT areas than Alice:**
   - Click "About Us" link (bottom-left area)
   - Click "Contact" link (bottom-right area)
   - Click Dot #5 (yellow dot)
   - Click Dot #8 (pink dot)
2. **Verify notifications appear:**
   - Should see 4 notifications for Bob's clicks
3. **Logout**

### Step 5: Login as Admin

1. Click **Login**
2. Enter admin credentials:
   - Username: `admin`
   - Password: `admin`
3. Click **Login**
4. Should redirect to Dashboard (`/`)

### Step 6: View Alice's Heatmap

1. From Dashboard, click on **"Total Users"** card
2. Should navigate to `/users` page
3. Find **Alice** in the users table
4. Click on Alice's row (or "View Details →" button)
5. Should navigate to `/users/:aliceId`

**Expected Result:**
- ✅ Page title: "User Activity Heatmap"
- ✅ Shows: "User ID: [Alice's MongoDB ID]"
- ✅ Heatmap loads for `/home` by default
- ✅ Shows "4 clicks recorded by this user"
- ✅ Heatmap displays 4 red dots in the areas Alice clicked:
  - Top-left (Products link)
  - Top-right (Services link)
  - Position of Dot #1
  - Position of Dot #2
- ✅ **Should NOT show Bob's clicks**

### Step 7: View Bob's Heatmap

1. Click "← Back to Users"
2. Find **Bob** in the users table
3. Click on Bob's row
4. Should navigate to `/users/:bobId`

**Expected Result:**
- ✅ Shows: "User ID: [Bob's MongoDB ID]"
- ✅ Shows "4 clicks recorded by this user"
- ✅ Heatmap displays 4 red dots in DIFFERENT areas:
  - Bottom-left (About Us link)
  - Bottom-right (Contact link)
  - Position of Dot #5
  - Position of Dot #8
- ✅ **Should NOT show Alice's clicks**

### Step 8: Test Different Pages

1. While viewing Bob's heatmap, click on **"/products"** quick select button
2. Should show: "No Click Data - This user has no clicks recorded for /products"
3. Click back to **"/home"**
4. Should show Bob's 4 clicks again

---

## ✅ Success Criteria

### Individual User Filtering Works If:
- [x] Alice's heatmap shows only Alice's 4 clicks
- [x] Bob's heatmap shows only Bob's 4 clicks
- [x] The click positions are different for each user
- [x] No overlap between Alice's and Bob's heatmaps
- [x] Click count is accurate (4 for each user)
- [x] Empty state shows when user has no clicks on a page

### Navigation Works If:
- [x] Dashboard → Users → User Details flow is smooth
- [x] URL changes to `/users/:userId` when viewing user details
- [x] Back button returns to users list
- [x] User ID is displayed correctly

### UI/UX Works If:
- [x] Loading states appear while fetching data
- [x] Error messages show if API fails
- [x] Empty states show helpful messages
- [x] Quick select buttons work for different pages
- [x] Heatmap canvas renders clicks as red dots

---

## 🐛 Troubleshooting

### Issue: "No Click Data" for all users

**Possible Causes:**
1. Events not being saved to database
2. session_id mismatch

**Debug Steps:**
```bash
# Check MongoDB for events
mongosh
use analytics_db
db.events.find({ event_type: 'click' }).pretty()

# Verify session_id matches user._id
db.events.find({ event_type: 'click' }, { session_id: 1, _id: 0 })
db.users.find({}, { _id: 1, name: 1 })
```

### Issue: Heatmap shows all clicks (not filtered)

**Check:**
1. Verify userId is in URL: `/users/:userId`
2. Check browser console for API call: `GET /api/heatmap?page=/home&userId=...`
3. Check backend logs for userId parameter

**Debug:**
```javascript
// In UserDetailsPage.jsx, add console.log
console.log('userId from URL:', userId);

// In backend eventService.js, add console.log
console.log('Filtering by userId:', userId);
console.log('Query:', query);
```

### Issue: Clicks not being tracked

**Check:**
1. User is logged in (check localStorage for token)
2. Browser console for errors
3. Network tab for failed API calls
4. Backend logs for validation errors

**Verify:**
```javascript
// In UserHomePage.jsx, check user object
console.log('Current user:', user);
console.log('User ID:', user.id);
```

---

## 🔍 Advanced Testing

### Test Case 1: User with No Clicks
1. Register a new user "Charlie"
2. Immediately logout (don't click anything)
3. Login as admin
4. View Charlie's heatmap
5. **Expected:** "No Click Data" message

### Test Case 2: Multiple Pages
1. Login as Alice
2. Click on "Products" link (will navigate to /products)
3. Click some dots on the /products page
4. Logout and login as admin
5. View Alice's heatmap
6. Select "/home" → should show original clicks
7. Select "/products" → should show new clicks
8. **Expected:** Different clicks for different pages

### Test Case 3: Same Position, Different Users
1. Login as Alice, click Dot #1
2. Logout, login as Bob, click Dot #1 (same position)
3. Login as admin
4. View Alice's heatmap → should show 1 click at Dot #1
5. View Bob's heatmap → should show 1 click at Dot #1
6. **Expected:** Each user's heatmap shows their own click, not both

---

## 📊 Database Verification

### Check Events Collection
```javascript
// Connect to MongoDB
mongosh
use analytics_db

// Count total clicks
db.events.countDocuments({ event_type: 'click' })

// Count clicks per user
db.events.aggregate([
  { $match: { event_type: 'click' } },
  { $group: { _id: '$session_id', count: { $sum: 1 } } }
])

// View sample click event
db.events.findOne({ event_type: 'click' })

// Expected structure:
{
  session_id: "507f1f77bcf86cd799439011",  // User's MongoDB ID
  event_type: "click",
  page_url: "/home",
  timestamp: ISODate("2026-05-13T10:30:00.000Z"),
  metadata: {
    x: 450,
    y: 320,
    element: "link",
    element_id: "Products",
    viewport_width: 1920,
    viewport_height: 1080
  }
}
```

### Verify User IDs Match
```javascript
// Get user IDs
db.users.find({}, { _id: 1, name: 1, email: 1 })

// Get session IDs from events
db.events.distinct('session_id')

// They should match!
```

---

## 🎉 Expected Final Result

After completing all tests:

1. **Alice's Heatmap** (`/users/:aliceId`)
   - Shows 4 clicks in specific positions
   - Click count: 4
   - Only Alice's interactions visible

2. **Bob's Heatmap** (`/users/:bobId`)
   - Shows 4 clicks in DIFFERENT positions
   - Click count: 4
   - Only Bob's interactions visible

3. **No Cross-Contamination**
   - Alice's heatmap ≠ Bob's heatmap
   - Each user sees only their own data
   - Admin can switch between users seamlessly

4. **Clean UI/UX**
   - Loading states work
   - Empty states are helpful
   - Navigation is intuitive
   - Click counts are accurate

---

## 📝 Test Report Template

```
# Test Report: User-Specific Heatmap

Date: ___________
Tester: ___________

## Test Results

### User Creation
- [ ] Alice created successfully
- [ ] Bob created successfully
- [ ] Both users can login

### Click Tracking
- [ ] Alice's clicks tracked (4 clicks)
- [ ] Bob's clicks tracked (4 clicks)
- [ ] Notifications appeared
- [ ] Events saved to database

### Heatmap Filtering
- [ ] Alice's heatmap shows only Alice's clicks
- [ ] Bob's heatmap shows only Bob's clicks
- [ ] Click counts are accurate
- [ ] No cross-contamination

### Navigation
- [ ] Dashboard → Users works
- [ ] Users → User Details works
- [ ] Back button works
- [ ] URL updates correctly

### Edge Cases
- [ ] Empty state for no clicks
- [ ] Different pages show different clicks
- [ ] Error handling works

## Issues Found
(List any issues here)

## Overall Status
- [ ] PASS - All tests passed
- [ ] FAIL - Issues found (see above)
```

---

## 🚀 Quick Test Script

For rapid testing, you can use this sequence:

```bash
# Terminal 1: Backend
cd backend && npm start

# Terminal 2: Frontend  
cd frontend && npm run dev

# Terminal 3: MongoDB
mongosh
use analytics_db
db.events.countDocuments({ event_type: 'click' })
```

Then in browser:
1. Register Alice → Click 4 times → Logout
2. Register Bob → Click 4 times → Logout
3. Login as admin → View Alice → Verify 4 clicks
4. View Bob → Verify 4 DIFFERENT clicks
5. ✅ Success!

---

## 📞 Support

If tests fail, check:
1. `IMPLEMENTATION_SUMMARY.md` - Architecture details
2. Browser console - Frontend errors
3. Backend terminal - API errors
4. MongoDB - Data verification

**The implementation is complete and should pass all tests!** ✅
