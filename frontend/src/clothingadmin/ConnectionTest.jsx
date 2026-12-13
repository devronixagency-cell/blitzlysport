import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const ConnectionTest = () => {
  const [status, setStatus] = useState({
    backend: 'checking',
    database: 'checking',
    signup: 'checking'
  });

  useEffect(() => {
    checkConnections();
  }, []);

  const checkConnections = async () => {
    // Test 1: Basic backend connection
    try {
      const response = await axios.get(`${API_BASE_URL}`);
      setStatus(prev => ({ ...prev, backend: 'connected' }));
    } catch (error) {
      setStatus(prev => ({ ...prev, backend: 'failed' }));
    }

    // Test 2: Signup endpoint
    try {
      await axios.post(`${API_BASE_URL}/api/admin/signup`, {});
    } catch (error) {
      if (error.response) {
        setStatus(prev => ({ ...prev, signup: 'available' }));
      } else {
        setStatus(prev => ({ ...prev, signup: 'unreachable' }));
      }
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'connected':
      case 'available':
        return 'green';
      case 'failed':
      case 'unreachable':
        return 'red';
      default:
        return 'orange';
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>Backend Connection Status</h2>
      
      <div style={{ marginTop: '20px' }}>
        <div style={{ marginBottom: '10px' }}>
          <strong>Backend Server:</strong>{' '}
          <span style={{ color: getStatusColor(status.backend) }}>
            {status.backend}
          </span>
        </div>
        
        <div style={{ marginBottom: '10px' }}>
          <strong>Signup Endpoint:</strong>{' '}
          <span style={{ color: getStatusColor(status.signup) }}>
            {status.signup}
          </span>
        </div>
      </div>

      <button 
        onClick={checkConnections}
        style={{
          marginTop: '20px',
          padding: '10px 20px',
          cursor: 'pointer'
        }}
      >
        Refresh Status
      </button>

      <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#f0f0f0', borderRadius: '5px' }}>
        <h3>Troubleshooting Steps:</h3>
        <ol>
          <li>Make sure your backend server is running in a separate terminal</li>
          <li>Check that it's running on port 5000</li>
          <li>Ensure no other application is using port 5000</li>
          <li>Try accessing http://localhost:5000 directly in your browser</li>
        </ol>
      </div>
    </div>
  );
};

export default ConnectionTest;
