# PPRA Tender Monitor

A web application that monitors the PPRA (Public Procurement Regulatory Authority) website for new tenders and sends real-time notifications via the website and email.

## Features

- 🔍 **Automatic Monitoring**: Continuously monitors the PPRA tenders page for new publications
- 🔔 **Real-time Notifications**: Instant website notifications when new tenders are detected
- 📧 **Email Alerts**: Automatic email notifications for new tenders
- 📊 **Dashboard**: View statistics and browse all detected tenders
- 💾 **Database Storage**: SQLite database to track and store tender information
- 🌐 **WebSocket Support**: Real-time updates using Socket.IO

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Email account for sending notifications (Gmail recommended)

## Installation

1. **Clone or download this repository**

2. **Install backend dependencies:**
   ```bash
   npm install
   ```

3. **Install frontend dependencies:**
   ```bash
   cd client
   npm install
   cd ..
   ```

   Or install all at once:
   ```bash
   npm run install-all
   ```

4. **Configure environment variables:**
   
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   NODE_ENV=development
   
   # Database
   DB_PATH=./database.db
   
   # Email Configuration (Gmail example)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   EMAIL_FROM=your-email@gmail.com
   EMAIL_TO=recipient@example.com
   
   # Scraper Configuration
   SCRAPE_INTERVAL_MINUTES=30
   PPRA_URL=https://ppra.gov.pk/#/tenders/activetenders
   ```

   **Note for Gmail users:**
   - You need to generate an "App Password" instead of your regular password
   - Go to Google Account → Security → 2-Step Verification → App passwords
   - Generate a password for "Mail" and use it in `EMAIL_PASS`

## Running the Application

### Development Mode

1. **Start the backend server:**
   ```bash
   npm run dev
   ```
   Or:
   ```bash
   npm start
   ```

2. **In a new terminal, start the frontend:**
   ```bash
   npm run client
   ```

3. **Open your browser:**
   - Frontend: http://localhost:3000
   - API: http://localhost:5000/api

### Production Mode

1. **Build the frontend:**
   ```bash
   npm run build
   ```

2. **Start the server:**
   ```bash
   NODE_ENV=production npm start
   ```

## How It Works

1. **Scraping Service**: The backend uses Puppeteer to scrape the PPRA website at regular intervals (default: every 30 minutes)

2. **Database**: New tenders are stored in SQLite database. The system compares new scrapes with existing records to detect new tenders

3. **Notifications**: When a new tender is detected:
   - A notification is created in the database
   - Real-time notification is sent via WebSocket to connected clients
   - Email notification is sent to the configured recipient

4. **Frontend**: The React frontend displays:
   - Statistics dashboard
   - List of all tenders
   - Real-time notification center

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/tenders` - Get all tenders (supports `limit`, `offset`, `status` query params)
- `GET /api/tenders/:id` - Get specific tender
- `GET /api/tenders/stats/summary` - Get statistics
- `GET /api/notifications` - Get all notifications
- `GET /api/notifications/unread/count` - Get unread notification count
- `PUT /api/notifications/:id/read` - Mark notification as read

## Configuration

### Scraping Interval

Change `SCRAPE_INTERVAL_MINUTES` in `.env` to adjust how often the scraper runs (in minutes).

### Email Settings

Update email configuration in `.env`:
- `EMAIL_HOST`: SMTP server hostname
- `EMAIL_PORT`: SMTP port (587 for TLS, 465 for SSL)
- `EMAIL_USER`: Your email username
- `EMAIL_PASS`: Your email password or app password
- `EMAIL_FROM`: Sender email address
- `EMAIL_TO`: Recipient email address

## Troubleshooting

### Scraper not finding tenders

The PPRA website structure may change. You may need to update the selectors in `server/services/scraper.js` to match the current website structure.

### Email not sending

1. Check your email credentials in `.env`
2. For Gmail, ensure you're using an App Password, not your regular password
3. Check that 2-Step Verification is enabled
4. Verify SMTP settings match your email provider

### Browser notifications not showing

- Ensure you've granted notification permissions in your browser
- Check browser console for errors

## Technologies Used

- **Backend**: Node.js, Express.js
- **Frontend**: React
- **Database**: SQLite3
- **Web Scraping**: Puppeteer
- **Real-time**: Socket.IO
- **Email**: Nodemailer
- **Scheduling**: node-cron

## License

MIT

## Disclaimer

This tool is for monitoring purposes only. Please ensure compliance with PPRA's terms of service and website usage policies.

