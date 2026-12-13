import React, { useState, useEffect } from "react";
import axios from "axios";
import CLOTHING_API_ENDPOINTS from "./config/clothingapi";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ClothingProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    shortDescription: "",
    price: "",
    discount: 0,
    category: "",
    parentCategory: "Men",
    specifications: {
      brand: "",
      material: "",
      weight: "",
      care: "",
    },
    sizes: [{ size: "", stock: 0 }],
    colors: [],
    features: [],
    tags: [],
    seoMeta: {
      title: "",
      description: "",
      keywords: [],
    },
    isActive: true,
    isFeatured: false,
    isNewArrival: false,
    isTrending: false,
  });
  const [mainImage, setMainImage] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState("");
  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("grid");
  const [isDeleting, setIsDeleting] = useState(null);
  const [isUploadingBulk, setIsUploadingBulk] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 50;
  const predefinedColors = [
    { name: "Black", value: "#000000" },
    { name: "White", value: "#FFFFFF" },
    { name: "Red", value: "#FF0000" },
    { name: "Blue", value: "#0000FF" },
    { name: "Green", value: "#008000" },
    { name: "Yellow", value: "#FFFF00" },
    { name: "Purple", value: "#800080" },
    { name: "Pink", value: "#FFC0CB" },
    { name: "Brown", value: "#A52A2A" },
    { name: "Gray", value: "#808080" },
    { name: "Orange", value: "#FFA500" },
    { name: "Navy", value: "#000080" },
    { name: "Maroon", value: "#800000" },
    { name: "Teal", value: "#008080" },
    { name: "Olive", value: "#808000" },
  ];

  const formSteps = [
    { step: 1, title: "Basic Info", icon: "📝" },
    { step: 2, title: "Images", icon: "🖼️" },
    { step: 3, title: "Variants", icon: "🎨" },
    { step: 4, title: "Details", icon: "📋" },
    { step: 5, title: "SEO & Settings", icon: "⚙️" },
  ];

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterCategory, sortBy]);

  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError("");
        setSuccess("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("clothingAdminToken");
      const config = { headers: {} };
      if (token) config.headers.Authorization = `Bearer ${token}`;

      const response = await axios.get(CLOTHING_API_ENDPOINTS.PRODUCTS, config);
      if (response.data.success) {
        setProducts(response.data.products || []);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setError(
        "Failed to fetch products: " +
          (error.response?.data?.message || error.message),
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem("clothingAdminToken");
      const config = { headers: {} };
      if (token) config.headers.Authorization = `Bearer ${token}`;

      const response = await axios.get(
        CLOTHING_API_ENDPOINTS.CATEGORIES,
        config,
      );
      if (response.data.success) {
        setCategories(response.data.categories || {});
      } else {
        setCategories({});
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      setError(
        "Failed to fetch categories: " +
          (error.response?.data?.message || error.message),
      );
      setCategories({});
    }
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError("Image size should be less than 10MB");
        return;
      }
      if (!file.type.startsWith("image/")) {
        setError("Please select a valid image file");
        return;
      }
      setMainImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setMainImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleGalleryImagesChange = (e) => {
    const files = Array.from(e.target.files);
    if (galleryImages.length + files.length > 20) {
      setError("Maximum 20 gallery images allowed");
      return;
    }
    for (let file of files) {
      if (file.size > 10 * 1024 * 1024) {
        setError("Each image should be less than 10MB");
        return;
      }
      if (!file.type.startsWith("image/")) {
        setError("Please select valid image files only");
        return;
      }
    }
    setGalleryImages([...galleryImages, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        setGalleryPreviews((prev) => [...prev, reader.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeGalleryImage = (index) => {
    setGalleryImages(galleryImages.filter((_, i) => i !== index));
    setGalleryPreviews(galleryPreviews.filter((_, i) => i !== index));
  };

  const handleColorSelect = (color) => {
    if (!formData.colors.find((c) => c.name === color.name)) {
      setFormData({
        ...formData,
        colors: [
          ...formData.colors,
          { name: color.name, hexCode: color.value },
        ],
      });
    }
  };

  const addCustomColor = () => {
    const colorName = document.getElementById("customColorName").value;
    const hexCode = document.getElementById("customColorHex").value;
    if (colorName && hexCode) {
      if (!formData.colors.find((c) => c.name === colorName)) {
        setFormData({
          ...formData,
          colors: [...formData.colors, { name: colorName, hexCode }],
        });
        document.getElementById("customColorName").value = "";
        document.getElementById("customColorHex").value = "#000000";
      } else {
        setError("Color name already exists");
      }
    } else {
      setError("Please enter both color name and hex code");
    }
  };

  const handleSizeChange = (index, field, value) => {
    const newSizes = [...formData.sizes];
    newSizes[index][field] = field === "stock" ? parseInt(value) || 0 : value;
    setFormData({ ...formData, sizes: newSizes });
  };

  const addSize = () => {
    setFormData({
      ...formData,
      sizes: [...formData.sizes, { size: "", stock: 0 }],
    });
  };

  const removeSize = (index) => {
    if (formData.sizes.length > 1) {
      const newSizes = formData.sizes.filter((_, i) => i !== index);
      setFormData({ ...formData, sizes: newSizes });
    }
  };

  const removeColor = (index) => {
    const newColors = formData.colors.filter((_, i) => i !== index);
    setFormData({ ...formData, colors: newColors });
  };

  const addFeature = (feature) => {
    if (feature && !formData.features.includes(feature)) {
      const truncatedFeature =
        feature.length > 500 ? feature.substring(0, 500) : feature;
      setFormData({
        ...formData,
        features: [...formData.features, truncatedFeature],
      });
    }
  };

  const removeFeature = (index) => {
    const newFeatures = formData.features.filter((_, i) => i !== index);
    setFormData({ ...formData, features: newFeatures });
  };

  const addTag = (tag) => {
    if (tag && !formData.tags.includes(tag)) {
      const truncatedTag = tag.length > 50 ? tag.substring(0, 50) : tag;
      setFormData({
        ...formData,
        tags: [...formData.tags, truncatedTag],
      });
    }
  };

  const removeTag = (index) => {
    const newTags = formData.tags.filter((_, i) => i !== index);
    setFormData({ ...formData, tags: newTags });
  };

  const addSeoKeyword = (keyword) => {
    if (keyword && !formData.seoMeta.keywords.includes(keyword)) {
      setFormData({
        ...formData,
        seoMeta: {
          ...formData.seoMeta,
          keywords: [...formData.seoMeta.keywords, keyword],
        },
      });
    }
  };

  const removeSeoKeyword = (index) => {
    const newKeywords = formData.seoMeta.keywords.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      seoMeta: {
        ...formData.seoMeta,
        keywords: newKeywords,
      },
    });
  };

  const nextStep = () => {
    if (currentStep === 1) {
      if (!formData.title.trim()) {
        setError("Product title is required");
        return;
      }
      if (!formData.category) {
        setError("Please select a category");
        return;
      }
    }
    if (currentStep === 2) {
      if (!mainImage && !editingProduct && !mainImagePreview) {
        setError("Main image is required");
        return;
      }
    }
    setError("");
    if (currentStep < 5) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const toggleForm = () => {
    setShowForm(!showForm);
    if (showForm) {
      resetForm();
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      shortDescription: "",
      price: "",
      comparePrice: "",
      category: "",
      parentCategory: "Men",
      sizes: [
        { size: "S", stock: 0 },
        { size: "M", stock: 0 },
        { size: "L", stock: 0 },
        { size: "XL", stock: 0 },
      ],
      colors: [],
      features: [],
      specifications: {
        material: "",
        weight: "",
        dimensions: "",
        careInstructions: "",
        brand: "",
        season: "",
      },
      tags: [],
      isFeatured: false,
      isActive: true,
      isNewArrival: false,
      isTrending: false,
      discount: 0,
      sku: "",
      seoMeta: {
        title: "",
        description: "",
        keywords: [],
      },
    });
    setMainImage(null);
    setGalleryImages([]);
    setMainImagePreview("");
    setGalleryPreviews([]);
    setShowForm(false);
    setEditingProduct(null);
    setCurrentStep(1);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.title.trim()) {
      setError("Product title is required");
      setCurrentStep(1);
      return;
    }
    if (!formData.category) {
      setError("Please select a category");
      setCurrentStep(1);
      return;
    }
    if (!mainImage && !editingProduct && !mainImagePreview) {
      setError("Main image is required");
      setCurrentStep(2);
      return;
    }
    if (!formData.sizes || formData.sizes.length === 0) {
      setError("At least one size is required");
      setCurrentStep(3);
      return;
    }
    for (let size of formData.sizes) {
      if (!size.size || size.size.trim() === "") {
        setError("All sizes must have a size name");
        setCurrentStep(3);
        return;
      }
    }

    try {
      const token = localStorage.getItem("clothingAdminToken");
      if (!token) {
        setError("Please login to perform this action");
        return;
      }

      const formDataToSend = new FormData();
      formDataToSend.append("title", formData.title.trim());
      formDataToSend.append("description", formData.description.trim());
      formDataToSend.append("price", formData.price);
      formDataToSend.append("category", formData.category);
      formDataToSend.append("parentCategory", formData.parentCategory);

      if (formData.shortDescription)
        formDataToSend.append(
          "shortDescription",
          formData.shortDescription.trim(),
        );
      if (formData.comparePrice)
        formDataToSend.append("comparePrice", formData.comparePrice);
      if (formData.sku) formDataToSend.append("sku", formData.sku.trim());

      formDataToSend.append("discount", formData.discount || 0);
      formDataToSend.append("isActive", formData.isActive);
      formDataToSend.append("isFeatured", formData.isFeatured);
      formDataToSend.append("isNewArrival", formData.isNewArrival);
      formDataToSend.append("isTrending", formData.isTrending);

      try {
        formDataToSend.append("sizes", JSON.stringify(formData.sizes || []));
        formDataToSend.append("colors", JSON.stringify(formData.colors || []));
        formDataToSend.append(
          "features",
          JSON.stringify(formData.features || []),
        );
        formDataToSend.append(
          "specifications",
          JSON.stringify(formData.specifications || {}),
        );
        formDataToSend.append("tags", JSON.stringify(formData.tags || []));
      } catch (jsonError) {
        setError("Error processing form data. Please try again.");
        return;
      }

      if (mainImage) formDataToSend.append("mainImage", mainImage);
      galleryImages.forEach((image) =>
        formDataToSend.append("galleryImages", image),
      );

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
        timeout: 60000,
      };

      let response;
      if (editingProduct) {
        response = await axios.put(
          CLOTHING_API_ENDPOINTS.PRODUCTS_UPDATE(editingProduct._id),
          formDataToSend,
          config,
        );
        setSuccess("Fashion product updated successfully! 🎉");
      } else {
        response = await axios.post(
          CLOTHING_API_ENDPOINTS.PRODUCTS_CREATE,
          formDataToSend,
          config,
        );
        setSuccess("Fashion product created successfully! 🎉");
      }

      resetForm();
      await fetchProducts();
      await fetchCategories();
    } catch (error) {
      let errorMessage = "Operation failed. Please try again.";
      if (error.response) {
        switch (error.response.status) {
          case 400:
            errorMessage =
              error.response.data.message || "Please check your input data";
            if (
              error.response.data.errors &&
              Array.isArray(error.response.data.errors)
            ) {
              errorMessage += "\n• " + error.response.data.errors.join("\n• ");
            }
            break;
          case 401:
            errorMessage = "Authentication failed. Please login again.";
            break;
          case 413:
            errorMessage = "Files are too large. Please reduce image sizes.";
            break;
          case 422:
            errorMessage =
              "Validation failed. Please check all required fields.";
            break;
          default:
            errorMessage = error.response.data.message || errorMessage;
        }
      } else if (error.request) {
        errorMessage =
          "Network error. Please check your connection and try again.";
      } else if (error.code === "ECONNABORTED") {
        errorMessage = "Request timeout. Please try again.";
      }
      setError(errorMessage);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title || "",
      description: product.description || "",
      shortDescription: product.shortDescription || "",
      price: product.price ? product.price.toString() : "",
      comparePrice: product.comparePrice ? product.comparePrice.toString() : "",
      category: product.category?._id || "",
      parentCategory: product.parentCategory || "Men",
      sizes:
        product.sizes && product.sizes.length > 0
          ? product.sizes
          : [{ size: "S", stock: 0 }],
      colors: product.colors || [],
      features: product.features || [],
      specifications: {
        material: product.specifications?.material || "",
        weight: product.specifications?.weight || "",
        dimensions: product.specifications?.dimensions || "",
        careInstructions: product.specifications?.careInstructions || "",
        brand: product.specifications?.brand || "",
        season: product.specifications?.season || "",
      },
      tags: product.tags || [],
      isFeatured: product.isFeatured || false,
      isActive: product.isActive !== false,
      isNewArrival: product.isNewArrival || false,
      isTrending: product.isTrending || false,
      discount: product.discount || 0,
      sku: product.sku || "",
      seoMeta: {
        title: product.seoMeta?.title || "",
        description: product.seoMeta?.description || "",
        keywords: product.seoMeta?.keywords || [],
      },
    });

    if (product.images?.main) {
      setMainImagePreview(
        product.images.main.startsWith("http")
          ? product.images.main
          : `${API_BASE_URL}/${product.images.main}`,
      );
    }
    if (product.images?.gallery && product.images.gallery.length > 0) {
      setGalleryPreviews(
        product.images.gallery.map((img) =>
          img.startsWith("http") ? img : `${API_BASE_URL}/${img}`,
        ),
      );
    }

    setShowForm(true);
    setCurrentStep(1);
  };

  const handleDelete = async (productId) => {
    const product = products.find((p) => p._id === productId);
    const confirmMessage = `Are you sure you want to delete "${product?.title}"?\n\nThis action cannot be undone and will permanently remove:\n• Product details and images\n• All variants and inventory\n\nType "DELETE" to confirm:`;

    const userInput = prompt(confirmMessage);
    if (userInput !== "DELETE") return;

    setIsDeleting(productId);
    try {
      const token = localStorage.getItem("clothingAdminToken");
      await axios.delete(CLOTHING_API_ENDPOINTS.PRODUCTS_DELETE(productId), {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuccess(`Product "${product?.title}" deleted successfully! 🗑️`);
      await fetchProducts();
      await fetchCategories();
    } catch (error) {
      if (error.response?.status === 401) {
        setError("Authentication failed. Please login again.");
      } else if (error.response?.status === 404) {
        setError("Product not found. It may have been deleted already.");
        await fetchProducts();
        await fetchCategories();
      } else {
        setError(
          error.response?.data?.message || "Delete failed. Please try again.",
        );
      }
    } finally {
      setIsDeleting(null);
    }
  };

  const downloadTemplate = () => {
    const csvContent =
      "title,description,price,category,parentCategory,sizes,colors,mainImageUrl,galleryUrls,isActive,isFeatured\n" +
      "Sample Shirt,Comfortable cotton shirt,29.99,Shirts,Men,S:10|M:20|L:15,Red:#FF0000|Blue:#0000FF,https://res.cloudinary.com/demo/image/upload/sample.jpg,https://res.cloudinary.com/demo/image/upload/sample2.jpg,true,false\n";
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "clothing_bulk_upload_template.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBulkImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      setError("Please upload a valid CSV file");
      return;
    }

    setIsUploadingBulk(true);
    setError("");
    setSuccess("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const token = localStorage.getItem("clothingAdminToken");
      // Look at CLOTHING_API_ENDPOINTS.PRODUCTS to get the base url
      const baseUrl =
        typeof CLOTHING_API_ENDPOINTS.PRODUCTS === "string"
          ? CLOTHING_API_ENDPOINTS.PRODUCTS
          : "/api/Clothingproducts";
      const response = await axios.post(`${baseUrl}/bulk-upload`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setSuccess(
        response.data.message ||
          `🎉 Bulk upload successful! Added ${response.data.count} products.`,
      );
      fetchProducts();
      fetchCategories();
    } catch (error) {
      console.error("Bulk upload error:", error);
      setError(
        error.response?.data?.message ||
          "Failed to process bulk upload. Please check your CSV format.",
      );
    } finally {
      setIsUploadingBulk(false);
      e.target.value = null; // Reset file input
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedProducts.length) {
      setError("Please select products to delete");
      return;
    }

    if (
      !window.confirm(
        `Delete ${selectedProducts.length} selected product(s)? This cannot be undone.`,
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("clothingAdminToken");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const response = await axios.delete(
        CLOTHING_API_ENDPOINTS.PRODUCTS + "/bulk-delete",
        {
          data: { productIds: selectedProducts },
          headers: config.headers,
        },
      );

      setSuccess(response.data.message);
      await fetchProducts();
      await fetchCategories();
      setSelectedProducts([]);
    } catch (error) {
      console.error("Bulk delete error:", error);
      setError(
        error.response?.data?.message || "Failed to delete selected products.",
      );
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      (product.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.description || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (product.specifications?.brand || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchesCategory =
      !filterCategory || product.category?._id === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return (a.price || 0) - (b.price || 0);
      case "price-high":
        return (b.price || 0) - (a.price || 0);
      case "name":
        return (a.title || "").localeCompare(b.title || "");
      case "oldest":
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      default:
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }
  });

  const totalPages = Math.ceil(sortedProducts.length / productsPerPage);
  const paginatedProducts = sortedProducts.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div style={styles.stepWrapper}>
            <div style={styles.formGrid}>
              <div style={styles.fieldGroup}>
                <label style={styles.fieldLabel}>
                  <span style={styles.labelIcon}>📝</span>
                  <span style={styles.labelText}>Product Title</span>
                  <span style={styles.requiredMark}>*</span>
                </label>
                <input
                  type="text"
                  style={styles.textInput}
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Enter product title"
                  maxLength="200"
                />
                <div style={styles.charCount}>{formData.title.length}/200</div>
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.fieldLabel}>
                  <span style={styles.labelIcon}>👔</span>
                  <span style={styles.labelText}>Parent Category</span>
                  <span style={styles.requiredMark}>*</span>
                </label>
                <select
                  style={styles.selectInput}
                  value={formData.parentCategory}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      parentCategory: e.target.value,
                      category: "",
                    });
                  }}
                >
                  {(() => {
                    const defaults = ["Men", "Women", "Kids", "Accessories", "Team Wear"];
                    const dynamic = Object.keys(categories);
                    const allParents = Array.from(
                      new Set([...defaults, ...dynamic]),
                    ).sort();

                    return allParents.map((parent) => (
                      <option key={parent} value={parent}>
                        {parent === "Men"
                          ? "👨 Men's Fashion"
                          : parent === "Women"
                            ? "👩 Women's Fashion"
                            : parent === "Kids"
                              ? "👶 Sports Uniform"
                              : parent === "Accessories"
                                ? "👜 Fashion Accessories"
                                : parent === "Team Wear"
                                  ? "🏆 Team Wear"
                                  : `📁 ${parent}`}
                      </option>
                    ));
                  })()}
                </select>
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.fieldLabel}>
                  <span style={styles.labelIcon}>📂</span>
                  <span style={styles.labelText}>Category</span>
                  <span style={styles.requiredMark}>*</span>
                </label>
                <select
                  style={styles.selectInput}
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                >
                  <option value="">Select Category</option>
                  {categories[formData.parentCategory] &&
                    categories[formData.parentCategory].map((cat) => (
                      <React.Fragment key={cat._id}>
                        <option value={cat._id}>
                          {cat.icon} {cat.name}
                        </option>
                        {/* Render Level 3 subcategories if they exist */}
                        {cat.subCategories &&
                          cat.subCategories.map((sub) => (
                            <option key={sub._id} value={sub._id}>
                              &nbsp;&nbsp;&nbsp;↳ {sub.icon} {sub.name}
                            </option>
                          ))}
                      </React.Fragment>
                    ))}
                  {(!categories[formData.parentCategory] ||
                    categories[formData.parentCategory].length === 0) && (
                    <option value="" disabled>
                      No categories available
                    </option>
                  )}
                </select>
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.fieldLabel}>
                  <span style={styles.labelIcon}>🏢</span>
                  <span style={styles.labelText}>Brand</span>
                </label>
                <input
                  type="text"
                  style={styles.textInput}
                  value={formData.specifications.brand}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      specifications: {
                        ...formData.specifications,
                        brand: e.target.value,
                      },
                    })
                  }
                  placeholder="Brand name"
                />
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.fieldLabel}>
                  <span style={styles.labelIcon}>🌤️</span>
                  <span style={styles.labelText}>Season</span>
                </label>
                <select
                  style={styles.selectInput}
                  value={formData.specifications.season}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      specifications: {
                        ...formData.specifications,
                        season: e.target.value,
                      },
                    })
                  }
                >
                  <option value="">Select Season</option>
                  <option value="Spring">🌸 Spring</option>
                  <option value="Summer">☀️ Summer</option>
                  <option value="Fall">🍂 Fall</option>
                  <option value="Winter">❄️ Winter</option>
                  <option value="All Season">🌍 All Season</option>
                </select>
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.fieldLabel}>
                  <span style={styles.labelIcon}>🔖</span>
                  <span style={styles.labelText}>SKU</span>
                </label>
                <input
                  type="text"
                  style={styles.textInput}
                  value={formData.sku}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      sku: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="Auto-generated if empty"
                />
              </div>

              <div style={{ ...styles.fieldGroup, gridColumn: "1 / -1" }}>
                <label style={styles.fieldLabel}>
                  <span style={styles.labelIcon}>📄</span>
                  <span style={styles.labelText}>Description</span>
                  <span style={styles.requiredMark}>*</span>
                </label>
                <textarea
                  style={styles.textareaInput}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Write detailed product description..."
                  rows="5"
                  maxLength="2000"
                />
                <div style={styles.charCount}>
                  {formData.description.length}/2000
                </div>
              </div>

              <div style={{ ...styles.fieldGroup, gridColumn: "1 / -1" }}>
                <label style={styles.fieldLabel}>
                  <span style={styles.labelIcon}>📃</span>
                  <span style={styles.labelText}>Short Description</span>
                </label>
                <textarea
                  style={{ ...styles.textareaInput, minHeight: "80px" }}
                  value={formData.shortDescription}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shortDescription: e.target.value,
                    })
                  }
                  placeholder="Brief summary..."
                  rows="2"
                  maxLength="300"
                />
                <div style={styles.charCount}>
                  {formData.shortDescription.length}/300
                </div>
              </div>

              <div style={styles.priceContainer}>
                <div style={styles.fieldGroup}>
                  <label style={styles.fieldLabel}>
                    <span style={styles.labelIcon}>💰</span>
                    <span style={styles.labelText}>Price</span>
                    <span style={styles.requiredMark}>*</span>
                  </label>
                  <div style={styles.priceInputWrapper}>
                    <span style={styles.currencySymbol}>$</span>
                    <input
                      type="number"
                      style={styles.priceInput}
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                      placeholder="0"
                      step="0.01"
                      min="0"
                    />
                  </div>
                </div>

                <div style={styles.fieldGroup}>
                  <label style={styles.fieldLabel}>
                    <span style={styles.labelIcon}>🏷️</span>
                    <span style={styles.labelText}>Compare Price</span>
                  </label>
                  <div style={styles.priceInputWrapper}>
                    <span style={styles.currencySymbol}>$</span>
                    <input
                      type="number"
                      style={styles.priceInput}
                      value={formData.comparePrice}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          comparePrice: e.target.value,
                        })
                      }
                      placeholder="0"
                      step="0.01"
                      min="0"
                    />
                  </div>
                </div>

                <div style={styles.fieldGroup}>
                  <label style={styles.fieldLabel}>
                    <span style={styles.labelIcon}>🎁</span>
                    <span style={styles.labelText}>Discount (%)</span>
                  </label>
                  <div style={styles.priceInputWrapper}>
                    <input
                      type="number"
                      style={styles.priceInput}
                      value={formData.discount}
                      onChange={(e) =>
                        setFormData({ ...formData, discount: e.target.value })
                      }
                      placeholder="0"
                      min="0"
                      max="100"
                    />
                    <span style={styles.percentSymbol}>%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div style={styles.stepWrapper}>
            <div style={styles.imageSection}>
              <div style={styles.mainImageContainer}>
                <h4 style={styles.sectionTitle}>🖼️ Main Product Image *</h4>
                <p style={styles.sectionDesc}>
                  Primary image customers will see
                </p>
                <div style={styles.uploadZone}>
                  {mainImagePreview ? (
                    <div style={styles.previewContainer}>
                      <img
                        src={mainImagePreview}
                        alt="Main"
                        style={styles.previewImage}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setMainImage(null);
                          setMainImagePreview("");
                        }}
                        style={styles.removeImageBtn}
                      >
                        ✕ Remove
                      </button>
                    </div>
                  ) : (
                    <label style={styles.uploadLabel}>
                      <input
                        type="file"
                        onChange={handleMainImageChange}
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        style={{ display: "none" }}
                      />
                      <div style={styles.uploadContent}>
                        <div style={styles.uploadIcon}>☁️</div>
                        <div style={styles.uploadText}>
                          <strong>Click to upload</strong>
                          <p>or drag and drop</p>
                        </div>
                        <div style={styles.uploadInfo}>
                          PNG, JPG, WEBP up to 10MB
                        </div>
                      </div>
                    </label>
                  )}
                </div>
              </div>

              <div style={styles.galleryContainer}>
                <h4 style={styles.sectionTitle}>🎨 Gallery Images</h4>
                <p style={styles.sectionDesc}>
                  Additional product images (max 20)
                </p>
                <div style={styles.galleryGrid}>
                  {galleryPreviews.map((preview, index) => (
                    <div key={index} style={styles.galleryItem}>
                      <img
                        src={preview}
                        alt={`Gallery ${index + 1}`}
                        style={styles.galleryImage}
                      />
                      <button
                        type="button"
                        style={styles.removeGalleryBtn}
                        onClick={() => removeGalleryImage(index)}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {galleryPreviews.length < 20 && (
                    <label style={styles.galleryAddBtn}>
                      <input
                        type="file"
                        onChange={handleGalleryImagesChange}
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        multiple
                        style={{ display: "none" }}
                      />
                      <div style={styles.addContent}>
                        <div style={styles.addIcon}>+</div>
                        <div style={styles.addText}>Add</div>
                      </div>
                    </label>
                  )}
                </div>
                <div style={styles.galleryCount}>
                  {galleryPreviews.length}/20 images
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div style={styles.stepWrapper}>
            <div style={styles.variantsSection}>
              <div style={styles.sizesContainer}>
                <h4 style={styles.sectionTitle}>📏 Sizes & Stock</h4>
                <div style={styles.sizesGrid}>
                  {formData.sizes.map((size, index) => (
                    <div key={index} style={styles.sizeRow}>
                      <select
                        style={styles.sizeSelect}
                        value={size.size}
                        onChange={(e) =>
                          handleSizeChange(index, "size", e.target.value)
                        }
                      >
                        <option value="">Size</option>
                        <option value="XS">XS</option>
                        <option value="S">S</option>
                        <option value="M">M</option>
                        <option value="L">L</option>
                        <option value="XL">XL</option>
                        <option value="XXL">XXL</option>
                        <option value="XXXL">XXXL</option>
                        <option value="28">28</option>
                        <option value="30">30</option>
                        <option value="32">32</option>
                        <option value="34">34</option>
                        <option value="36">36</option>
                        <option value="38">38</option>
                        <option value="40">40</option>
                        <option value="42">42</option>
                        <option value="One Size">One Size</option>
                      </select>
                      <input
                        type="number"
                        style={styles.stockInput}
                        value={size.stock}
                        onChange={(e) =>
                          handleSizeChange(index, "stock", e.target.value)
                        }
                        placeholder="Stock"
                        min="0"
                      />
                      {formData.sizes.length > 1 && (
                        <button
                          type="button"
                          style={styles.removeSizeBtn}
                          onClick={() => removeSize(index)}
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    style={styles.addSizeBtn}
                    onClick={addSize}
                  >
                    + Add Size
                  </button>
                </div>
              </div>

              <div style={styles.colorsContainer}>
                <h4 style={styles.sectionTitle}>🎨 Colors</h4>
                <div style={styles.colorSection}>
                  <p style={styles.colorLabel}>Quick Colors:</p>
                  <div style={styles.colorSwatches}>
                    {predefinedColors.map((color, index) => (
                      <button
                        key={index}
                        type="button"
                        style={{
                          ...styles.colorSwatch,
                          backgroundColor: color.value,
                          border:
                            color.value === "#FFFFFF"
                              ? "1px solid #e0e0e0"
                              : "none",
                        }}
                        title={color.name}
                        onClick={() => handleColorSelect(color)}
                      />
                    ))}
                  </div>

                  <div style={styles.customColorSection}>
                    <p style={styles.colorLabel}>Custom Color:</p>
                    <div style={styles.customColorInputs}>
                      <input
                        type="text"
                        id="customColorName"
                        placeholder="Color name"
                        style={styles.colorNameInput}
                      />
                      <input
                        type="color"
                        id="customColorHex"
                        defaultValue="#000000"
                        style={styles.colorPickerInput}
                      />
                      <button
                        type="button"
                        onClick={addCustomColor}
                        style={styles.addColorBtn}
                      >
                        + Add
                      </button>
                    </div>
                  </div>

                  <div style={styles.selectedColorsSection}>
                    <p style={styles.colorLabel}>Selected Colors:</p>
                    <div style={styles.selectedColorsList}>
                      {formData.colors.length === 0 ? (
                        <p style={styles.noItems}>No colors selected</p>
                      ) : (
                        formData.colors.map((color, index) => (
                          <div key={index} style={styles.selectedColor}>
                            <span
                              style={{
                                ...styles.colorDot,
                                backgroundColor: color.hexCode,
                              }}
                            />
                            <span style={styles.colorName}>{color.name}</span>
                            <button
                              type="button"
                              onClick={() => removeColor(index)}
                              style={styles.removeColorBtn}
                            >
                              ✕
                            </button>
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
          <div style={styles.stepWrapper}>
            <div style={styles.detailsSection}>
              <div style={styles.featuresContainer}>
                <h4 style={styles.sectionTitle}>⭐ Key Features</h4>
                <input
                  type="text"
                  style={styles.textInput}
                  placeholder="Add feature and press Enter"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const value = e.target.value.trim();
                      if (value) {
                        addFeature(value);
                        e.target.value = "";
                      }
                    }
                  }}
                  maxLength="500"
                />
                <div style={styles.tagsList}>
                  {formData.features.length === 0 ? (
                    <p style={styles.noItems}>No features added</p>
                  ) : (
                    formData.features.map((feature, index) => (
                      <div key={index} style={styles.tagItem}>
                        <span>✓ {feature}</span>
                        <button
                          type="button"
                          onClick={() => removeFeature(index)}
                          style={styles.removeTagBtn}
                        >
                          ✕
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div style={styles.specificationsContainer}>
                <h4 style={styles.sectionTitle}>ℹ️ Specifications</h4>
                <div style={styles.specGrid}>
                  <div style={styles.fieldGroup}>
                    <label style={styles.fieldLabel}>👕 Material</label>
                    <input
                      type="text"
                      style={styles.textInput}
                      value={formData.specifications.material}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          specifications: {
                            ...formData.specifications,
                            material: e.target.value,
                          },
                        })
                      }
                      placeholder="e.g., 100% Cotton"
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.fieldLabel}>⚖️ Weight</label>
                    <input
                      type="text"
                      style={styles.textInput}
                      value={formData.specifications.weight}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          specifications: {
                            ...formData.specifications,
                            weight: e.target.value,
                          },
                        })
                      }
                      placeholder="e.g., 200g"
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.fieldLabel}>📐 Dimensions</label>
                    <input
                      type="text"
                      style={styles.textInput}
                      value={formData.specifications.dimensions}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          specifications: {
                            ...formData.specifications,
                            dimensions: e.target.value,
                          },
                        })
                      }
                      placeholder="e.g., Length: 70cm"
                    />
                  </div>
                  <div style={{ ...styles.fieldGroup, gridColumn: "1 / -1" }}>
                    <label style={styles.fieldLabel}>
                      🧼 Care Instructions
                    </label>
                    <textarea
                      style={{ ...styles.textareaInput, minHeight: "100px" }}
                      value={formData.specifications.careInstructions}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          specifications: {
                            ...formData.specifications,
                            careInstructions: e.target.value,
                          },
                        })
                      }
                      placeholder="Care instructions..."
                      rows="3"
                    />
                  </div>
                </div>
              </div>

              <div style={styles.tagsContainer}>
                <h4 style={styles.sectionTitle}>#️⃣ Tags</h4>
                <input
                  type="text"
                  style={styles.textInput}
                  placeholder="Add tags (comma separated)"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const tags = e.target.value
                        .split(",")
                        .map((tag) => tag.trim())
                        .filter((tag) => tag);
                      tags.forEach((tag) => addTag(tag));
                      e.target.value = "";
                    }
                  }}
                />
                <div style={styles.tagsList}>
                  {formData.tags.length === 0 ? (
                    <p style={styles.noItems}>No tags added</p>
                  ) : (
                    formData.tags.map((tag, index) => (
                      <div key={index} style={styles.tagItem}>
                        <span>#{tag}</span>
                        <button
                          type="button"
                          onClick={() => removeTag(index)}
                          style={styles.removeTagBtn}
                        >
                          ✕
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div style={styles.stepWrapper}>
            <div style={styles.seoSettingsSection}>
              <div style={styles.seoContainer}>
                <h4 style={styles.sectionTitle}>🔍 SEO Optimization</h4>
                <div style={styles.fieldGroup}>
                  <label style={styles.fieldLabel}>SEO Title</label>
                  <input
                    type="text"
                    style={styles.textInput}
                    value={formData.seoMeta.title}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        seoMeta: { ...formData.seoMeta, title: e.target.value },
                      })
                    }
                    placeholder="SEO optimized title"
                    maxLength="60"
                  />
                  <div style={styles.charCount}>
                    {formData.seoMeta.title.length}/60
                  </div>
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.fieldLabel}>SEO Description</label>
                  <textarea
                    style={{ ...styles.textareaInput, minHeight: "80px" }}
                    value={formData.seoMeta.description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        seoMeta: {
                          ...formData.seoMeta,
                          description: e.target.value,
                        },
                      })
                    }
                    placeholder="Meta description"
                    maxLength="160"
                    rows="3"
                  />
                  <div style={styles.charCount}>
                    {formData.seoMeta.description.length}/160
                  </div>
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.fieldLabel}>SEO Keywords</label>
                  <input
                    type="text"
                    style={styles.textInput}
                    placeholder="Add keywords (comma separated)"
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const keywords = e.target.value
                          .split(",")
                          .map((kw) => kw.trim())
                          .filter((kw) => kw);
                        keywords.forEach((keyword) => addSeoKeyword(keyword));
                        e.target.value = "";
                      }
                    }}
                  />
                  <div style={styles.tagsList}>
                    {formData.seoMeta.keywords.length === 0 ? (
                      <p style={styles.noItems}>No keywords added</p>
                    ) : (
                      formData.seoMeta.keywords.map((keyword, index) => (
                        <div key={index} style={styles.tagItem}>
                          <span>{keyword}</span>
                          <button
                            type="button"
                            onClick={() => removeSeoKeyword(index)}
                            style={styles.removeTagBtn}
                          >
                            ✕
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div style={styles.settingsContainer}>
                <h4 style={styles.sectionTitle}>⚙️ Product Settings</h4>
                <div style={styles.settingsGrid}>
                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) =>
                        setFormData({ ...formData, isActive: e.target.checked })
                      }
                      style={styles.checkbox}
                    />
                    <div style={styles.checkboxContent}>
                      <strong>👁️ Active Product</strong>
                      <p>Visible to customers</p>
                    </div>
                  </label>

                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={formData.isFeatured}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isFeatured: e.target.checked,
                        })
                      }
                      style={styles.checkbox}
                    />
                    <div style={styles.checkboxContent}>
                      <strong>⭐ Featured</strong>
                      <p>Display on homepage</p>
                    </div>
                  </label>

                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={formData.isNewArrival}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isNewArrival: e.target.checked,
                        })
                      }
                      style={styles.checkbox}
                    />
                    <div style={styles.checkboxContent}>
                      <strong>✨ New Arrival</strong>
                      <p>Mark as new</p>
                    </div>
                  </label>

                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={formData.isTrending}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isTrending: e.target.checked,
                        })
                      }
                      style={styles.checkbox}
                    />
                    <div style={styles.checkboxContent}>
                      <strong>🔥 Trending</strong>
                      <p>Popular product</p>
                    </div>
                  </label>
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
      <div style={styles.loadingContainer}>
        <div style={styles.loadingSpinner}>
          <div style={styles.spinnerRing}></div>
        </div>
        <p style={styles.loadingText}>Loading products...</p>
      </div>
    );
  }

  return (
    <div style={styles.mainContainer}>
      {/* Header */}
      <div style={styles.headerSection}>
        <div style={styles.headerTop}>
          <div style={styles.headerLeft}>
            <h1 style={styles.mainHeading}>👗 Fashion Product Management</h1>
            <p style={styles.headerSubtext}>
              Manage your fashion catalog professionally
            </p>
          </div>
          <div style={styles.headerStats}>
            <div style={styles.statCard}>
              <span style={styles.statNumber}>{products.length}</span>
              <span style={styles.statLabel}>Total</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statNumber}>
                {products.filter((p) => p.isActive !== false).length}
              </span>
              <span style={styles.statLabel}>Active</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statNumber}>
                {products.filter((p) => p.isFeatured).length}
              </span>
              <span style={styles.statLabel}>Featured</span>
            </div>
          </div>
        </div>
        <div style={styles.headerActions}>
          {selectedProducts.length > 0 && (
            <div style={styles.bulkActionBar}>
              <span style={styles.bulkSelectInfo}>
                ✓ {selectedProducts.length} selected
              </span>
              <button
                onClick={handleBulkDelete}
                style={styles.bulkDeleteBtn}
                title="Delete selected products"
              >
                🗑️ Delete Selected
              </button>
              <button
                onClick={() => setSelectedProducts([])}
                style={styles.bulkCancelBtn}
              >
                ✕ Cancel
              </button>
            </div>
          )}
          <button style={styles.refreshBtn} onClick={fetchCategories}>
            🔄 Refresh
          </button>
          {!showForm && (
            <>
              <button
                style={styles.refreshBtn}
                onClick={downloadTemplate}
                title="Download CSV Template"
              >
                📄 Template
              </button>
              <div style={{ position: "relative", display: "inline-block" }}>
                <button
                  type="button"
                  style={{
                    ...styles.refreshBtn,
                    background: "#f0fdf4",
                    color: "#166534",
                    borderColor: "#bbf7d0",
                  }}
                  onClick={() =>
                    document.getElementById("csvUploadClothing").click()
                  }
                  disabled={isUploadingBulk}
                >
                  {isUploadingBulk ? "⏳ Uploading..." : "📥 Bulk Import"}
                </button>
                <input
                  type="file"
                  id="csvUploadClothing"
                  accept=".csv"
                  style={{ display: "none" }}
                  onChange={handleBulkImport}
                />
              </div>
            </>
          )}
          <button style={styles.addProductBtn} onClick={toggleForm}>
            {showForm ? "← Back" : "+ Add Product"}
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div style={styles.alertError}>
          <span style={styles.alertIcon}>⚠️</span>
          <div style={styles.alertContent}>
            <strong>Error</strong>
            <p style={{ whiteSpace: "pre-line" }}>{error}</p>
          </div>
          <button onClick={() => setError("")} style={styles.alertClose}>
            ✕
          </button>
        </div>
      )}
      {success && (
        <div style={styles.alertSuccess}>
          <span style={styles.alertIcon}>✓</span>
          <div style={styles.alertContent}>
            <strong>Success</strong>
            <p>{success}</p>
          </div>
          <button onClick={() => setSuccess("")} style={styles.alertClose}>
            ✕
          </button>
        </div>
      )}

      {showForm ? (
        <div style={styles.formContainer}>
          {/* Progress Steps */}
          <div style={styles.stepsContainer}>
            {formSteps.map((step) => (
              <div
                key={step.step}
                style={{
                  ...styles.stepItem,
                  ...(currentStep === step.step ? styles.stepActive : {}),
                  ...(currentStep > step.step ? styles.stepCompleted : {}),
                }}
                onClick={() => setCurrentStep(step.step)}
              >
                <div style={styles.stepNumber}>
                  {currentStep > step.step ? "✓" : step.icon}
                </div>
                <div style={styles.stepInfo}>
                  <div style={styles.stepTitle}>{step.title}</div>
                  <div style={styles.stepSubtitle}>Step {step.step}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={styles.productForm}>
            <div style={styles.formHeader}>
              <h2 style={styles.formHeading}>
                {editingProduct ? "✏️ Edit Product" : "➕ Create Product"}
              </h2>
              <div style={styles.stepIndicator}>
                Step {currentStep} of {formSteps.length}
              </div>
            </div>

            {renderStepContent()}

            {/* Navigation */}
            <div style={styles.formNavigation}>
              <div style={styles.navLeft}>
                {currentStep > 1 && (
                  <button
                    type="button"
                    onClick={prevStep}
                    style={styles.btnSecondary}
                  >
                    ← Previous
                  </button>
                )}
              </div>
              <div style={styles.navRight}>
                {currentStep < 5 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    style={styles.btnPrimary}
                  >
                    Next →
                  </button>
                ) : (
                  <button type="submit" style={styles.btnSuccess}>
                    {editingProduct ? "💾 Update" : "🚀 Create"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetForm}
                  style={styles.btnOutline}
                >
                  ✕ Cancel
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : (
        <div style={styles.productsSection}>
          {/* Controls */}
          <div style={styles.controlsBar}>
            <div style={styles.searchWrapper}>
              <span style={styles.searchIcon}>🔍</span>
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={styles.searchInput}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  style={styles.searchClear}
                >
                  ✕
                </button>
              )}
            </div>

            <div style={styles.filtersWrapper}>
              {sortedProducts.length > 0 && (
                <div style={styles.bulkSelectHeader}>
                  <label style={styles.selectAllLabel}>
                    <input
                      type="checkbox"
                      checked={
                        sortedProducts.length > 0 &&
                        selectedProducts.length === sortedProducts.length
                      }
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedProducts(sortedProducts.map((p) => p._id));
                        } else {
                          setSelectedProducts([]);
                        }
                      }}
                      style={styles.selectAllCheckbox}
                    />
                    <span style={styles.selectAllText}>Select All</span>
                  </label>
                  {selectedProducts.length > 0 && (
                    <span style={styles.selectedCount}>
                      {selectedProducts.length} selected
                    </span>
                  )}
                </div>
              )}

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                style={styles.filterSelect}
              >
                <option value="">All Categories</option>
                {Object.entries(categories).map(([parent, cats]) => (
                  <optgroup key={parent} label={parent}>
                    {cats.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={styles.filterSelect}
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="price-low">Price: Low-High</option>
                <option value="price-high">Price: High-Low</option>
                <option value="name">Name A-Z</option>
              </select>

              <div style={styles.viewToggle}>
                <button
                  style={{
                    ...styles.viewBtn,
                    ...(viewMode === "grid" ? styles.viewBtnActive : {}),
                  }}
                  onClick={() => setViewMode("grid")}
                >
                  ⊞
                </button>
                <button
                  style={{
                    ...styles.viewBtn,
                    ...(viewMode === "list" ? styles.viewBtnActive : {}),
                  }}
                  onClick={() => setViewMode("list")}
                >
                  ☰
                </button>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          {sortedProducts.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>👔</div>
              <h3 style={styles.emptyTitle}>
                {searchTerm || filterCategory
                  ? "No products found"
                  : "No products yet"}
              </h3>
              <p style={styles.emptyText}>
                {searchTerm || filterCategory
                  ? "Try different filters"
                  : "Create your first product"}
              </p>
              {!searchTerm && !filterCategory && (
                <button onClick={toggleForm} style={styles.btnPrimary}>
                  + Create Product
                </button>
              )}
            </div>
          ) : (
            <>
            <div
              style={
                viewMode === "grid" ? styles.productsGrid : styles.productsList
              }
            >
              {paginatedProducts.map((product) => (
                <div key={product._id} style={styles.productCard}>
                  {/* Badges */}
                  <div style={styles.badgesContainer}>
                    {selectedProducts.length > 0 && (
                      <div style={styles.bulkSelectCard}>
                        <input
                          type="checkbox"
                          checked={selectedProducts.includes(product._id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedProducts([
                                ...selectedProducts,
                                product._id,
                              ]);
                            } else {
                              setSelectedProducts(
                                selectedProducts.filter(
                                  (id) => id !== product._id,
                                ),
                              );
                            }
                          }}
                          style={styles.bulkSelectCheckbox}
                        />
                      </div>
                    )}
                    {product.isFeatured && (
                      <span style={styles.badgeFeatured}>⭐ Featured</span>
                    )}
                    {product.isNewArrival && (
                      <span style={styles.badgeNew}>✨ New</span>
                    )}
                    {product.isTrending && (
                      <span style={styles.badgeTrending}>🔥 Trending</span>
                    )}
                    {product.isActive === false && (
                      <span style={styles.badgeInactive}>👁️ Inactive</span>
                    )}
                    {product.discount > 0 && (
                      <span style={styles.badgeDiscount}>
                        {product.discount}% OFF
                      </span>
                    )}
                  </div>

                  {/* Image */}
                  <div style={styles.productImageWrapper}>
                    {product.images?.main ? (
                      <img
                        src={
                          product.images.main.startsWith("http")
                            ? product.images.main
                            : `${API_BASE_URL}/${product.images.main}`
                        }
                        alt={product.title}
                        style={styles.productImage}
                        loading="lazy"
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "flex";
                        }}
                      />
                    ) : null}
                    <div
                      style={{
                        ...styles.imagePlaceholder,
                        display: product.images?.main ? "none" : "flex",
                      }}
                    >
                      <span style={{ fontSize: "48px" }}>👔</span>
                      <p>No Image</p>
                    </div>

                    {/* Overlay Actions */}
                    <div style={styles.imageOverlay}>
                      <button
                        onClick={() => handleEdit(product)}
                        style={styles.overlayBtn}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        style={{
                          ...styles.overlayBtn,
                          ...styles.overlayBtnDelete,
                        }}
                        title="Delete"
                        disabled={isDeleting === product._id}
                      >
                        {isDeleting === product._id ? "⏳" : "🗑️"}
                      </button>
                    </div>
                  </div>

                  {/* Info */}
                  <div style={styles.productInfo}>
                    <h3 style={styles.productTitle}>{product.title}</h3>
                    <div style={styles.productCategory}>
                      <span>{product.parentCategory}</span>
                      <span> › </span>
                      <span>{product.category?.name}</span>
                    </div>

                    {/* Price */}
                    <div style={styles.priceSection}>
                      <span style={styles.currentPrice}>$ {product.price}</span>
                      {product.comparePrice && (
                        <>
                          <span style={styles.comparePrice}>
                            $ {product.comparePrice}
                          </span>
                          <span style={styles.savings}>
                            Save ${" "}
                            {(product.comparePrice - product.price).toFixed(2)}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Meta */}
                    <div style={styles.productMeta}>
                      <div style={styles.metaItem}>
                        <span>📦 Stock:</span>
                        <strong>
                          {product.totalStock ||
                            product.sizes?.reduce(
                              (acc, size) => acc + (size.stock || 0),
                              0,
                            ) ||
                            0}
                        </strong>
                      </div>
                      <div style={styles.metaItem}>
                        <span>🎨 Colors:</span>
                        <strong>{product.colors?.length || 0}</strong>
                      </div>
                      <div style={styles.metaItem}>
                        <span>📏 Sizes:</span>
                        <strong>{product.sizes?.length || 0}</strong>
                      </div>
                    </div>

                    {/* Brand & SKU */}
                    {(product.specifications?.brand || product.sku) && (
                      <div style={styles.productDetails}>
                        {product.specifications?.brand && (
                          <span style={styles.brandTag}>
                            🏢 {product.specifications.brand}
                          </span>
                        )}
                        {product.sku && (
                          <span style={styles.skuTag}>🔖 {product.sku}</span>
                        )}
                      </div>
                    )}

                    {/* Actions */}
                    <div style={styles.cardActions}>
                      <button
                        onClick={() => handleEdit(product)}
                        style={styles.editBtn}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        style={styles.deleteBtn}
                        disabled={isDeleting === product._id}
                      >
                        {isDeleting === product._id
                          ? "⏳ Deleting..."
                          : "🗑️ Delete"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div style={styles.paginationContainer}>
                <button
                  style={{ ...styles.pageBtn, opacity: currentPage === 1 ? 0.5 : 1, cursor: currentPage === 1 ? "not-allowed" : "pointer" }}
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                >
                  ← Previous
                </button>
                <span style={styles.pageInfo}>
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  style={{ ...styles.pageBtn, opacity: currentPage === totalPages ? 0.5 : 1, cursor: currentPage === totalPages ? "not-allowed" : "pointer" }}
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                >
                  Next →
                </button>
              </div>
            )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

// Professional Styles
const styles = {
  mainContainer: {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif',
    backgroundColor: "#ffffff",
    color: "#000000",
    minHeight: "100vh",
    padding: "20px",
  },

  // Header Styles
  headerSection: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "30px",
    marginBottom: "24px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
    border: "1px solid #f0f0f0",
  },
  headerTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px",
    flexWrap: "wrap",
    gap: "20px",
  },
  headerLeft: {
    flex: "1",
    minWidth: "300px",
  },
  mainHeading: {
    fontSize: "32px",
    fontWeight: "700",
    margin: "0 0 8px 0",
    color: "#000000",
    letterSpacing: "-0.5px",
  },
  headerSubtext: {
    fontSize: "16px",
    color: "#666666",
    margin: 0,
  },
  headerStats: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
  },
  statCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: "12px",
    padding: "16px 24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minWidth: "100px",
    border: "1px solid #e9ecef",
  },
  statNumber: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#000000",
    lineHeight: "1",
  },
  statLabel: {
    fontSize: "13px",
    color: "#666666",
    marginTop: "6px",
    fontWeight: "500",
  },
  headerActions: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },
  refreshBtn: {
    backgroundColor: "#f8f9fa",
    color: "#000000",
    border: "1px solid #e9ecef",
    borderRadius: "10px",
    padding: "12px 24px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },
  addProductBtn: {
    backgroundColor: "#000000",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    padding: "12px 32px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },

  // Bulk delete styles
  bulkActionBar: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 16px",
    backgroundColor: "#fef3c7",
    border: "1px solid #fcd34d",
    borderRadius: "10px",
    flexWrap: "wrap",
  },
  bulkSelectInfo: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#92400e",
  },
  bulkDeleteBtn: {
    backgroundColor: "#dc2626",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    padding: "10px 16px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },
  bulkCancelBtn: {
    backgroundColor: "#f3f4f6",
    color: "#374151",
    border: "none",
    borderRadius: "8px",
    padding: "10px 16px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },

  // Alert Styles
  alertError: {
    backgroundColor: "#fff5f5",
    border: "1px solid #feb2b2",
    borderRadius: "12px",
    padding: "16px 20px",
    marginBottom: "20px",
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
  },
  alertSuccess: {
    backgroundColor: "#f0fdf4",
    border: "1px solid #86efac",
    borderRadius: "12px",
    padding: "16px 20px",
    marginBottom: "20px",
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
  },
  alertIcon: {
    fontSize: "20px",
    flexShrink: 0,
  },
  alertContent: {
    flex: 1,
  },
  alertClose: {
    background: "none",
    border: "none",
    fontSize: "18px",
    cursor: "pointer",
    padding: "0",
    color: "inherit",
    opacity: 0.6,
    fontFamily: "inherit",
  },

  // Form Container
  formContainer: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "30px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
    border: "1px solid #f0f0f0",
  },
  stepsContainer: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "30px",
    gap: "16px",
    flexWrap: "wrap",
    position: "relative",
    paddingBottom: "20px",
  },
  stepItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flex: "1",
    minWidth: "140px",
    padding: "16px",
    borderRadius: "12px",
    backgroundColor: "#f8f9fa",
    cursor: "pointer",
    transition: "all 0.3s ease",
    border: "2px solid transparent",
  },
  stepActive: {
    backgroundColor: "#000000",
    color: "#ffffff",
    border: "2px solid #000000",
  },
  stepCompleted: {
    backgroundColor: "#d4edda",
    border: "2px solid #28a745",
  },
  stepNumber: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    fontWeight: "700",
    backgroundColor: "rgba(255,255,255,0.1)",
    flexShrink: 0,
  },
  stepInfo: {
    flex: 1,
  },
  stepTitle: {
    fontSize: "14px",
    fontWeight: "600",
    marginBottom: "2px",
  },
  stepSubtitle: {
    fontSize: "12px",
    opacity: 0.7,
  },

  // Form Styles
  productForm: {
    backgroundColor: "#ffffff",
  },
  formHeader: {
    marginBottom: "30px",
    borderBottom: "1px solid #f0f0f0",
    paddingBottom: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "16px",
  },
  formHeading: {
    fontSize: "24px",
    fontWeight: "700",
    margin: 0,
    color: "#000000",
  },
  stepIndicator: {
    fontSize: "14px",
    color: "#666666",
    fontWeight: "500",
    backgroundColor: "#f8f9fa",
    padding: "8px 16px",
    borderRadius: "8px",
  },
  stepWrapper: {
    marginBottom: "30px",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  fieldLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "14px",
    fontWeight: "600",
    color: "#000000",
  },
  labelIcon: {
    fontSize: "16px",
  },
  labelText: {
    flex: 1,
  },
  requiredMark: {
    color: "#ef4444",
    fontWeight: "700",
  },
  textInput: {
    width: "100%",
    padding: "12px 16px",
    fontSize: "15px",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#000000",
    fontFamily: "inherit",
    transition: "all 0.2s ease",
    boxSizing: "border-box",
  },
  selectInput: {
    width: "100%",
    padding: "12px 16px",
    fontSize: "15px",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#000000",
    fontFamily: "inherit",
    cursor: "pointer",
    transition: "all 0.2s ease",
    boxSizing: "border-box",
  },
  textareaInput: {
    width: "100%",
    padding: "12px 16px",
    fontSize: "15px",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#000000",
    fontFamily: "inherit",
    resize: "vertical",
    minHeight: "120px",
    transition: "all 0.2s ease",
    boxSizing: "border-box",
  },
  charCount: {
    fontSize: "12px",
    color: "#9ca3af",
    textAlign: "right",
  },
  priceContainer: {
    gridColumn: "1 / -1",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
  },
  priceInputWrapper: {
    display: "flex",
    alignItems: "center",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    overflow: "hidden",
  },
  currencySymbol: {
    padding: "12px 16px",
    backgroundColor: "#f8f9fa",
    fontWeight: "600",
    fontSize: "15px",
    color: "#000000",
    borderRight: "1px solid #e5e7eb",
  },
  priceInput: {
    flex: 1,
    padding: "12px 16px",
    border: "none",
    fontSize: "15px",
    color: "#000000",
    fontFamily: "inherit",
    outline: "none",
  },
  percentSymbol: {
    padding: "12px 16px",
    backgroundColor: "#f8f9fa",
    fontWeight: "600",
    fontSize: "15px",
    color: "#000000",
    borderLeft: "1px solid #e5e7eb",
  },

  // Image Upload Styles
  imageSection: {
    display: "grid",
    gap: "30px",
  },
  mainImageContainer: {
    marginBottom: "20px",
  },
  sectionTitle: {
    fontSize: "18px",
    fontWeight: "700",
    marginBottom: "8px",
    color: "#000000",
  },
  sectionDesc: {
    fontSize: "14px",
    color: "#666666",
    marginBottom: "16px",
  },
  uploadZone: {
    border: "2px dashed #d1d5db",
    borderRadius: "12px",
    padding: "20px",
    backgroundColor: "#f9fafb",
  },
  previewContainer: {
    position: "relative",
    borderRadius: "12px",
    overflow: "hidden",
  },
  previewImage: {
    width: "100%",
    height: "400px",
    objectFit: "cover",
    borderRadius: "12px",
  },
  removeImageBtn: {
    position: "absolute",
    top: "16px",
    right: "16px",
    backgroundColor: "#ef4444",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    padding: "10px 20px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    fontFamily: "inherit",
  },
  uploadLabel: {
    display: "block",
    cursor: "pointer",
  },
  uploadContent: {
    textAlign: "center",
    padding: "40px 20px",
  },
  uploadIcon: {
    fontSize: "48px",
    marginBottom: "16px",
  },
  uploadText: {
    marginBottom: "8px",
  },
  uploadInfo: {
    fontSize: "13px",
    color: "#9ca3af",
  },
  galleryContainer: {
    marginTop: "20px",
  },
  galleryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
    gap: "16px",
  },
  galleryItem: {
    position: "relative",
    borderRadius: "12px",
    overflow: "hidden",
    aspectRatio: "1",
  },
  galleryImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  removeGalleryBtn: {
    position: "absolute",
    top: "8px",
    right: "8px",
    backgroundColor: "#ef4444",
    color: "#ffffff",
    border: "none",
    borderRadius: "6px",
    width: "28px",
    height: "28px",
    fontSize: "16px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "inherit",
  },
  galleryAddBtn: {
    border: "2px dashed #d1d5db",
    borderRadius: "12px",
    backgroundColor: "#f9fafb",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    aspectRatio: "1",
    transition: "all 0.2s ease",
  },
  addContent: {
    textAlign: "center",
  },
  addIcon: {
    fontSize: "32px",
    color: "#9ca3af",
    marginBottom: "8px",
  },
  addText: {
    fontSize: "14px",
    color: "#6b7280",
    fontWeight: "600",
  },
  galleryCount: {
    fontSize: "13px",
    color: "#9ca3af",
    marginTop: "12px",
    textAlign: "right",
  },

  // Variants Styles
  variantsSection: {
    display: "grid",
    gap: "30px",
  },
  sizesContainer: {
    marginBottom: "20px",
  },
  sizesGrid: {
    display: "grid",
    gap: "12px",
  },
  sizeRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr auto",
    gap: "12px",
    alignItems: "center",
  },
  sizeSelect: {
    padding: "12px 16px",
    fontSize: "15px",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#000000",
    fontFamily: "inherit",
    cursor: "pointer",
  },
  stockInput: {
    padding: "12px 16px",
    fontSize: "15px",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#000000",
    fontFamily: "inherit",
  },
  removeSizeBtn: {
    backgroundColor: "#fee2e2",
    color: "#ef4444",
    border: "none",
    borderRadius: "8px",
    width: "40px",
    height: "40px",
    fontSize: "16px",
    cursor: "pointer",
    fontFamily: "inherit",
  },
  addSizeBtn: {
    backgroundColor: "#f3f4f6",
    color: "#000000",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "12px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    fontFamily: "inherit",
    marginTop: "8px",
  },
  colorsContainer: {
    marginTop: "20px",
  },
  colorSection: {
    display: "grid",
    gap: "20px",
  },
  colorLabel: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#000000",
    marginBottom: "8px",
  },
  colorSwatches: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
  },
  colorSwatch: {
    width: "40px",
    height: "40px",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    padding: 0,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  customColorSection: {
    marginTop: "16px",
  },
  customColorInputs: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
  },
  colorNameInput: {
    flex: 1,
    padding: "12px 16px",
    fontSize: "15px",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#000000",
    fontFamily: "inherit",
  },
  colorPickerInput: {
    width: "60px",
    height: "44px",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    cursor: "pointer",
  },
  addColorBtn: {
    backgroundColor: "#000000",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    padding: "12px 24px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    fontFamily: "inherit",
  },
  selectedColorsSection: {
    marginTop: "16px",
  },
  selectedColorsList: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
  },
  selectedColor: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: "#f3f4f6",
    padding: "8px 12px",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
  },
  colorDot: {
    width: "20px",
    height: "20px",
    borderRadius: "50%",
    flexShrink: 0,
    border: "1px solid #e5e7eb",
  },
  colorName: {
    fontSize: "14px",
    fontWeight: "500",
    color: "#000000",
  },
  removeColorBtn: {
    background: "none",
    border: "none",
    color: "#ef4444",
    cursor: "pointer",
    fontSize: "16px",
    padding: "0 4px",
    fontFamily: "inherit",
  },

  // Details & Tags Styles
  detailsSection: {
    display: "grid",
    gap: "30px",
  },
  featuresContainer: {
    marginBottom: "20px",
  },
  tagsList: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "12px",
  },
  tagItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    backgroundColor: "#f3f4f6",
    padding: "8px 12px",
    borderRadius: "8px",
    fontSize: "14px",
    border: "1px solid #e5e7eb",
  },
  removeTagBtn: {
    background: "none",
    border: "none",
    color: "#ef4444",
    cursor: "pointer",
    fontSize: "16px",
    padding: "0 4px",
    fontFamily: "inherit",
  },
  noItems: {
    fontSize: "14px",
    color: "#9ca3af",
    fontStyle: "italic",
  },
  specificationsContainer: {
    marginTop: "20px",
  },
  specGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
  },
  tagsContainer: {
    marginTop: "20px",
  },

  // SEO & Settings Styles
  seoSettingsSection: {
    display: "grid",
    gap: "30px",
  },
  seoContainer: {
    marginBottom: "20px",
  },
  settingsContainer: {
    marginTop: "20px",
  },
  settingsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "16px",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    padding: "16px",
    backgroundColor: "#f9fafb",
    borderRadius: "12px",
    cursor: "pointer",
    border: "2px solid transparent",
    transition: "all 0.2s ease",
  },
  checkbox: {
    width: "20px",
    height: "20px",
    cursor: "pointer",
    marginTop: "2px",
  },
  checkboxContent: {
    flex: 1,
  },

  // Form Navigation
  formNavigation: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "30px",
    paddingTop: "20px",
    borderTop: "1px solid #f0f0f0",
    flexWrap: "wrap",
    gap: "16px",
  },
  navLeft: {
    display: "flex",
    gap: "12px",
  },
  navRight: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },
  btnPrimary: {
    backgroundColor: "#000000",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    padding: "12px 32px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },
  btnSecondary: {
    backgroundColor: "#f3f4f6",
    color: "#000000",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "12px 32px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },
  btnSuccess: {
    backgroundColor: "#10b981",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    padding: "12px 32px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },
  btnOutline: {
    backgroundColor: "#ffffff",
    color: "#000000",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "12px 32px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },

  // Products Section
  productsSection: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "30px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
    border: "1px solid #f0f0f0",
  },
  bulkSelectHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    flex: "1",
    minWidth: "300px",
  },
  selectAllLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "15px",
    fontWeight: "600",
    color: "#374151",
    cursor: "pointer",
  },
  selectAllCheckbox: {
    width: "18px",
    height: "18px",
    cursor: "pointer",
    accentColor: "#000000",
  },
  selectAllText: {
    userSelect: "none",
  },
  selectedCount: {
    fontSize: "15px",
    color: "#666666",
    fontWeight: "500",
  },
  controlsBar: {
    display: "flex",
    gap: "16px",
    marginBottom: "24px",
    flexWrap: "wrap",
  },
  searchWrapper: {
    position: "relative",
    flex: "1",
    minWidth: "250px",
  },
  searchIcon: {
    position: "absolute",
    left: "16px",
    top: "50%",
    transform: "translateY(-50%)",
    fontSize: "16px",
    pointerEvents: "none",
  },
  searchInput: {
    width: "100%",
    padding: "12px 16px 12px 44px",
    fontSize: "15px",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#000000",
    fontFamily: "inherit",
    boxSizing: "border-box",
  },
  searchClear: {
    position: "absolute",
    right: "16px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    fontSize: "18px",
    cursor: "pointer",
    color: "#9ca3af",
    fontFamily: "inherit",
  },
  filtersWrapper: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },
  filterSelect: {
    padding: "12px 16px",
    fontSize: "15px",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#000000",
    fontFamily: "inherit",
    cursor: "pointer",
    minWidth: "150px",
  },
  viewToggle: {
    display: "flex",
    gap: "4px",
    backgroundColor: "#f3f4f6",
    padding: "4px",
    borderRadius: "10px",
  },
  viewBtn: {
    backgroundColor: "transparent",
    border: "none",
    borderRadius: "8px",
    padding: "10px 16px",
    fontSize: "18px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },
  viewBtnActive: {
    backgroundColor: "#ffffff",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  },

  // Empty State
  emptyState: {
    textAlign: "center",
    padding: "60px 20px",
  },
  emptyIcon: {
    fontSize: "64px",
    marginBottom: "16px",
  },
  emptyTitle: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#000000",
    marginBottom: "8px",
  },
  emptyText: {
    fontSize: "15px",
    color: "#666666",
    marginBottom: "24px",
  },

  // Pagination
  paginationContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "24px",
    marginTop: "40px",
    paddingTop: "24px",
    borderTop: "1px solid #f0f0f0",
  },
  pageBtn: {
    padding: "10px 20px",
    backgroundColor: "#000000",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: "600",
    transition: "opacity 0.2s ease",
  },
  pageInfo: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#666666",
  },

  // Products Grid/List
  productsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "24px",
  },
  productsList: {
    display: "grid",
    gap: "16px",
  },

  // Product Card
  productCard: {
    backgroundColor: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "16px",
    overflow: "hidden",
    transition: "all 0.3s ease",
    position: "relative",
  },
  badgesContainer: {
    position: "absolute",
    top: "12px",
    left: "12px",
    zIndex: 10,
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },
  bulkSelectCard: {
    position: "absolute",
    top: "8px",
    right: "8px",
    zIndex: 20,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: "8px",
    padding: "4px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  },
  bulkSelectCheckbox: {
    width: "20px",
    height: "20px",
    cursor: "pointer",
    accentColor: "#000000",
    margin: "0",
  },

  badgeFeatured: {
    backgroundColor: "#fbbf24",
    color: "#000000",
    padding: "4px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "700",
  },
  badgeNew: {
    backgroundColor: "#8b5cf6",
    color: "#ffffff",
    padding: "4px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "700",
  },
  badgeTrending: {
    backgroundColor: "#ef4444",
    color: "#ffffff",
    padding: "4px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "700",
  },
  badgeInactive: {
    backgroundColor: "#6b7280",
    color: "#ffffff",
    padding: "4px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "700",
  },
  badgeDiscount: {
    backgroundColor: "#10b981",
    color: "#ffffff",
    padding: "4px 12px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "700",
  },
  productImageWrapper: {
    position: "relative",
    width: "100%",
    paddingTop: "100%",
    backgroundColor: "#f9fafb",
    overflow: "hidden",
  },
  productImage: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    objectFit: "contain",
  },
  imagePlaceholder: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    color: "#9ca3af",
  },
  imageOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    opacity: 0,
    transition: "opacity 0.3s ease",
  },
  overlayBtn: {
    backgroundColor: "#ffffff",
    color: "#000000",
    border: "none",
    borderRadius: "8px",
    width: "44px",
    height: "44px",
    fontSize: "18px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },
  overlayBtnDelete: {
    backgroundColor: "#ef4444",
    color: "#ffffff",
  },
  productInfo: {
    padding: "20px",
  },
  productTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#000000",
    marginBottom: "8px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  productCategory: {
    fontSize: "13px",
    color: "#666666",
    marginBottom: "12px",
  },
  priceSection: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "12px",
    flexWrap: "wrap",
  },
  currentPrice: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#000000",
  },
  comparePrice: {
    fontSize: "16px",
    color: "#9ca3af",
    textDecoration: "line-through",
  },
  savings: {
    fontSize: "13px",
    color: "#10b981",
    fontWeight: "600",
  },
  productMeta: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "12px",
    marginBottom: "12px",
    paddingBottom: "12px",
    borderBottom: "1px solid #f0f0f0",
  },
  metaItem: {
    fontSize: "13px",
    color: "#666666",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  productDetails: {
    display: "flex",
    gap: "8px",
    marginBottom: "12px",
    flexWrap: "wrap",
  },
  brandTag: {
    fontSize: "12px",
    backgroundColor: "#f3f4f6",
    padding: "4px 10px",
    borderRadius: "6px",
    color: "#000000",
  },
  skuTag: {
    fontSize: "12px",
    backgroundColor: "#f3f4f6",
    padding: "4px 10px",
    borderRadius: "6px",
    color: "#666666",
  },
  cardActions: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginTop: "16px",
  },
  editBtn: {
    backgroundColor: "#f3f4f6",
    color: "#000000",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "10px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },
  deleteBtn: {
    backgroundColor: "#fee2e2",
    color: "#ef4444",
    border: "1px solid #fecaca",
    borderRadius: "8px",
    padding: "10px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  },

  // Loading Styles
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "60vh",
    gap: "20px",
  },
  loadingSpinner: {
    position: "relative",
    width: "60px",
    height: "60px",
  },
  spinnerRing: {
    position: "absolute",
    width: "60px",
    height: "60px",
    border: "4px solid #f3f4f6",
    borderTop: "4px solid #000000",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  loadingText: {
    fontSize: "16px",
    color: "#666666",
    fontWeight: "500",
  },
};

// Add CSS animation for spinner
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  /* Hover Effects */
  .refresh-btn:hover,
  .add-product-btn:hover,
  .btn-primary:hover,
  .btn-success:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  }
  
  .product-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.12);
  }
  
  .product-card:hover .image-overlay {
    opacity: 1;
  }
  
  .overlay-btn:hover,
  .edit-btn:hover {
    transform: scale(1.05);
    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
  }
  
  .delete-btn:hover {
    background-color: #ef4444;
    color: #ffffff;
  }
  
  .step-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  }
  
  /* Input Focus States */
  input:focus,
  select:focus,
  textarea:focus {
    outline: none;
    border-color: #000000;
    box-shadow: 0 0 0 3px rgba(0,0,0,0.1);
  }
  
  /* Responsive */
  @media (max-width: 768px) {
    .header-top {
      flex-direction: column;
    }
    
    .header-stats {
      width: 100%;
      justify-content: space-between;
    }
    
    .stat-card {
      flex: 1;
      min-width: auto;
    }
    
    .steps-container {
      overflow-x: auto;
      flex-wrap: nowrap;
      padding-bottom: 10px;
    }
    
    .step-item {
      flex-shrink: 0;
    }
    
    .form-grid {
      grid-template-columns: 1fr;
    }
    
    .controls-bar {
      flex-direction: column;
    }
    
    .search-wrapper {
      width: 100%;
    }
    
    .filters-wrapper {
      width: 100%;
    }
    
    .filter-select {
      flex: 1;
    }
    
    .products-grid {
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    }
  }
  
  @media (max-width: 480px) {
    .main-heading {
      font-size: 24px;
    }
    
    .form-heading {
      font-size: 20px;
    }
    
    .products-grid {
      grid-template-columns: 1fr;
    }
    
    .card-actions {
      grid-template-columns: 1fr;
    }
  }
`;
document.head.appendChild(styleSheet);

export default ClothingProductManagement;
