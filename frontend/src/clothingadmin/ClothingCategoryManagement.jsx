// ClothingCategoryManagement.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import CLOTHING_API_ENDPOINTS from "./config/clothingapi";
import "./CategoryManagement.css";

const ClothingCategoryManagement = () => {
  const [categories, setCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    parentCategory: "Men",
    parentCategoryId: "",
    parentCategoryName: "",
    isNewParent: false,
    newParentName: "",
    description: "",
    icon: "👗",
    isActive: true,
    sortOrder: 0,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterParent, setFilterParent] = useState("All");
  const [sortBy, setSortBy] = useState("name");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError("");
        setSuccess("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      console.log("Fetching from:", CLOTHING_API_ENDPOINTS.CATEGORIES);

      const token = localStorage.getItem("clothingAdminToken");
      const config = {
        headers: {},
      };

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      const response = await axios.get(
        CLOTHING_API_ENDPOINTS.CATEGORIES,
        config,
      );

      console.log("API Response:", response.data);

      if (response.data.success) {
        setCategories(response.data.categories || {});
        setSuccess("Categories loaded successfully");
      } else {
        throw new Error(response.data.message || "Failed to fetch categories");
      }
    } catch (error) {
      console.error("Error fetching categories:", error);

      if (error.response?.status === 404) {
        setError(
          "Categories API endpoint not found. Please check if the server is running and the route is properly configured.",
        );
      } else if (error.response?.status === 401) {
        setError("Authentication failed. Please login again.");
        localStorage.removeItem("clothingAdminToken");
      } else if (error.response?.status === 500) {
        setError("Server error. Please try again later.");
      } else {
        setError(
          "Failed to fetch categories: " +
            (error.response?.data?.message || error.message),
        );
      }

      setCategories({});
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validation
    if (!formData.name.trim()) {
      setError("Category name is required");
      return;
    }

    // Check for duplicate names within the same parent category
    if (categories[formData.parentCategory]) {
      const existingCategory = categories[formData.parentCategory].find(
        (cat) =>
          cat.name.toLowerCase() === formData.name.trim().toLowerCase() &&
          (!editingCategory || cat._id !== editingCategory._id),
      );
      if (existingCategory) {
        setError(
          "A category with this name already exists in this parent category",
        );
        return;
      }
    }

    try {
      const token = localStorage.getItem("clothingAdminToken");

      if (!token) {
        setError("Please login to perform this action");
        return;
      }

      const categoryData = {
        name: formData.name.trim(),
        parentCategory: formData.isNewParent
          ? formData.newParentName.trim()
          : formData.parentCategory,
        parentCategoryId: formData.parentCategoryId || null,
        parentCategoryName: formData.parentCategoryName || null,
        description: formData.description.trim(),
        icon: formData.icon || "👗",
        isActive: formData.isActive,
        sortOrder: parseInt(formData.sortOrder) || 0,
      };

      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      };

      if (editingCategory) {
        console.log("Updating category:", editingCategory._id, categoryData);
        const response = await axios.put(
          CLOTHING_API_ENDPOINTS.CATEGORIES_UPDATE(editingCategory._id),
          categoryData,
          config,
        );

        if (response.data.success) {
          setSuccess("Category updated successfully");
        }
      } else {
        console.log("Creating new category:", categoryData);
        const response = await axios.post(
          CLOTHING_API_ENDPOINTS.CATEGORIES_CREATE,
          categoryData,
          config,
        );

        if (response.data.success) {
          setSuccess("Category created successfully");
        }
      }

      resetForm();
      await fetchCategories();
    } catch (error) {
      console.error("Submit error:", error);
      setError(error.response?.data?.message || "Operation failed");
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      parentCategory: Object.keys(categories)[0] || "Men",
      parentCategoryId: "",
      parentCategoryName: "",
      isNewParent: false,
      newParentName: "",
      description: "",
      icon: "👗",
      isActive: true,
      sortOrder: 0,
    });
    setShowForm(false);
    setEditingCategory(null);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      parentCategory: category.parentCategory,
      parentCategoryId: category.parentCategoryId || "",
      parentCategoryName: category.parentCategoryName || "",
      isNewParent: false,
      newParentName: "",
      description: category.description || "",
      icon: category.icon || "👗",
      isActive: category.isActive !== false,
      sortOrder: category.sortOrder || 0,
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDeleteClick = (category) => {
    setCategoryToDelete(category);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;

    try {
      const token = localStorage.getItem("clothingAdminToken");

      if (!token) {
        setError("Please login to perform this action");
        return;
      }

      console.log("Deleting category:", categoryToDelete._id);
      const response = await axios.delete(
        CLOTHING_API_ENDPOINTS.CATEGORIES_DELETE(categoryToDelete._id),
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.data.success) {
        setSuccess(`Category "${categoryToDelete.name}" deleted successfully`);
        setShowDeleteModal(false);
        setCategoryToDelete(null);
        await fetchCategories();
      }
    } catch (error) {
      setError(error.response?.data?.message || "Delete failed");
      setShowDeleteModal(false);
    }
  };

  const toggleCategoryStatus = async (category) => {
    try {
      const token = localStorage.getItem("clothingAdminToken");

      const response = await axios.put(
        CLOTHING_API_ENDPOINTS.CATEGORIES_UPDATE(category._id),
        {
          name: category.name,
          description: category.description,
          icon: category.icon,
          sortOrder: category.sortOrder,
          isActive: !category.isActive,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        setSuccess(
          `Category ${category.isActive ? "deactivated" : "activated"} successfully`,
        );
        await fetchCategories();
      }
    } catch (error) {
      setError("Failed to update category status");
    }
  };

  // Filter and sort categories
  const getFilteredCategories = () => {
    let filteredCategories = { ...categories };

    // Filter by parent category
    if (filterParent !== "All") {
      filteredCategories = { [filterParent]: categories[filterParent] || [] };
    }

    // Filter by search term and sort
    Object.keys(filteredCategories).forEach((parentCategory) => {
      let cats = filteredCategories[parentCategory] || [];

      // Search filter
      if (searchTerm) {
        cats = cats.filter(
          (cat) =>
            cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (cat.description &&
              cat.description.toLowerCase().includes(searchTerm.toLowerCase())),
        );
      }

      // Sort
      cats.sort((a, b) => {
        switch (sortBy) {
          case "name":
            return a.name.localeCompare(b.name);
          case "date":
            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
          case "sortOrder":
            return (a.sortOrder || 0) - (b.sortOrder || 0);
          default:
            return 0;
        }
      });

      filteredCategories[parentCategory] = cats;
    });

    return filteredCategories;
  };

  const getParentCategories = () => {
    const defaults = ["Men", "Women", "Kids", "Accessories"];
    const dynamic = Object.keys(categories);
    // Combine defaults with dynamic ones and remove duplicates
    return Array.from(new Set([...defaults, ...dynamic])).sort();
  };

  const getTotalCategoriesCount = () => {
    let count = 0;
    Object.values(categories).forEach((parentList) => {
      parentList.forEach((cat) => {
        count++;
        if (cat.subCategories) count += cat.subCategories.length;
      });
    });
    return count;
  };

  const getActiveCategoriesCount = () => {
    return Object.values(categories).reduce(
      (total, cats) =>
        total + cats.filter((cat) => cat.isActive !== false).length,
      0,
    );
  };

  if (loading) {
    return (
      <div className="category-loading-professional">
        <div className="loading-spinner-professional">
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
          <div className="spinner-ring"></div>
        </div>
        <p>Loading clothing categories...</p>
      </div>
    );
  }

  const filteredCategories = getFilteredCategories();

  return (
    <div className="category-management-professional">
      {/* Header Section */}
      <div className="management-header-professional">
        <div className="header-content">
          <div className="header-title">
            <h1>👗 Fashion Category Management</h1>
            <p>
              Manage your clothing categories and organize your fashion
              inventory
            </p>
          </div>
          <div className="header-stats">
            <div className="stat-card">
              <div className="stat-number">{getTotalCategoriesCount()}</div>
              <div className="stat-label">Total Categories</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{getActiveCategoriesCount()}</div>
              <div className="stat-label">Active Categories</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{getParentCategories().length}</div>
              <div className="stat-label">Parent Categories</div>
            </div>
          </div>
        </div>
        <div className="header-actions">
          <button
            className="btn-professional btn-primary"
            onClick={() => {
              setShowForm(!showForm);
              if (showForm) resetForm();
            }}
          >
            <span className="btn-icon">➕</span>
            {showForm ? "Cancel" : "Add Fashion Category"}
          </button>
        </div>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="alert-professional alert-error">
          <div className="alert-icon">⚠️</div>
          <div className="alert-content">
            <strong>Error:</strong> {error}
          </div>
          <button className="alert-close" onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="alert-professional alert-success">
          <div className="alert-icon">✅</div>
          <div className="alert-content">
            <strong>Success:</strong> {success}
          </div>
          <button className="alert-close" onClick={() => setSuccess("")}>
            ×
          </button>
        </div>
      )}

      {/* Category Form */}
      {showForm && (
        <div className="category-form-professional">
          <div className="form-header">
            <h2>
              {editingCategory
                ? "Edit Fashion Category"
                : "Add New Fashion Category"}
            </h2>
            <p>
              {editingCategory
                ? "Update category information"
                : "Create a new clothing category"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="category-form-content">
            <div className="form-grid-professional">
              <div className="form-group-professional">
                <label className="form-label">
                  Category Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  placeholder="Enter category name (e.g., T-Shirts, Jeans, Dresses)"
                  className="form-input-professional"
                />
              </div>

              <div className="form-group-professional">
                <label className="form-label">
                  Parent Group <span className="required">*</span>
                </label>
                {!formData.isNewParent ? (
                  <div style={{ display: "flex", gap: "10px" }}>
                    <select
                      value={formData.parentCategory}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          parentCategory: e.target.value,
                        })
                      }
                      required
                      disabled={editingCategory}
                      className="form-select-professional"
                      style={{ flex: 1 }}
                    >
                      {getParentCategories().map((parent) => (
                        <option key={parent} value={parent}>
                          {parent} Fashion
                        </option>
                      ))}
                    </select>
                    {!editingCategory && (
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({ ...formData, isNewParent: true })
                        }
                        className="btn-professional btn-small btn-outline"
                      >
                        New +
                      </button>
                    )}
                  </div>
                ) : (
                  <div style={{ display: "flex", gap: "10px" }}>
                    <input
                      type="text"
                      value={formData.newParentName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          newParentName: e.target.value,
                        })
                      }
                      placeholder="e.g. Bags, Hats, Equine"
                      className="form-input-professional"
                      style={{ flex: 1 }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, isNewParent: false })
                      }
                      className="btn-professional btn-small btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <div className="form-group-professional">
                <label className="form-label">Sub-category of (Optional)</label>
                <select
                  value={formData.parentCategoryId}
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    const parentNode = categories[
                      formData.parentCategory
                    ]?.find((c) => c._id === selectedId);
                    setFormData({
                      ...formData,
                      parentCategoryId: selectedId,
                      parentCategoryName: parentNode ? parentNode.name : "",
                    });
                  }}
                  disabled={editingCategory || formData.isNewParent}
                  className="form-select-professional"
                >
                  <option value="">None (Level 2 Category)</option>
                  {categories[formData.parentCategory] &&
                    categories[formData.parentCategory].map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                </select>
                <small className="form-help">
                  Select if this is a sub-category (like 'Polo' under
                  'T-shirts')
                </small>
              </div>

              <div className="form-group-professional">
                <label className="form-label">Category Icon</label>
                <input
                  type="text"
                  value={formData.icon}
                  onChange={(e) =>
                    setFormData({ ...formData, icon: e.target.value })
                  }
                  placeholder="Enter emoji or icon (e.g., 👕, 👖, 👗, 👜)"
                  className="form-input-professional"
                />
                <small className="form-help">
                  Use fashion-related emoji or unicode character
                </small>
              </div>

              <div className="form-group-professional">
                <label className="form-label">Sort Order</label>
                <input
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) =>
                    setFormData({ ...formData, sortOrder: e.target.value })
                  }
                  placeholder="0"
                  className="form-input-professional"
                  min="0"
                />
                <small className="form-help">
                  Lower numbers appear first in navigation
                </small>
              </div>
            </div>

            <div className="form-group-professional">
              <label className="form-label">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Enter category description (optional)"
                rows="3"
                className="form-textarea-professional"
              />
            </div>

            <div className="form-group-professional">
              <label className="checkbox-label-professional">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className="form-checkbox-professional"
                />
                <span className="checkbox-custom"></span>
                <span className="checkbox-text">Active Category</span>
                <small className="form-help">
                  Inactive categories won't be displayed in the fashion store
                </small>
              </label>
            </div>

            <div className="form-actions-professional">
              <button type="submit" className="btn-professional btn-primary">
                <span className="btn-icon">
                  {editingCategory ? "💾" : "➕"}
                </span>
                {editingCategory
                  ? "Update Fashion Category"
                  : "Create Fashion Category"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="btn-professional btn-secondary"
              >
                <span className="btn-icon">❌</span>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters and Search */}
      <div className="category-filters-professional">
        <div className="filter-group">
          <div className="search-wrapper">
            <div className="search-icon">🔍</div>
            <input
              type="text"
              placeholder="Search fashion categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input-filter"
            />
          </div>

          <select
            value={filterParent}
            onChange={(e) => setFilterParent(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Categories</option>
            {getParentCategories().map((parent) => (
              <option key={parent} value={parent}>
                {parent} Fashion
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="name">Sort by Name</option>
            <option value="date">Sort by Date</option>
            <option value="sortOrder">Sort by Display Order</option>
          </select>
        </div>

        <button
          onClick={fetchCategories}
          className="btn-professional btn-outline"
          title="Refresh Categories"
        >
          🔄 Refresh
        </button>
      </div>

      <div className="category-sections-professional">
        {getParentCategories().map((parentCategory) => {
          if (filterParent !== "All" && filterParent !== parentCategory)
            return null;

          const categoryList = filteredCategories[parentCategory] || [];

          return (
            <div key={parentCategory} className="category-section-professional">
              <div className="section-header-professional">
                <div className="section-title">
                  <h2>
                    <span className="section-icon">
                      {parentCategory === "Men"
                        ? "👨"
                        : parentCategory === "Women"
                          ? "👩"
                          : parentCategory === "Kids"
                            ? "👶"
                            : "👜"}
                    </span>
                    {parentCategory} Fashion
                  </h2>
                  <div className="section-stats">
                    <span className="category-count">
                      {categoryList.length} categories
                    </span>
                    <span className="active-count">
                      {
                        categoryList.filter((cat) => cat.isActive !== false)
                          .length
                      }{" "}
                      active
                    </span>
                  </div>
                </div>
                <div className="section-actions">
                  <button
                    className="btn-professional btn-small btn-outline"
                    onClick={() => {
                      setFormData({ ...formData, parentCategory });
                      setShowForm(true);
                    }}
                  >
                    <span className="btn-icon">➕</span>
                    Add to {parentCategory}
                  </button>
                </div>
              </div>

              <div className="category-grid-professional">
                {categoryList.length > 0 ? (
                  categoryList.map((category) => (
                    <div key={category._id} className="category-container">
                      <div
                        className={`category-card-professional ${!category.isActive ? "inactive" : ""}`}
                        data-category-id={category._id}
                      >
                        <div className="card-header">
                          <div className="card-status">
                            <button
                              onClick={() => toggleCategoryStatus(category)}
                              className={`status-toggle ${category.isActive !== false ? "active" : "inactive"}`}
                              title={`Click to ${category.isActive !== false ? "deactivate" : "activate"}`}
                            >
                              {category.isActive !== false ? "🟢" : "🔴"}
                            </button>
                          </div>
                        </div>

                        <div className="card-content">
                          <div className="category-icon-display">
                            {category.icon || "👗"}
                          </div>
                          <h3 className="category-name">{category.name}</h3>
                          {category.description && (
                            <p className="category-description">
                              {category.description}
                            </p>
                          )}
                          <div className="category-meta">
                            <span className="sort-order">
                              Order: {category.sortOrder || 0}
                            </span>
                            <span
                              className={`status-badge ${category.isActive !== false ? "active" : "inactive"}`}
                            >
                              {category.isActive !== false
                                ? "Active"
                                : "Inactive"}
                            </span>
                          </div>
                        </div>

                        <div className="card-actions">
                          <button
                            className="btn-professional btn-small btn-primary"
                            onClick={() => handleEdit(category)}
                            title="Edit Fashion Category"
                          >
                            <span className="btn-icon">✏️</span>
                            Edit
                          </button>
                          <button
                            className="btn-professional btn-small btn-danger"
                            onClick={() => handleDeleteClick(category)}
                            title="Delete Fashion Category"
                          >
                            <span className="btn-icon">🗑️</span>
                            Delete
                          </button>
                        </div>
                      </div>

                      {/* Render Subcategories */}
                      {category.subCategories &&
                        category.subCategories.length > 0 && (
                          <div className="subcategories-container">
                            <div className="subcategory-line"></div>
                            {category.subCategories.map((sub) => (
                              <div
                                key={sub._id}
                                className={`subcategory-item ${!sub.isActive ? "inactive" : ""}`}
                              >
                                <div className="sub-info">
                                  <span className="sub-icon">
                                    {sub.icon || "↳"}
                                  </span>
                                  <span className="sub-name">{sub.name}</span>
                                </div>
                                <div className="sub-actions">
                                  <button
                                    onClick={() => handleEdit(sub)}
                                    className="btn-sub-action"
                                    title="Edit Sub-category"
                                  >
                                    ✏️
                                  </button>
                                  <button
                                    onClick={() => handleDeleteClick(sub)}
                                    className="btn-sub-action"
                                    title="Delete Sub-category"
                                  >
                                    🗑️
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                    </div>
                  ))
                ) : (
                  <div className="empty-state-professional">
                    <div className="empty-icon">👗</div>
                    <h3>No fashion categories found</h3>
                    <p>
                      {searchTerm
                        ? `No categories match "${searchTerm}"`
                        : `No fashion categories in ${parentCategory} yet`}
                    </p>
                    <button
                      className="btn-professional btn-primary"
                      onClick={() => {
                        setFormData({ ...formData, parentCategory });
                        setShowForm(true);
                      }}
                    >
                      <span className="btn-icon">➕</span>
                      Add First Category
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div
          className="modal-overlay-professional"
          onClick={() => setShowDeleteModal(false)}
        >
          <div
            className="modal-professional"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>Confirm Delete</h3>
              <button
                className="modal-close"
                onClick={() => setShowDeleteModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-content">
              <div className="delete-warning">
                <div className="warning-icon">⚠️</div>
                <p>
                  Are you sure you want to delete the fashion category{" "}
                  <strong>"{categoryToDelete?.name}"</strong>?
                </p>
                <p className="warning-text">
                  This action cannot be undone. All products in this category
                  will need to be reassigned.
                </p>
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="btn-professional btn-danger"
                onClick={confirmDelete}
              >
                <span className="btn-icon">🗑️</span>
                Delete Category
              </button>
              <button
                className="btn-professional btn-secondary"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClothingCategoryManagement;
