// config/clothingCloudinary.js
const cloudinary = require('cloudinary').v2;
const createCloudinaryUpload = require('../middleware/cloudinaryUpload');

// Configure Cloudinary with your credentials
cloudinary.config({
  cloud_name: process.env.CLOTHING_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOTHING_CLOUDINARY_API_KEY,
  api_secret: process.env.CLOTHING_CLOUDINARY_API_SECRET
});

const upload = createCloudinaryUpload({
  cloudinary,
  folder: 'blitzly-clothing-products',
  maxFileSize: 10 * 1024 * 1024,
  maxFiles: 21,
  transformation: [
    { width: 1200, height: 1200, crop: 'limit', quality: 'auto' },
  ],
  format: 'webp',
});

// Helper function to delete image from Cloudinary
const deleteImage = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    console.log('Image deleted from Cloudinary:', result);
    return result;
  } catch (error) {
    console.error('Error deleting image from Cloudinary:', error);
    throw error;
  }
};

// Helper function to delete multiple images
const deleteImages = async (publicIds) => {
  try {
    const result = await cloudinary.api.delete_resources(publicIds);
    console.log('Images deleted from Cloudinary:', result);
    return result;
  } catch (error) {
    console.error('Error deleting images from Cloudinary:', error);
    throw error;
  }
};

// Helper function to extract public_id from Cloudinary URL
const extractPublicId = (url) => {
  try {
    // Extract public_id from Cloudinary URL
    // Example: https://res.cloudinary.com/dr6q5kivf/image/upload/v1234567890/blitzly-clothing-products/abc123.webp
    const matches = url.match(/\/v\d+\/(.+)\.\w+$/);
    if (matches && matches[1]) {
      return matches[1];
    }
    return null;
  } catch (error) {
    console.error('Error extracting public_id:', error);
    return null;
  }
};

// Helper function to get optimized image URL
const getOptimizedUrl = (publicId, options = {}) => {
  const {
    width = 800,
    height = 800,
    crop = 'fill',
    quality = 'auto',
    format = 'webp'
  } = options;

  return cloudinary.url(publicId, {
    transformation: [
      { width, height, crop, quality },
      { fetch_format: format }
    ]
  });
};

// Helper function to get thumbnail URL
const getThumbnailUrl = (publicId) => {
  return cloudinary.url(publicId, {
    transformation: [
      { width: 300, height: 300, crop: 'fill', quality: 'auto' },
      { fetch_format: 'webp' }
    ]
  });
};

module.exports = {
  cloudinary,
  upload,
  deleteImage,
  deleteImages,
  extractPublicId,
  getOptimizedUrl,
  getThumbnailUrl
};