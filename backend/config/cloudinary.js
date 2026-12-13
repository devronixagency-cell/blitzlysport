const cloudinary = require('cloudinary').v2;
const createCloudinaryUpload = require('../middleware/cloudinaryUpload');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = createCloudinaryUpload({
  cloudinary: cloudinary,
  folder: 'ecommerce-products',
  maxFileSize: 5 * 1024 * 1024,
  maxFiles: 11,
  transformation: [
    { width: 800, height: 600, crop: 'limit' },
    { quality: 'auto' },
  ],
});

module.exports = { cloudinary, upload };