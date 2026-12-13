const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  try {
    console.log('🚀 Attempting to send email to:', options.to);
    
    // Validate required options
    if (!options.to || !options.subject || !options.html) {
      throw new Error('Missing required email options: to, subject, or html');
    }

    let transporter;
    const emailUser = (process.env.EMAIL_USER || '').trim();
    const emailPass = (
      process.env.EMAIL_APP_PASSWORD ||
      process.env.EMAIL_PASS ||
      ''
    ).replace(/\s+/g, '');

    // Try different email service configurations
    if (process.env.EMAIL_SERVICE === 'gmail' || !process.env.EMAIL_SERVICE) {
      // Gmail configuration
      console.log('📧 Using Gmail service...');
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: emailUser,
          pass: emailPass,
        }
      });
    } else if (process.env.EMAIL_SERVICE === 'smtp') {
      // Custom SMTP configuration
      console.log('📧 Using custom SMTP...');
      transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: process.env.EMAIL_PORT === '465', // true for 465, false for other ports
        auth: {
          user: emailUser,
          pass: emailPass,
        },
        tls: {
          rejectUnauthorized: false
        }
      });
    } else {
      // Fallback to Ethereal for testing
      console.log('📧 Using Ethereal test account...');
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
    }

    // Verify transporter
    try {
      await transporter.verify();
      console.log('✅ Email transporter verified successfully');
    } catch (verifyError) {
      console.warn('⚠️ Transporter verification failed, but continuing...', verifyError.message);
    }

    // Email options
    const mailOptions = {
      from: process.env.EMAIL_FROM || `"BLITZLY Support" <${process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text
    };

    console.log('📤 Sending email...');
    
    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ Email sent successfully!');
    console.log('📧 Message ID:', info.messageId);
    
    // Log preview URL for Ethereal
    if (process.env.EMAIL_SERVICE === 'ethereal') {
      console.log('👀 Preview URL:', nodemailer.getTestMessageUrl(info));
    }
    
    return {
      success: true,
      messageId: info.messageId,
      response: info.response,
      previewUrl: process.env.EMAIL_SERVICE === 'ethereal' ? nodemailer.getTestMessageUrl(info) : null
    };
    
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    
    // Detailed error messages
    let errorMessage = 'Email could not be sent';
    
    switch (error.code) {
      case 'EAUTH':
        errorMessage = 'Authentication failed. Please check your email credentials.';
        break;
      case 'ENOTFOUND':
        errorMessage = 'Email server not found. Please check your email host configuration.';
        break;
      case 'ECONNECTION':
      case 'ETIMEDOUT':
        errorMessage = 'Connection timeout. Please check your internet connection and email server settings.';
        break;
      case 'EMESSAGE':
        errorMessage = 'Invalid email format. Please check the email content.';
        break;
      default:
        errorMessage = error.message || 'Unknown email error occurred';
    }
    
    throw new Error(errorMessage);
  }
};

module.exports = sendEmail;