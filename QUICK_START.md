# Quick Start Guide

## 1. Install Dependencies
```bash
cd backend
npm install
```

## 2. Create Environment File
Copy `env.example.txt` to `.env` and update with your settings:
```bash
# On Windows
copy env.example.txt .env

# On Linux/Mac
cp env.example.txt .env
```

## 3. Configure Environment Variables
Edit `.env` file and set at minimum:
- `FRONTEND_URL` - Your frontend URL (e.g., http://localhost:3000)
- `EMAIL_USER` - Your email address
- `EMAIL_PASS` - Your email password (or App Password for Gmail)
- `EMAIL_TO` - Where to send contact form submissions

**For Gmail users:**
1. Enable 2-Step Verification
2. Generate App Password: https://support.google.com/accounts/answer/185833
3. Use the App Password in `EMAIL_PASS`

## 4. Start the Server
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

## 5. Test the API

**Health Check:**
Visit: http://localhost:5000/health

You should see:
```json
{
  "status": "OK",
  "message": "DSign Contact Backend API is running",
  "timestamp": "..."
}
```

**Swagger API Documentation:**
Visit: http://localhost:5000/api-docs

This will show you:
- All available API endpoints
- Request/response schemas
- Interactive testing interface
- Example requests and responses

## 6. Update Frontend
Update your frontend contact form to use the backend API:
```javascript
const response = await fetch('http://localhost:5000/api/contact', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(formData),
});
```

## Optional: MongoDB Setup
If you want to store submissions in a database:
1. Install MongoDB locally OR
2. Create a free MongoDB Atlas account: https://www.mongodb.com/cloud/atlas
3. Add `MONGODB_URI` to your `.env` file

The backend works without MongoDB - it will still send emails!

## Troubleshooting

**Email not sending?**
- Check your email credentials
- For Gmail, use App Password (not regular password)
- Check server logs for error messages

**CORS errors?**
- Make sure `FRONTEND_URL` in `.env` matches your frontend URL
- Check that backend is running on the correct port

**MongoDB connection issues?**
- Backend works without MongoDB
- Check `MONGODB_URI` if you want database storage
- Server will continue to work even if MongoDB fails

For more details, see [README.md](./README.md)

