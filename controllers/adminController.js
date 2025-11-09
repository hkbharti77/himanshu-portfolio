const User = require('../models/User');

class AdminController {
  // Update user role (Admin only)
  async updateUserRole(req, res, next) {
    try {
      const { id } = req.params;
      const { role } = req.body;

      // Validate role
      const validRoles = ['user', 'admin'];
      if (!role || !validRoles.includes(role.toLowerCase())) {
        return res.status(400).json({
          success: false,
          error: 'Invalid role. Role must be either "user" or "admin"'
        });
      }

      // Find user
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      // Prevent admin from changing their own role
      if (user._id.toString() === req.user.id.toString()) {
        return res.status(400).json({
          success: false,
          error: 'You cannot change your own role'
        });
      }

      // Update role
      user.role = role.toLowerCase();
      await user.save();

      res.status(200).json({
        success: true,
        message: 'User role updated successfully',
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isEmailVerified: user.isEmailVerified
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Get all users (Admin only)
  async getAllUsers(req, res, next) {
    try {
      const users = await User.find()
        .select('-password -emailVerificationToken -passwordResetToken')
        .sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        count: users.length,
        data: users
      });
    } catch (error) {
      next(error);
    }
  }

  // Get single user by ID (Admin only)
  async getUserById(req, res, next) {
    try {
      const { id } = req.params;

      const user = await User.findById(id)
        .select('-password -emailVerificationToken -passwordResetToken');

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      res.status(200).json({
        success: true,
        data: {
          user
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminController();

