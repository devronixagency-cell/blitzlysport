import React, { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const TestBackend = () => {
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    setStatus('');

    try {
      // Test base endpoint
      const response = await axios.get(`${API_BASE_URL}`);
      setStatus(`✅ Backend is running: ${response.data.message}`);
    } catch (error) {
      setStatus(`❌ Backend connection failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testSignupEndpoint = async () => {
    setLoading(true);
    setStatus('');

    try {
      // Test signup endpoint with invalid data to see if it responds
      const response = await axios.post(`${API_BASE_URL}/api/admin/signup`, {});
    } catch (error) {
      if (error.response) {
        setStatus(`✅ Signup endpoint is accessible. Status: ${error.response.status}`);
      } else {
        setStatus(`❌ Cannot reach signup endpoint: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>Backend Connection Test</h2>
      
      <div style={{ marginTop: '20px' }}>
        <button 
          onClick={testConnection}
          disabled={loading}
          style={{ 
            padding: '10px 20px', 
            marginRight: '10px',
            cursor: loading ? 'not-allowed' : 'pointer' 
          }}
        >
          Test Backend Connection
        </button>
        
        <button 
          onClick={testSignupEndpoint}
          disabled={loading}
          style={{ 
            padding: '10px 20px',
            cursor: loading ? 'not-allowed' : 'pointer' 
          }}
        >
          Test Signup Endpoint
        </button>
      </div>
      
      {status && (
        <div style={{ 
          marginTop: '20px', 
          padding: '15px', 
          backgroundColor: status.includes('✅') ? '#d4edda' : '#f8d7da',
          color: status.includes('✅') ? '#155724' : '#721c24',
          borderRadius: '4px'
        }}>
          {status}
        </div>
      )}
    </div>
  );
};

export default TestBackend;
