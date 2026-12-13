import React, { useState, useEffect } from 'react';
import {
  useStripe,
  useElements,
  CardElement
} from '@stripe/react-stripe-js';
import './PaymentForm.css';

const PaymentForm = ({ clientSecret, onPaymentSuccess, onPaymentError, loading, setLoading }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    console.log('=== PaymentForm Debug ===');
    console.log('Stripe:', stripe);
    console.log('Elements:', elements);
    console.log('Client Secret:', clientSecret);
    console.log('========================');
  }, [stripe, elements, clientSecret]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      setError('Stripe has not loaded yet. Please wait and try again.');
      return;
    }

    if (!clientSecret) {
      setError('Payment setup is incomplete. Please refresh the page.');
      return;
    }

    const card = elements.getElement(CardElement);

    if (!card) {
      setError('Card element not found. Please refresh the page.');
      return;
    }

    setLoading(true);
    setProcessing(true);
    setError(null);

    try {
      console.log('Attempting payment confirmation...');
      
      const { error: confirmError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: card,
        }
      });

      if (confirmError) {
        console.error('Payment confirmation error:', confirmError);
        setError(confirmError.message);
        onPaymentError(confirmError.message);
      } else {
        console.log('Payment successful:', paymentIntent);
        onPaymentSuccess(paymentIntent.id);
      }
    } catch (err) {
      console.error('Payment error:', err);
      setError('An unexpected error occurred. Please try again.');
      onPaymentError('An unexpected error occurred');
    } finally {
      setLoading(false);
      setProcessing(false);
    }
  };

  const handleCardChange = (event) => {
    console.log('Card change event:', event);
    if (event.error) {
      setError(event.error.message);
    } else {
      setError(null);
    }
  };

  const cardStyle = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
        '::placeholder': {
          color: '#aab7c4',
        },
      },
      invalid: {
        color: '#9e2146',
      },
    },
  };

  // Show loading state while Stripe is initializing
  if (!stripe || !elements) {
    return (
      <div className="payment-form-container">
        <div className="payment-loading">
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
          <p>Initializing secure payment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-form-container">
      <div className="payment-header">
        <h3>💳 Payment Details</h3>
        <p>Enter your card information to complete your purchase</p>
      </div>

      <form onSubmit={handleSubmit} className="payment-form">
        <div className="card-section">
          <div className="payment-form-group">
            <label>Card Information</label>
            <div className="card-input-wrapper">
              <CardElement
                options={cardStyle}
                onChange={handleCardChange}
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="payment-error">
            <svg className="error-icon" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
            </svg>
            {error}
          </div>
        )}

        <div className="payment-security">
          <div className="security-info">
            <svg className="security-icon" viewBox="0 0 24 24">
              <path d="M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1M12,7C13.4,7 14.8,8.6 14.8,10V11H16V18H8V11H9.2V10C9.2,8.6 10.6,7 12,7M12,8.2C11.2,8.2 10.4,8.7 10.4,10V11H13.6V10C13.6,8.7 12.8,8.2 12,8.2Z"/>
            </svg>
            <span>Your payment information is secure and encrypted</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={!stripe || loading || processing}
          className="payment-submit-btn"
        >
          {processing ? (
            <div className="loading-spinner">
              <div className="spinner"></div>
              Processing Payment...
            </div>
          ) : loading ? (
            <div className="loading-spinner">
              <div className="spinner"></div>
              Completing Order...
            </div>
          ) : (
            <>
              <svg className="payment-icon" viewBox="0 0 24 24">
                <path d="M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M11,16.5L18,9.5L16.59,8.09L11,13.67L7.91,10.59L6.5,12L11,16.5Z"/>
              </svg>
              Complete Payment
            </>
          )}
        </button>

        <div className="test-cards">
          <h4>Test Cards</h4>
          <div className="test-card-list">
            <div className="test-card">
              <strong>Success:</strong> 4242 4242 4242 4242
            </div>
            <div className="test-card">
              <strong>Decline:</strong> 4000 0000 0000 0002
            </div>
            <div className="test-card">
              <strong>Requires Auth:</strong> 4000 0000 0000 3220
            </div>
          </div>
          <p className="test-info">
            Use any future date for expiry and any 3-digit CVC
          </p>
        </div>
      </form>
    </div>
  );
};

export default PaymentForm;
