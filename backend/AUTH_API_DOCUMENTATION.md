# Authentication API Documentation

Complete guide for user authentication endpoints.

## Base URL

```
http://localhost:5001/api/auth
```

---

## Endpoints

### 1. Register User

Create a new user account.

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Validation Rules:**
- `name`: Required, 2-50 characters
- `email`: Required, valid email format, unique
- `password`: Required, minimum 6 characters

**Success Response (201):**
```json
{
  "success": true,
  "data": {
    "message": "User registered successfully",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "createdAt": "2026-05-12T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (400 - Validation Error):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Name is required",
    "Email must be a valid email address"
  ]
}
```

**Error Response (409 - User Exists):**
```json
{
  "success": false,
  "message": "User with this email already exists"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

---

### 2. Login User

Authenticate user and get access token.

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Validation Rules:**
- `email`: Required
- `password`: Required

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Login successful",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "createdAt": "2026-05-12T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (401 - Invalid Credentials):**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

**Error Response (401 - Account Deactivated):**
```json
{
  "success": false,
  "message": "Account is deactivated. Please contact support."
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

---

### 3. Get Current User Profile

Get authenticated user's profile information.

**Endpoint:** `GET /api/auth/me`

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "createdAt": "2026-05-12T10:00:00.000Z"
    }
  }
}
```

**Error Response (401 - Not Authenticated):**
```json
{
  "success": false,
  "message": "Not authorized. Please login."
}
```

**Error Response (401 - Invalid Token):**
```json
{
  "success": false,
  "message": "Not authorized. Invalid token."
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:5001/api/auth/me \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## Authentication Flow

### 1. Register New User
```
POST /api/auth/register
  ↓
Validate input
  ↓
Check if email exists
  ↓
Hash password
  ↓
Create user in database
  ↓
Generate JWT token
  ↓
Return user + token
```

### 2. Login Existing User
```
POST /api/auth/login
  ↓
Validate input
  ↓
Find user by email
  ↓
Verify password
  ↓
Update last login
  ↓
Generate JWT token
  ↓
Return user + token
```

### 3. Access Protected Routes
```
Request with Authorization header
  ↓
Extract token from header
  ↓
Verify JWT token
  ↓
Get user from database
  ↓
Attach user to request
  ↓
Continue to route handler
```

---

## Using the Token

### In HTTP Headers

```
Authorization: Bearer <your-jwt-token>
```

### Example with Axios (JavaScript)

```javascript
import axios from 'axios';

// Set token in axios defaults
axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

// Or per request
axios.get('/api/auth/me', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### Example with Fetch API

```javascript
fetch('http://localhost:5001/api/auth/me', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
.then(response => response.json())
.then(data => console.log(data));
```

---

## Token Information

- **Type:** JWT (JSON Web Token)
- **Expiration:** 7 days (configurable via `JWT_EXPIRES_IN`)
- **Algorithm:** HS256
- **Payload:**
  ```json
  {
    "id": "user_id",
    "iat": 1234567890,
    "exp": 1234567890
  }
  ```

---

## Security Features

1. **Password Hashing:** Passwords are hashed using bcrypt with salt rounds of 10
2. **JWT Tokens:** Secure token-based authentication
3. **Token Expiration:** Tokens expire after 7 days
4. **Email Uniqueness:** Prevents duplicate accounts
5. **Password Validation:** Minimum 6 characters required
6. **Account Status:** Support for deactivating accounts
7. **Last Login Tracking:** Records user's last login time

---

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created (Registration successful) |
| 400 | Bad Request (Validation error) |
| 401 | Unauthorized (Invalid credentials or token) |
| 403 | Forbidden (Insufficient permissions) |
| 409 | Conflict (User already exists) |
| 500 | Internal Server Error |

---

## Testing with Postman

### 1. Register User
- Method: POST
- URL: `http://localhost:5001/api/auth/register`
- Body (JSON):
  ```json
  {
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123"
  }
  ```

### 2. Login User
- Method: POST
- URL: `http://localhost:5001/api/auth/login`
- Body (JSON):
  ```json
  {
    "email": "test@example.com",
    "password": "test123"
  }
  ```
- Copy the `token` from response

### 3. Get Profile
- Method: GET
- URL: `http://localhost:5001/api/auth/me`
- Headers:
  - Key: `Authorization`
  - Value: `Bearer <paste-token-here>`

---

## Environment Variables

Required in `.env` file:

```env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
```

**Important:** Change `JWT_SECRET` to a strong random string in production!

---

## Protecting Routes

### Require Authentication

```javascript
import { protect } from './middlewares/auth.js';

router.get('/protected-route', protect, controller.handler);
```

### Restrict to Specific Roles

```javascript
import { protect, restrictTo } from './middlewares/auth.js';

router.delete('/admin-only', 
  protect, 
  restrictTo('admin'), 
  controller.handler
);
```

### Optional Authentication

```javascript
import { optionalAuth } from './middlewares/auth.js';

router.get('/public-route', optionalAuth, controller.handler);
// req.user will be available if token is provided
```

---

## Best Practices

1. **Store tokens securely** - Use httpOnly cookies or secure storage
2. **Never expose JWT_SECRET** - Keep it in environment variables
3. **Use HTTPS in production** - Encrypt data in transit
4. **Implement token refresh** - For better security
5. **Add rate limiting** - Prevent brute force attacks
6. **Log authentication events** - For security monitoring
7. **Validate input thoroughly** - Prevent injection attacks
8. **Use strong passwords** - Enforce password policies

---

## Common Issues

### "Not authorized. Please login."
- Token is missing from Authorization header
- Make sure to include: `Authorization: Bearer <token>`

### "Not authorized. Invalid token."
- Token is expired or invalid
- Login again to get a new token

### "User with this email already exists"
- Email is already registered
- Use login endpoint instead

### "Invalid email or password"
- Credentials are incorrect
- Check email and password

---

## Next Steps

- Implement password reset functionality
- Add email verification
- Implement refresh tokens
- Add OAuth providers (Google, GitHub, etc.)
- Add two-factor authentication (2FA)
- Implement rate limiting
- Add account management endpoints
