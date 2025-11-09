const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.isConfigured = false;
    this.initializeTransporter();
  }

  initializeTransporter() {
    // Support both SMTP_* and EMAIL_* variable names for backward compatibility
    const smtpUsername = process.env.SMTP_USERNAME || process.env.EMAIL_USER;
    const smtpPassword = process.env.SMTP_PASSWORD || process.env.EMAIL_PASS;
    
    // Check if email configuration is provided
    if (!smtpUsername || !smtpPassword) {
      console.log('⚠️  Email service not configured - emails will not be sent');
      console.log('   Set SMTP_USERNAME and SMTP_PASSWORD (or EMAIL_USER and EMAIL_PASS) in .env to enable email notifications');
      return;
    }

    try {
      const smtpServer = process.env.SMTP_SERVER || process.env.EMAIL_HOST || 'smtp.gmail.com';
      const smtpPort = parseInt(process.env.SMTP_PORT || process.env.EMAIL_PORT || '587');
      const useTLS = process.env.SMTP_USE_TLS === 'true' || process.env.EMAIL_SECURE === 'true';
      
      // For port 587, we use TLS (requireTLS), not SSL (secure)
      // For port 465, we use SSL (secure)
      const isSecurePort = smtpPort === 465;
      
      this.transporter = nodemailer.createTransport({
        host: smtpServer,
        port: smtpPort,
        secure: isSecurePort, // true for 465, false for other ports
        requireTLS: !isSecurePort && useTLS, // Use TLS for port 587
        auth: {
          user: smtpUsername,
          pass: smtpPassword
        }
      });

      this.isConfigured = true;
      console.log('✅ Email service configured');
      console.log(`   SMTP Server: ${smtpServer}:${smtpPort}`);
      console.log(`   Username: ${smtpUsername}`);
    } catch (error) {
      console.error('❌ Email service configuration error:', error.message);
    }
  }

  async sendContactEmail(contactData) {
    if (!this.isConfigured || !this.transporter) {
      throw new Error('Email service is not configured');
    }

    const { name, email, subject, message } = contactData;
    const recipientEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_TO || process.env.SMTP_USERNAME || process.env.EMAIL_USER;
    const fromEmail = process.env.SENDER_EMAIL || process.env.EMAIL_FROM || process.env.SMTP_USERNAME || process.env.EMAIL_USER;

    // Email to admin/recipient
    const mailOptions = {
      from: `"${name}" <${fromEmail}>`,
      to: recipientEmail,
      replyTo: email,
      subject: `Contact Form: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #4CAF50; padding-bottom: 10px;">
            New Contact Form Submission
          </h2>
          
          <div style="background-color: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
            <p><strong>Subject:</strong> ${subject}</p>
          </div>
          
          <div style="background-color: #fff; padding: 20px; border-left: 4px solid #4CAF50; padding: 20px; margin: 20px 0;">
            <h3 style="color: #333; margin-top: 0;">Message:</h3>
            <p style="color: #666; line-height: 1.6; white-space: pre-wrap;">${message}</p>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #999; font-size: 12px;">
            <p>This email was sent from the DSign Contact Form.</p>
            <p>Timestamp: ${new Date().toLocaleString()}</p>
          </div>
        </div>
      `,
      text: `
New Contact Form Submission

Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}

---
This email was sent from the DSign Contact Form.
Timestamp: ${new Date().toLocaleString()}
      `
    };

    // Send email
    const info = await this.transporter.sendMail(mailOptions);
    console.log('✅ Contact email sent:', info.messageId);

    // Optionally send confirmation email to the user
    if (process.env.SEND_CONFIRMATION_EMAIL === 'true') {
      await this.sendConfirmationEmail(email, name);
    }

    return info;
  }

  async sendConfirmationEmail(userEmail, userName) {
    if (!this.isConfigured || !this.transporter) {
      return; // Silently fail for confirmation emails
    }

    const fromEmail = process.env.SENDER_EMAIL || process.env.EMAIL_FROM || process.env.SMTP_USERNAME || process.env.EMAIL_USER;

    const mailOptions = {
      from: `"DSign Solutions" <${fromEmail}>`,
      to: userEmail,
      subject: 'Thank you for contacting DSign Solutions',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Thank you for contacting us!</h2>
          
          <p>Dear ${userName},</p>
          
          <p>We have received your message and will get back to you as soon as possible.</p>
          
          <p>Our team typically responds within 24-48 hours during business days.</p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #999; font-size: 12px;">
            <p>Best regards,<br>DSign Solutions Team</p>
          </div>
        </div>
      `,
      text: `
Thank you for contacting us!

Dear ${userName},

We have received your message and will get back to you as soon as possible.

Our team typically responds within 24-48 hours during business days.

Best regards,
DSign Solutions Team
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log('✅ Confirmation email sent to:', userEmail);
    } catch (error) {
      console.error('Error sending confirmation email:', error.message);
    }
  }

  async sendVerificationEmail({ email, name, verificationUrl }) {
    if (!this.isConfigured || !this.transporter) {
      throw new Error('Email service is not configured');
    }

    const fromEmail = process.env.SENDER_EMAIL || process.env.EMAIL_FROM || process.env.SMTP_USERNAME || process.env.EMAIL_USER;

    const mailOptions = {
      from: `"DSign Solutions" <${fromEmail}>`,
      to: email,
      subject: 'Verify Your Email Address',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #4CAF50; padding-bottom: 10px;">
            Verify Your Email Address
          </h2>
          
          <p>Dear ${name},</p>
          
          <p>Thank you for signing up! Please verify your email address by clicking the button below:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
              Verify Email Address
            </a>
          </div>
          
          <p>Or copy and paste this link into your browser:</p>
          <p style="color: #666; word-break: break-all;">${verificationUrl}</p>
          
          <p style="color: #999; font-size: 12px; margin-top: 30px;">
            This link will expire in 24 hours. If you didn't create an account, please ignore this email.
          </p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #999; font-size: 12px;">
            <p>Best regards,<br>DSign Solutions Team</p>
          </div>
        </div>
      `,
      text: `
Verify Your Email Address

Dear ${name},

Thank you for signing up! Please verify your email address by clicking the link below:

${verificationUrl}

This link will expire in 24 hours. If you didn't create an account, please ignore this email.

Best regards,
DSign Solutions Team
      `
    };

    const info = await this.transporter.sendMail(mailOptions);
    console.log('✅ Verification email sent:', info.messageId);
    return info;
  }

  async sendPasswordResetEmail({ email, name, resetUrl }) {
    if (!this.isConfigured || !this.transporter) {
      throw new Error('Email service is not configured');
    }

    const fromEmail = process.env.SENDER_EMAIL || process.env.EMAIL_FROM || process.env.SMTP_USERNAME || process.env.EMAIL_USER;

    const mailOptions = {
      from: `"DSign Solutions" <${fromEmail}>`,
      to: email,
      subject: 'Reset Your Password',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #f44336; padding-bottom: 10px;">
            Reset Your Password
          </h2>
          
          <p>Dear ${name},</p>
          
          <p>You requested to reset your password. Click the button below to reset it:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #f44336; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
              Reset Password
            </a>
          </div>
          
          <p>Or copy and paste this link into your browser:</p>
          <p style="color: #666; word-break: break-all;">${resetUrl}</p>
          
          <p style="color: #999; font-size: 12px; margin-top: 30px;">
            This link will expire in 1 hour. If you didn't request a password reset, please ignore this email and your password will remain unchanged.
          </p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #999; font-size: 12px;">
            <p>Best regards,<br>DSign Solutions Team</p>
          </div>
        </div>
      `,
      text: `
Reset Your Password

Dear ${name},

You requested to reset your password. Click the link below to reset it:

${resetUrl}

This link will expire in 1 hour. If you didn't request a password reset, please ignore this email and your password will remain unchanged.

Best regards,
DSign Solutions Team
      `
    };

    const info = await this.transporter.sendMail(mailOptions);
    console.log('✅ Password reset email sent:', info.messageId);
    return info;
  }

  async verifyConnection() {
    if (!this.transporter) {
      return false;
    }

    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error('Email service verification failed:', error.message);
      return false;
    }
  }
}

module.exports = new EmailService();

