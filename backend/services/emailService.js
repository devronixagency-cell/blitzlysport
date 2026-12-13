const nodemailer = require('nodemailer');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Create transporter using environment variables
const createTransporter = () => {
  const service = process.env.EMAIL_SERVICE || 'gmail';
  const emailUser = (process.env.EMAIL_USER || '').trim();
  const emailPass = (
    process.env.EMAIL_APP_PASSWORD ||
    process.env.EMAIL_PASS ||
    ''
  ).replace(/\s+/g, '');
  
  const config = {
    auth: {
      user: emailUser,
      pass: emailPass
    }
  };

  if (service === 'gmail') {
    config.service = 'gmail';
  } else {
    config.host = process.env.EMAIL_HOST || 'smtp.gmail.com';
    config.port = parseInt(process.env.EMAIL_PORT) || 465;
    config.secure = config.port === 465;
  }

  return nodemailer.createTransport(config);
};

// Verify email configuration
const verifyEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ Email server is ready to send messages');
    return true;
  } catch (error) {
    console.error('❌ Email transporter error:', error);
    return false;
  }
};

// Enhanced helper function to get proper image URL with Cloudinary optimization
const getImageUrl = (item) => {
  try {
    if (!item) {
      console.log('No item provided for image URL');
      return null;
    }

    console.log('Processing item for email image:', item);

    // Check multiple possible image locations
    let imageSource = null;
    
    // Try different possible image locations in order items
    if (item.product && item.product.images && item.product.images.main) {
      imageSource = item.product.images.main;
      console.log('Found image in item.product.images.main:', imageSource);
    } else if (item.images && item.images.main) {
      imageSource = item.images.main;
      console.log('Found image in item.images.main:', imageSource);
    } else if (item.image) {
      imageSource = item.image;
      console.log('Found image in item.image:', imageSource);
    } else if (item.productImage) {
      imageSource = item.productImage;
      console.log('Found image in item.productImage:', imageSource);
    } else if (item.mainImage) {
      imageSource = item.mainImage;
      console.log('Found image in item.mainImage:', imageSource);
    }

    if (!imageSource) {
      console.log('No image source found');
      return null;
    }

    // Handle Cloudinary format (object with url property)
    if (typeof imageSource === 'object' && imageSource.url) {
      console.log('Using Cloudinary object URL:', imageSource.url);
      return optimizeCloudinaryUrl(imageSource.url);
    }
    
    // Handle direct string URL
    if (typeof imageSource === 'string') {
      // If it's already a complete Cloudinary URL
      if (imageSource.includes('cloudinary.com') || imageSource.includes('res.cloudinary.com')) {
        const fullUrl = imageSource.startsWith('//') ? `https:${imageSource}` : imageSource;
        console.log('Using Cloudinary URL:', fullUrl);
        return optimizeCloudinaryUrl(fullUrl);
      }
      
      // If it's a complete HTTP/HTTPS URL (non-Cloudinary)
      if (imageSource.startsWith('http://') || imageSource.startsWith('https://')) {
        console.log('Using external URL:', imageSource);
        return imageSource;
      }
      
      // If it's a local file path starting with uploads/
      if (imageSource.startsWith('uploads/')) {
        // Try to upload to Cloudinary if it's a local file
        const baseUrl = process.env.NODE_ENV === 'production' 
          ? (process.env.CLIENT_URL || 'https://your-domain.com') 
          : 'http://localhost:5001';
        const fullUrl = `${baseUrl}/${imageSource}`;
        console.log('Using local uploads URL:', fullUrl);
        return fullUrl;
      }
      
      // If it's just a filename, construct the path
      const baseUrl = process.env.NODE_ENV === 'production' 
        ? (process.env.CLIENT_URL || 'https://your-domain.com') 
        : 'http://localhost:5001';
      const fullUrl = `${baseUrl}/uploads/products/${imageSource}`;
      console.log('Using constructed URL:', fullUrl);
      return fullUrl;
    }
    
    console.log('No valid image format found');
    return null;
    
  } catch (error) {
    console.error('Error getting image URL for email:', error);
    return null;
  }
};

// Optimize Cloudinary URLs for email
const optimizeCloudinaryUrl = (url) => {
  try {
    if (!url.includes('cloudinary.com')) {
      return url;
    }

    // Add transformations for email optimization
    const transformations = [
      'f_auto', // Auto format
      'q_auto:good', // Auto quality (good balance)
      'w_200', // Width for email
      'h_200', // Height for email
      'c_fill', // Crop to fill
      'g_center', // Center gravity
      'dpr_2.0' // High DPI support
    ].join(',');

    // Insert transformations into Cloudinary URL
    if (url.includes('/upload/')) {
      return url.replace('/upload/', `/upload/${transformations}/`);
    }
    
    return url;
  } catch (error) {
    console.error('Error optimizing Cloudinary URL:', error);
    return url;
  }
};

// Function to get fallback BLITZLY branded placeholder
const getBlitzlyPlaceholder = () => 
  `data:image/svg+xml;base64,${Buffer.from(`
    <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="200" fill="#f8f9fa" stroke="#dee2e6" stroke-width="2"/>
      <text x="100" y="85" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#6c757d">BLITZLY</text>
      <text x="100" y="105" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#6c757d">Premium Product</text>
      <rect x="75" y="120" width="50" height="30" fill="#e9ecef" stroke="#ced4da"/>
      <circle cx="100" cy="165" r="8" fill="#6c757d"/>
    </svg>
  `).toString('base64')}`;


const sendAdminOrderNotification = async (order) => {
  try {
    const transporter = createTransporter();
    
    console.log('Preparing admin email for order:', order.orderNumber);
    console.log('Order items:', order.items);

    // Generate items list for email with enhanced image handling
    const itemsList = order.items.map((item, index) => {
      console.log(`Processing item ${index} for admin email:`, item);
      const imageUrl = getImageUrl(item);
      console.log(`Image URL for item ${index}:`, imageUrl);
      
      return `
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 12px; text-align: left;">
            <div style="display: flex; align-items: center; gap: 10px;">
              ${imageUrl ? 
                `<img src="${imageUrl}" alt="${item.title || item.productName || item.name || 'Product'}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd; background: #f8f9fa;" onerror="this.src='${getBlitzlyPlaceholder()}'; this.style.objectFit='contain'; this.style.padding='10px';">` : 
                `<img src="${getBlitzlyPlaceholder()}" alt="BLITZLY Product" style="width: 60px; height: 60px; object-fit: contain; border-radius: 8px; border: 1px solid #ddd; background: #f8f9fa; padding: 10px;">`
              }
              <div>
                <strong style="color: #333;">${item.title || item.productName || item.name || 'Premium Product'}</strong>
                ${item.size ? `<br><small style="color: #666;">Size: ${item.size}</small>` : ''}
                ${item.color ? `<br><small style="color: #666;">Color: ${item.color}</small>` : ''}
              </div>
            </div>
          </td>
          <td style="padding: 12px; text-align: center; font-weight: bold;">${item.quantity || 1}</td>
          <td style="padding: 12px; text-align: right;">$${(item.price || item.unitPrice || 0).toFixed(2)}</td>
          <td style="padding: 12px; text-align: right; font-weight: bold; color: #28a745;">$${(item.total || (item.price * item.quantity) || 0).toFixed(2)}</td>
        </tr>
      `;
    }).join('');

    const mailOptions = {
      from: `"BLITZLY Store" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: `🛒 NEW BLITZLY ORDER ALERT - #${order.orderNumber}`,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New BLITZLY Order Notification</title>
          <style>
            /* Fallback styles for better email client support */
            .responsive-table { width: 100%; border-collapse: collapse; }
            .responsive-table td, .responsive-table th { padding: 12px; border: 1px solid #eee; }
            .product-image { width: 60px; height: 60px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd; background: #f8f9fa; }
            .fallback-image { width: 60px; height: 60px; background: #f0f0f0; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 20px; border: 1px solid #ddd; }
          </style>
        </head>
        <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5;">
          <div style="max-width: 800px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #000000 0%, #333333 100%); color: white; padding: 30px; text-align: center; position: relative;">
              <div style="position: absolute; top: 20px; left: 30px; font-size: 24px; font-weight: bold; letter-spacing: 2px;">BLITZLY</div>
              <h1 style="margin: 0; font-size: 32px; font-weight: bold;">🎉 NEW ORDER RECEIVED!</h1>
              <p style="margin: 15px 0 0 0; font-size: 18px; opacity: 0.95;">Order #${order.orderNumber}</p>
              <div style="background: rgba(255,255,255,0.2); padding: 10px 20px; border-radius: 25px; display: inline-block; margin-top: 15px;">
                <span style="font-size: 24px; font-weight: bold;">💰 $${(order.total || 0).toFixed(2)}</span>
              </div>
            </div>

            <!-- Alert Banner -->
            <div style="background: #d4edda; border: 1px solid #c3e6cb; color: #155724; padding: 15px; text-align: center; font-weight: bold;">
              🚨 IMMEDIATE ACTION REQUIRED: New BLITZLY order needs processing
            </div>

            <!-- Order Summary -->
            <div style="padding: 30px;">
              <div style="background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%); padding: 25px; border-radius: 12px; margin-bottom: 30px; border-left: 5px solid #2196F3;">
                <h2 style="margin: 0 0 20px 0; color: #1976D2; font-size: 22px;">📋 ORDER SUMMARY</h2>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px;">
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">📅 Order Date:</strong><br>
                    <span style="color: #666; font-size: 14px;">
                      ${new Date(order.createdAt).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">💳 Payment Status:</strong><br>
                    <span style="background: #28a745; color: white; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; display: inline-block; margin-top: 5px;">
                      ✅ ${(order.paymentStatus || 'paid').toUpperCase()}
                    </span>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">💰 Payment Method:</strong><br>
                    <span style="color: #666;">${(order.paymentMethod || 'stripe').replace('_', ' ').toUpperCase()}</span>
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
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px;">
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">👤 Name:</strong><br>
                    <span style="color: #666; font-size: 16px;">${order.shippingAddress?.firstName || ''} ${order.shippingAddress?.lastName || ''}</span>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">📧 Email:</strong><br>
                    <a href="mailto:${order.customerEmail}" style="color: #007bff; text-decoration: none; font-weight: 500;">
                      ${order.customerEmail}
                    </a>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">📞 Phone:</strong><br>
                    <a href="tel:${order.shippingAddress?.phone || ''}" style="color: #007bff; text-decoration: none; font-weight: 500;">
                      ${order.shippingAddress?.phone || 'N/A'}
                    </a>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <strong style="color: #333;">👥 Customer Type:</strong><br>
                    <span style="color: #666;">${order.customerId ? '✅ Registered User' : '👤 Guest Customer'}</span>
                  </div>
                </div>
              </div>

              <!-- Shipping Address -->
              <div style="background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%); padding: 25px; border-radius: 12px; margin-bottom: 30px; border-left: 5px solid #4caf50;">
                <h2 style="margin: 0 0 15px 0; color: #2e7d32; font-size: 22px;">🚚 SHIPPING ADDRESS</h2>
                <div style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  <p style="margin: 0; line-height: 1.8; font-size: 16px; color: #333;">
                    <strong style="font-size: 18px; color: #2e7d32;">${order.shippingAddress?.firstName || ''} ${order.shippingAddress?.lastName || ''}</strong><br>
                    📍 ${order.shippingAddress?.address || ''}<br>
                    🏙️ ${order.shippingAddress?.city || ''}, ${order.shippingAddress?.state || ''} ${order.shippingAddress?.zipCode || ''}<br>
                    🌍 ${order.shippingAddress?.country || 'United States'}
                  </p>
                </div>
              </div>

              <!-- Order Items -->
              <div style="margin-bottom: 30px;">
                <h2 style="margin: 0 0 20px 0; color: #333; font-size: 22px; text-align: center;">🛍️ ORDERED ITEMS (${order.items.length} items)</h2>
                <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1); border: 1px solid #e0e0e0;">
                  <table class="responsive-table" style="width: 100%; border-collapse: collapse;">
                    <thead>
                      <tr style="background: linear-gradient(135deg, #000000 0%, #333333 100%); color: white;">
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
                      <td style="padding: 12px 0; text-align: right; font-size: 16px; font-weight: 500; color: ${(order.shipping || 0) === 0 ? '#28a745' : '#333'};">
                        ${(order.shipping || 0) === 0 ? 'FREE ✨' : `$${(order.shipping || 0).toFixed(2)}`}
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

              ${order.notes ? `
              <!-- Special Instructions -->
              <div style="background: #fff3cd; padding: 20px; border-radius: 8px; border: 1px solid #ffeaa7; margin-top: 20px;">
                <h3 style="margin: 0 0 10px 0; color: #856404; font-size: 18px;">📝 SPECIAL INSTRUCTIONS</h3>
                <div style="background: white; padding: 15px; border-radius: 6px; border-left: 4px solid #ffc107;">
                  <p style="margin: 0; font-style: italic; color: #333; font-size: 16px;">"${order.notes}"</p>
                </div>
              </div>
              ` : ''}

              <!-- Action Required -->
              <div style="background: #dc3545; color: white; padding: 20px; border-radius: 8px; text-align: center; margin-top: 30px;">
                <h3 style="margin: 0 0 10px 0; font-size: 20px;">⚡ ACTION REQUIRED</h3>
                <p style="margin: 0; font-size: 16px;">Please process this BLITZLY order immediately to ensure timely delivery.</p>
              </div>
            </div>

            <!-- Footer -->
            <div style="background: #000000; color: white; padding: 30px; text-align: center;">
              <div style="font-size: 24px; font-weight: bold; letter-spacing: 2px; margin-bottom: 15px;">BLITZLY</div>
              <p style="margin: 0 0 15px 0; font-size: 16px; opacity: 0.9;">
                🏪 <strong>Admin Dashboard Access</strong>
              </p>
              <p style="margin: 0 0 20px 0; font-size: 14px; opacity: 0.7;">
                Log in to your admin panel to process this order and update its status.
              </p>
              <div style="margin-top: 20px;">
                <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/admin/orders" style="background: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; font-size: 16px; display: inline-block; box-shadow: 0 4px 8px rgba(0,0,0,0.2);">
                  🎛️ View in Admin Panel
                </a>
              </div>
              <p style="margin: 20px 0 0 0; font-size: 12px; opacity: 0.6;">
                This notification was sent to: ${process.env.ADMIN_EMAIL}<br>
                Generated automatically by BLITZLY e-commerce system
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    console.log('Sending admin email to:', mailOptions.to);
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Admin notification email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
    
  } catch (error) {
    console.error('❌ Error sending admin notification email:', error);
    return { success: false, error: error.message };
  }
};

const sendCustomerOrderConfirmation = async (order) => {
  try {
    const transporter = createTransporter();
    
    console.log('Preparing customer email for order:', order.orderNumber);
    console.log('Customer order items:', order.items);

    const itemsList = order.items.map((item, index) => {
      console.log(`Processing item ${index} for customer email:`, item);
      const imageUrl = getImageUrl(item);
      console.log(`Image URL for customer item ${index}:`, imageUrl);
      
      return `
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 15px;">
            <div style="display: flex; align-items: center; gap: 12px;">
              ${imageUrl ? 
                `<img src="${imageUrl}" alt="${item.title || item.productName || item.name || 'Product'}" class="product-image" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd; background: #f8f9fa;" onerror="this.src='${getBlitzlyPlaceholder()}'; this.style.objectFit='contain'; this.style.padding='15px';">` : 
                `<img src="${getBlitzlyPlaceholder()}" alt="BLITZLY Product" class="fallback-image" style="width: 80px; height: 80px; object-fit: contain; border-radius: 8px; border: 1px solid #ddd; background: #f8f9fa; padding: 15px;">`
              }
              <div>
                <strong style="color: #333; font-size: 16px;">${item.title || item.productName || item.name || 'Premium Product'}</strong>
                ${item.size ? `<br><small style="color: #666;">Size: <span style="background: #e9ecef; padding: 2px 6px; border-radius: 12px;">${item.size}</span></small>` : ''}
                ${item.color ? `<br><small style="color: #666;">Color: <span style="background: #e9ecef; padding: 2px 6px; border-radius: 12px;">${item.color}</span></small>` : ''}
                <br><small style="color: #999; font-style: italic;">by BLITZLY</small>
              </div>
            </div>
          </td>
          <td style="padding: 15px; text-align: center; font-weight: bold; font-size: 16px;">${item.quantity || 1}</td>
          <td style="padding: 15px; text-align: right; font-size: 16px;">$${(item.price || item.unitPrice || 0).toFixed(2)}</td>
          <td style="padding: 15px; text-align: right; font-weight: bold; font-size: 16px; color: #28a745;">$${(item.total || (item.price * item.quantity) || 0).toFixed(2)}</td>
        </tr>
      `;
    }).join('');

    const mailOptions = {
      from: `"BLITZLY Store" <${process.env.EMAIL_USER}>`,
      to: order.customerEmail,
      subject: `✅ Your BLITZLY Order is Confirmed - #${order.orderNumber}`,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>BLITZLY Order Confirmation</title>
          <style>
            /* Fallback styles for better email client support */
            .responsive-table { width: 100%; border-collapse: collapse; }
            .responsive-table td, .responsive-table th { padding: 15px; border: 1px solid #eee; }
            .product-image { width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd; background: #f8f9fa; }
            .fallback-image { width: 80px; height: 80px; background: #f8f9fa; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 24px; border: 1px solid #ddd; }
          </style>
        </head>
        <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8f9fa;">
          <div style="max-width: 650px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #000000 0%, #333333 100%); color: white; padding: 40px 30px; text-align: center; position: relative;">
              <div style="font-size: 28px; font-weight: bold; letter-spacing: 3px; margin-bottom: 20px;">BLITZLY</div>
              <h1 style="margin: 0; font-size: 32px; font-weight: bold;">✅ Order Confirmed!</h1>
              <p style="margin: 15px 0 0 0; font-size: 18px; opacity: 0.95;">Thank you for choosing BLITZLY</p>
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
                    🎉 Your BLITZLY order has been confirmed and is being processed with care!
                  </p>
                </div>
              </div>

              <div style="background: #f8f9fa; padding: 25px; border-radius: 12px; margin-bottom: 30px;">
                <p style="font-size: 18px; margin: 0 0 20px 0; color: #333;">
                  Hi <strong style="color: #000;">${order.shippingAddress?.firstName || 'Valued Customer'}</strong>,
                </p>
                <p style="font-size: 16px; margin: 0; line-height: 1.6; color: #666;">
                  Thank you for choosing <strong>BLITZLY</strong>! Your order has been successfully placed and our team is already working on getting your premium items ready for shipment. We're committed to delivering excellence in every package.
                </p>
              </div>

              <!-- Order Details -->
              <div style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); padding: 25px; border-radius: 12px; margin-bottom: 30px; border-left: 4px solid #000000;">
                <h2 style="margin: 0 0 20px 0; font-size: 20px; color: #000;">📋 Order Details</h2>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px;">
                  <div style="background: white; padding: 15px; border-radius: 8px; border: 1px solid #dee2e6;">
                    <strong style="color: #333;">Order Number:</strong><br>
                    <span style="color: #000; font-size: 18px; font-weight: bold;">#${order.orderNumber}</span>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; border: 1px solid #dee2e6;">
                    <strong style="color: #333;">Order Date:</strong><br>
                    <span style="color: #666;">${new Date(order.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}</span>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; border: 1px solid #dee2e6;">
                    <strong style="color: #333;">Payment Status:</strong><br>
                    <span style="background: #28a745; color: white; padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; display: inline-block; margin-top: 5px;">
                      ✅ PAID
                    </span>
                  </div>
                  <div style="background: white; padding: 15px; border-radius: 8px; border: 1px solid #dee2e6;">
                    <strong style="color: #333;">Total Amount:</strong><br>
                    <span style="color: #28a745; font-size: 20px; font-weight: bold;">$${(order.total || 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <!-- Items Table -->
              <h2 style="font-size: 20px; margin-bottom: 20px; color: #333; text-align: center;">🛍️ Your BLITZLY Items</h2>
              <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 8px rgba(0,0,0,0.1); margin-bottom: 30px; border: 1px solid #dee2e6;">
                <table class="responsive-table" style="width: 100%; border-collapse: collapse;">
                  <thead>
                    <tr style="background: linear-gradient(135deg, #000000 0%, #333333 100%); color: white;">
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
                      <td style="padding: 10px 0; text-align: right; font-size: 16px; font-weight: 500; color: ${(order.shipping || 0) === 0 ? '#28a745' : '#333'};">
                        ${(order.shipping || 0) === 0 ? 'FREE ✨' : `$${(order.shipping || 0).toFixed(2)}`}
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
                    <strong style="color: #856404; font-size: 18px;">${order.shippingAddress?.firstName || ''} ${order.shippingAddress?.lastName || ''}</strong><br>
                    📍 ${order.shippingAddress?.address || ''}<br>
                    🏙️ ${order.shippingAddress?.city || ''}, ${order.shippingAddress?.state || ''} ${order.shippingAddress?.zipCode || ''}<br>
                    🌍 ${order.shippingAddress?.country || 'United States'}
                  </p>
                </div>
              </div>

              <!-- What's Next -->
              <div style="background: #d1ecf1; padding: 25px; border-radius: 12px; border: 1px solid #bee5eb;">
                <h3 style="margin: 0 0 15px 0; color: #0c5460; font-size: 20px;">📦 What Happens Next?</h3>
                <ul style="margin: 0; padding-left: 20px; color: #333; line-height: 1.8;">
                  <li><strong>Processing:</strong> We're preparing your BLITZLY items with care (1-2 business days)</li>
                  <li><strong>Quality Check:</strong> Each item undergoes our premium quality inspection</li>
                  <li><strong>Shipping:</strong> You'll receive tracking information via email</li>
                  <li><strong>Delivery:</strong> Your order will arrive within 3-7 business days</li>
                  <li><strong>Support:</strong> Our BLITZLY team is here for any questions</li>
                </ul>
              </div>

              <!-- BLITZLY Promise -->
              <div style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); padding: 25px; border-radius: 12px; border: 2px solid #000000; margin: 30px 0;">
                <div style="text-align: center;">
                  <div style="font-size: 24px; font-weight: bold; letter-spacing: 2px; color: #000; margin-bottom: 15px;">BLITZLY PROMISE</div>
                  <p style="margin: 0; color: #333; font-size: 16px; line-height: 1.6;">
                    <strong>Premium Quality</strong> • <strong>Fast Delivery</strong> • <strong>Exceptional Service</strong><br>
                    We're committed to delivering excellence in every aspect of your shopping experience.
                  </p>
                </div>
              </div>

              <div style="text-align: center; margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px;">
                <p style="margin: 0; color: #666; font-size: 16px; line-height: 1.6;">
                  <strong>Thank you for choosing BLITZLY!</strong><br>
                  We appreciate your trust and look forward to serving you again.
                </p>
              </div>
            </div>

            <!-- Footer -->
            <div style="background: #000000; color: white; padding: 30px; text-align: center;">
              <div style="font-size: 28px; font-weight: bold; letter-spacing: 3px; margin-bottom: 15px;">BLITZLY</div>
              <p style="margin: 0 0 15px 0; font-size: 18px; font-weight: bold;">
                🛍️ Premium Shopping Experience
              </p>
              <p style="margin: 0 0 20px 0; font-size: 14px; opacity: 0.8;">
                For any questions about your order, please don't hesitate to contact our support team.<br>
                This confirmation was sent to: ${order.customerEmail}
              </p>
              <div style="margin-top: 20px;">
                <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/contact" style="background: white; color: #000; padding: 12px 24px; text-decoration: none; border-radius: 25px; font-weight: bold; font-size: 14px; display: inline-block; margin: 0 10px;">
                  📞 Contact Support
                </a>
                <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/shop" style="background: transparent; color: white; padding: 12px 24px; text-decoration: none; border-radius: 25px; font-weight: bold; font-size: 14px; display: inline-block; border: 2px solid white; margin: 0 10px;">
                  🛍️ Continue Shopping
                </a>
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    };

    console.log('Sending customer email to:', mailOptions.to);
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Customer confirmation email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
    
  } catch (error) {
    console.error('❌ Error sending customer confirmation email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendAdminOrderNotification,
  sendCustomerOrderConfirmation,
  verifyEmailConfig,
  getImageUrl,
  optimizeCloudinaryUrl
};