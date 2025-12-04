# Email Configuration Guide

## Current Setup

Your `.env` file has been configured with:
- **Notification Email**: rimsha.a@ipcentricsys.com
- **SMTP Host**: smtp.office365.com (Office 365)

## Next Steps

### 1. Update Your Email Password

Open the `.env` file and replace `your-password-here` with your actual email password:

```env
EMAIL_PASS=your-actual-password
```

### 2. Office 365 / Outlook Email Setup

If you're using Office 365 (Outlook), you may need to:

**Option A: Use your regular password**
- If your organization allows SMTP with regular password, use your Outlook password

**Option B: Use App Password (Recommended)**
- Go to: https://account.microsoft.com/security
- Enable 2-Step Verification
- Go to: https://account.microsoft.com/security/app-passwords
- Generate an app password for "Mail"
- Use this app password in `EMAIL_PASS`

**Option C: If using different email provider**

If `ipcentricsys.com` uses a different email provider, update the SMTP settings:

**For Gmail:**
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
```

**For Custom SMTP:**
```env
EMAIL_HOST=mail.ipcentricsys.com
EMAIL_PORT=587
# or 465 for SSL
```

### 3. Test Email Configuration

After updating your password, you can test the email setup:

1. Start the server: `npm run dev`
2. The server will verify email connection on startup
3. Check the console for any email connection errors
4. Trigger a manual scrape from the dashboard to test email sending

### 4. Multiple Recipients (Optional)

If you want to send notifications to multiple email addresses, you can update `EMAIL_TO` in `.env`:

```env
EMAIL_TO=rimsha.a@ipcentricsys.com,another@email.com,third@email.com
```

## Troubleshooting

### "Authentication failed" error
- Verify your password is correct
- Check if 2-Step Verification is enabled (may need app password)
- Ensure your account allows SMTP access

### "Connection timeout" error
- Check if your network/firewall allows SMTP connections
- Verify the SMTP host and port are correct
- Try port 465 with `secure: true` if port 587 doesn't work

### "Relay access denied" error
- Your email provider may require authentication
- Check if SMTP authentication is enabled in your email account settings

## Need Help?

If you're unsure about your email provider's SMTP settings, contact your IT administrator or check your email provider's documentation.

