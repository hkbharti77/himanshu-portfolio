const Contact = require('../models/Contact');
const emailService = require('../services/emailService');

class ContactController {
  async submitContactForm(formData) {
    const { name, email, subject, message } = formData;

    try {
      // Save to database if MongoDB is connected
      let savedContact = null;
      if (Contact) {
        try {
          savedContact = await Contact.create({
            name,
            email,
            subject,
            message
          });
        } catch (dbError) {
          console.error('Database save error:', dbError.message);
          // Continue even if database save fails
        }
      }

      // Send email notification
      let emailSent = false;
      try {
        await emailService.sendContactEmail({
          name,
          email,
          subject,
          message
        });
        emailSent = true;
      } catch (emailError) {
        console.error('Email send error:', emailError.message);
        // Continue even if email fails - at least log the submission
      }

      // Log the submission
      console.log('Contact form submission received:', {
        name,
        email,
        subject,
        message: message.substring(0, 50) + '...',
        timestamp: new Date().toISOString(),
        savedToDB: !!savedContact,
        emailSent
      });

      return {
        id: savedContact?._id || null,
        savedToDatabase: !!savedContact,
        emailSent
      };
    } catch (error) {
      console.error('Error processing contact form:', error);
      throw new Error('Failed to process contact form submission');
    }
  }

  async getAllContacts() {
    try {
      if (!Contact) {
        return [];
      }
      const contacts = await Contact.find()
        .sort({ createdAt: -1 })
        .select('-__v')
        .limit(100); // Limit to last 100 contacts
      return contacts;
    } catch (error) {
      console.error('Error fetching contacts:', error);
      return [];
    }
  }
}

module.exports = new ContactController();

