# Quick Setup Guide

## Step 1: Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

Or use the shortcut:
```bash
npm run install-all
```

## Step 2: Configure Environment

Create a `.env` file in the root directory with the following content:

```env
PORT=5000
NODE_ENV=development

# Database
DB_PATH=./database.db

# Email Configuration (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password-here
EMAIL_FROM=your-email@gmail.com
EMAIL_TO=recipient@example.com

# Scraper Configuration
SCRAPE_INTERVAL_MINUTES=30
PPRA_URL=https://ppra.gov.pk/#/tenders/activetenders
```

### Gmail Setup Instructions:

1. Enable 2-Step Verification on your Google Account
2. Go to: https://myaccount.google.com/apppasswords
3. Select "Mail" and "Other (Custom name)"
4. Enter "PPRA Monitor" as the name
5. Click "Generate"
6. Copy the 16-character password and use it as `EMAIL_PASS` in your `.env` file

## Step 3: Run the Application

### Terminal 1 - Backend:
```bash
npm run dev
```

### Terminal 2 - Frontend:
```bash
npm run client
```

## Step 4: Access the Application

- Frontend: http://localhost:3000
- API: http://localhost:5000/api
- Health Check: http://localhost:5000/api/health

## Troubleshooting

### If scraper doesn't find tenders:
The PPRA website structure may have changed. You may need to inspect the website and update selectors in `server/services/scraper.js`.

### If emails don't send:
- Verify your email credentials
- Check that you're using an App Password (not regular password) for Gmail
- Ensure SMTP settings are correct for your email provider

### If you see database errors:
- Make sure you have write permissions in the project directory
- The database file will be created automatically on first run

