const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const emailService = require('../services/emailService');
const crypto = require('crypto');

class AuthController {
  // Signup
  async signup(req, res, next) {
    try {
      const { name, email, password, role } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'User already exists with this email'
        });
      }

      // Validate role if provided
      const validRoles = ['user', 'admin'];
      const userRole = role && validRoles.includes(role.toLowerCase()) 
        ? role.toLowerCase() 
        : 'user'; // Default to 'user' if not provided or invalid

      // Create user
      const user = await User.create({
        name,
        email: email.toLowerCase(),
        password,
        role: userRole
      });

      // Generate email verification token
      const verificationToken = user.generateEmailVerificationToken();
      await user.save({ validateBeforeSave: false });

      // Send verification email
      try {
        const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email/${verificationToken}`;
        
        await emailService.sendVerificationEmail({
          email: user.email,
          name: user.name,
          verificationUrl
        });

        res.status(201).json({
          success: true,
          message: 'Account created successfully. Please check your email to verify your account.',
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
      } catch (emailError) {
        // If email fails, still create user but log error
        console.error('Email verification error:', emailError);
        user.emailVerificationToken = undefined;
        user.emailVerificationExpires = undefined;
        await user.save({ validateBeforeSave: false });

        res.status(201).json({
          success: true,
          message: 'Account created successfully, but verification email could not be sent. Please contact support.',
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
      }
    } catch (error) {
      next(error);
    }
  }

  // Login
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Validate email and password
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Please provide email and password'
        });
      }

      // Check for user and include password
      const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }

      // Check if password matches
      const isMatch = await user.comparePassword(password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }

      // Generate token
      const token = generateToken(user._id);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          token,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            isEmailVerified: user.isEmailVerified,
            role: user.role
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // Verify Email
  async verifyEmail(req, res, next) {
    try {
      const { token } = req.params;

      // Hash the token
      const hashedToken = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

      // Find user with this token and not expired
      const user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpires: { $gt: Date.now() }
      });

      if (!user) {
        return res.status(400).json({
          success: false,
          error: 'Invalid or expired verification token'
        });
      }

      // Update user
      user.isEmailVerified = true;
      user.emailVerificationToken = undefined;
      user.emailVerificationExpires = undefined;
      await user.save();

      res.status(200).json({
        success: true,
        message: 'Email verified successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  // Resend Verification Email
  async resendVerificationEmail(req, res, next) {
    try {
      const { email } = req.body;

      const user = await User.findOne({ email: email.toLowerCase() });

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      if (user.isEmailVerified) {
        return res.status(400).json({
          success: false,
          error: 'Email already verified'
        });
      }

      // Generate new verification token
      const verificationToken = user.generateEmailVerificationToken();
      await user.save({ validateBeforeSave: false });

      // Send verification email
      try {
        const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email/${verificationToken}`;
        
        await emailService.sendVerificationEmail({
          email: user.email,
          name: user.name,
          verificationUrl
        });

        res.status(200).json({
          success: true,
          message: 'Verification email sent successfully'
        });
      } catch (emailError) {
        console.error('Email verification error:', emailError);
        user.emailVerificationToken = undefined;
        user.emailVerificationExpires = undefined;
        await user.save({ validateBeforeSave: false });

        res.status(500).json({
          success: false,
          error: 'Could not send verification email'
        });
      }
    } catch (error) {
      next(error);
    }
  }

  // Forgot Password
  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;

      const user = await User.findOne({ email: email.toLowerCase() });

      if (!user) {
        // Don't reveal if user exists for security
        return res.status(200).json({
          success: true,
          message: 'If an account exists with this email, a password reset link has been sent'
        });
      }

      // Generate reset token
      const resetToken = user.generatePasswordResetToken();
      await user.save({ validateBeforeSave: false });

      // Send reset email
      try {
        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
        
        await emailService.sendPasswordResetEmail({
          email: user.email,
          name: user.name,
          resetUrl
        });

        res.status(200).json({
          success: true,
          message: 'Password reset email sent successfully'
        });
      } catch (emailError) {
        console.error('Password reset email error:', emailError);
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save({ validateBeforeSave: false });

        res.status(500).json({
          success: false,
          error: 'Could not send password reset email'
        });
      }
    } catch (error) {
      next(error);
    }
  }

  // Reset Password
  async resetPassword(req, res, next) {
    try {
      const { token } = req.params;
      const { password } = req.body;

      // Hash the token
      const hashedToken = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

      // Find user with this token and not expired
      const user = await User.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: Date.now() }
      }).select('+password');

      if (!user) {
        return res.status(400).json({
          success: false,
          error: 'Invalid or expired reset token'
        });
      }

      // Set new password
      user.password = password;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save();

      res.status(200).json({
        success: true,
        message: 'Password reset successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  // Get Current User
  async getMe(req, res, next) {
    try {
      const user = await User.findById(req.user.id);

      res.status(200).json({
        success: true,
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            isEmailVerified: user.isEmailVerified,
            role: user.role,
            createdAt: user.createdAt
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();

