const nodeMailer = require('nodemailer');
const logger = require('../logger');

const transporter = nodeMailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, 
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

function formatHtmlTemplate(templateId, data) {
  const emailTemplates = {
    1: `
      <div style="font-family: Arial, sans-serif; font-size: 15px;">
        <p>You have a new notification:</p>
        <div style="background: #f0f0f0; padding: 12px; border-left: 4px solid #2196F3;">
          ${data.message || ''}
        </div>
        <p>Regards,<br><strong>Notification Service Team</strong></p>
      </div>
    `,

    2: `
      <div style="font-family: Arial, sans-serif; font-size: 15px;">
        <h2 style="color: green;">✅ Success</h2>
        <p style="background-color: #e8f5e9; padding: 10px; border-left: 4px solid #4CAF50;">
            ${data.message || ''}
        </p>
        <p>Link: <a href="${data.url || '#'}">${data.url || ''}</a></p>
        <p>Thanks,<br><strong>Your App Team</strong></p>
      </div>
    `,

    3: `
      <div style="font-family: Arial, sans-serif; font-size: 15px;">
        <h3 style="color: red;">⚠️ Alert</h3>
        <p>An issue was detected:</p>
        <div style="background-color: #ffebee; padding: 10px; border-left: 4px solid #f44336;">
          ${data.message || ''}
        </div>
        <p>More info: <a href="${data.url || '#'}">${data.url || ''}</a></p>
        <p>OTP: <strong>${data.otp || ''}</strong></p>
        <p>Please check immediately.<br><strong>System Monitoring</strong></p>
      </div>
    `,

    4: `
      <div style="font-family: Arial, sans-serif; font-size: 15px;">
        <p>Hello <strong>${data.username || ''}</strong>,</p>
        <p>Your verification code is:</p>
        <h2 style="color: #4caf50;">${data.otp || ''}</h2>
        <p>You can also verify here: <a href="${data.url || '#'}">${data.url || ''}</a></p>
        <p>This code will expire in 10 minutes.</p>
        <p>Regards,<br><strong>Security Team</strong></p>
      </div>
    `
  };

  return emailTemplates[templateId] || null;
}

async function emailHandler(data) {
  const htmlTemplate = formatHtmlTemplate(data.templateId, data);

  if (!htmlTemplate) {
    logger.error(`No email template found for templateId: ${data.templateId}`);
    throw new Error('Invalid template ID');
  }

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: data.recipient,
    subject: 'New Notification',
    html: htmlTemplate, 
  };

  try {
    await transporter.sendMail(mailOptions);
    logger.info(`Email sent successfully to ${data.recipient}`);
    return mailOptions;
  } catch (error) {
    logger.error(`Failed to send email: ${error.message}`);
    throw error;
  }
}

module.exports = emailHandler;
