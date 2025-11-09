# User Roles

The backend supports two user roles:

## Roles

### 1. User (`user`)
- **Default role** for all new user registrations
- Standard users who can:
  - Sign up and login
  - Access their own profile
  - Submit contact forms
  - Reset their password

### 2. Admin (`admin`)
- Administrative users with elevated privileges
- Can access:
  - All user endpoints
  - Admin-only routes (when implemented)
  - User management features

## Role Assignment

### Default Behavior
- New users are automatically assigned the `user` role upon signup
- Role is set in the User model: `default: 'user'`

### Changing User Role
To change a user's role to admin, you can:
1. Update directly in MongoDB:
   ```javascript
   db.users.updateOne(
     { email: "admin@example.com" },
     { $set: { role: "admin" } }
   )
   ```

2. Or create an admin user via script (see below)

## Using Roles in Routes

### Protect Routes for Specific Roles

```javascript
const { protect, authorize } = require('../middleware/auth');

// Only admins can access
router.get('/admin/users', protect, authorize('admin'), getUsers);

// Both users and admins can access
router.get('/profile', protect, authorize('user', 'admin'), getProfile);
```

### Example: Admin-Only Route

```javascript
// routes/admin.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

// Get all users (admin only)
router.get('/users', protect, authorize('admin'), async (req, res) => {
  // Admin-only logic here
  const users = await User.find();
  res.json({ success: true, data: users });
});
```

## Role Enum

The role field in the User model is defined as:
```javascript
role: {
  type: String,
  enum: ['user', 'admin'],
  default: 'user'
}
```

## Security

- Roles are validated at the database level (MongoDB enum)
- JWT tokens include the user's role
- Middleware checks roles before allowing access to protected routes
- Invalid roles are rejected by the database schema

