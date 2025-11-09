# Authentication API Guide

This guide explains how to use the authentication endpoints in the DSign Contact Backend API.

## Overview

The authentication system includes:
- ✅ User signup with email verification
- ✅ User login with JWT tokens
- ✅ Email verification
- ✅ Password reset via email
- ✅ Protected routes with JWT authentication

## Environment Variables

Add these to your `.env` file:

```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=30d

# Frontend URL (for email links)
FRONTEND_URL=http://localhost:3000
```

## API Endpoints

### 1. Signup (Register New User)

**POST** `/api/auth/signup`

Creates a new user account and sends a verification email.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "password": "password123",
  "role": "user"
}
```

**Note:** The `role` field is optional. If not provided, it defaults to `"user"`. Valid values are `"user"` or `"admin"`.

**Response (201):**
```json
{
  "success": true,
  "message": "Account created successfully. Please check your email to verify your account.",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "user",
      "isEmailVerified": false
    }
  }
}
```

**Note:** A verification email will be sent to the user's email address.

---

### 2. Login

**POST** `/api/auth/login`

Authenticates a user and returns a JWT token.

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "isEmailVerified": true,
      "role": "user"
    }
  }
}
```

**Note:** Use the `token` in the Authorization header for protected routes:
```
Authorization: Bearer <token>
```

---

### 3. Verify Email

**GET** `/api/auth/verify-email/:token`

Verifies the user's email address using the token sent via email.

**URL Parameters:**
- `token` - Email verification token from the email

**Response (200):**
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

**Frontend Integration:**
The verification link should be:
```
http://localhost:3000/verify-email/{token}
```

---

### 4. Resend Verification Email

**POST** `/api/auth/resend-verification`

Resends the email verification link.

**Request Body:**
```json
{
  "email": "john.doe@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Verification email sent successfully"
}
```

---

### 5. Forgot Password

**POST** `/api/auth/forgot-password`

Sends a password reset link to the user's email.

**Request Body:**
```json
{
  "email": "john.doe@example.com"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset email sent successfully"
}
```

**Note:** For security, this endpoint always returns success even if the email doesn't exist.

---

### 6. Reset Password

**POST** `/api/auth/reset-password/:token`

Resets the user's password using the token from the email.

**URL Parameters:**
- `token` - Password reset token from the email

**Request Body:**
```json
{
  "password": "newpassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

**Frontend Integration:**
The reset link should be:
```
http://localhost:3000/reset-password/{token}
```

---

### 7. Get Current User

**GET** `/api/auth/me`

Gets the currently authenticated user's information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "isEmailVerified": true,
      "role": "user",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

---

## Frontend Integration Examples

### Signup
```javascript
const response = await fetch('http://localhost:5000/api/auth/signup', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john.doe@example.com',
    password: 'password123',
    role: 'user' // Optional: 'user' or 'admin', defaults to 'user'
  }),
});

const data = await response.json();
```

### Login
```javascript
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'john.doe@example.com',
    password: 'password123'
  }),
});

const data = await response.json();
// Store token: localStorage.setItem('token', data.data.token);
```

### Protected Route
```javascript
const token = localStorage.getItem('token');

const response = await fetch('http://localhost:5000/api/auth/me', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
});

const data = await response.json();
```

### Forgot Password
```javascript
const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'john.doe@example.com'
  }),
});

const data = await response.json();
```

### Reset Password
```javascript
const token = 'reset-token-from-email';

const response = await fetch(`http://localhost:5000/api/auth/reset-password/${token}`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    password: 'newpassword123'
  }),
});

const data = await response.json();
```

---

## Email Templates

### Email Verification
- **Subject:** "Verify Your Email Address"
- **Link Expires:** 24 hours
- **Contains:** Verification button and link

### Password Reset
- **Subject:** "Reset Your Password"
- **Link Expires:** 1 hour
- **Contains:** Reset button and link

---

## Security Features

1. **Password Hashing:** Passwords are hashed using bcrypt (salt rounds: 12)
2. **JWT Tokens:** Secure token-based authentication
3. **Token Expiration:** Tokens expire after 30 days (configurable)
4. **Email Verification:** Users must verify their email before full access
5. **Password Reset:** Secure token-based password reset
6. **Protected Routes:** JWT middleware protects sensitive endpoints

---

## Error Responses

### Validation Error (400)
```json
{
  "success": false,
  "error": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please enter a valid email address"
    }
  ]
}
```

### Unauthorized (401)
```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

### Not Found (404)
```json
{
  "success": false,
  "error": "User not found"
}
```

---

## Testing with Swagger

1. Start the server: `npm run dev`
2. Visit: `http://localhost:5000/api-docs`
3. Navigate to the "Authentication" section
4. Test endpoints directly from Swagger UI
5. For protected routes, click "Authorize" and enter your JWT token

---

## Next Steps

1. Add JWT_SECRET to your `.env` file
2. Update FRONTEND_URL to match your frontend URL
3. Test signup and login endpoints
4. Check email inbox for verification/reset emails
5. Integrate with your frontend application

