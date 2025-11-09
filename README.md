# DSign Contact Form Backend API

A Node.js and Express.js backend API for handling contact form submissions. This backend provides email notifications, optional database storage, and comprehensive validation.

## Features

- ✅ RESTful API for contact form submissions
- ✅ **Swagger API Documentation** - Interactive API docs at `/api-docs`
- ✅ Email notifications using Nodemailer
- ✅ Optional MongoDB database storage
- ✅ Input validation with express-validator
- ✅ CORS support for frontend integration
- ✅ Security headers with Helmet
- ✅ Request logging with Morgan
- ✅ Environment-based configuration
- ✅ Error handling and logging

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Nodemailer** - Email service
- **MongoDB** (optional) - Database for storing submissions
- **Mongoose** (optional) - MongoDB ODM
- **express-validator** - Input validation
- **CORS** - Cross-origin resource sharing
- **Helmet** - Security middleware
- **Morgan** - HTTP request logger
- **dotenv** - Environment variable management
- **Swagger JSDoc** - API documentation generator
- **Swagger UI Express** - Interactive API documentation interface

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (optional - for database storage)
- Email account (Gmail, Outlook, or any SMTP server)

## Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```bash
cp .env.example .env
```

4. Configure your `.env` file with your settings (see Configuration section below)

## Configuration

Create a `.env` file in the backend directory with the following variables:

### Server Configuration
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Email Configuration (Required for email notifications)

For **Gmail**:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=your-email@gmail.com
EMAIL_TO=info@dsign-solutions.com
```

**Note:** For Gmail, you need to:
1. Enable 2-Step Verification
2. Generate an App Password: https://support.google.com/accounts/answer/185833
3. Use the App Password (not your regular password) in `EMAIL_PASS`

For **Outlook/Office 365**:
```env
EMAIL_HOST=smtp.office365.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@outlook.com
EMAIL_PASS=your-password
EMAIL_FROM=your-email@outlook.com
EMAIL_TO=info@dsign-solutions.com
```

For **Other SMTP Servers**:
```env
EMAIL_HOST=your-smtp-server.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@domain.com
EMAIL_PASS=your-password
EMAIL_FROM=your-email@domain.com
EMAIL_TO=recipient@domain.com
```

### MongoDB Configuration (Optional)

**Local MongoDB:**
```env
MONGODB_URI=mongodb://localhost:27017/dsign-contacts
```

**MongoDB Atlas (Cloud):**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dsign-contacts
```

### Optional Settings
```env
# Send confirmation email to user
SEND_CONFIRMATION_EMAIL=true
```

## Running the Server

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000` (or the port specified in your `.env` file).

## Swagger API Documentation

Once the server is running, you can access the interactive Swagger API documentation at:

**http://localhost:5000/api-docs**

The Swagger UI provides:
- 📚 Complete API documentation
- 🧪 Interactive API testing
- 📋 Request/response schemas
- 💡 Example requests and responses
- 🔍 Try-it-out functionality

## API Endpoints

### Health Check
```
GET /health
```
Returns server status and information.

**Response:**
```json
{
  "status": "OK",
  "message": "DSign Contact Backend API is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Submit Contact Form
```
POST /api/contact
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Inquiry about services",
  "message": "I would like to know more about your services."
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Your message has been received successfully",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "savedToDatabase": true,
    "emailSent": true
  }
}
```

**Error Response (400):**
```json
{
  "error": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please enter a valid email address"
    }
  ]
}
```

### Get All Contacts (Optional - for admin use)
```
GET /api/contact
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "subject": "Inquiry",
      "message": "Message content...",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

## Frontend Integration

Update your frontend contact form to point to the backend API:

```javascript
const response = await fetch('http://localhost:5000/api/contact', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: formData.name,
    email: formData.email,
    subject: formData.subject,
    message: formData.message
  }),
});
```

**Note:** Make sure to update `FRONTEND_URL` in your `.env` file to match your frontend URL for CORS to work properly.

## Project Structure

```
backend/
├── controllers/
│   └── contactController.js    # Business logic for contact form
├── models/
│   └── Contact.js              # MongoDB schema/model
├── routes/
│   └── contact.js              # Contact form routes
├── services/
│   └── emailService.js         # Email sending service
├── .env                        # Environment variables (create this)
├── .env.example                # Example environment variables
├── .gitignore                  # Git ignore file
├── package.json                # Dependencies and scripts
├── README.md                   # This file
└── server.js                   # Main server file
```

## Features in Detail

### Email Notifications
- Sends formatted HTML email to the recipient
- Includes all contact form details
- Reply-to set to the submitter's email
- Optional confirmation email to the user

### Database Storage
- Stores all contact submissions in MongoDB
- Includes timestamps (createdAt, updatedAt)
- Indexed for fast queries
- Optional feature - works without database

### Validation
- Name: 2-100 characters
- Email: Valid email format
- Subject: 3-200 characters
- Message: 10-5000 characters
- All fields are required

### Security
- Helmet.js for security headers
- Input validation and sanitization
- CORS configuration
- Error handling without exposing sensitive information

## Troubleshooting

### Email Not Sending
1. Check your email credentials in `.env`
2. For Gmail, ensure you're using an App Password
3. Check if your email provider requires specific settings
4. Check server logs for error messages

### MongoDB Connection Issues
1. Ensure MongoDB is running (if using local MongoDB)
2. Check your `MONGODB_URI` in `.env`
3. Verify network connectivity for MongoDB Atlas
4. The server will continue to work without MongoDB - emails will still be sent

### CORS Errors
1. Update `FRONTEND_URL` in `.env` to match your frontend URL
2. Ensure the frontend is making requests to the correct backend URL
3. Check browser console for specific CORS error messages

## Docker Deployment

### Quick Start with Docker

1. Build the Docker image:
```bash
cd backend
docker build -t dsign-backend .
```

2. Run with Docker Compose:
```bash
docker-compose up -d
```

3. Or run manually:
```bash
docker run -d \
  --name dsign-backend \
  -p 5000:5000 \
  --env-file .env \
  dsign-backend
```

For detailed Docker instructions, see [DOCKER.md](./DOCKER.md)

## Production Deployment

### Option 1: Docker (Recommended)
1. Build Docker image: `docker build -t dsign-backend .`
2. Run container with environment variables
3. Use Docker Compose for orchestration
4. Set up reverse proxy (Nginx) in front of container

### Option 2: PM2 Process Manager
1. Set `NODE_ENV=production` in your `.env` file
2. Install PM2:
```bash
npm install -g pm2
pm2 start server.js --name dsign-backend
```
3. Configure your web server (Nginx, Apache) as a reverse proxy
4. Use environment variables for sensitive data
5. Enable HTTPS for secure connections
6. Set up proper logging and monitoring

## License

ISC

## Support

For issues or questions, please contact the development team.

