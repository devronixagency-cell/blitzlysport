import React, { useEffect, useRef, useState } from "react";
import "./PayPalPayment.css";

const PayPalPayment = ({
  amount,
  currency = "USD",
  onSuccess,
  onError,
  onCancel,
  shippingInfo,
}) => {
  const paypalRef = useRef();
  const [sdkReady, setSdkReady] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID;

    // Remove any previously loaded PayPal script (e.g. from a cached sandbox session)
    const existingScript = document.querySelector(
      'script[src*="paypal.com/sdk/js"]',
    );
    if (existingScript) {
      document.body.removeChild(existingScript);
      delete window.paypal;
    }

    // Load PayPal SDK fresh with the current client ID
    const script = document.createElement("script");
    script.src = `https://www.paypal.com/sdk/js?client-id=${CLIENT_ID}&currency=${currency}`;
    script.async = true;
    script.onload = () => {
      setSdkReady(true);
    };
    script.onerror = () => {
      console.error("Failed to load PayPal SDK");
      onError && onError({ message: "Failed to load PayPal SDK" });
    };

    document.body.appendChild(script);

    return () => {
      // Cleanup: remove script when component unmounts
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, [currency, onError]);

  useEffect(() => {
    if (sdkReady && paypalRef.current && !paypalRef.current.hasChildNodes()) {
      window.paypal
        .Buttons({
          style: {
            layout: "vertical",
            color: "black",
            shape: "rect",
            label: "paypal",
            height: 50,
          },

          createOrder: (data, actions) => {
            setProcessing(true);
            return actions.order.create({
              purchase_units: [
                {
                  amount: {
                    currency_code: currency,
                    value: amount.toFixed(2),
                    breakdown: {
                      item_total: {
                        currency_code: currency,
                        value: amount.toFixed(2),
                      },
                    },
                  },
                  description: "Order from Your Store",
                  shipping: shippingInfo
                    ? {
                        name: {
                          full_name: `${shippingInfo.firstName} ${shippingInfo.lastName}`,
                        },
                        address: {
                          address_line_1: shippingInfo.address,
                          admin_area_2: shippingInfo.city,
                          admin_area_1: shippingInfo.state,
                          postal_code: shippingInfo.zipCode,
                          country_code:
                            shippingInfo.country === "United States"
                              ? "US"
                              : "US",
                        },
                      }
                    : undefined,
                },
              ],
              application_context: {
                shipping_preference: "SET_PROVIDED_ADDRESS",
              },
            });
          },

          onApprove: async (data, actions) => {
            try {
              const order = await actions.order.capture();
              console.log("✅ Payment captured successfully:", order);
              setProcessing(false);

              if (onSuccess) {
                onSuccess({
                  orderID: data.orderID,
                  payerID: order.payer.payer_id,
                  paymentID: order.purchase_units[0].payments.captures[0].id,
                  paymentSource: "paypal",
                  facilitatorAccessToken: data.facilitatorAccessToken,
                  paymentStatus: order.status,
                  details: order,
                });
              }
            } catch (error) {
              console.error("❌ Error capturing PayPal order:", error);
              setProcessing(false);
              if (onError) {
                onError(error);
              }
            }
          },

          onError: (err) => {
            console.error("PayPal error:", err);
            setProcessing(false);
            if (onError) {
              onError(err);
            }
          },

          onCancel: (data) => {
            console.log("PayPal payment cancelled:", data);
            setProcessing(false);
            if (onCancel) {
              onCancel(data);
            }
          },
        })
        .render(paypalRef.current);
    }
  }, [sdkReady, amount, currency, onSuccess, onError, onCancel, shippingInfo]);

  if (!sdkReady) {
    return (
      <div className="paypal-loading">
        <div className="loading-spinner"></div>
        <p>Loading PayPal...</p>
      </div>
    );
  }

  return (
    <div className="paypal-payment-wrapper">
      {processing && (
        <div className="paypal-processing-overlay">
          <div className="processing-content">
            <div className="loading-spinner"></div>
            <p>Processing your payment...</p>
          </div>
        </div>
      )}
      <div ref={paypalRef} className="paypal-button-container" />
    </div>
  );
};

export default PayPalPayment;
