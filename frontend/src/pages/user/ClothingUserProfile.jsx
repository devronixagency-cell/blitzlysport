// src/pages/user/UserProfile.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/ClothingAuthContext';
import Navbar from '../../components/Navbar';
import axios from 'axios';
import '../../styles/user/UserProfile.css';

// Fixed environment variable for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const ClothingUserProfile = () => {
  const [activeTab, setActiveTab] = useState('personal');
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    preferences: {
      newsletter: true,
      promotions: true,
      orderUpdates: true
    }
  });
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState('');
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [addressFormData, setAddressFormData] = useState({
    type: 'home',
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    phone: '',
    isDefault: false
  });

  const { user, updateUser } = useAuth();

  useEffect(() => {
    fetchProfileData();
    fetchAddresses();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/Clothinguser/profile`);
      
      if (response.data.success) {
        const userData = response.data.data;
        setProfileData({
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          email: userData.email || '',
          phone: userData.phone || '',
          dateOfBirth: userData.dateOfBirth ? userData.dateOfBirth.split('T')[0] : '',
          gender: userData.gender || '',
          preferences: userData.preferences || {
            newsletter: true,
            promotions: true,
            orderUpdates: true
          }
        });
        
        if (userData.profilePicture) {
          setProfilePicturePreview(`${API_BASE_URL}/${userData.profilePicture}`);
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const fetchAddresses = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/Clothinguser/addresses`);
      
      if (response.data.success) {
        setAddresses(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('preferences.')) {
      const prefKey = name.split('.')[1];
      setProfileData(prev => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          [prefKey]: checked
        }
      }));
    } else {
      setProfileData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const response = await axios.put(`${API_BASE_URL}/api/Clothinguser/profile`, profileData);
      
      if (response.data.success) {
        setSuccess('Profile updated successfully!');
        updateUser(response.data.data);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setError(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Profile picture must be less than 5MB');
        return;
      }
      
      setProfilePicture(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicturePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfilePictureUpload = async () => {
    if (!profilePicture) return;

    try {
      setUploadingPicture(true);
      setError('');
      setSuccess('');

      const formData = new FormData();
      formData.append('profilePicture', profilePicture);

      const response = await axios.post(`${API_BASE_URL}/api/user/profile-picture`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        setSuccess('Profile picture updated successfully!');
        updateUser({ profilePicture: response.data.data.profilePicture });
        setProfilePicture(null);
      }
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      setError(error.response?.data?.message || 'Failed to upload profile picture');
    } finally {
      setUploadingPicture(false);
    }
  };

  const handleAddressFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setAddressFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      if (editingAddress) {
        const response = await axios.put(`${API_BASE_URL}/api/user/addresses/${editingAddress._id}`, addressFormData);
        
        if (response.data.success) {
          setSuccess('Address updated successfully!');
          fetchAddresses();
          resetAddressForm();
        }
      } else {
        const response = await axios.post(`${API_BASE_URL}/api/user/addresses`, addressFormData);
        
        if (response.data.success) {
          setSuccess('Address added successfully!');
          fetchAddresses();
          resetAddressForm();
        }
      }
    } catch (error) {
      console.error('Error saving address:', error);
      setError(error.response?.data?.message || 'Failed to save address');
    } finally {
      setSaving(false);
    }
  };

  const handleAddressEdit = (address) => {
    setEditingAddress(address);
    setAddressFormData({
      type: address.type,
      firstName: address.firstName,
      lastName: address.lastName,
      address: address.address,
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      country: address.country,
      phone: address.phone,
      isDefault: address.isDefault
    });
    setShowAddressForm(true);
  };

  const handleAddressDelete = async (addressId) => {
    if (!window.confirm('Are you sure you want to delete this address?')) return;

    try {
      const response = await axios.delete(`${API_BASE_URL}/api/user/addresses/${addressId}`);
      
      if (response.data.success) {
        setSuccess('Address deleted successfully!');
        fetchAddresses();
      }
    } catch (error) {
      console.error('Error deleting address:', error);
      setError(error.response?.data?.message || 'Failed to delete address');
    }
  };

  const resetAddressForm = () => {
    setShowAddressForm(false);
    setEditingAddress(null);
    setAddressFormData({
      type: 'home',
      firstName: '',
      lastName: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'United States',
      phone: '',
      isDefault: false
    });
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const response = await axios.put(`${API_BASE_URL}/api/user/change-password`, passwordData);
      
      if (response.data.success) {
        setSuccess('Password changed successfully!');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setShowPasswordForm(false);
      }
    } catch (error) {
      console.error('Error changing password:', error);
      setError(error.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="profile-container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading profile...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="profile-container">
        <div className="profile-wrapper">
          {/* Header */}
          <div className="profile-header">
            <div className="header-content">
              <div className="profile-avatar-section">
                <div className="profile-avatar-large">
                  {profilePicturePreview ? (
                    <img src={profilePicturePreview} alt="Profile" />
                  ) : (
                    <div className="avatar-placeholder-large">
                      {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                    </div>
                  )}
                  <div className="avatar-upload-overlay">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePictureChange}
                      className="avatar-input"
                      id="avatar-upload"
                    />
                    <label htmlFor="avatar-upload" className="avatar-upload-btn">
                      📷 Change Photo
                    </label>
                  </div>
                </div>
                {profilePicture && (
                  <button
                    onClick={handleProfilePictureUpload}
                    disabled={uploadingPicture}
                    className="upload-btn"
                  >
                    {uploadingPicture ? 'Uploading...' : 'Save Photo'}
                  </button>
                )}
              </div>
              <div className="profile-info">
                <h1>{user?.firstName} {user?.lastName}</h1>
                <p>{user?.email}</p>
                <span className="member-since">
                  Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* Alerts */}
          {error && (
            <div className="alert alert-error">
              <span className="alert-icon">⚠️</span>
              {error}
              <button onClick={() => setError('')} className="alert-close">×</button>
            </div>
          )}
          {success && (
            <div className="alert alert-success">
              <span className="alert-icon">✅</span>
              {success}
              <button onClick={() => setSuccess('')} className="alert-close">×</button>
            </div>
          )}

          {/* Tabs */}
          <div className="profile-tabs">
            <button
              className={`tab-btn ${activeTab === 'personal' ? 'active' : ''}`}
              onClick={() => setActiveTab('personal')}
            >
              👤 Personal Info
            </button>
            <button
              className={`tab-btn ${activeTab === 'addresses' ? 'active' : ''}`}
              onClick={() => setActiveTab('addresses')}
            >
              📍 Addresses
            </button>
            <button
              className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              🔒 Security
            </button>
            <button
              className={`tab-btn ${activeTab === 'preferences' ? 'active' : ''}`}
              onClick={() => setActiveTab('preferences')}
            >
              ⚙️ Preferences
            </button>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {activeTab === 'personal' && (
              <div className="profile-section">
                <h2>Personal Information</h2>
                <form onSubmit={handleProfileSubmit} className="profile-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>First Name</label>
                      <input
                        type="text"
                        name="firstName"
                        value={profileData.firstName}
                        onChange={handleProfileChange}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label>Last Name</label>
                      <input
                        type="text"
                        name="lastName"
                        value={profileData.lastName}
                        onChange={handleProfileChange}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Email Address</label>
                      <input
                        type="email"
                        name="email"
                        value={profileData.email}
                        disabled
                        className="form-input disabled"
                      />
                      <small className="form-help">Email cannot be changed</small>
                    </div>
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        value={profileData.phone}
                        onChange={handleProfileChange}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Date of Birth</label>
                      <input
                        type="date"
                        name="dateOfBirth"
                        value={profileData.dateOfBirth}
                        onChange={handleProfileChange}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label>Gender</label>
                      <select
                        name="gender"
                        value={profileData.gender}
                        onChange={handleProfileChange}
                        className="form-input"
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-actions">
                    <button
                      type="submit"
                      disabled={saving}
                      className="btn btn-primary"
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="profile-section">
                <div className="section-header">
                  <h2>Saved Addresses</h2>
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="btn btn-primary"
                  >
                    + Add New Address
                  </button>
                </div>

                {showAddressForm && (
                  <div className="address-form-overlay">
                    <div className="address-form-modal">
                      <div className="modal-header">
                        <h3>{editingAddress ? 'Edit Address' : 'Add New Address'}</h3>
                        <button onClick={resetAddressForm} className="modal-close">×</button>
                      </div>
                      <form onSubmit={handleAddressSubmit} className="address-form">
                        <div className="form-row">
                          <div className="form-group">
                            <label>Address Type</label>
                            <select
                              name="type"
                              value={addressFormData.type}
                              onChange={handleAddressFormChange}
                              className="form-input"
                            >
                              <option value="home">🏠 Home</option>
                              <option value="work">🏢 Work</option>
                              <option value="other">📍 Other</option>
                            </select>
                          </div>
                          <div className="form-group">
                            <label className="checkbox-label">
                              <input
                                type="checkbox"
                                name="isDefault"
                                checked={addressFormData.isDefault}
                                onChange={handleAddressFormChange}
                              />
                              Set as default address
                            </label>
                          </div>
                        </div>

                        <div className="form-row">
                          <div className="form-group">
                            <label>First Name</label>
                            <input
                              type="text"
                              name="firstName"
                              value={addressFormData.firstName}
                              onChange={handleAddressFormChange}
                              className="form-input"
                              required
                            />
                          </div>
                          <div className="form-group">
                            <label>Last Name</label>
                            <input
                              type="text"
                              name="lastName"
                              value={addressFormData.lastName}
                              onChange={handleAddressFormChange}
                              className="form-input"
                              required
                            />
                          </div>
                        </div>

                        <div className="form-group">
                          <label>Street Address</label>
                          <input
                            type="text"
                            name="address"
                            value={addressFormData.address}
                            onChange={handleAddressFormChange}
                            className="form-input"
                            required
                          />
                        </div>

                        <div className="form-row">
                          <div className="form-group">
                            <label>City</label>
                            <input
                              type="text"
                              name="city"
                              value={addressFormData.city}
                              onChange={handleAddressFormChange}
                              className="form-input"
                              required
                            />
                          </div>
                          <div className="form-group">
                            <label>State</label>
                            <input
                              type="text"
                              name="state"
                              value={addressFormData.state}
                              onChange={handleAddressFormChange}
                              className="form-input"
                              required
                            />
                          </div>
                          <div className="form-group">
                            <label>ZIP Code</label>
                            <input
                              type="text"
                              name="zipCode"
                              value={addressFormData.zipCode}
                              onChange={handleAddressFormChange}
                              className="form-input"
                              required
                            />
                          </div>
                        </div>

                        <div className="form-row">
                          <div className="form-group">
                            <label>Country</label>
                            <select
                              name="country"
                              value={addressFormData.country}
                              onChange={handleAddressFormChange}
                              className="form-input"
                            >
                              <option value="United States">United States</option>
                              <option value="Canada">Canada</option>
                              <option value="Mexico">Mexico</option>
                            </select>
                          </div>
                          <div className="form-group">
                            <label>Phone Number</label>
                            <input
                              type="tel"
                              name="phone"
                              value={addressFormData.phone}
                              onChange={handleAddressFormChange}
                              className="form-input"
                              required
                            />
                          </div>
                        </div>

                        <div className="form-actions">
                          <button
                            type="submit"
                            disabled={saving}
                            className="btn btn-primary"
                          >
                            {saving ? 'Saving...' : (editingAddress ? 'Update Address' : 'Add Address')}
                          </button>
                          <button
                            type="button"
                            onClick={resetAddressForm}
                            className="btn btn-secondary"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                <div className="addresses-grid">
                  {addresses.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">📍</div>
                      <h3>No addresses saved</h3>
                      <p>Add your first address to make checkout faster</p>
                    </div>
                  ) : (
                    addresses.map((address) => (
                      <div key={address._id} className="address-card">
                        <div className="address-header">
                          <div className="address-type">
                            {address.type === 'home' && '🏠'}
                            {address.type === 'work' && '🏢'}
                            {address.type === 'other' && '📍'}
                            <span>{address.type.charAt(0).toUpperCase() + address.type.slice(1)}</span>
                          </div>
                          {address.isDefault && (
                            <span className="default-badge">Default</span>
                          )}
                        </div>
                        <div className="address-content">
                          <p><strong>{address.firstName} {address.lastName}</strong></p>
                          <p>{address.address}</p>
                          <p>{address.city}, {address.state} {address.zipCode}</p>
                          <p>{address.country}</p>
                          <p>{address.phone}</p>
                        </div>
                        <div className="address-actions">
                          <button
                            onClick={() => handleAddressEdit(address)}
                            className="btn btn-small btn-secondary"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleAddressDelete(address._id)}
                            className="btn btn-small btn-danger"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="profile-section">
                <h2>Security Settings</h2>
                <div className="security-options">
                  <div className="security-item">
                    <div className="security-info">
                      <h3>Password</h3>
                      <p>Last changed: Never</p>
                    </div>
                    <button
                      onClick={() => setShowPasswordForm(!showPasswordForm)}
                      className="btn btn-secondary"
                    >
                      Change Password
                    </button>
                  </div>

                  {showPasswordForm && (
                    <form onSubmit={handlePasswordSubmit} className="password-form">
                      <div className="form-group">
                        <label>Current Password</label>
                        <input
                          type="password"
                          name="currentPassword"
                          value={passwordData.currentPassword}
                          onChange={handlePasswordChange}
                          className="form-input"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>New Password</label>
                        <input
                          type="password"
                          name="newPassword"
                          value={passwordData.newPassword}
                          onChange={handlePasswordChange}
                          className="form-input"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Confirm New Password</label>
                        <input
                          type="password"
                          name="confirmPassword"
                          value={passwordData.confirmPassword}
                          onChange={handlePasswordChange}
                          className="form-input"
                          required
                        />
                      </div>
                      <div className="form-actions">
                        <button
                          type="submit"
                          disabled={saving}
                          className="btn btn-primary"
                        >
                          {saving ? 'Changing...' : 'Change Password'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowPasswordForm(false)}
                          className="btn btn-secondary"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="security-item">
                    <div className="security-info">
                      <h3>Two-Factor Authentication</h3>
                      <p>Add an extra layer of security to your account</p>
                    </div>
                    <button className="btn btn-secondary" disabled>
                      Enable 2FA (Coming Soon)
                    </button>
                  </div>

                  <div className="security-item">
                    <div className="security-info">
                      <h3>Login Sessions</h3>
                      <p>Manage your active login sessions</p>
                    </div>
                    <button className="btn btn-secondary" disabled>
                      View Sessions (Coming Soon)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'preferences' && (
              <div className="profile-section">
                <h2>Communication Preferences</h2>
                <form onSubmit={handleProfileSubmit} className="preferences-form">
                  <div className="preference-item">
                    <label className="preference-label">
                      <input
                        type="checkbox"
                        name="preferences.newsletter"
                        checked={profileData.preferences.newsletter}
                        onChange={handleProfileChange}
                      />
                      <div className="preference-info">
                        <h3>📧 Newsletter</h3>
                        <p>Receive our weekly newsletter with new arrivals and exclusive offers</p>
                      </div>
                    </label>
                  </div>

                  <div className="preference-item">
                    <label className="preference-label">
                      <input
                        type="checkbox"
                        name="preferences.promotions"
                        checked={profileData.preferences.promotions}
                        onChange={handleProfileChange}
                      />
                      <div className="preference-info">
                        <h3>🎁 Promotional Emails</h3>
                        <p>Get notified about sales, discounts, and special promotions</p>
                      </div>
                    </label>
                  </div>

                  <div className="preference-item">
                    <label className="preference-label">
                      <input
                        type="checkbox"
                        name="preferences.orderUpdates"
                        checked={profileData.preferences.orderUpdates}
                        onChange={handleProfileChange}
                      />
                      <div className="preference-info">
                        <h3>📦 Order Updates</h3>
                        <p>Receive important updates about your orders and shipments</p>
                      </div>
                    </label>
                  </div>

                  <div className="form-actions">
                    <button
                      type="submit"
                      disabled={saving}
                      className="btn btn-primary"
                    >
                      {saving ? 'Saving...' : 'Save Preferences'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ClothingUserProfile;
