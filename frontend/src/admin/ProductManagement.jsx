import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_ENDPOINTS, { UPLOAD_URL } from './config/api';
import Swal from 'sweetalert2';
import './ProductManagement.css';

const PRODUCTS_PER_PAGE = 20;

const getInitialForm = () => ({
  title: '',
  description: '',
  price: '',
  comparePrice: '',
  category: '',
  parentCategory: 'Men',
  sizes: [{ size: 'S', stock: 0 }, { size: 'M', stock: 0 }, { size: 'L', stock: 0 }, { size: 'XL', stock: 0 }],
  colors: [],
  features: [],
  specifications: { material: '', weight: '', dimensions: '', careInstructions: '', origin: '', brand: '' },
  tags: [],
  isFeatured: false,
  isActive: true,
  discount: 0,
  discountType: 'percentage',
  seoTitle: '',
  seoDescription: '',
  seoKeywords: [],
  sku: '',
  barcode: '',
  supplier: '',
  warranty: '',
  shippingWeight: '',
  shippingDimensions: ''
});

const swalClasses = {
  popup: 'pm-swal-popup',
  title: 'pm-swal-title',
  htmlContainer: 'pm-swal-text',
  confirmButton: 'pm-swal-confirm',
  cancelButton: 'pm-swal-cancel'
};

const predefinedColors = [
  { name: 'Midnight Black', value: '#000000', gradient: 'linear-gradient(135deg, #000000 0%, #434343 100%)' },
  { name: 'Pure White', value: '#FFFFFF', gradient: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)' },
  { name: 'Crimson Red', value: '#DC143C', gradient: 'linear-gradient(135deg, #DC143C 0%, #8B0000 100%)' },
  { name: 'Ocean Blue', value: '#006994', gradient: 'linear-gradient(135deg, #006994 0%, #003d5c 100%)' },
  { name: 'Forest Green', value: '#228B22', gradient: 'linear-gradient(135deg, #228B22 0%, #006400 100%)' },
  { name: 'Golden Yellow', value: '#FFD700', gradient: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)' },
  { name: 'Royal Purple', value: '#663399', gradient: 'linear-gradient(135deg, #663399 0%, #4B0082 100%)' },
  { name: 'Rose Pink', value: '#FF69B4', gradient: 'linear-gradient(135deg, #FF69B4 0%, #C71585 100%)' },
  { name: 'Chocolate Brown', value: '#8B4513', gradient: 'linear-gradient(135deg, #8B4513 0%, #654321 100%)' },
  { name: 'Storm Gray', value: '#708090', gradient: 'linear-gradient(135deg, #708090 0%, #2F4F4F 100%)' },
  { name: 'Sunset Orange', value: '#FF8C00', gradient: 'linear-gradient(135deg, #FF8C00 0%, #FF4500 100%)' },
  { name: 'Navy Blue', value: '#000080', gradient: 'linear-gradient(135deg, #000080 0%, #191970 100%)' },
  { name: 'Wine Red', value: '#722F37', gradient: 'linear-gradient(135deg, #722F37 0%, #8B0000 100%)' },
  { name: 'Teal Green', value: '#008B8B', gradient: 'linear-gradient(135deg, #008B8B 0%, #20B2AA 100%)' },
  { name: 'Olive Drab', value: '#6B8E23', gradient: 'linear-gradient(135deg, #6B8E23 0%, #556B2F 100%)' }
];

const formSteps = [
  { step: 1, title: 'Basics', description: 'Essential product information' },
  { step: 2, title: 'Images', description: 'Images and media files' },
  { step: 3, title: 'Variants & stock', description: 'Colors, sizes, and inventory' },
  { step: 4, title: 'Details', description: 'Features and specifications' },
  { step: 5, title: 'SEO & settings', description: 'SEO and advanced settings' }
];

const imageUrl = (img) => {
  if (!img) return '';
  if (typeof img === 'object') return img.url || '';
  return `${UPLOAD_URL}/products/${img}`;
};

const splitList = (value) => value.split(',').map(item => item.trim()).filter(Boolean);

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [showAdditionalColor, setShowAdditionalColor] = useState(false);
  const [categories, setCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');
  const [bulkSelectedItems, setBulkSelectedItems] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [formData, setFormData] = useState(getInitialForm());

  const [mainImage, setMainImage] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  const [mainImagePreview, setMainImagePreview] = useState('');
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [galleryColorTags, setGalleryColorTags] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isDeleting, setIsDeleting] = useState(null);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError('');
        setSuccess('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterCategory, sortBy]);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(API_ENDPOINTS.PRODUCTS, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(response.data.products || []);
      setCurrentPage(1);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to fetch products. Please try again.');
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.CATEGORIES);
      setCategories(response.data.categories || {});
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError('Failed to fetch categories');
    }
  };

  const generateSKU = () => {
    const prefix = formData.parentCategory.substring(0, 2).toUpperCase();
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    setFormData({ ...formData, sku: `${prefix}-${randomNum}` });
  };

  const generateBarcode = () => {
    const barcode = Math.floor(Math.random() * 1000000000000).toString().padStart(12, '0');
    setFormData({ ...formData, barcode });
  };

  const createGradientFromColors = (colors) => {
    if (colors.length === 2) {
      return `linear-gradient(45deg, ${colors[0].hexCode} 50%, ${colors[1].hexCode} 50%)`;
    }
    if (colors.length === 3) {
      return `linear-gradient(45deg, ${colors[0].hexCode} 33%, ${colors[1].hexCode} 33% 66%, ${colors[2].hexCode} 66%)`;
    }
    return colors[0].hexCode;
  };

  const addCombinedColor = () => {
    const combinedColorName = document.getElementById('pm-combinedColorName').value.trim();
    const color1Name = document.getElementById('pm-color1Name').value.trim();
    const color1Hex = document.getElementById('pm-color1Hex').value;
    const color2Name = document.getElementById('pm-color2Name').value.trim();
    const color2Hex = document.getElementById('pm-color2Hex').value;
    const color3Name = document.getElementById('pm-color3Name')?.value.trim() || '';
    const color3Hex = document.getElementById('pm-color3Hex')?.value || '';

    if (!combinedColorName || !color1Name || !color2Name) {
      setError('Please enter combined color name and at least two colors');
      return;
    }

    if (formData.colors.find(c => c.name === combinedColorName)) {
      setError('Color combination name already exists');
      return;
    }

    const combinedColors = [
      { name: color1Name, hexCode: color1Hex },
      { name: color2Name, hexCode: color2Hex }
    ];

    if (color3Name && color3Hex) {
      combinedColors.push({ name: color3Name, hexCode: color3Hex });
    }

    setFormData({
      ...formData,
      colors: [
        ...formData.colors,
        {
          name: combinedColorName,
          hexCode: createGradientFromColors(combinedColors),
          isCombined: true,
          combinedColors
        }
      ]
    });

    document.getElementById('pm-combinedColorName').value = '';
    document.getElementById('pm-color1Name').value = '';
    document.getElementById('pm-color1Hex').value = '#ff0000';
    document.getElementById('pm-color2Name').value = '';
    document.getElementById('pm-color2Hex').value = '#ffff00';
    if (document.getElementById('pm-color3Name')) {
      document.getElementById('pm-color3Name').value = '';
      document.getElementById('pm-color3Hex').value = '#0000ff';
    }
    setShowAdditionalColor(false);
  };

  const toggleAdditionalColor = () => {
    const additionalColors = document.getElementById('pm-additionalColors');
    const toggleBtn = document.getElementById('pm-toggleAdditionalBtn');

    if (showAdditionalColor) {
      additionalColors.style.display = 'none';
      toggleBtn.textContent = 'Add third color';
      setShowAdditionalColor(false);
    } else {
      additionalColors.style.display = 'block';
      toggleBtn.textContent = 'Remove third color';
      setShowAdditionalColor(true);
    }
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size should be less than 5MB');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    setMainImage(file);
    const reader = new FileReader();
    reader.onloadend = () => setMainImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleGalleryImagesChange = (e) => {
    const files = Array.from(e.target.files);

    if (galleryImages.length + files.length > 15) {
      setError('Maximum 15 gallery images allowed');
      return;
    }

    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Each image should be less than 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        setError('Please select valid image files only');
        return;
      }
    }

    setGalleryImages([...galleryImages, ...files]);
    setGalleryColorTags(prev => [...prev, ...files.map(() => '')]);

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => setGalleryPreviews(prev => [...prev, reader.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeGalleryImage = (index) => {
    setGalleryImages(galleryImages.filter((_, i) => i !== index));
    setGalleryPreviews(galleryPreviews.filter((_, i) => i !== index));
    setGalleryColorTags(galleryColorTags.filter((_, i) => i !== index));
  };

  const handleColorSelect = (color) => {
    if (formData.colors.find(c => c.name === color.name)) return;
    setFormData({
      ...formData,
      colors: [
        ...formData.colors,
        { name: color.name, hexCode: color.value, gradient: color.gradient, isCombined: false, combinedColors: [] }
      ]
    });
  };

  const addCustomColor = () => {
    const colorName = document.getElementById('pm-customColorName').value;
    const hexCode = document.getElementById('pm-customColorHex').value;

    if (!colorName || !hexCode) {
      setError('Please enter both color name and hex code');
      return;
    }
    if (formData.colors.find(c => c.name === colorName)) {
      setError('Color name already exists');
      return;
    }

    setFormData({
      ...formData,
      colors: [
        ...formData.colors,
        {
          name: colorName,
          hexCode,
          gradient: `linear-gradient(135deg, ${hexCode} 0%, ${hexCode}dd 100%)`,
          isCombined: false,
          combinedColors: []
        }
      ]
    });
    document.getElementById('pm-customColorName').value = '';
    document.getElementById('pm-customColorHex').value = '#000000';
  };

  const handleSizeChange = (index, field, value) => {
    const newSizes = [...formData.sizes];
    newSizes[index] = { ...newSizes[index], [field]: field === 'stock' ? parseInt(value) || 0 : value };
    setFormData({ ...formData, sizes: newSizes });
  };

  const addSize = () => setFormData({ ...formData, sizes: [...formData.sizes, { size: '', stock: 0 }] });

  const removeSize = (index) => {
    if (formData.sizes.length > 1) {
      setFormData({ ...formData, sizes: formData.sizes.filter((_, i) => i !== index) });
    }
  };

  const removeColor = (index) => setFormData({ ...formData, colors: formData.colors.filter((_, i) => i !== index) });

  const addToList = (field, value) => {
    if (value && !formData[field].includes(value)) {
      setFormData(prev => ({ ...prev, [field]: [...prev[field], value] }));
    }
  };

  const addManyToList = (field, values) => {
    setFormData(prev => ({ ...prev, [field]: [...new Set([...prev[field], ...values])] }));
  };

  const removeFromList = (field, index) => {
    setFormData(prev => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));
  };

  const nextStep = () => {
    if (currentStep === 1) {
      if (!formData.title.trim()) return setError('Product title is required');
      if (!formData.category) return setError('Please select a category');
      if (!formData.price || parseFloat(formData.price) <= 0) return setError('Valid price is required');
    }

    if (currentStep === 2 && !mainImage && !editingProduct && !mainImagePreview) {
      return setError('Main image is required');
    }

    setError('');
    if (currentStep < 5) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const toggleForm = () => {
    setShowForm(!showForm);
    if (showForm) resetForm();
  };

  const resetForm = () => {
    setFormData(getInitialForm());
    setMainImage(null);
    setGalleryImages([]);
    setMainImagePreview('');
    setGalleryPreviews([]);
    setGalleryColorTags([]);
    setShowForm(false);
    setEditingProduct(null);
    setCurrentStep(1);
    setShowAdditionalColor(false);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.category) {
      setError('Please select a category');
      setCurrentStep(1);
      return;
    }
    if (!formData.title.trim()) {
      setError('Product title is required');
      setCurrentStep(1);
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      setError('Valid price is required');
      setCurrentStep(1);
      return;
    }
    if (!mainImage && !editingProduct && !mainImagePreview) {
      setError('Main image is required');
      setCurrentStep(2);
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const formDataToSend = new FormData();

      Object.keys(formData).forEach(key => {
        if (typeof formData[key] === 'object' && formData[key] !== null) {
          formDataToSend.append(key, JSON.stringify(formData[key]));
        } else {
          formDataToSend.append(key, formData[key]);
        }
      });

      if (mainImage) formDataToSend.append('mainImage', mainImage);
      galleryImages.forEach(image => formDataToSend.append('gallery', image));
      formDataToSend.append('galleryColorTags', JSON.stringify(galleryColorTags));

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      };

      if (editingProduct) {
        await axios.put(API_ENDPOINTS.PRODUCT(editingProduct._id), formDataToSend, config);
        setSuccess('Product updated successfully');
      } else {
        await axios.post(API_ENDPOINTS.PRODUCTS, formDataToSend, config);
        setSuccess('Product created successfully');
      }

      resetForm();
      await fetchProducts();
    } catch (err) {
      console.error('Submit error:', err);
      if (err.response?.status === 413) {
        setError('Files are too large. Please reduce image sizes.');
      } else if (err.response?.status === 400) {
        setError(err.response.data.message || 'Please check your input data');
      } else if (err.response?.status === 401) {
        setError('Authentication failed. Please login again.');
      } else {
        setError(err.response?.data?.message || 'Operation failed. Please try again.');
      }
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title || '',
      description: product.description || '',
      price: product.price ? product.price.toString() : '',
      comparePrice: product.comparePrice ? product.comparePrice.toString() : '',
      category: product.category?._id || '',
      parentCategory: product.parentCategory || 'Men',
      sizes: product.sizes && product.sizes.length > 0 ? product.sizes : [{ size: 'S', stock: 0 }],
      colors: product.colors || [],
      features: product.features || [],
      specifications: {
        material: product.specifications?.material || '',
        weight: product.specifications?.weight || '',
        dimensions: product.specifications?.dimensions || '',
        careInstructions: product.specifications?.careInstructions || '',
        origin: product.specifications?.origin || '',
        brand: product.specifications?.brand || ''
      },
      tags: product.tags || [],
      isFeatured: product.isFeatured || false,
      isActive: product.isActive !== false,
      discount: product.discount || 0,
      discountType: product.discountType || 'percentage',
      seoTitle: product.seoTitle || '',
      seoDescription: product.seoDescription || '',
      seoKeywords: product.seoKeywords || [],
      sku: product.sku || '',
      barcode: product.barcode || '',
      supplier: product.supplier || '',
      warranty: product.warranty || '',
      shippingWeight: product.shippingWeight || '',
      shippingDimensions: product.shippingDimensions || ''
    });

    if (product.images?.main) setMainImagePreview(imageUrl(product.images.main));
    if (product.images?.gallery?.length > 0) setGalleryPreviews(product.images.gallery.map(imageUrl));

    setShowForm(true);
    setCurrentStep(1);
  };

  const confirmDialog = (title, text, confirmButtonText) =>
    Swal.fire({
      title,
      text,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText,
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      customClass: swalClasses,
      buttonsStyling: false
    });

  const handleDelete = async (productId) => {
    const product = products.find(p => p._id === productId);
    const confirmation = await confirmDialog(
      'Delete this product?',
      `"${product?.title || 'This product'}" and its inventory will be permanently removed.`,
      'Delete product'
    );
    if (!confirmation.isConfirmed) return;

    setIsDeleting(productId);
    try {
      const token = localStorage.getItem('adminToken');
      await axios.delete(API_ENDPOINTS.PRODUCT(productId), {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess(`Product "${product?.title}" deleted successfully`);
      await fetchProducts();
    } catch (err) {
      console.error('Delete error:', err);
      let message = err.response?.data?.message || 'Delete failed. Please try again.';
      if (err.response?.status === 401) {
        message = 'Authentication failed. Please login again.';
      } else if (err.response?.status === 404) {
        message = 'Product not found. It may have been deleted already.';
        await fetchProducts();
      }
      setError(message);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleBulkSelect = (productId) => {
    setBulkSelectedItems(prev => {
      const next = prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId];
      setShowBulkActions(next.length > 0);
      return next;
    });
  };

  const handleBulkAction = async (action) => {
    if (bulkSelectedItems.length === 0) return;

    if (action === 'delete') {
      const result = await confirmDialog(
        `Delete ${bulkSelectedItems.length} products?`,
        'This action cannot be undone.',
        'Delete all'
      );
      if (!result.isConfirmed) return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const auth = { headers: { Authorization: `Bearer ${token}` } };

      for (const productId of bulkSelectedItems) {
        if (action === 'delete') {
          await axios.delete(API_ENDPOINTS.PRODUCT(productId), auth);
        } else if (action === 'activate' || action === 'deactivate') {
          await axios.put(API_ENDPOINTS.PRODUCT(productId), { isActive: action === 'activate' }, auth);
        }
      }

      setSuccess(`Bulk ${action} completed successfully`);
      setBulkSelectedItems([]);
      setShowBulkActions(false);
      await fetchProducts();
    } catch (err) {
      setError(`Failed to ${action} products. Please try again.`);
    }
  };

  // Filter, sort and paginate
  const filteredProducts = products.filter(product => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      product.title.toLowerCase().includes(term) ||
      product.description?.toLowerCase().includes(term) ||
      product.specifications?.brand?.toLowerCase().includes(term);
    const matchesCategory = !filterCategory || product.category?._id === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-low': return (a.price || 0) - (b.price || 0);
      case 'price-high': return (b.price || 0) - (a.price || 0);
      case 'name': return (a.title || '').localeCompare(b.title || '');
      case 'oldest': return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      default: return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }
  });

  const totalPages = Math.ceil(sortedProducts.length / PRODUCTS_PER_PAGE);
  const safeCurrentPage = Math.min(currentPage, Math.max(totalPages, 1));
  const firstProductIndex = (safeCurrentPage - 1) * PRODUCTS_PER_PAGE;
  const pageProducts = sortedProducts.slice(firstProductIndex, firstProductIndex + PRODUCTS_PER_PAGE);
  const firstVisibleProduct = sortedProducts.length ? firstProductIndex + 1 : 0;
  const lastVisibleProduct = Math.min(firstProductIndex + PRODUCTS_PER_PAGE, sortedProducts.length);
  const firstPageNumber = Math.max(1, Math.min(safeCurrentPage - 2, totalPages - 4));
  const pageNumbers = Array.from({ length: Math.min(totalPages, 5) }, (_, index) => firstPageNumber + index);

  const lowStockCount = products.filter(p => (p.sizes || []).reduce((a, s) => a + (s.stock || 0), 0) < 10).length;

  const launchChecks = [
    ['Product title added', !!formData.title],
    ['Hero image uploaded', !!mainImagePreview],
    ['Price set', !!formData.price],
    ['Colors selected', formData.colors.length > 0],
    ['Description written', !!formData.description]
  ];
  const launchScore = launchChecks.filter(([, ok]) => ok).length * 20;

  const setSpec = (key, value) =>
    setFormData({ ...formData, specifications: { ...formData.specifications, [key]: value } });

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="pm-step-content">
            <div className="pm-section-header">
              <h3>Product basics</h3>
              <p>Start with the essential product information.</p>
            </div>

            <div className="pm-form-grid">
              <div className="pm-form-group pm-form-group-full">
                <label className="pm-form-label">
                  Product title <span className="pm-required">*</span>
                </label>
                <input
                  type="text"
                  className="pm-form-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Pro Racing Jacket"
                  maxLength="100"
                />
                <div className="pm-input-stats">
                  <span className="pm-char-count">{formData.title.length}/100</span>
                </div>
              </div>

              <div className="pm-form-group">
                <label className="pm-form-label">
                  Parent category <span className="pm-required">*</span>
                </label>
                <select
                  className="pm-form-select"
                  value={formData.parentCategory}
                  onChange={(e) => setFormData({ ...formData, parentCategory: e.target.value, category: '' })}
                >
                  <option value="">Select a parent category</option>
                  {Object.keys(categories).map(parentCat => (
                    <option key={parentCat} value={parentCat}>{parentCat}</option>
                  ))}
                </select>
              </div>

              <div className="pm-form-group">
                <label className="pm-form-label">
                  Sub category <span className="pm-required">*</span>
                </label>
                <select
                  className="pm-form-select"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="">Choose a sub category</option>
                  {categories[formData.parentCategory]?.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="pm-form-group">
                <label className="pm-form-label">Brand</label>
                <input
                  type="text"
                  className="pm-form-input"
                  value={formData.specifications.brand}
                  onChange={(e) => setSpec('brand', e.target.value)}
                  placeholder="Brand name"
                />
              </div>

              <div className="pm-form-group">
                <label className="pm-form-label">SKU</label>
                <div className="pm-input-group">
                  <input
                    type="text"
                    className="pm-form-input"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="Product SKU"
                  />
                  <button type="button" className="pm-btn pm-btn-ghost" onClick={generateSKU}>Generate</button>
                </div>
              </div>

              <div className="pm-form-group">
                <label className="pm-form-label">Barcode</label>
                <div className="pm-input-group">
                  <input
                    type="text"
                    className="pm-form-input"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    placeholder="Product barcode"
                  />
                  <button type="button" className="pm-btn pm-btn-ghost" onClick={generateBarcode}>Generate</button>
                </div>
              </div>

              <div className="pm-form-group pm-form-group-full">
                <label className="pm-form-label">
                  Description <span className="pm-required">*</span>
                </label>
                <textarea
                  className="pm-form-textarea"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the product, its benefits and key features"
                  rows="6"
                  maxLength="1000"
                />
                <div className="pm-textarea-stats">
                  <span className="pm-char-count">{formData.description.length}/1000</span>
                </div>
              </div>

              <div className="pm-pricing-section">
                <div className="pm-pricing-header">
                  <h4>Pricing</h4>
                  <p>Set the selling price, original price and any discount.</p>
                </div>

                <div className="pm-pricing-grid">
                  <div className="pm-form-group">
                    <label className="pm-form-label">
                      Selling price <span className="pm-required">*</span>
                    </label>
                    <div className="pm-price-input">
                      <span className="pm-currency">$</span>
                      <input
                        type="number"
                        className="pm-form-input pm-price-field"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                      />
                    </div>
                  </div>

                  <div className="pm-form-group">
                    <label className="pm-form-label">Compare price</label>
                    <div className="pm-price-input">
                      <span className="pm-currency">$</span>
                      <input
                        type="number"
                        className="pm-form-input pm-price-field"
                        value={formData.comparePrice}
                        onChange={(e) => setFormData({ ...formData, comparePrice: e.target.value })}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                      />
                    </div>
                    <div className="pm-input-hint">Original price, shown crossed out.</div>
                  </div>

                  <div className="pm-form-group">
                    <label className="pm-form-label">Discount</label>
                    <div className="pm-discount-input">
                      <input
                        type="number"
                        className="pm-form-input pm-discount-field"
                        value={formData.discount}
                        onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                        placeholder="0"
                        min="0"
                        max={formData.discountType === 'percentage' ? 100 : 9999}
                      />
                      <select
                        className="pm-form-select pm-discount-type"
                        value={formData.discountType}
                        onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                      >
                        <option value="percentage">%</option>
                        <option value="fixed">$</option>
                      </select>
                    </div>
                  </div>
                </div>

                {formData.price && formData.comparePrice && (
                  <div className="pm-price-preview">
                    <span className="pm-save-amount">
                      Customer saves ${(parseFloat(formData.comparePrice) - parseFloat(formData.price)).toFixed(2)}
                    </span>
                    <span className="pm-save-percent">
                      ({(((parseFloat(formData.comparePrice) - parseFloat(formData.price)) / parseFloat(formData.comparePrice)) * 100).toFixed(1)}% off)
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="pm-step-content">
            <div className="pm-section-header">
              <h3>Images</h3>
              <p>Upload a main image and optional gallery images.</p>
            </div>

            <div className="pm-image-upload-section">
              <div className="pm-main-image-upload">
                <h4 className="pm-upload-title">Main image <span className="pm-required">*</span></h4>
                <p className="pm-upload-description">The primary image that represents your product.</p>

                <div className="pm-main-upload">
                  {mainImagePreview ? (
                    <div className="pm-image-preview-large">
                      <img src={mainImagePreview} alt="Main preview" className="pm-preview-image" />
                      <div className="pm-image-overlay">
                        <div className="pm-overlay-content">
                          <button
                            type="button"
                            onClick={() => { setMainImage(null); setMainImagePreview(''); }}
                            className="pm-remove-image-btn"
                          >
                            Remove
                          </button>
                          <label className="pm-replace-image-btn">
                            <input
                              type="file"
                              onChange={handleMainImageChange}
                              accept="image/jpeg,image/jpg,image/png,image/webp"
                              hidden
                            />
                            Replace
                          </label>
                        </div>
                      </div>
                      <span className="pm-image-badge">Main</span>
                    </div>
                  ) : (
                    <label className="pm-upload-placeholder">
                      <input
                        type="file"
                        onChange={handleMainImageChange}
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        hidden
                      />
                      <div className="pm-upload-content">
                        <div className="pm-upload-text">
                          <strong>Upload main image</strong>
                          <p>Click to browse your files</p>
                        </div>
                        <div className="pm-upload-info">
                          <span>PNG, JPG or WEBP</span>
                          <span>Max 5MB</span>
                          <span>Recommended 1200 x 1200px</span>
                        </div>
                      </div>
                    </label>
                  )}
                </div>
              </div>

              <div className="pm-gallery-upload">
                <h4 className="pm-upload-title">Gallery <span className="pm-optional">(optional)</span></h4>
                <p className="pm-upload-description">Additional angles and detail shots. Up to 15 images.</p>

                <div className="pm-gallery-grid">
                  {galleryPreviews.map((preview, index) => (
                    <div key={index} className="pm-gallery-item">
                      <img src={preview} alt={`Gallery ${index + 1}`} className="pm-gallery-image" />
                      <div className="pm-gallery-overlay">
                        <button
                          type="button"
                          className="pm-remove-gallery-image"
                          onClick={() => removeGalleryImage(index)}
                          title="Remove image"
                          aria-label="Remove image"
                        />
                      </div>
                      <div className="pm-gallery-index">{index + 1}</div>
                      <select
                        className="pm-form-select"
                        style={{ height: 32, borderRadius: 0, border: 0, borderTop: '1px solid #e8e8e8', fontSize: 12 }}
                        value={galleryColorTags[index] || ''}
                        onChange={(e) => {
                          const newTags = [...galleryColorTags];
                          newTags[index] = e.target.value;
                          setGalleryColorTags(newTags);
                        }}
                        title="Assign this image to a color"
                      >
                        <option value="">All colors</option>
                        {formData.colors.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                      </select>
                    </div>
                  ))}

                  {galleryPreviews.length < 15 && (
                    <label className="pm-gallery-add">
                      <input
                        type="file"
                        onChange={handleGalleryImagesChange}
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        multiple
                        hidden
                      />
                      <div className="pm-add-content">
                        <div className="pm-add-text">Add images</div>
                      </div>
                    </label>
                  )}
                </div>

                <div className="pm-gallery-stats">
                  <span className="pm-gallery-counter">{galleryPreviews.length}/15 images</span>
                  {galleryPreviews.length > 0 && (
                    <span className="pm-tip">Gallery images appear after the main image.</span>
                  )}
                </div>
              </div>

              <div className="pm-image-guidelines">
                <h5>Image guidelines</h5>
                <div className="pm-guidelines-grid">
                  <div className="pm-guideline-item">
                    <strong>Size</strong>
                    <p>Square (1:1), at least 800 x 800px.</p>
                  </div>
                  <div className="pm-guideline-item">
                    <strong>Background</strong>
                    <p>Clean and plain, without clutter.</p>
                  </div>
                  <div className="pm-guideline-item">
                    <strong>Quality</strong>
                    <p>Sharp, well lit and high resolution.</p>
                  </div>
                  <div className="pm-guideline-item">
                    <strong>Limit</strong>
                    <p>Up to 15 gallery images, 5MB each.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="pm-step-content">
            <div className="pm-section-header">
              <h3>Variants and stock</h3>
              <p>Configure sizes, colors and inventory levels.</p>
            </div>

            <div className="pm-variants-section">
              <div className="pm-sizes-section">
                <div className="pm-section-title">
                  <h4>Sizes and inventory</h4>
                  <p>Define available sizes and how many units you have.</p>
                </div>

                <div className="pm-sizes-grid">
                  {formData.sizes.map((size, index) => (
                    <div key={index} className="pm-size-item">
                      <div className="pm-size-header">
                        <span className="pm-size-label">Size {index + 1}</span>
                        {formData.sizes.length > 1 && (
                          <button type="button" className="pm-remove-size-btn" onClick={() => removeSize(index)} title="Remove size" />
                        )}
                      </div>
                      <div className="pm-size-inputs">
                        <div className="pm-form-group">
                          <label>Size</label>
                          <input
                            type="text"
                            className="pm-size-input"
                            value={size.size}
                            onChange={(e) => handleSizeChange(index, 'size', e.target.value)}
                            placeholder="S, M, L, XL"
                          />
                        </div>
                        <div className="pm-form-group">
                          <label>Stock</label>
                          <input
                            type="number"
                            className="pm-stock-input"
                            value={size.stock}
                            onChange={(e) => handleSizeChange(index, 'stock', e.target.value)}
                            placeholder="0"
                            min="0"
                          />
                        </div>
                      </div>
                      <div className="pm-stock-indicator">
                        <span className={`pm-stock-status ${size.stock > 20 ? 'pm-stock-high' : size.stock > 5 ? 'pm-stock-medium' : 'pm-stock-low'}`}>
                          {size.stock > 20 ? 'In stock' : size.stock > 5 ? 'Low stock' : size.stock > 0 ? 'Very low' : 'Out of stock'}
                        </span>
                      </div>
                    </div>
                  ))}

                  <button type="button" className="pm-add-size-btn" onClick={addSize}>
                    <span>Add size</span>
                  </button>
                </div>

                <div className="pm-inventory-summary">
                  <strong>Total inventory: {formData.sizes.reduce((acc, s) => acc + (s.stock || 0), 0)} units</strong>
                </div>
              </div>

              <div className="pm-colors-section">
                <div className="pm-section-title">
                  <h4>Colors</h4>
                  <p>Pick a preset, add your own, or combine colors.</p>
                </div>

                <div className="pm-color-picker">
                  <div className="pm-predefined-colors">
                    <h5>Presets</h5>
                    <div className="pm-color-swatches">
                      {predefinedColors.map((color) => (
                        <button
                          key={color.name}
                          type="button"
                          className="pm-color-swatch"
                          style={{ background: color.gradient }}
                          title={color.name}
                          onClick={() => handleColorSelect(color)}
                        >
                          <span className="pm-swatch-tooltip">{color.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pm-custom-color">
                    <h5>Custom color</h5>
                    <div className="pm-custom-color-inputs">
                      <input type="text" id="pm-customColorName" placeholder="Color name (e.g. Midnight Blue)" className="pm-color-name-input" />
                      <input type="color" id="pm-customColorHex" defaultValue="#000000" className="pm-color-picker-input" />
                      <button type="button" onClick={addCustomColor} className="pm-add-color-btn">Add color</button>
                    </div>
                  </div>

                  <div className="pm-combined-color-section">
                    <h5>Color combination</h5>
                    <div className="pm-combined-color-creator">
                      <input type="text" id="pm-combinedColorName" placeholder="Combination name (e.g. Sunset Blend)" className="pm-combination-name-input" />

                      <div className="pm-color-combination-inputs">
                        <div className="pm-color-input-group">
                          <label>First color</label>
                          <div className="pm-custom-color-inputs">
                            <input type="text" id="pm-color1Name" placeholder="Name" className="pm-color-name-input pm-small" />
                            <input type="color" id="pm-color1Hex" defaultValue="#ff0000" className="pm-color-picker-input pm-small" />
                          </div>
                        </div>
                        <div className="pm-color-input-group">
                          <label>Second color</label>
                          <div className="pm-custom-color-inputs">
                            <input type="text" id="pm-color2Name" placeholder="Name" className="pm-color-name-input pm-small" />
                            <input type="color" id="pm-color2Hex" defaultValue="#ffff00" className="pm-color-picker-input pm-small" />
                          </div>
                        </div>
                      </div>

                      <div className="pm-additional-colors" id="pm-additionalColors" style={{ display: 'none' }}>
                        <div className="pm-color-input-group">
                          <label>Third color</label>
                          <div className="pm-custom-color-inputs">
                            <input type="text" id="pm-color3Name" placeholder="Name (optional)" className="pm-color-name-input pm-small" />
                            <input type="color" id="pm-color3Hex" defaultValue="#0000ff" className="pm-color-picker-input pm-small" />
                          </div>
                        </div>
                      </div>

                      <div className="pm-combination-actions">
                        <button type="button" onClick={toggleAdditionalColor} className="pm-toggle-additional-btn" id="pm-toggleAdditionalBtn">
                          Add third color
                        </button>
                        <button type="button" onClick={addCombinedColor} className="pm-add-combined-color-btn">
                          Create combination
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pm-selected-colors">
                    <h5>Selected colors</h5>
                    <div className="pm-selected-colors-list">
                      {formData.colors.length === 0 ? (
                        <div className="pm-empty-state-mini">
                          <p>No colors selected yet</p>
                          <small>Choose from the options above.</small>
                        </div>
                      ) : (
                        formData.colors.map((color, index) => (
                          <div key={index} className="pm-selected-color">
                            {color.isCombined ? (
                              <div className="pm-combined-color-display">
                                <div className="pm-combined-color-swatches">
                                  {color.combinedColors.map((c, i) => (
                                    <span key={i} className="pm-combined-color-dot" style={{ backgroundColor: c.hexCode }} title={c.name} />
                                  ))}
                                </div>
                                <div className="pm-color-info">
                                  <span className="pm-color-name">{color.name}</span>
                                  <span className="pm-combined-badge">Combination</span>
                                </div>
                              </div>
                            ) : (
                              <div className="pm-single-color-display">
                                <span className="pm-color-dot" style={{ background: color.gradient || color.hexCode }} />
                                <span className="pm-color-name">{color.name}</span>
                              </div>
                            )}
                            <button type="button" onClick={() => removeColor(index)} className="pm-remove-color" title="Remove color" aria-label={`Remove ${color.name}`} />
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="pm-step-content">
            <div className="pm-section-header">
              <h3>Product details</h3>
              <p>Add features, specifications and shipping information.</p>
            </div>

            <div className="pm-details-section">
              <div className="pm-features-section">
                <div className="pm-section-title">
                  <h4>Key features</h4>
                  <p>Highlight what makes this product special. Press Enter to add.</p>
                </div>
                <ListInput
                  placeholder="Enter a feature"
                  buttonLabel="Add"
                  inputClass="pm-feature-input"
                  buttonClass="pm-add-feature-btn"
                  onAdd={(values) => addManyToList('features', values)}
                />
                {formData.features.length === 0 ? (
                  <div className="pm-empty-state-mini">
                    <p>No features added yet</p>
                    <small>Add short, clear selling points.</small>
                  </div>
                ) : (
                  <div className="pm-features-grid">
                    {formData.features.map((feature, index) => (
                      <div key={index} className="pm-feature-tag">
                        <span className="pm-feature-text">{feature}</span>
                        <button type="button" onClick={() => removeFromList('features', index)} className="pm-remove-feature" aria-label={`Remove ${feature}`} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pm-specifications-section">
                <div className="pm-section-title">
                  <h4>Specifications</h4>
                  <p>Detailed product and shipping information.</p>
                </div>

                <div className="pm-spec-grid">
                  <div className="pm-form-group">
                    <label className="pm-spec-label">Material</label>
                    <input type="text" className="pm-form-input" value={formData.specifications.material}
                      onChange={(e) => setSpec('material', e.target.value)} placeholder="e.g. 100% cotton" />
                  </div>
                  <div className="pm-form-group">
                    <label className="pm-spec-label">Weight</label>
                    <input type="text" className="pm-form-input" value={formData.specifications.weight}
                      onChange={(e) => setSpec('weight', e.target.value)} placeholder="e.g. 200g" />
                  </div>
                  <div className="pm-form-group">
                    <label className="pm-spec-label">Dimensions</label>
                    <input type="text" className="pm-form-input" value={formData.specifications.dimensions}
                      onChange={(e) => setSpec('dimensions', e.target.value)} placeholder="e.g. 30 x 40 x 5 cm" />
                  </div>
                  <div className="pm-form-group">
                    <label className="pm-spec-label">Origin</label>
                    <input type="text" className="pm-form-input" value={formData.specifications.origin}
                      onChange={(e) => setSpec('origin', e.target.value)} placeholder="Country of manufacture" />
                  </div>
                  <div className="pm-form-group">
                    <label className="pm-spec-label">Shipping weight</label>
                    <input type="text" className="pm-form-input" value={formData.shippingWeight}
                      onChange={(e) => setFormData({ ...formData, shippingWeight: e.target.value })} placeholder="Weight for shipping" />
                  </div>
                  <div className="pm-form-group">
                    <label className="pm-spec-label">Shipping dimensions</label>
                    <input type="text" className="pm-form-input" value={formData.shippingDimensions}
                      onChange={(e) => setFormData({ ...formData, shippingDimensions: e.target.value })} placeholder="Package dimensions" />
                  </div>
                  <div className="pm-form-group">
                    <label className="pm-spec-label">Supplier</label>
                    <input type="text" className="pm-form-input" value={formData.supplier}
                      onChange={(e) => setFormData({ ...formData, supplier: e.target.value })} placeholder="Supplier or manufacturer" />
                  </div>
                  <div className="pm-form-group">
                    <label className="pm-spec-label">Warranty</label>
                    <input type="text" className="pm-form-input" value={formData.warranty}
                      onChange={(e) => setFormData({ ...formData, warranty: e.target.value })} placeholder="e.g. 1 year limited" />
                  </div>
                  <div className="pm-form-group pm-form-group-full">
                    <label className="pm-spec-label">Care instructions</label>
                    <textarea className="pm-form-textarea" value={formData.specifications.careInstructions}
                      onChange={(e) => setSpec('careInstructions', e.target.value)}
                      placeholder="Washing, drying and maintenance instructions" rows="3" />
                  </div>
                </div>
              </div>

              <div className="pm-tags-section">
                <div className="pm-section-title">
                  <h4>Tags</h4>
                  <p>Searchable tags help customers find this product. Separate with commas.</p>
                </div>
                <ListInput
                  split
                  placeholder="Add tags"
                  buttonLabel="Add tags"
                  inputClass="pm-tag-input"
                  buttonClass="pm-add-tag-btn"
                  onAdd={(values) => addManyToList('tags', values)}
                />
                {formData.tags.length === 0 ? (
                  <div className="pm-empty-state-mini">
                    <p>No tags added yet</p>
                    <small>Tags help customers discover your products.</small>
                  </div>
                ) : (
                  <div className="pm-tags-grid">
                    {formData.tags.map((tag, index) => (
                      <div key={index} className="pm-tag-item">
                        <span className="pm-tag-hash">#</span>
                        <span className="pm-tag-text">{tag}</span>
                        <button type="button" onClick={() => removeFromList('tags', index)} className="pm-remove-tag" aria-label={`Remove ${tag}`} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="pm-step-content">
            <div className="pm-section-header">
              <h3>SEO and settings</h3>
              <p>Improve search visibility and control how the product appears.</p>
            </div>

            <div className="pm-optimization-section">
              <div className="pm-seo-section">
                <div className="pm-section-title">
                  <h4>SEO</h4>
                  <p>Help search engines understand this product.</p>
                </div>

                <div className="pm-seo-form">
                  <div className="pm-form-group">
                    <label className="pm-form-label">SEO title</label>
                    <input
                      type="text"
                      className="pm-form-input"
                      value={formData.seoTitle}
                      onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                      placeholder="Title shown in search results"
                      maxLength="60"
                    />
                    <div className="pm-seo-stats">
                      <span className="pm-char-count">{formData.seoTitle.length}/60</span>
                      <div className="pm-seo-preview">
                        <strong>Preview:</strong> {formData.seoTitle || formData.title || 'Your product title'}
                      </div>
                    </div>
                  </div>

                  <div className="pm-form-group">
                    <label className="pm-form-label">Meta description</label>
                    <textarea
                      className="pm-form-textarea"
                      value={formData.seoDescription}
                      onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                      placeholder="Short description for search results (about 155 characters)"
                      maxLength="160"
                      rows="3"
                    />
                    <div className="pm-seo-stats">
                      <span className="pm-char-count">{formData.seoDescription.length}/160</span>
                      <div className="pm-seo-preview">
                        <strong>Preview:</strong> {formData.seoDescription || 'Your meta description appears here'}
                      </div>
                    </div>
                  </div>

                  <div className="pm-form-group">
                    <label className="pm-form-label">SEO keywords</label>
                    <ListInput
                      split
                      placeholder="Add keywords separated by commas"
                      buttonLabel="Add keywords"
                      inputClass="pm-keyword-input"
                      buttonClass="pm-add-keyword-btn"
                      onAdd={(values) => addManyToList('seoKeywords', values)}
                    />
                    {formData.seoKeywords.length === 0 ? (
                      <div className="pm-empty-state-mini">
                        <p>No keywords added yet</p>
                        <small>Add relevant keywords to improve discoverability.</small>
                      </div>
                    ) : (
                      <div className="pm-keywords-grid">
                        {formData.seoKeywords.map((keyword, index) => (
                          <div key={index} className="pm-keyword-tag">
                            <span className="pm-keyword-text">{keyword}</span>
                            <button type="button" onClick={() => removeFromList('seoKeywords', index)} className="pm-remove-keyword" aria-label={`Remove ${keyword}`} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="pm-settings-section">
                <div className="pm-section-title">
                  <h4>Settings</h4>
                  <p>Control visibility and promotion.</p>
                </div>

                <div className="pm-settings-grid">
                  <div className="pm-setting-card">
                    <div className="pm-setting-info">
                      <h5>Featured product</h5>
                      <p>Show this product prominently on your storefront.</p>
                    </div>
                    <label className="pm-toggle-switch">
                      <input type="checkbox" checked={formData.isFeatured}
                        onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })} />
                      <span className="pm-toggle-slider"></span>
                    </label>
                  </div>

                  <div className="pm-setting-card">
                    <div className="pm-setting-info">
                      <h5>Visible to customers</h5>
                      <p>Turn off to hide this product from the store.</p>
                    </div>
                    <label className="pm-toggle-switch">
                      <input type="checkbox" checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} />
                      <span className="pm-toggle-slider"></span>
                    </label>
                  </div>
                </div>

                <div className="pm-launch-preview">
                  <div className="pm-preview-card">
                    <h5>Ready to publish?</h5>
                    <div className="pm-launch-checklist">
                      {launchChecks.map(([label, ok]) => (
                        <div key={label} className={`pm-check-item ${ok ? 'pm-completed' : ''}`}>
                          <span className="pm-check-icon"></span>
                          <span>{label}</span>
                        </div>
                      ))}
                    </div>
                    <div className="pm-launch-score">
                      <div className="pm-score-label">Completeness</div>
                      <div className="pm-score-bar">
                        <div className="pm-score-fill" style={{ width: `${launchScore}%` }}></div>
                      </div>
                      <div className="pm-score-percentage">{launchScore}% complete</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="pm-loading-container">
        <div className="pm-loading-animation">
          <div className="pm-loading-spinner">
            <div className="pm-spinner-ring"></div>
          </div>
          <div className="pm-loading-text">
            <h3>Loading products</h3>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pm-product-management">
      <header className="pm-management-header">
        <div className="pm-header-content">
          <div className="pm-header-left">
            <div className="pm-header-title">
              <h1>Products</h1>
              <p>Manage your catalog, pricing and stock.</p>
            </div>
            <div className="pm-header-stats">
              <div className="pm-quick-stat">
                <span className="pm-stat-number">{products.length}</span>
                <span className="pm-stat-label">Total</span>
              </div>
              <div className="pm-quick-stat">
                <span className="pm-stat-number">{products.filter(p => p.isActive !== false).length}</span>
                <span className="pm-stat-label">Active</span>
              </div>
              <div className="pm-quick-stat">
                <span className="pm-stat-number">{products.filter(p => p.isFeatured).length}</span>
                <span className="pm-stat-label">Featured</span>
              </div>
              <div className="pm-quick-stat pm-alert-stat">
                <span className="pm-stat-number">{lowStockCount}</span>
                <span className="pm-stat-label">Low stock</span>
              </div>
            </div>
          </div>
          <div className="pm-header-actions">
            <button className={`pm-add-product-btn ${showForm ? 'pm-active' : ''}`} onClick={toggleForm}>
              {showForm ? 'Back to products' : 'Add product'}
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div className="pm-alert pm-alert-error" role="alert">
          <div className="pm-alert-content">
            <div className="pm-alert-text"><strong>Something went wrong</strong><p>{error}</p></div>
            <button onClick={() => setError('')} className="pm-alert-close" aria-label="Dismiss" />
          </div>
        </div>
      )}

      {success && (
        <div className="pm-alert pm-alert-success" role="status">
          <div className="pm-alert-content">
            <div className="pm-alert-text"><strong>Done</strong><p>{success}</p></div>
            <button onClick={() => setSuccess('')} className="pm-alert-close" aria-label="Dismiss" />
          </div>
        </div>
      )}

      {showForm ? (
        <div className="pm-product-form-container">
          <div className="pm-form-steps">
            {formSteps.map((step) => (
              <div
                key={step.step}
                className={`pm-step ${currentStep === step.step ? 'pm-active' : ''} ${currentStep > step.step ? 'pm-completed' : ''}`}
                onClick={() => setCurrentStep(step.step)}
              >
                <div className="pm-step-number"></div>
                <div className="pm-step-info">
                  <div className="pm-step-title">{step.title}</div>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="pm-product-form">
            <div className="pm-form-header">
              <div className="pm-form-title">
                <h2>{editingProduct ? 'Edit product' : 'New product'}</h2>
                <div className="pm-step-indicator-mini">
                  <span className="pm-current-step">Step {currentStep}</span>
                  <span className="pm-total-steps"> of {formSteps.length}</span>
                </div>
              </div>
              <div className="pm-form-progress">
                <div className="pm-progress-bar" style={{ width: `${(currentStep / formSteps.length) * 100}%` }}></div>
              </div>
            </div>

            {renderStepContent()}

            <div className="pm-form-navigation">
              <div className="pm-nav-left">
                {currentStep > 1 && (
                  <button type="button" onClick={prevStep} className="pm-btn pm-btn-secondary">Previous</button>
                )}
              </div>

              <div className="pm-nav-center">
                <div className="pm-step-dots">
                  {formSteps.map((step) => (
                    <button
                      key={step.step}
                      type="button"
                      className={`pm-step-dot ${currentStep === step.step ? 'pm-active' : ''} ${currentStep > step.step ? 'pm-completed' : ''}`}
                      onClick={() => setCurrentStep(step.step)}
                      title={step.title}
                      aria-label={step.title}
                    />
                  ))}
                </div>
              </div>

              <div className="pm-nav-right">
                <button type="button" onClick={resetForm} className="pm-btn pm-btn-outline">Cancel</button>
                {currentStep < 5 ? (
                  <button type="button" onClick={nextStep} className="pm-btn pm-btn-primary">Next</button>
                ) : (
                  <button type="submit" className="pm-btn pm-btn-success">
                    {editingProduct ? 'Save changes' : 'Publish product'}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      ) : (
        <div className="pm-products-dashboard">
          <div className="pm-dashboard-controls">
            <div className="pm-controls-left">
              <div className="pm-search-bar">
                <input
                  type="text"
                  placeholder="Search products or brands"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pm-search-input"
                  aria-label="Search products"
                />
                {searchTerm && <button onClick={() => setSearchTerm('')} className="pm-search-clear" aria-label="Clear search" />}
              </div>
              {searchTerm && <div className="pm-search-results-count">{sortedProducts.length} found</div>}
            </div>

            <div className="pm-controls-right">
              <div className="pm-filter-controls">
                <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="pm-filter-select" aria-label="Category">
                  <option value="">All categories</option>
                  {Object.entries(categories).map(([parent, cats]) => (
                    <optgroup key={parent} label={parent}>
                      {cats.map(cat => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                    </optgroup>
                  ))}
                </select>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="pm-sort-select" aria-label="Sort">
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                  <option value="name">Name A–Z</option>
                </select>
                <div className="pm-view-toggle">
                  <button className={`pm-view-btn ${viewMode === 'grid' ? 'pm-active' : ''}`} onClick={() => setViewMode('grid')}>Grid</button>
                  <button className={`pm-view-btn ${viewMode === 'list' ? 'pm-active' : ''}`} onClick={() => setViewMode('list')}>List</button>
                </div>
              </div>
            </div>
          </div>

          {showBulkActions && (
            <div className="pm-bulk-actions">
              <div className="pm-bulk-info">
                <strong>{bulkSelectedItems.length}</strong> products selected
              </div>
              <div className="pm-bulk-buttons">
                <button onClick={() => handleBulkAction('activate')} className="pm-bulk-btn">Activate</button>
                <button onClick={() => handleBulkAction('deactivate')} className="pm-bulk-btn">Deactivate</button>
                <button onClick={() => handleBulkAction('delete')} className="pm-bulk-btn pm-bulk-delete">Delete</button>
                <button onClick={() => { setBulkSelectedItems([]); setShowBulkActions(false); }} className="pm-bulk-btn">Clear</button>
              </div>
            </div>
          )}

          {sortedProducts.length === 0 ? (
            <div className="pm-empty-state">
              <h3>{searchTerm || filterCategory ? 'No products found' : 'No products yet'}</h3>
              <p>
                {searchTerm || filterCategory
                  ? 'Try a different search term or clear the filters.'
                  : 'Add your first product to start building your catalog.'}
              </p>
              {!searchTerm && !filterCategory ? (
                <button onClick={toggleForm} className="pm-btn pm-btn-primary pm-btn-large">Add first product</button>
              ) : (
                <div className="pm-empty-actions">
                  <button onClick={() => { setSearchTerm(''); setFilterCategory(''); }} className="pm-btn pm-btn-outline">Clear filters</button>
                  <button onClick={toggleForm} className="pm-btn pm-btn-primary">Add product</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className={`pm-products-container ${viewMode}`}>
                {pageProducts.map((product) => {
                  const stock = (product.sizes || []).reduce((a, s) => a + (Number(s.stock) || 0), 0);
                  const price = Number(product.price);
                  const comparePrice = Number(product.comparePrice);
                  const isActive = product.isActive !== false;
                  const selected = bulkSelectedItems.includes(product._id);
                  const colors = product.colors || [];
                  return (
                    <article
                      key={product._id}
                      className={`pm-card ${selected ? 'pm-selected' : ''} ${!isActive ? 'pm-inactive' : ''}`}
                    >
                      <div className="pm-card-media">
                        {product.images?.main ? (
                          <img
                            src={imageUrl(product.images.main)}
                            alt={product.title}
                            loading="lazy"
                            onError={(e) => { e.target.onerror = null; e.target.src = '/placeholder-image.png'; }}
                          />
                        ) : (
                          <div className="pm-no-image">No image</div>
                        )}
                        <label className="pm-bulk-checkbox pm-card-check">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => handleBulkSelect(product._id)}
                            aria-label={`Select ${product.title}`}
                          />
                          <span className="pm-checkbox-custom"></span>
                        </label>
                        {product.isFeatured && <span className="pm-tag">Featured</span>}
                      </div>

                      <div className="pm-card-body">
                        <span className="pm-card-cat">{product.category?.name || product.parentCategory || 'Uncategorised'}</span>
                        <h3 className="pm-product-title" title={product.title}>{product.title}</h3>
                        <div className="pm-price">
                          {price > 0 ? (
                            <strong>${price.toFixed(2)}</strong>
                          ) : (
                            <strong className="pm-price-missing">Price not set</strong>
                          )}
                          {price > 0 && comparePrice > price && <s>${comparePrice.toFixed(2)}</s>}
                        </div>
                        <div className="pm-card-meta">
                          <span className={`pm-stock ${stock === 0 ? 'out' : stock < 10 ? 'low' : ''}`}>
                            {stock === 0 ? 'Out of stock' : `${stock.toLocaleString()} in stock`}
                          </span>
                          <span className={`pm-state ${isActive ? 'on' : ''}`}>{isActive ? 'Active' : 'Hidden'}</span>
                        </div>
                        <div className="pm-card-swatches">
                          {colors.slice(0, 5).map((color, i) => (
                            <span
                              key={`${color.name}-${i}`}
                              className="pm-swatch"
                              style={{ background: color.gradient || color.hexCode || '#dfe4ea' }}
                              title={color.name}
                            />
                          ))}
                          {colors.length > 5 && <small>+{colors.length - 5}</small>}
                        </div>
                      </div>

                      <div className="pm-card-actions">
                        <button onClick={() => handleEdit(product)} className="pm-btn pm-btn-edit">Edit</button>
                        <button
                          onClick={() => handleDelete(product._id)}
                          className="pm-btn pm-btn-delete"
                          disabled={isDeleting === product._id}
                        >
                          {isDeleting === product._id ? 'Deleting…' : 'Delete'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <nav className="pm-pagination" aria-label="Product pages">
                <div className="pm-pagination-summary">
                  <strong>{firstVisibleProduct}–{lastVisibleProduct}</strong>
                  <span>of {sortedProducts.length} products</span>
                </div>
                <div className="pm-pagination-controls">
                  <button
                    type="button"
                    className="pm-page-button"
                    onClick={() => setCurrentPage(safeCurrentPage - 1)}
                    disabled={safeCurrentPage <= 1}
                  >
                    Previous
                  </button>
                  {pageNumbers.map((pageNumber) => (
                    <button
                      type="button"
                      key={pageNumber}
                      className={`pm-page-button${pageNumber === safeCurrentPage ? ' pm-current-page' : ''}`}
                      onClick={() => setCurrentPage(pageNumber)}
                      aria-label={`Page ${pageNumber}`}
                      aria-current={pageNumber === safeCurrentPage ? 'page' : undefined}
                    >
                      {pageNumber}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="pm-page-button"
                    onClick={() => setCurrentPage(safeCurrentPage + 1)}
                    disabled={safeCurrentPage >= totalPages}
                  >
                    Next
                  </button>
                </div>
              </nav>
            </>
          )}
        </div>
      )}
    </div>
  );
};

// Small input + button used for features, tags and keywords (uncontrolled)
const ListInput = ({ placeholder, buttonLabel, inputClass, buttonClass, onAdd, split = false }) => {
  const submit = (input) => {
    const values = split ? splitList(input.value) : [input.value.trim()].filter(Boolean);
    if (values.length) onAdd(values);
    input.value = '';
  };

  return (
    <div className="pm-feature-input-group">
      <input
        type="text"
        placeholder={placeholder}
        className={inputClass}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit(e.currentTarget);
          }
        }}
      />
      <button type="button" className={buttonClass} onClick={(e) => submit(e.currentTarget.previousElementSibling)}>
        {buttonLabel}
      </button>
    </div>
  );
};

export default ProductManagement;