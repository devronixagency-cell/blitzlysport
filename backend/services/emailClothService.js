const nodemailer = require("nodemailer");

// Create transporter using environment variables
const createTransporter = () => {
  const service = process.env.EMAIL_SERVICE || "gmail";
  const emailUser = (process.env.EMAIL_USER || "").trim();
  const emailPass = (
    process.env.EMAIL_APP_PASSWORD ||
    process.env.EMAIL_PASS ||
    ""
  ).replace(/\s+/g, "");

  const config = {
    auth: {
      user: emailUser,
      pass: emailPass,
    },
    tls: {
      rejectUnauthorized: false,
    },
  };

  if (service === "gmail") {
    config.service = "gmail";
  } else {
    config.host = process.env.EMAIL_HOST || "smtp.gmail.com";
    config.port = parseInt(process.env.EMAIL_PORT) || 465;
    config.secure = config.port === 465;
  }

  return nodemailer.createTransport(config);
};

// Verify email configuration
const verifyEmailConfig = async () => {
  try {
    console.log("🔍 Verifying email configuration...");
    console.log("📧 Admin Email:", process.env.EMAIL_USER);
    console.log("🔐 Password exists:", !!process.env.EMAIL_PASS);

    const transporter = createTransporter();
    await transporter.verify();
    console.log("✅ Email server is ready to send messages");
    console.log("📨 Will send from:", process.env.EMAIL_USER);
    return true;
  } catch (error) {
    console.error("❌ Email transporter error:", error.message);
    console.error("🔧 Check your Gmail credentials and App Password");
    return false;
  }
};

const sendAdminOrderNotification = async (order) => {
  try {
    console.log("📧 Preparing admin notification email...");
    console.log("📧 Order Number:", order.orderNumber);
    console.log("📧 Admin Email:", process.env.EMAIL_USER);

    const transporter = createTransporter();

    // Generate items list for email
    const itemsList = order.items
      .map((item) => {
        const imageUrl = getImageUrl(item.image);
        return `
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 12px; text-align: left;">
            <div style="display: flex; align-items: center; gap: 10px;">
              ${
                imageUrl
                  ? `<img src="${imageUrl}" alt="${item.title}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px; border: 1px solid #ddd;">`
                  : '<div style="width: 50px; height: 50px; background: #f0f0f0; border-radius: 5px; display: flex; align-items: center; justify-content: center; font-size: 20px;">📦</div>'
              }
              <div>
                <strong style="color: #333;">${item.title}</strong>
                ${item.size ? `<br><small style="color: #666;">Size: ${item.size}</small>` : ""}
                ${item.color ? `<br><small style="color: #666;">Color: ${item.color}</small>` : ""}
              </div>
            </div>
          </td>
          <td style="padding: 12px; text-align: center; font-weight: bold;">${item.quantity}</td>
          <td style="padding: 12px; text-align: right;">$${(item.price || 0).toFixed(2)}</td>
          <td style="padding: 12px; text-align: right; font-weight: bold; color: #28a745;">$${(item.total || 0).toFixed(2)}</td>
        </tr>
      `;
      })
      .join("");

    const mailOptions = {
      from: {
        name: "Your Store Admin System",
        address: process.env.EMAIL_USER,
      },
      to: process.env.EMAIL_USER,
      subject: `🛒 NEW ORDER ALERT - #${order.orderNumber} - $${(order.total || 0).toFixed(2)}`,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New Order Notification</title>
        </head>
        <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
          <div style="max-width: 800px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%); color: white; padding: 30px; text-align: center;">
              <h1 style="margin: 0; font-size: 32px; font-weight: bold;">🎉 NEW ORDER RECEIVED!</h1>
              <p style="margin: 15px 0 0 0; font-size: 18px; opacity: 0.95;">Order #${order.orderNumber}</p>
              <div style="background: rgba(255,255,255,0.2); padding: 10px 20px; border-radius: 25px; display: inline-block; margin-top: 15px;">
                <span style="font-size: 24px; font-weight: bold;">💰 $${(order.total || 0).toFixed(2)}</span>
              </div>
            </div>

            <!-- Alert Banner -->
            <div style="background: #d4edda; border: 1px solid #c3e6cb; color: #155724; padding: 15px; text-align: center; font-weight: bold;">
              🚨 IMMEDIATE ACTION REQUIRED: New order needs processing
            </div>

            <!-- Order Summary -->
            <div style="padding: 30px;">
              <div style="background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%); padding: 25px; border-radius: 12px; margin-bottom: 30px; border-left: 5px solid #2196F3;">
                <h2 style="margin: 0 0 20px 0; color: #1976D2; font-size: 22px;">📋 ORDER SUMMARY</h2>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">📅 Order Date:</strong><br>
                    <span style="color: #666; font-size: 14px;">
                      ${new Date(order.createdAt).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">💳 Payment Status:</strong><br>
                    <span style="background: #28a745; color: white; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; display: inline-block; margin-top: 5px;">
                      ✅ ${(order.paymentStatus || "paid").toUpperCase()}
                    </span>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">💰 Payment Method:</strong><br>
                    <span style="color: #666;">${(order.paymentMethod || "stripe").replace("_", " ").toUpperCase()}</span>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">📦 Order Status:</strong><br>
                    <span style="background: #007bff; color: white; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; display: inline-block; margin-top: 5px;">
                      ${order.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Customer Information -->
              <div style="background: linear-gradient(135deg, #fff3e0 0%, #ffcc02 20%, #fff3e0 100%); padding: 25px; border-radius: 12px; margin-bottom: 30px; border-left: 5px solid #ff9800;">
                <h2 style="margin: 0 0 20px 0; color: #e65100; font-size: 22px;">👤 CUSTOMER DETAILS</h2>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">👤 Name:</strong><br>
                    <span style="color: #666; font-size: 16px;">${order.shippingAddress?.firstName || ""} ${order.shippingAddress?.lastName || ""}</span>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">📧 Email:</strong><br>
                    <a href="mailto:${order.customerEmail}" style="color: #007bff; text-decoration: none; font-weight: 500;">
                      ${order.customerEmail}
                    </a>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">📞 Phone:</strong><br>
                    <a href="tel:${order.shippingAddress?.phone || ""}" style="color: #007bff; text-decoration: none; font-weight: 500;">
                      ${order.shippingAddress?.phone || "N/A"}
                    </a>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">👥 Customer Type:</strong><br>
                    <span style="color: #666;">${order.customerId ? "✅ Registered User" : "👤 Guest Customer"}</span>
                  </div>
                </div>
              </div>

              <!-- Shipping Address -->
              <div style="background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%); padding: 25px; border-radius: 12px; margin-bottom: 30px; border-left: 5px solid #4caf50;">
                <h2 style="margin: 0 0 15px 0; color: #2e7d32; font-size: 22px;">🚚 SHIPPING ADDRESS</h2>
                <div style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <p style="margin: 0; line-height: 1.8; font-size: 16px; color: #333;">
                    <strong style="font-size: 18px; color: #2e7d32;">${order.shippingAddress?.firstName || ""} ${order.shippingAddress?.lastName || ""}</strong><br>
                    📍 ${order.shippingAddress?.address || ""}<br>
                    ${order.shippingAddress?.apartment ? `🏢 ${order.shippingAddress.apartment}<br>` : ""}
                    🏙️ ${order.shippingAddress?.city || ""}, ${order.shippingAddress?.state || ""} ${order.shippingAddress?.zipCode || ""}<br>
                    🌍 ${order.shippingAddress?.country || "United States"}
                  </p>
                </div>
              </div>

              <!-- Order Items -->
              <div style="margin-bottom: 30px;">
                <h2 style="margin: 0 0 20px 0; color: #333; font-size: 22px; text-align: center;">🛍️ ORDERED ITEMS (${order.items.length} items)</h2>
                <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1); border: 1px solid #e0e0e0;">
                  <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                      <tr style="background: linear-gradient(135deg, #6c757d 0%, #495057 100%); color: white;">
                        <th style="padding: 18px 15px; text-align: left; font-weight: bold; font-size: 14px;">PRODUCT</th>
                        <th style="padding: 18px 15px; text-align: center; font-weight: bold; font-size: 14px;">QTY</th>
                        <th style="padding: 18px 15px; text-align: right; font-weight: bold; font-size: 14px;">PRICE</th>
                        <th style="padding: 18px 15px; text-align: right; font-weight: bold; font-size: 14px;">TOTAL</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${itemsList}
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- Financial Summary -->
              <div style="background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%); padding: 25px; border-radius: 12px; border: 2px solid #4caf50;">
                <h2 style="margin: 0 0 20px 0; color: #2e7d32; font-size: 22px; text-align: center;">💰 FINANCIAL BREAKDOWN</h2>
                <div style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <table style="width: 100%; max-width: 400px; margin: 0 auto;">
                    <tr style="border-bottom: 1px solid #eee;">
                      <td style="padding: 12px 0; font-size: 16px; color: #333;">Subtotal:</td>
                      <td style="padding: 12px 0; text-align: right; font-size: 16px; font-weight: 500;">$${(order.subtotal || 0).toFixed(2)}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #eee;">
                      <td style="padding: 12px 0; font-size: 16px; color: #333;">Shipping:</td>
                      <td style="padding: 12px 0; text-align: right; font-size: 16px; font-weight: 500; color: ${(order.shipping || 0) === 0 ? "#28a745" : "#333"};">
                        ${(order.shipping || 0) === 0 ? "FREE ✨" : `$${(order.shipping || 0).toFixed(2)}`}
                      </td>
                    </tr>
                    <tr style="border-bottom: 1px solid #eee;">
                      <td style="padding: 12px 0; font-size: 16px; color: #333;">Tax:</td>
                      <td style="padding: 12px 0; text-align: right; font-size: 16px; font-weight: 500;">$${(order.tax || 0).toFixed(2)}</td>
                    </tr>
                    <tr style="border-top: 3px solid #28a745; background: #f8f9fa;">
                      <td style="padding: 20px 0; font-size: 20px; font-weight: bold; color: #28a745;">GRAND TOTAL:</td>
                      <td style="padding: 20px 0; text-align: right; font-size: 24px; font-weight: bold; color: #28a745;">$${(order.total || 0).toFixed(2)}</td>
                    </tr>
                  </table>
                </div>
              </div>

              ${
                order.notes &&
                Array.isArray(order.notes) &&
                order.notes.length > 0
                  ? `
              <!-- Special Instructions -->
              <div style="background: #fff3cd; padding: 20px; border-radius: 8px; border: 1px solid #ffeaa7; margin-top: 20px;">
                <h3 style="margin: 0 0 10px 0; color: #856404; font-size: 18px;">📝 SPECIAL INSTRUCTIONS</h3>
                <div style="background: white; padding: 15px; border-radius: 6px; border-left: 4px solid #ffc107;">
                  <p style="margin: 0; font-style: italic; color: #333; font-size: 16px;">"${order.notes[0]?.content || order.notes}"</p>
                </div>
              </div>
              `
                  : ""
              }

              <!-- Action Required -->
              <div style="background: #dc3545; color: white; padding: 20px; border-radius: 8px; text-align: center; margin-top: 30px;">
                <h3 style="margin: 0 0 10px 0; font-size: 20px;">⚡ ACTION REQUIRED</h3>
                <p style="margin: 0; font-size: 16px;">Please process this order immediately to ensure timely delivery.</p>
              </div>
            </div>

            <!-- Footer -->
            <div style="background: #343a40; color: white; padding: 30px; text-align: center;">
              <p style="margin: 0 0 15px 0; font-size: 16px; opacity: 0.9;">
                🏪 <strong>Admin Dashboard Access</strong>
              </p>
              <p style="margin: 0 0 20px 0; font-size: 14px; opacity: 0.7;">
                Log in to your admin panel to process this order and update its status.
              </p>
              <div style="margin-top: 20px;">
                <a href="${process.env.CLIENT_URL || "http://localhost:5173"}/admin/orders" style="background: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; font-size: 16px; display: inline-block; box-shadow: 0 4px 8px rgba(0,0,0,0.2);">
                  🎛️ View in Admin Panel
                </a>
              </div>
              <p style="margin: 20px 0 0 0; font-size: 12px; opacity: 0.6;">
                This notification was sent to: ${process.env.ADMIN_EMAIL}<br>
                Generated automatically by your e-commerce system<br>
                Order Time: ${new Date().toLocaleString()}
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    console.log("📧 Sending admin email...");
    console.log("📧 From:", mailOptions.from);
    console.log("📧 To:", mailOptions.to);
    console.log("📧 Subject:", mailOptions.subject);

    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Admin notification email sent successfully!");
    console.log("📧 Message ID:", info.messageId);
    console.log("📧 Response:", info.response);

    return {
      success: true,
      messageId: info.messageId,
      response: info.response,
    };
  } catch (error) {
    console.error("❌ Error sending admin notification email:", error);
    console.error("❌ Error details:", {
      message: error.message,
      code: error.code,
      command: error.command,
      response: error.response,
    });
    return { success: false, error: error.message, details: error };
  }
};

const sendCustomerOrderConfirmation = async (order) => {
  try {
    console.log("📧 Preparing customer confirmation email...");
    console.log("📧 Customer Email:", order.customerEmail);

    const transporter = createTransporter();

    const itemsList = order.items
      .map((item) => {
        const imageUrl = getImageUrl(item.image);
        return `
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 15px;">
            <div style="display: flex; align-items: center; gap: 12px;">
              ${
                imageUrl
                  ? `<img src="${imageUrl}" alt="${item.title}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd;">`
                  : '<div style="width: 60px; height: 60px; background: #f8f9fa; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 24px;">📦</div>'
              }
              <div>
                <strong style="color: #333; font-size: 16px;">${item.title}</strong>
                ${item.size ? `<br><small style="color: #666;">Size: <span style="background: #e9ecef; padding: 2px 6px; border-radius: 12px;">${item.size}</span></small>` : ""}
                ${item.color ? `<br><small style="color: #666;">Color: <span style="background: #e9ecef; padding: 2px 6px; border-radius: 12px;">${item.color}</span></small>` : ""}
              </div>
            </div>
          </td>
          <td style="padding: 15px; text-align: center; font-weight: bold; font-size: 16px;">${item.quantity}</td>
          <td style="padding: 15px; text-align: right; font-size: 16px;">$${(item.price || 0).toFixed(2)}</td>
          <td style="padding: 15px; text-align: right; font-weight: bold; font-size: 16px; color: #28a745;">$${(item.total || 0).toFixed(2)}</td>
        </tr>
      `;
      })
      .join("");

    const mailOptions = {
      from: {
        name: "Your Store",
        address: process.env.EMAIL_USER,
      },
      to: order.customerEmail,
      subject: `✅ Order Confirmed - #${order.orderNumber} - Thank You!`,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Order Confirmation</title>
        </head>
        <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8f9fa;">
          <div style="max-width: 650px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; font-size: 32px; font-weight: bold;">✅ Order Confirmed!</h1>
              <p style="margin: 15px 0 0 0; font-size: 18px; opacity: 0.95;">Thank you for your purchase</p>
              <div style="background: rgba(255,255,255,0.2); padding: 15px 25px; border-radius: 25px; display: inline-block; margin-top: 20px;">
                <span style="font-size: 16px;">Order #</span>
                <span style="font-size: 20px; font-weight: bold;">${order.orderNumber}</span>
              </div>
            </div>

            <!-- Content -->
            <div style="padding: 40px 30px;">
              <div style="text-align: center; margin-bottom: 30px;">
                <div style="background: #d4edda; color: #155724; padding: 15px; border-radius: 8px; border: 1px solid #c3e6cb;">
                  <p style="margin: 0; font-weight: 500; font-size: 16px;">
                    🎉 Your order has been confirmed and is being processed with care!
                  </p>
                </div>
              </div>

              <div style="background: #f8f9fa; padding: 25px; border-radius: 12px; margin-bottom: 30px;">
                <p style="font-size: 18px; margin: 0 0 20px 0; color: #333;">
                  Hi <strong style="color: #28a745;">${order.shippingAddress?.firstName || "Valued Customer"}</strong>,
                </p>
                <p style="font-size: 16px; margin: 0; line-height: 1.6; color: #666;">
                  Thank you for choosing us! Your order has been successfully placed and our team is already working on getting your items ready for shipment.
                </p>
              </div>

              <!-- Order Details -->
              <div style="background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%); padding: 25px; border-radius: 12px; margin-bottom: 30px; border-left: 4px solid #2196F3;">
                <h2 style="margin: 0 0 20px 0; font-size: 20px; color: #1976D2;">📋 Order Details</h2>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                  <div style="background: white; padding: 15px; border-radius: 8px;">
                    <strong style="color: #333;">Order Number:</strong><br>
                    <span style="color: #666; font-size: 18px; font-weight: bold;">#${order.orderNumber}</span>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px;">
                    <strong style="color: #333;">Order Date:</strong><br>
                    <span style="color: #666;">${new Date(
                      order.createdAt,
                    ).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}</span>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px;">
                    <strong style="color: #333;">Payment Status:</strong><br>
                    <span style="background: #28a745; color: white; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; display: inline-block; margin-top: 5px;">
                      ✅ PAID
                    </span>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px;">
                    <strong style="color: #333;">Total Amount:</strong><br>
                    <span style="color: #28a745; font-size: 20px; font-weight: bold;">$${(order.total || 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <!-- Items Table -->
              <h2 style="font-size: 20px; margin-bottom: 20px; color: #333; text-align: center;">🛍️ Your Items</h2>
              <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 8px rgba(0,0,0,0.1); margin-bottom: 30px;">
                <table style="width: 100%; border-collapse: collapse;">
                  <thead>
                    <tr style="background: linear-gradient(135deg, #6c757d 0%, #495057 100%); color: white;">
                      <th style="padding: 18px 15px; text-align: left; font-weight: bold;">Product</th>
                      <th style="padding: 18px 15px; text-align: center; font-weight: bold;">Qty</th>
                      <th style="padding: 18px 15px; text-align: right; font-weight: bold;">Price</th>
                      <th style="padding: 18px 15px; text-align: right; font-weight: bold;">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${itemsList}
                  </tbody>
                </table>
              </div>

              <!-- Total -->
              <div style="background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%); padding: 25px; border-radius: 12px; margin-bottom: 30px; border: 2px solid #4caf50;">
                <h3 style="margin: 0 0 20px 0; color: #2e7d32; text-align: center; font-size: 20px;">💰 Order Summary</h3>
                <div style="background: white; padding: 20px; border-radius: 8px;">
                  <table style="width: 100%; max-width: 400px; margin: 0 auto;">
                    <tr style="border-bottom: 1px solid #eee;">
                      <td style="padding: 10px 0; font-size: 16px; color: #333;">Subtotal:</td>
                      <td style="padding: 10px 0; text-align: right; font-size: 16px; font-weight: 500;">$${(order.subtotal || 0).toFixed(2)}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #eee;">
                      <td style="padding: 10px 0; font-size: 16px; color: #333;">Shipping:</td>
                      <td style="padding: 10px 0; text-align: right; font-size: 16px; font-weight: 500; color: ${(order.shipping || 0) === 0 ? "#28a745" : "#333"};">
                        ${(order.shipping || 0) === 0 ? "FREE ✨" : `$${(order.shipping || 0).toFixed(2)}`}
                      </td>
                    </tr>
                    <tr style="border-bottom: 1px solid #eee;">
                      <td style="padding: 10px 0; font-size: 16px; color: #333;">Tax:</td>
                      <td style="padding: 10px 0; text-align: right; font-size: 16px; font-weight: 500;">$${(order.tax || 0).toFixed(2)}</td>
                    </tr>
                    <tr style="border-top: 3px solid #28a745; background: #f8f9fa;">
                      <td style="padding: 20px 0; font-size: 20px; font-weight: bold; color: #28a745;">Grand Total:</td>
                      <td style="padding: 20px 0; text-align: right; font-size: 24px; font-weight: bold; color: #28a745;">$${(order.total || 0).toFixed(2)}</td>
                    </tr>
                  </table>
                </div>
              </div>

              <!-- Shipping Address -->
              <div style="background: #fff3cd; padding: 25px; border-radius: 12px; margin-bottom: 30px; border-left: 4px solid #ffc107;">
                <h3 style="margin: 0 0 15px 0; color: #856404; font-size: 20px;">🚚 Shipping Address</h3>
                <div style="background: white; padding: 20px; border-radius: 8px;">
                  <p style="margin: 0; line-height: 1.8; font-size: 16px; color: #333;">
                    <strong style="color: #856404; font-size: 18px;">${order.shippingAddress?.firstName || ""} ${order.shippingAddress?.lastName || ""}</strong><br>
                    📍 ${order.shippingAddress?.address || ""}<br>
                    ${order.shippingAddress?.apartment ? `🏢 ${order.shippingAddress.apartment}<br>` : ""}
                    🏙️ ${order.shippingAddress?.city || ""}, ${order.shippingAddress?.state || ""} ${order.shippingAddress?.zipCode || ""}<br>
                    🌍 ${order.shippingAddress?.country || "United States"}
                  </p>
                </div>
              </div>

              <!-- What's Next -->
              <div style="background: #d1ecf1; padding: 25px; border-radius: 12px; border: 1px solid #bee5eb;">
                <h3 style="margin: 0 0 15px 0; color: #0c5460; font-size: 20px;">📦 What Happens Next?</h3>
                <ul style="margin: 0; padding-left: 20px; color: #333; line-height: 1.8;">
                  <li><strong>Processing:</strong> We're preparing your items (1-2 business days)</li>
                  <li><strong>Shipping:</strong> You'll receive tracking information via email</li>
                  <li><strong>Delivery:</strong> Your order will arrive within 3-7 business days</li>
                  <li><strong>Questions:</strong> Contact us anytime for support</li>
                </ul>
              </div>

              <div style="text-center; margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px;">
                <p style="margin: 0; color: #666; font-size: 16px; line-height: 1.6;">
                  <strong>Thank you for your business!</strong><br>
                  We appreciate your trust and look forward to serving you again.
                </p>
              </div>
            </div>

            <!-- Footer -->
            <div style="background: #343a40; color: white; padding: 30px; text-align: center;">
              <p style="margin: 0 0 15px 0; font-size: 18px; font-weight: bold;">
                🛍️ Thank you for shopping with us!
              </p>
              <p style="margin: 0; font-size: 14px; opacity: 0.8;">
                If you have any questions about your order, please don't hesitate to contact us.<br>
                This confirmation was sent to: ${order.customerEmail}<br>
                Order placed on: ${new Date().toLocaleString()}
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    console.log("📧 Sending customer confirmation email...");
    console.log("📧 From:", mailOptions.from);
    console.log("📧 To:", mailOptions.to);

    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Customer confirmation email sent successfully!");
    console.log("📧 Message ID:", info.messageId);

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Error sending customer confirmation email:", error);
    return { success: false, error: error.message };
  }
};

// Helper function to get proper image URL
const getImageUrl = (image) => {
  if (!image) return null;

  // If it's already a complete URL
  if (
    typeof image === "string" &&
    (image.startsWith("http://") || image.startsWith("https://"))
  ) {
    return image;
  }

  // If it's a Cloudinary URL
  if (typeof image === "string" && image.includes("cloudinary.com")) {
    return image.startsWith("//") ? `https:${image}` : image;
  }

  // If it's an object with url property (Cloudinary format)
  if (typeof image === "object" && image.url) {
    return image.url;
  }

  // If it's a local file path
  if (typeof image === "string" && image.includes("uploads/")) {
    const baseUrl =
      process.env.NODE_ENV === "production"
        ? process.env.CLIENT_URL
        : "http://localhost:5001";
    return `${baseUrl}/${image}`;
  }

  // If it's just a filename
  if (typeof image === "string") {
    const baseUrl =
      process.env.NODE_ENV === "production"
        ? process.env.CLIENT_URL
        : "http://localhost:5001";
    return `${baseUrl}/uploads/products/${image}`;
  }

  return null;
};

module.exports = {
  sendAdminOrderNotification,
  sendCustomerOrderConfirmation,
  verifyEmailConfig,
};
