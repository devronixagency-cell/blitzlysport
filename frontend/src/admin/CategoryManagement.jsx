import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import API_ENDPOINTS from './config/api';
import './CategoryManagement.css';

const ICONS = {
  plus: <path d="M12 5v14M5 12h14" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></>,
  trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /></>,
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v4M12 16h.01" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>
};
const Icon = ({ name }) => <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>;

const swalClasses = {
  popup: 'cm-swal-popup',
  title: 'cm-swal-title',
  htmlContainer: 'cm-swal-text',
  confirmButton: 'cm-swal-confirm',
  cancelButton: 'cm-swal-cancel'
};

const DEFAULT_PARENTS = ['Men', 'Women', 'Sports Wear', 'Accessories'];
const HIDDEN_KEY = 'cmHiddenParents';
const getHidden = () => { try { return JSON.parse(localStorage.getItem(HIDDEN_KEY)) || []; } catch { return []; } };
const setHidden = (list) => { try { localStorage.setItem(HIDDEN_KEY, JSON.stringify(list)); } catch { /* ignore */ } };

const EMPTY_FORM = { name: '', parentCategory: 'Men', description: '', isActive: true, sortOrder: 0 };

const CategoryManagement = () => {
  const [categories, setCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryType, setCategoryType] = useState('subcategory'); // 'parent' | 'subcategory'
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterParent, setFilterParent] = useState('All');
  const [sortBy, setSortBy] = useState('name');
  const [bulkSelection, setBulkSelection] = useState([]);
  const [parentCategories, setParentCategories] = useState(() => DEFAULT_PARENTS.filter(p => !getHidden().includes(p)));

  const authHeader = () => {
    const token = localStorage.getItem('adminToken');
    return token ? { headers: { Authorization: `Bearer ${token}` } } : null;
  };

  useEffect(() => { fetchCategories(); }, []);

  useEffect(() => {
    if (!error && !success) return;
    const timer = setTimeout(() => { setError(''); setSuccess(''); }, 5000);
    return () => clearTimeout(timer);
  }, [error, success]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_ENDPOINTS.CATEGORIES);
      const data = response.data.categories || {};
      setCategories(data);
      const parents = Object.keys(data);
      if (parents.length) setParentCategories(prev => [...new Set([...prev, ...parents])]);
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError('Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setShowForm(false);
    setEditingCategory(null);
    setCategoryType('subcategory');
  };

  const openForm = (parentCategory) => {
    setEditingCategory(null);
    setCategoryType('subcategory');
    setFormData({ ...EMPTY_FORM, parentCategory: parentCategory || formData.parentCategory });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const name = formData.name.trim();
    if (!name) return setError('Category name is required');

    if (categoryType === 'parent') {
      if (parentCategories.some(p => p.toLowerCase() === name.toLowerCase())) {
        return setError('A parent category with this name already exists');
      }
    } else if (categories[formData.parentCategory]) {
      const duplicate = categories[formData.parentCategory].find(
        cat => cat.name.toLowerCase() === name.toLowerCase() && (!editingCategory || cat._id !== editingCategory._id)
      );
      if (duplicate) return setError('A category with this name already exists in this parent category');
    }

    const auth = authHeader();
    if (!auth) return setError('Please login to perform this action');

    try {
      const base = {
        name,
        description: formData.description.trim(),
        isActive: formData.isActive,
        sortOrder: parseInt(formData.sortOrder) || 0
      };

      if (categoryType === 'parent') {
        await axios.post(
          API_ENDPOINTS.CATEGORIES,
          { ...base, parentCategory: name, description: base.description || `${name} products` },
          auth
        );
        setHidden(getHidden().filter(p => p !== name));
        setParentCategories(prev => [...new Set([...prev, name])]);
        setSuccess(`Parent category "${name}" created successfully`);
      } else if (editingCategory) {
        await axios.put(API_ENDPOINTS.CATEGORY(editingCategory._id), base, auth);
        setSuccess('Category updated successfully');
        const row = document.querySelector(`[data-category-id="${editingCategory._id}"]`);
        if (row) {
          row.classList.add('flash');
          setTimeout(() => row.classList.remove('flash'), 1000);
        }
      } else {
        await axios.post(API_ENDPOINTS.CATEGORIES, { ...base, parentCategory: formData.parentCategory }, auth);
        setSuccess('Category created successfully');
      }

      resetForm();
      await fetchCategories();
    } catch (err) {
      console.error('Submit error:', err);
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setCategoryType('subcategory');
    setFormData({
      name: category.name,
      parentCategory: category.parentCategory,
      description: category.description || '',
      isActive: category.isActive !== false,
      sortOrder: category.sortOrder || 0
    });
    setShowForm(true);
    setError('');
    setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const handleDeleteClick = async (category) => {
    const result = await confirmDialog(
      'Delete category?',
      `"${category.name}" will be permanently removed. Products in it will need to be reassigned.`,
      'Delete category'
    );
    if (!result.isConfirmed) return;

    const auth = authHeader();
    if (!auth) return setError('Please login to perform this action');

    try {
      await axios.delete(API_ENDPOINTS.CATEGORY(category._id), auth);
      setSuccess(`Category "${category.name}" deleted successfully`);
      setBulkSelection(prev => prev.filter(id => id !== category._id));
      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleDeleteParent = async (parent) => {
    const subs = categories[parent] || [];
    const result = await confirmDialog(
      `Remove "${parent}"?`,
      subs.length
        ? `This will also delete its ${subs.length} ${subs.length === 1 ? 'category' : 'categories'}. This action cannot be undone.`
        : 'This parent category is empty and will be removed.',
      'Remove parent'
    );
    if (!result.isConfirmed) return;

    const auth = authHeader();
    if (!auth) return setError('Please login to perform this action');

    try {
      await Promise.all(subs.map(cat => axios.delete(API_ENDPOINTS.CATEGORY(cat._id), auth)));
      if (DEFAULT_PARENTS.includes(parent)) setHidden([...new Set([...getHidden(), parent])]);
      const remaining = parentCategories.filter(p => p !== parent);
      setParentCategories(remaining);
      if (filterParent === parent) setFilterParent('All');
      if (formData.parentCategory === parent) setFormData(f => ({ ...f, parentCategory: remaining[0] || '' }));
      setBulkSelection(prev => prev.filter(id => !subs.some(c => c._id === id)));
      setSuccess(`Parent category "${parent}" removed`);
      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove parent category');
    }
  };

  const toggleCategoryStatus = async (category) => {
    const auth = authHeader();
    if (!auth) return setError('Please login to perform this action');
    try {
      const isActive = category.isActive === false;
      await axios.put(API_ENDPOINTS.CATEGORY(category._id), { ...category, isActive }, auth);
      setSuccess(`Category ${isActive ? 'activated' : 'deactivated'} successfully`);
      await fetchCategories();
    } catch (err) {
      setError('Failed to update category status');
    }
  };

  const toggleSelect = (id) =>
    setBulkSelection(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));

  const toggleSelectAll = (list) => {
    const ids = list.map(c => c._id);
    const allSelected = ids.every(id => bulkSelection.includes(id));
    setBulkSelection(prev => (allSelected ? prev.filter(id => !ids.includes(id)) : [...new Set([...prev, ...ids])]));
  };

  const handleBulkAction = async (action) => {
    if (!bulkSelection.length) return setError('Please select categories first');
    const auth = authHeader();
    if (!auth) return setError('Please login to perform this action');

    try {
      if (action === 'delete') {
        const result = await confirmDialog(
          `Delete ${bulkSelection.length} categories?`,
          'This action cannot be undone.',
          'Delete all'
        );
        if (!result.isConfirmed) return;
        await Promise.all(bulkSelection.map(id => axios.delete(API_ENDPOINTS.CATEGORY(id), auth)));
        setSuccess(`${bulkSelection.length} categories deleted successfully`);
      } else {
        const isActive = action === 'activate';
        const selected = Object.values(categories).flat().filter(cat => bulkSelection.includes(cat._id));
        await Promise.all(selected.map(cat => axios.put(API_ENDPOINTS.CATEGORY(cat._id), { ...cat, isActive }, auth)));
        setSuccess(`${selected.length} categories ${isActive ? 'activated' : 'deactivated'} successfully`);
      }
      setBulkSelection([]);
      await fetchCategories();
    } catch (err) {
      setError(`Bulk ${action} failed`);
    }
  };

  const getList = (parent) => {
    const term = searchTerm.trim().toLowerCase();
    return [...(categories[parent] || [])]
      .filter(cat => !term || cat.name.toLowerCase().includes(term) || (cat.description || '').toLowerCase().includes(term))
      .sort((a, b) => {
        if (sortBy === 'date') return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        if (sortBy === 'sortOrder') return (a.sortOrder || 0) - (b.sortOrder || 0);
        return a.name.localeCompare(b.name);
      });
  };

  const everything = Object.values(categories).flat();
  const visibleParents = parentCategories.filter(p => filterParent === 'All' || filterParent === p);
  const totalCount = everything.length;
  const activeCount = everything.filter(cat => cat.isActive !== false).length;

  if (loading) {
    return (
      <div className="cm cm-loading">
        <div className="cm-spinner" />
        <p>Loading categories…</p>
      </div>
    );
  }

  return (
    <div className="cm">
      {/* Header */}
      <header className="cm-header">
        <div className="cm-title">
          <h1>Categories</h1>
          <p>Organise your products into parent categories and sub categories.</p>
        </div>
        <div className="cm-stats">
          <div className="cm-stat"><strong>{totalCount}</strong><span>Total</span></div>
          <div className="cm-stat"><strong>{activeCount}</strong><span>Active</span></div>
          <div className="cm-stat"><strong>{parentCategories.length}</strong><span>Parents</span></div>
        </div>
        <button
          className={`cm-btn ${showForm ? 'cm-btn-ghost' : 'cm-btn-primary'}`}
          onClick={() => (showForm ? resetForm() : openForm())}
        >
          {!showForm && <Icon name="plus" />}
          {showForm ? 'Close' : 'Add category'}
        </button>
      </header>

      {/* Alerts */}
      {error && (
        <div className="cm-alert error" role="alert">
          <Icon name="alert" /><span>{error}</span>
          <button onClick={() => setError('')} aria-label="Dismiss">×</button>
        </div>
      )}
      {success && (
        <div className="cm-alert" role="status">
          <Icon name="check" /><span>{success}</span>
          <button onClick={() => setSuccess('')} aria-label="Dismiss">×</button>
        </div>
      )}

      {/* Form */}
      {showForm && (
        <section className="cm-panel">
          <div className="cm-panel-head">
            <h2>{editingCategory ? 'Edit category' : 'New category'}</h2>
            <p>{editingCategory ? 'Update the details below.' : 'Fill in the details to add a category.'}</p>
          </div>

          {!editingCategory && (
            <>
              <div className="cm-segment" role="tablist">
                <button type="button" className={categoryType === 'subcategory' ? 'on' : ''}
                  onClick={() => setCategoryType('subcategory')}>Sub category</button>
                <button type="button" className={categoryType === 'parent' ? 'on' : ''}
                  onClick={() => { setCategoryType('parent'); setFormData({ ...formData, parentCategory: 'Men' }); }}>
                  Parent category
                </button>
              </div>
              <p className="cm-segment-hint">
                {categoryType === 'parent'
                  ? 'A main group such as Riding Gear or Jackets.'
                  : 'A category inside an existing parent, such as MX Pants or Racing Suits.'}
              </p>
            </>
          )}

          <form onSubmit={handleSubmit} className="cm-form">
            <div className="cm-grid">
              <div className="cm-field">
                <label htmlFor="cm-name">
                  {categoryType === 'parent' ? 'Parent category name' : 'Category name'} <span className="req">*</span>
                </label>
                <input
                  id="cm-name"
                  className="cm-input"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={categoryType === 'parent' ? 'e.g. Riding Gear' : 'e.g. T-Shirts'}
                  required
                />
              </div>

              {categoryType === 'subcategory' && (
                <div className="cm-field">
                  <label htmlFor="cm-parent">Parent category <span className="req">*</span></label>
                  <select
                    id="cm-parent"
                    className="cm-select"
                    value={formData.parentCategory}
                    onChange={(e) => setFormData({ ...formData, parentCategory: e.target.value })}
                    disabled={!!editingCategory}
                    required
                  >
                    {parentCategories.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  {editingCategory && <small>Parent can't be changed while editing.</small>}
                </div>
              )}

              <div className="cm-field">
                <label htmlFor="cm-order">Sort order</label>
                <input
                  id="cm-order"
                  className="cm-input"
                  type="number"
                  min="0"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData({ ...formData, sortOrder: e.target.value })}
                />
                <small>Lower numbers appear first.</small>
              </div>
            </div>

            <div className="cm-field">
              <label htmlFor="cm-desc">Description</label>
              <textarea
                id="cm-desc"
                className="cm-textarea"
                rows="3"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional"
              />
            </div>

            <label className="cm-check">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              />
              Active <small>Inactive categories are hidden from customers.</small>
            </label>

            <div className="cm-form-actions">
              <button type="button" className="cm-btn cm-btn-ghost" onClick={resetForm}>Cancel</button>
              <button type="submit" className="cm-btn cm-btn-primary">
                {editingCategory ? 'Save changes' : 'Create category'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Toolbar */}
      <div className="cm-toolbar">
        <div className="cm-filters">
          <div className="cm-search">
            <Icon name="search" />
            <input
              className="cm-input"
              type="text"
              placeholder="Search categories"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search categories"
            />
          </div>
          <select className="cm-select" value={filterParent} onChange={(e) => setFilterParent(e.target.value)} aria-label="Filter by parent">
            <option value="All">All parents</option>
            {parentCategories.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="cm-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort by">
            <option value="name">Sort: Name</option>
            <option value="date">Sort: Newest</option>
            <option value="sortOrder">Sort: Order</option>
          </select>
        </div>

        {bulkSelection.length > 0 && (
          <div className="cm-bulk">
            <span>{bulkSelection.length} selected</span>
            <button className="cm-btn cm-btn-sm cm-btn-ghost" onClick={() => handleBulkAction('activate')}>Activate</button>
            <button className="cm-btn cm-btn-sm cm-btn-ghost" onClick={() => handleBulkAction('deactivate')}>Deactivate</button>
            <button className="cm-btn cm-btn-sm cm-btn-primary" onClick={() => handleBulkAction('delete')}>Delete</button>
            <button className="cm-btn cm-btn-sm cm-btn-ghost" onClick={() => setBulkSelection([])}>Clear</button>
          </div>
        )}
      </div>

      {/* Category sections */}
      <div className="cm-sections">
        {visibleParents.length === 0 && (
          <div className="cm-section cm-empty">
            <h3>No parent categories</h3>
            <p>Create a parent category to start organising products.</p>
            <button className="cm-btn cm-btn-primary cm-btn-sm" onClick={() => { openForm(); setCategoryType('parent'); }}>
              <Icon name="plus" /> Add parent category
            </button>
          </div>
        )}

        {visibleParents.map(parent => {
          const list = getList(parent);
          const all = categories[parent] || [];
          const active = all.filter(c => c.isActive !== false).length;
          const allSelected = list.length > 0 && list.every(c => bulkSelection.includes(c._id));

          return (
            <section key={parent} className="cm-section">
              <div className="cm-section-head">
                <div className="cm-section-name">
                  <span className="cm-folder"><Icon name="folder" /></span>
                  <div>
                    <h2>{parent}</h2>
                    <p>{all.length} {all.length === 1 ? 'category' : 'categories'} · {active} active</p>
                  </div>
                </div>
                <div className="cm-section-actions">
                  {list.length > 0 && (
                    <label className="cm-check cm-select-all">
                      <input type="checkbox" checked={allSelected} onChange={() => toggleSelectAll(list)} />
                      Select all
                    </label>
                  )}
                  <button className="cm-btn cm-btn-sm cm-btn-ghost" onClick={() => openForm(parent)}>
                    <Icon name="plus" /> Add category
                  </button>
                  <button className="cm-btn cm-btn-sm cm-btn-ghost cm-btn-danger" onClick={() => handleDeleteParent(parent)}>
                    <Icon name="trash" /> Remove parent
                  </button>
                </div>
              </div>

              {list.length > 0 ? (
                <div className="cm-cards">
                  {list.map(category => {
                    const isActive = category.isActive !== false;
                    const selected = bulkSelection.includes(category._id);
                    return (
                      <article
                        key={category._id}
                        data-category-id={category._id}
                        className={`cm-card ${isActive ? '' : 'off'} ${selected ? 'selected' : ''}`}
                      >
                        <div className="cm-card-top">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => toggleSelect(category._id)}
                            aria-label={`Select ${category.name}`}
                          />
                          <button
                            className={`cm-switch ${isActive ? 'on' : ''}`}
                            onClick={() => toggleCategoryStatus(category)}
                            role="switch"
                            aria-checked={isActive}
                            title={isActive ? 'Click to deactivate' : 'Click to activate'}
                          >
                            {isActive ? 'Active' : 'Inactive'}<i />
                          </button>
                        </div>
                        <div className="cm-card-body">
                          <h3>{category.name}</h3>
                          <p>{category.description || 'No description'}</p>
                        </div>
                        <div className="cm-card-foot">
                          <span className="cm-pill">Order {category.sortOrder || 0}</span>
                          <div className="cm-row-actions">
                            <button className="cm-icon-btn" onClick={() => handleEdit(category)} title="Edit" aria-label={`Edit ${category.name}`}>
                              <Icon name="edit" />
                            </button>
                            <button className="cm-icon-btn danger" onClick={() => handleDeleteClick(category)} title="Delete" aria-label={`Delete ${category.name}`}>
                              <Icon name="trash" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="cm-empty">
                  <h3>{searchTerm ? 'No matching categories' : 'No categories yet'}</h3>
                  <p>{searchTerm ? `Nothing in ${parent} matches "${searchTerm}".` : `Add the first category to ${parent}.`}</p>
                  {!searchTerm && (
                    <button className="cm-btn cm-btn-dark cm-btn-sm" onClick={() => openForm(parent)}>
                      <Icon name="plus" /> Add category
                    </button>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryManagement;