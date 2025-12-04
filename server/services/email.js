const nodemailer = require('nodemailer');

let transporter = null;

function initEmailTransporter() {
  if (!transporter) {
    const isOffice365 = process.env.EMAIL_HOST && process.env.EMAIL_HOST.includes('office365');
    
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: false, // true for 465, false for other ports
      requireTLS: isOffice365, // Office 365 requires TLS
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      },
      tls: {
        ciphers: 'SSLv3' // For Office 365 compatibility
      }
    });
  }
  return transporter;
}

async function sendEmailNotification(tender) {
  const emailTo = process.env.EMAIL_TO;
  const emailFrom = process.env.EMAIL_FROM || process.env.EMAIL_USER;
  
  if (!emailTo || !emailFrom) {
    console.log('Email configuration missing. Skipping email notification.');
    return;
  }
  
  try {
    const emailTransporter = initEmailTransporter();
    
    const mailOptions = {
      from: `"PPRA Tender Monitor" <${emailFrom}>`,
      to: emailTo,
      subject: `New Tender Alert: ${tender.title}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #0066cc; color: white; padding: 20px; text-align: center; }
            .content { background-color: #f9f9f9; padding: 20px; margin-top: 20px; }
            .tender-info { background-color: white; padding: 15px; margin: 10px 0; border-left: 4px solid #0066cc; }
            .button { display: inline-block; padding: 10px 20px; background-color: #0066cc; color: white; text-decoration: none; border-radius: 5px; margin-top: 10px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔔 New Tender Alert</h1>
            </div>
            <div class="content">
              <h2>A new tender has been published on PPRA</h2>
              <div class="tender-info">
                <h3>${tender.title}</h3>
                <p><strong>Organization:</strong> ${tender.organization || 'N/A'}</p>
                <p><strong>Status:</strong> ${tender.status || 'Active'}</p>
                ${tender.description ? `<p><strong>Description:</strong> ${tender.description.substring(0, 300)}...</p>` : ''}
                ${tender.url ? `<a href="${tender.url}" class="button">View Tender Details</a>` : ''}
              </div>
            </div>
            <div class="footer">
              <p>This is an automated notification from PPRA Tender Monitor</p>
              <p>Visit PPRA: <a href="https://ppra.gov.pk/#/tenders/activetenders">https://ppra.gov.pk/#/tenders/activetenders</a></p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
New Tender Alert: ${tender.title}

Organization: ${tender.organization || 'N/A'}
Status: ${tender.status || 'Active'}

${tender.description ? `Description: ${tender.description.substring(0, 300)}...` : ''}

${tender.url ? `View tender: ${tender.url}` : ''}

Visit PPRA: https://ppra.gov.pk/#/tenders/activetenders
      `
    };
    
    const info = await emailTransporter.sendMail(mailOptions);
    console.log('Email notification sent:', info.messageId);
    
  } catch (error) {
    console.error('Error sending email notification:', error);
    throw error;
  }
}

async function testEmailConnection() {
  try {
    const emailTransporter = initEmailTransporter();
    await emailTransporter.verify();
    console.log('Email server connection verified');
    return true;
  } catch (error) {
    console.error('Email server connection failed:', error);
    return false;
  }
}

module.exports = {
  sendEmailNotification,
  testEmailConnection
};

