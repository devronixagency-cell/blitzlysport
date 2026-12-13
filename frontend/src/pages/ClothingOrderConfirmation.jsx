// src/pages/ClothingOrderConfirmation.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const ClothingOrderConfirmation = () => {
  const { orderNumber } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrderDetails();
  }, [orderNumber]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/Clothingorders/order/${orderNumber}`);
      
      if (response.data.success) {
        setOrder(response.data.order);
      } else {
        setError('Order not found');
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
      setError('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <style>
          {`
            .confirm-order-loading-screen {
              min-height: 100vh;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              background: linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%);
              padding: 40px 20px;
            }

            .confirm-loading-spinner {
              width: 100px;
              height: 100px;
              position: relative;
              margin-bottom: 40px;
            }

            .confirm-spinner-ring {
              width: 100%;
              height: 100%;
              border: 4px solid #e5e7eb;
              border-top: 4px solid #000000;
              border-radius: 50%;
              animation: confirmSpinRotation 1s linear infinite;
            }

            .confirm-spinner-check {
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              font-size: 40px;
            }

            @keyframes confirmSpinRotation {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }

            .confirm-loading-screen h2 {
              font-size: 1.8rem;
              font-weight: 700;
              color: #000000;
              margin-bottom: 12px;
              text-align: center;
            }

            .confirm-loading-screen p {
              font-size: 1rem;
              color: #6b7280;
              text-align: center;
            }
          `}
        </style>
       
        <div className="confirm-order-loading-screen">
          <div className="confirm-loading-spinner">
            <div className="confirm-spinner-ring">
              <div className="confirm-spinner-check">✓</div>
            </div>
          </div>
          <h2>Processing your order...</h2>
          <p>Please wait while we confirm your purchase</p>
        </div>
      </>
    );
  }

  if (error || !order) {
    return (
      <>
        <style>
          {`
            .confirm-order-error-screen {
              min-height: 100vh;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              background: linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%);
              padding: 40px 20px;
              text-align: center;
            }

            .confirm-error-symbol {
              font-size: 80px;
              margin-bottom: 30px;
              animation: confirmErrorShake 0.5s ease;
            }

            @keyframes confirmErrorShake {
              0%, 100% { transform: translateX(0); }
              25% { transform: translateX(-10px); }
              75% { transform: translateX(10px); }
            }

            .confirm-error-screen h2 {
              font-size: 2rem;
              font-weight: 800;
              color: #000000;
              margin-bottom: 16px;
            }

            .confirm-error-screen p {
              font-size: 1.1rem;
              color: #6b7280;
              margin-bottom: 35px;
              max-width: 500px;
            }

            .confirm-error-action-btn {
              padding: 16px 40px;
              background: #000000;
              color: #ffffff;
              border: none;
              border-radius: 12px;
              font-size: 16px;
              font-weight: 600;
              cursor: pointer;
              transition: all 0.3s ease;
            }

            .confirm-error-action-btn:hover {
              background: #1a1a1a;
              transform: translateY(-2px);
              box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
            }
          `}
        </style>
      
        <div className="confirm-order-error-screen">
          <div className="confirm-error-symbol">❌</div>
          <h2>Order Not Found</h2>
          <p>{error || 'The order you are looking for could not be found.'}</p>
          <button onClick={() => navigate('/clothing-shop')} className="confirm-error-action-btn">
            Continue Shopping
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <style>
        {`
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }

          body {
            font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          }

          .confirm-order-main-wrapper {
            min-height: 100vh;
            background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
            padding: 60px 20px;
          }

          .confirm-order-content-card {
            max-width: 1000px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 24px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08);
            overflow: hidden;
            animation: confirmSlideUp 0.6s ease-out;
          }

          @keyframes confirmSlideUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .confirm-success-animation-box {
            background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
            padding: 60px 40px;
            text-align: center;
            position: relative;
            overflow: hidden;
          }

          .confirm-success-animation-box::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
            opacity: 0.5;
          }

          .confirm-checkmark-icon {
            width: 100px;
            height: 100px;
            background: #ffffff;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 30px;
            position: relative;
            z-index: 1;
            animation: confirmCheckmarkPop 0.5s ease-out 0.3s both;
          }

          @keyframes confirmCheckmarkPop {
            0% {
              transform: scale(0);
              opacity: 0;
            }
            50% {
              transform: scale(1.1);
            }
            100% {
              transform: scale(1);
              opacity: 1;
            }
          }

          .confirm-check-symbol {
            font-size: 50px;
            color: #16a34a;
          }

          .confirm-main-content-area {
            padding: 50px 40px;
          }

          .confirm-page-title {
            font-size: 2.5rem;
            font-weight: 900;
            color: #ffffff;
            margin-bottom: 15px;
            letter-spacing: -0.02em;
            position: relative;
            z-index: 1;
          }

          .confirm-page-subtitle {
            font-size: 1.1rem;
            color: rgba(255, 255, 255, 0.9);
            position: relative;
            z-index: 1;
          }

          .confirm-order-details-section {
            display: flex;
            flex-direction: column;
            gap: 35px;
          }

          .confirm-info-block {
            background: #f9fafb;
            border-radius: 16px;
            padding: 30px;
            border: 1px solid #e5e7eb;
          }

          .confirm-info-block h3 {
            font-size: 1.4rem;
            font-weight: 800;
            color: #000000;
            margin-bottom: 25px;
            display: flex;
            align-items: center;
            gap: 10px;
          }

          .confirm-info-block h3::before {
            content: '';
            width: 5px;
            height: 24px;
            background: #000000;
            border-radius: 3px;
          }

          .confirm-info-grid-layout {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
            gap: 20px;
          }

          .confirm-info-item-box {
            display: flex;
            flex-direction: column;
            gap: 8px;
          }

          .confirm-info-item-box label {
            font-size: 0.9rem;
            font-weight: 600;
            color: #6b7280;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }

          .confirm-info-item-box span {
            font-size: 1.05rem;
            font-weight: 600;
            color: #000000;
          }

          .confirm-order-id {
            font-family: 'Courier New', monospace;
            background: white;
            color: black;
            padding: 8px 14px;
            border-radius: 8px;
            display: inline-block;
            font-size: 1rem;
          }

          .confirm-status-paid,
          .confirm-status-pending {
            padding: 6px 14px;
            border-radius: 20px;
            display: inline-block;
            font-weight: 700;
            font-size: 0.95rem;
          }

          .confirm-status-paid {
            background: #d1fae5;
            color: #065f46;
          }

          .confirm-status-pending {
            background: #fef3c7;
            color: #92400e;
          }

          .confirm-order-total-amount {
            font-size: 1.4rem;
            font-weight: 900;
            color: #000000;
        }
         .confirm-items-list-container {
            display: flex;
            flex-direction: column;
            gap: 20px;
          }

          .confirm-single-item {
            display: flex;
            gap: 20px;
            background: #ffffff;
            padding: 20px;
            border-radius: 12px;
            border: 1px solid #e5e7eb;
            transition: all 0.3s ease;
          }

          .confirm-single-item:hover {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
            transform: translateY(-2px);
          }

          .confirm-item-image-box {
            width: 100px;
            height: 100px;
            flex-shrink: 0;
            border-radius: 10px;
            overflow: hidden;
            background: #f3f4f6;
          }

          .confirm-item-image-box img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .confirm-item-info {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 8px;
          }

          .confirm-item-info h4 {
            font-size: 1.1rem;
            font-weight: 700;
            color: #000000;
            margin-bottom: 5px;
          }

          .confirm-item-info p {
            font-size: 0.95rem;
            color: #6b7280;
            font-weight: 500;
          }

          .confirm-item-price-tag {
            font-size: 1.2rem;
            font-weight: 800;
            color: #000000;
            margin-top: auto;
          }

          .confirm-shipping-details {
            background: #ffffff;
            padding: 20px;
            border-radius: 12px;
            border: 1px solid #e5e7eb;
          }

          .confirm-shipping-details p {
            font-size: 1rem;
            color: #374151;
            line-height: 1.8;
            margin-bottom: 8px;
          }

          .confirm-shipping-details p:last-child {
            margin-bottom: 0;
          }

          .confirm-shipping-details strong {
            color: #000000;
            font-weight: 700;
          }

          .confirm-next-steps-section {
            background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%);
            border-radius: 16px;
            padding: 35px;
            border: 1px solid #e5e7eb;
          }

          .confirm-steps-timeline-container {
            display: flex;
            flex-direction: column;
            gap: 30px;
            margin-top: 25px;
          }

          .confirm-timeline-step {
            display: flex;
            gap: 20px;
            position: relative;
            padding-bottom: 30px;
          }

          .confirm-timeline-step:not(:last-child)::after {
            content: '';
            position: absolute;
            left: 20px;
            top: 50px;
            width: 2px;
            height: calc(100% - 20px);
            background: #e5e7eb;
          }

          .confirm-timeline-step.completed::after {
            background: #16a34a;
          }

          .confirm-timeline-step.active::after {
            background: linear-gradient(180deg, #16a34a 0%, #e5e7eb 100%);
          }

          .confirm-step-icon-box {
            width: 45px;
            height: 45px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            flex-shrink: 0;
            background: #e5e7eb;
            color: #6b7280;
            font-weight: bold;
            z-index: 1;
          }

          .confirm-timeline-step.completed .confirm-step-icon-box {
            background: #16a34a;
            color: #ffffff;
          }

          .confirm-timeline-step.active .confirm-step-icon-box {
            background: #000000;
            color: #ffffff;
            animation: confirmPulseAnimation 2s ease-in-out infinite;
          }

          @keyframes confirmPulseAnimation {
            0%, 100% {
              box-shadow: 0 0 0 0 rgba(0, 0, 0, 0.4);
            }
            50% {
              box-shadow: 0 0 0 10px rgba(0, 0, 0, 0);
            }
          }

          .confirm-step-content-box {
            flex: 1;
            padding-top: 5px;
          }

          .confirm-step-content-box h4 {
            font-size: 1.15rem;
            font-weight: 700;
            color: #000000;
            margin-bottom: 6px;
          }

          .confirm-step-content-box p {
            font-size: 0.95rem;
            color: #6b7280;
            line-height: 1.5;
          }

          .confirm-action-buttons {
            display: flex;
            gap: 20px;
            justify-content: center;
            margin-top: 45px;
            flex-wrap: wrap;
          }

          .confirm-primary-action-btn {
            padding: 18px 40px;
            background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
            color: #ffffff;
            border: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.3s ease;
            letter-spacing: 0.02em;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
          }

          .confirm-primary-action-btn:hover {
            background: linear-gradient(135deg, #1a1a1a 0%, #333333 100%);
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
          }

          .confirm-secondary-action-btn {
            padding: 18px 40px;
            background: #ffffff;
            color: #000000;
            border: 2px solid #000000;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.3s ease;
            letter-spacing: 0.02em;
          }

          .confirm-secondary-action-btn:hover {
            background: #000000;
            color: #ffffff;
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
          }

          .confirm-support-info-box {
            background: #f9fafb;
            padding: 25px;
            border-radius: 12px;
            text-align: center;
            margin-top: 40px;
            border: 1px solid #e5e7eb;
          }

          .confirm-support-info-box p {
            font-size: 1rem;
            color: #4b5563;
            line-height: 1.7;
          }

          .confirm-support-info-box a {
            color: #000000;
            font-weight: 700;
            text-decoration: none;
            transition: all 0.2s ease;
          }

          .confirm-support-info-box a:hover {
            text-decoration: underline;
            color: #1a1a1a;
          }

          @media (max-width: 768px) {
            .confirm-order-main-wrapper {
              padding: 40px 15px;
            }

            .confirm-order-content-card {
              border-radius: 20px;
            }

            .confirm-success-animation-box {
              padding: 45px 30px;
            }

            .confirm-checkmark-icon {
              width: 80px;
              height: 80px;
            }

            .confirm-check-symbol {
              font-size: 40px;
            }

            .confirm-page-title {
              font-size: 2rem;
            }

            .confirm-page-subtitle {
              font-size: 1rem;
            }

            .confirm-main-content-area {
              padding: 35px 25px;
            }

            .confirm-info-block {
              padding: 25px 20px;
            }

            .confirm-info-grid-layout {
              grid-template-columns: 1fr;
              gap: 18px;
            }

            .confirm-single-item {
              flex-direction: column;
              gap: 15px;
            }

            .confirm-item-image-box {
              width: 100%;
              height: 200px;
            }

            .confirm-action-buttons {
              flex-direction: column;
              gap: 15px;
            }

            .confirm-primary-action-btn,
            .confirm-secondary-action-btn {
              width: 100%;
              padding: 16px 30px;
            }

            .confirm-steps-timeline-container {
              gap: 25px;
            }
          }

          @media (max-width: 480px) {
            .confirm-success-animation-box {
              padding: 35px 20px;
            }

            .confirm-checkmark-icon {
              width: 70px;
              height: 70px;
            }

            .confirm-check-symbol {
              font-size: 35px;
            }

            .confirm-page-title {
              font-size: 1.75rem;
            }

            .confirm-main-content-area {
              padding: 30px 20px;
            }

            .confirm-info-block {
              padding: 20px 15px;
            }

            .confirm-info-block h3 {
              font-size: 1.2rem;
            }

            .confirm-next-steps-section {
              padding: 25px 20px;
            }

            .confirm-support-info-box {
              padding: 20px 15px;
            }

            .confirm-support-info-box p {
              font-size: 0.9rem;
            }
          }

          @media (max-width: 360px) {
            .confirm-order-main-wrapper {
              padding: 30px 10px;
            }

            .confirm-main-content-area {
              padding: 25px 15px;
            }
          }
        `}
      </style>
    
      <div className="confirm-order-main-wrapper">
        <div className="confirm-order-content-card">
          <div className="confirm-success-animation-box">
            <div className="confirm-checkmark-icon">
              <div className="confirm-check-symbol">✓</div>
            </div>
            <h1 className="confirm-page-title">Order Confirmed!</h1>
            <p className="confirm-page-subtitle">
              Thank you for your purchase. Your order has been successfully placed.
            </p>
          </div>

          <div className="confirm-main-content-area">
            <div className="confirm-order-details-section">
              <div className="confirm-info-block">
                <h3>Order Information</h3>
                <div className="confirm-info-grid-layout">
                  <div className="confirm-info-item-box">
                    <label>Order Number:</label>
                    <span className="confirm-order-id">{order.orderNumber}</span>
                  </div>
                  <div className="confirm-info-item-box">
                    <label>Date:</label>
                    <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="confirm-info-item-box">
                    <label>Payment Status:</label>
                    <span className={order.paymentStatus === 'paid' ? 'confirm-status-paid' : 'confirm-status-pending'}>
                      {order.paymentStatus === 'paid' ? '✅ Paid' : '⏳ Pending'}
                    </span>
                  </div>
                  <div className="confirm-info-item-box">
                    <label>Order Status:</label>
                    <span>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                  </div>
                  <div className="confirm-info-item-box">
                    <label>Total Amount:</label>
                    <span className="confirm-order-total-amount">$ {order.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="confirm-info-block">
                <h3>Order Items</h3>
                <div className="confirm-items-list-container">
                  {order.items.map((item, index) => (
                    <div key={index} className="confirm-single-item">
                      <div className="confirm-item-image-box">
                        <img 
                          src={
                            item.image?.startsWith('http') 
                              ? item.image 
                              : `${API_BASE_URL}/${item.image || 'placeholder-image.jpg'}`
                          }
                          alt={item.title}
                          onError={(e) => {
                            e.target.src = '/placeholder-image.jpg';
                          }}
                        />
                      </div>
                      <div className="confirm-item-info">
                        <h4>{item.title}</h4>
                        <p>Size: {item.size} | Color: {item.color}</p>
                        <p>Quantity: {item.quantity}</p>
                        <p className="confirm-item-price-tag">$ {item.total.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="confirm-info-block">
                <h3>Shipping Information</h3>
                <div className="confirm-shipping-details">
                  <p>Delivery details are securely stored with your order.</p>
                </div>
              </div>

              <div className="confirm-next-steps-section">
                <h3>What happens next?</h3>
                <div className="confirm-steps-timeline-container">
                  <div className="confirm-timeline-step completed">
                    <div className="confirm-step-icon-box">✓</div>
                    <div className="confirm-step-content-box">
                      <h4>Order Confirmed</h4>
                      <p>Your payment has been processed</p>
                    </div>
                  </div>
                  <div className="confirm-timeline-step active">
                    <div className="confirm-step-icon-box">📦</div>
                    <div className="confirm-step-content-box">
                      <h4>Preparing Your Order</h4>
                      <p>We're getting your items ready</p>
                    </div>
                  </div>
                  <div className="confirm-timeline-step">
                    <div className="confirm-step-icon-box">🚚</div>
                    <div className="confirm-step-content-box">
                      <h4>Shipped</h4>
                      <p>Your order is on its way</p>
                    </div>
                  </div>
                  <div className="confirm-timeline-step">
                    <div className="confirm-step-icon-box">📬</div>
                    <div className="confirm-step-content-box">
                      <h4>Delivered</h4>
                      <p>Enjoy your new items!</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="confirm-action-buttons">
              <button
                onClick={() => navigate('/clothing-user/orders')}
                className="confirm-primary-action-btn"
              >
                Track Your Order
              </button>
              <button
                onClick={() => navigate('/clothing-shop')}
                className="confirm-secondary-action-btn"
              >
                Continue Shopping
              </button>
            </div>

            <div className="confirm-support-info-box">
              <p>
                Need help? Contact our customer service team at{' '}
                <a href="mailto:support@fashionstore.com">support@fashionstore.com</a>
                {' '}or call <a href="tel:+1234567890">(123) 456-7890</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ClothingOrderConfirmation;