const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const contactController = require('../controllers/contactController');
const { protect, authorize } = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Contact
 *   description: Contact form API endpoints
 */

// Validation middleware
const validateContactForm = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail(),
  
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ min: 3, max: 200 })
    .withMessage('Subject must be between 3 and 200 characters'),
  
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 10, max: 5000 })
    .withMessage('Message must be between 10 and 5000 characters')
];

/**
 * @swagger
 * /api/contact:
 *   post:
 *     summary: Submit a contact form
 *     description: Submit a contact form with name, email, subject, and message. The submission will be sent via email and optionally saved to the database.
 *     tags: [Contact]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ContactForm'
 *           examples:
 *             example1:
 *               summary: Example contact submission
 *               value:
 *                 name: John Doe
 *                 email: john.doe@example.com
 *                 subject: Inquiry about services
 *                 message: I would like to know more about your services and pricing.
 *     responses:
 *       200:
 *         description: Contact form submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ContactResponse'
 *             examples:
 *               success:
 *                 summary: Successful submission
 *                 value:
 *                   success: true
 *                   message: Your message has been received successfully
 *                   data:
 *                     id: "507f1f77bcf86cd799439011"
 *                     savedToDatabase: true
 *                     emailSent: true
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post('/', validateContactForm, async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        errors: errors.array()
      });
    }

    // Process the contact form submission
    const result = await contactController.submitContactForm(req.body);
    
    res.status(200).json({
      success: true,
      message: 'Your message has been received successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/contact:
 *   get:
 *     summary: Get all contact submissions (Admin Only)
 *     description: Retrieve all contact form submissions from the database. This endpoint requires admin authentication.
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of contact submissions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ContactListResponse'
 *             examples:
 *               success:
 *                 summary: List of contacts
 *                 value:
 *                   success: true
 *                   count: 2
 *                   data:
 *                     - _id: "507f1f77bcf86cd799439011"
 *                       name: John Doe
 *                       email: john.doe@example.com
 *                       subject: Inquiry about services
 *                       message: I would like to know more about your services.
 *                       createdAt: "2024-01-01T00:00:00.000Z"
 *                       updatedAt: "2024-01-01T00:00:00.000Z"
 *                     - _id: "507f1f77bcf86cd799439012"
 *                       name: Jane Smith
 *                       email: jane.smith@example.com
 *                       subject: Pricing question
 *                       message: What are your pricing plans?
 *                       createdAt: "2024-01-02T00:00:00.000Z"
 *                       updatedAt: "2024-01-02T00:00:00.000Z"
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         description: Forbidden - Admin access required
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const contacts = await contactController.getAllContacts();
    res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

