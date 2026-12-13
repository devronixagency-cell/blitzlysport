const nodemailer = require("nodemailer");

// Helper function to create transporter
const createTransporter = () => {
  const service = process.env.EMAIL_SERVICE || "gmail";
  const emailUser = (process.env.EMAIL_USER || "").trim();
  const rawPassword = process.env.EMAIL_APP_PASSWORD || process.env.EMAIL_PASS || "";
  const emailPass = rawPassword.replace(/\s+/g, "");
  const config = {
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  };

  if (service === "gmail") {
    config.service = "gmail";
  } else {
    config.host = process.env.EMAIL_HOST;
    config.port = process.env.EMAIL_PORT;
    config.secure = process.env.EMAIL_PORT == 465;
  }

  return nodemailer.createTransport(config);
};

// Transporter for admin emails
const adminTransporter = createTransporter();

// Transporter for user emails
const userTransporter = createTransporter();

const sendEmail = async (options) => {
  try {
    const mailOptions = {
      from: `"Blitzly Sports" <${process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text, // Added plain text version
    };

    // Use the appropriate transporter based on the type
    const transporter =
      options.type === "admin" ? adminTransporter : userTransporter;
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Email sending failed:", error);
    return { success: false, error: error.message };
  }
};

const getOTPEmailTemplate = (name, otp, type) => {
  const templates = {
    email_verification: {
      subject: "Verify your Blitzly Sports account",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1a1a1a; margin: 0; padding: 0; }
            .wrapper { background-color: #f4f4f4; padding: 40px 20px; }
            .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
            .header { background-color: #000000; color: #ffffff; padding: 30px; text-align: center; }
            .header h1 { margin: 0; font-size: 24px; letter-spacing: 2px; text-transform: uppercase; }
            .content { padding: 40px; }
            .content h2 { margin-top: 0; color: #000000; font-size: 20px; }
            .otp-container { background-color: #f8f9fa; border: 1px solid #e9ecef; border-radius: 6px; padding: 30px; text-align: center; margin: 30px 0; }
            .otp-code { font-size: 36px; font-weight: 700; color: #000000; letter-spacing: 10px; margin: 0; }
            .footer { padding: 20px; text-align: center; color: #6c757d; font-size: 12px; }
            .link { color: #000000; text-decoration: underline; }
          </style>
        </head>
        <body>
          <div class="wrapper">
            <div class="container">
              <div class="header">
                <h1>Blitzly Sports</h1>
              </div>
              <div class="content">
                <h2>Email Verification</h2>
                <p>Hello ${name},</p>
                <p>Thank you for joining Blitzly Sports. To complete your registration, please use the verification code below:</p>
                
                <div class="otp-container">
                  <p style="margin: 0 0 10px 0; font-size: 14px; color: #6c757d; text-transform: uppercase; letter-spacing: 1px;">Your Verification Code</p>
                  <div class="otp-code">${otp}</div>
                </div>
                
                <p>This code will expire in 10 minutes for your security. If you did not request this, please ignore this email.</p>
                
                <p>Welcome to the collective,<br>The Blitzly Sports Team</p>
              </div>
              <div class="footer">
                <p>&copy; ${new Date().getFullYear()} Blitzly Sports. All rights reserved.</p>
                <p>This is an automated message, please do not reply. For help, visit our <a href="${process.env.CLIENT_URL || "https://blitzlysports.com"}/contact" class="link">Support Center</a>.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Blitzly Sports - Email Verification
        
        Hello ${name},
        
        Welcome to Blitzly Sports! To complete your registration, please use the following verification code:
        
        ${otp}
        
        This code will expire in 10 minutes.
        
        If you didn't create an account, please ignore this email.
        
        Best regards,
        The Blitzly Sports Team
        © ${new Date().getFullYear()} Blitzly Sports
      `,
    },
    password_reset: {
      subject: "Reset your Blitzly Sports password",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1a1a1a; margin: 0; padding: 0; }
            .wrapper { background-color: #f4f4f4; padding: 40px 20px; }
            .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
            .header { background-color: #000000; color: #ffffff; padding: 30px; text-align: center; }
            .header h1 { margin: 0; font-size: 24px; letter-spacing: 2px; text-transform: uppercase; }
            .content { padding: 40px; }
            .content h2 { margin-top: 0; color: #000000; font-size: 20px; }
            .otp-container { background-color: #fff3f3; border: 1px solid #ffebeb; border-radius: 6px; padding: 30px; text-align: center; margin: 30px 0; }
            .otp-code { font-size: 36px; font-weight: 700; color: #d32f2f; letter-spacing: 10px; margin: 0; }
            .footer { padding: 20px; text-align: center; color: #6c757d; font-size: 12px; }
            .link { color: #000000; text-decoration: underline; }
            .security-notice { background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; font-size: 13px; margin: 20px 0; color: #856404; }
          </style>
        </head>
        <body>
          <div class="wrapper">
            <div class="container">
              <div class="header">
                <h1>Blitzly Sports</h1>
              </div>
              <div class="content">
                <h2>Password Reset</h2>
                <p>Hello ${name},</p>
                <p>We received a request to reset your password. Use the code below to proceed with the reset:</p>
                
                <div class="otp-container">
                  <p style="margin: 0 0 10px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Reset Code</p>
                  <div class="otp-code">${otp}</div>
                </div>
                
                <div class="security-notice">
                  <strong>Security Alert:</strong> If you did not request a password reset, please ignore this email and secure your account immediately.
                </div>
                
                <p>This code will expire in 10 minutes for your protection.</p>
                
                <p>Best regards,<br>The Blitzly Sports Team</p>
              </div>
              <div class="footer">
                <p>&copy; ${new Date().getFullYear()} Blitzly Sports. All rights reserved.</p>
                <p>This is an automated message, please do not reply. For help, visit our <a href="${process.env.CLIENT_URL || "https://blitzlysports.com"}/contact" class="link">Support Center</a>.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Blitzly Sports - Password Reset
        
        Hello ${name},
        
        We received a request to reset your password. Please use the following code:
        
        ${otp}
        
        This code will expire in 10 minutes.
        
        Security Alert: If you did not request this, please ignore this email and secure your account.
        
        Best regards,
        The Blitzly Sports Team
        © ${new Date().getFullYear()} Blitzly Sports
      `,
    },
  };

  return templates[type] || templates.email_verification;
};

module.exports = { sendEmail, getOTPEmailTemplate };
