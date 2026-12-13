import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import Footer from "../components/Footer";
import { useCart } from "../context/CartContext";
import { getProductImageUrl, WHATSAPP_BUSINESS_NUMBER } from "../utils/whatsappOrder";
import "./ContactUs.css";
import "sweetalert2/dist/sweetalert2.min.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";
const CONTACT_EMAIL = "info@blitzlysports.com";
const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;
const swalActionStyles = {
  buttonsStyling: false,
  customClass: {
    actions: "blitz-contact-swal-actions",
    confirmButton: "blitz-contact-swal-confirm",
    cancelButton: "blitz-contact-swal-cancel",
  },
};
const DEFAULT_PRODUCT_CATEGORIES = [
  "Sportswear / teamwear",
  "Fitness / activewear",
  "Casual apparel",
  "Accessories",
  "Other",
];

const getProductCategory = (item) => {
  const product = item?.product || {};
  const category = product.category;

  if (category && typeof category === "object") {
    return category.name || product.productCategory || product.parentCategory || "Other";
  }

  return product.productCategory || product.parentCategory || category || "Other";
};

const ContactUs = () => {
  const { cart, removeFromCart } = useCart();
  const formRef = useRef(null);
  const cartItems = useMemo(() => cart?.items || [], [cart?.items]);
  const cartCategories = useMemo(
    () => [...new Set(cartItems.map(getProductCategory).filter(Boolean))],
    [cartItems],
  );
  const categoryOptions = useMemo(
    () => [...new Set([...cartCategories, ...DEFAULT_PRODUCT_CATEGORIES])],
    [cartCategories],
  );
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    category: "",
    quantity: "",
    details: "",
  });
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [followUpLink, setFollowUpLink] = useState("");
  const [removingItemId, setRemovingItemId] = useState("");

  useEffect(() => {
    setFormData((current) => ({
      ...current,
      category:
        cartCategories.length === 1
          ? cartCategories[0]
          : cartCategories.length > 1
            ? "Multiple categories"
            : "",
    }));
  }, [cartCategories]);

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    const totalSize = selectedFiles.reduce((sum, file) => sum + file.size, 0);

    if (totalSize > MAX_UPLOAD_SIZE) {
      setFiles([]);
      setFileError("Please select files totaling no more than 10 MB.");
      event.target.value = "";
      return;
    }

    setFiles(selectedFiles);
    setFileError("");
  };

  const handleRemoveProduct = async (item) => {
    if (!item?._id) return;

    const confirmation = await Swal.fire({
      icon: "warning",
      title: "Remove this product?",
      text: item.product?.title || "This product will be removed from your inquiry.",
      showCancelButton: true,
      confirmButtonText: "Remove",
      cancelButtonText: "Keep it",
      ...swalActionStyles,
    });

    if (!confirmation.isConfirmed) return;

    setRemovingItemId(item._id);
    try {
      const result = await removeFromCart(item._id);
      if (!result.success) {
        await Swal.fire({
          icon: "error",
          title: "Unable to remove product",
          text: result.message || "Please try again.",
          ...swalActionStyles,
        });
        return;
      }

      await Swal.fire({
        icon: "success",
        title: "Product removed",
        confirmButtonText: "Done",
        ...swalActionStyles,
      });
    } catch (error) {
      console.error("Could not remove inquiry product:", error);
      await Swal.fire({
        icon: "error",
        title: "Unable to remove product",
        text: "Please try again.",
        ...swalActionStyles,
      });
    } finally {
      setRemovingItemId("");
    }
  };

  const sendInquiry = async (channel) => {
    if (!formRef.current?.reportValidity()) return;

    const whatsappWindow =
      channel === "whatsapp" ? window.open("", "_blank") : null;
    if (whatsappWindow) whatsappWindow.opener = null;

    const products = cartItems.map((item) => {
      const product = item.product || {};
      return {
        productId: product._id || "",
        title: product.title || "Product",
        category: getProductCategory(item),
        imageUrl: getProductImageUrl(item) || "",
        sku: product.sku || "",
        quantity: item.quantity || 1,
        size: item.size || "",
        color: item.color || "",
      };
    });
    const productsMessage = cartItems.length
      ? cartItems
          .map((item) => {
            const product = item.product || {};
            return [
              `- ${product.title || "Product"}`,
              `  Category: ${getProductCategory(item)}`,
              `  Quantity: ${item.quantity || 1}`,
              `  SKU: ${product.sku || "Not provided"}`,
              `  Size: ${item.size || "Not specified"}`,
              `  Color: ${item.color || "Not specified"}`,
              `  Image: ${getProductImageUrl(item) || "Not available"}`,
            ].join("\n");
          })
          .join("\n")
      : "No products in cart.";
    const message = [
      `Name / Brand: ${formData.name}`,
      `Email: ${formData.email}`,
      `WhatsApp / Phone: ${formData.phone}`,
      `Product category: ${formData.category}`,
      `Target quantity: ${formData.quantity || "Not specified"}`,
      `Project details: ${formData.details || "Not specified"}`,
      "",
      "Products in cart:",
      productsMessage,
      `Selected files: ${files.length ? files.map((file) => file.name).join(", ") : "None"}`,
      "",
      "I will attach any selected files before sending.",
    ].join("\n");

    const payload = new FormData();
    Object.entries(formData).forEach(([key, value]) => payload.append(key, value));
    payload.append("products", JSON.stringify(products));
    files.forEach((file) => payload.append("attachments", file));

    setIsSubmitting(true);
    setSubmissionError("");
    setFollowUpLink("");

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/contact-inquiries`,
        payload,
      );

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Unable to submit your inquiry.");
      }

      setSubmitted(true);
      await Swal.fire({
        icon: "success",
        title: "Inquiry submitted!",
        text: "Your details and products have been sent to the Blitzly team.",
        ...swalActionStyles,
      });

      if (channel === "email") {
        const subject = encodeURIComponent(`Custom product inquiry - ${formData.name}`);
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(message)}`;
      } else {
        const whatsappUrl = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(message)}`;
        if (whatsappWindow && !whatsappWindow.closed) {
          whatsappWindow.location.href = whatsappUrl;
        } else {
          setFollowUpLink(whatsappUrl);
        }
      }
    } catch (error) {
      if (whatsappWindow && !whatsappWindow.closed) whatsappWindow.close();
      console.error("Contact inquiry submission failed:", error);
      const errorMessage =
        error.response?.data?.message ||
          error.message ||
          "Unable to submit your inquiry. Please try again.";
      setSubmissionError(errorMessage);
      await Swal.fire({
        icon: "error",
        title: "Inquiry not submitted",
        text: errorMessage,
        ...swalActionStyles,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="blitz-contact-page">
      <section className="blitz-contact-card" aria-label="Contact Blitzly Sports">
        <aside className="blitz-contact-sidebar">
          <div>
            <span className="blitz-contact-pill blitz-contact-pill-dark">
              <span className="blitz-contact-dot" />
              01 / GET IN TOUCH
            </span>
            <h1 className="blitz-contact-title">
              Let&apos;s Talk
              <span>Business.</span>
            </h1>
            <p className="blitz-contact-intro">
              Have a product idea or manufacturing requirement? Connect with our
              team to discuss your project.
            </p>

            <div className="blitz-contact-details">
              <div className="blitz-contact-detail">
                <span className="blitz-contact-index">01</span>
                <div>
                  <span className="blitz-contact-detail-label">Our location</span>
                  <p>
                    Eiman Abad Road, Habib Pura, Sialkot,
                    <br />
                    Punjab 51310 - Pakistan
                  </p>
                </div>
              </div>
              <div className="blitz-contact-detail">
                <span className="blitz-contact-index">02</span>
                <div>
                  <span className="blitz-contact-detail-label">Official email</span>
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </div>
              </div>
              <div className="blitz-contact-detail">
                <span className="blitz-contact-index">03</span>
                <div>
                  <span className="blitz-contact-detail-label">WhatsApp / Phone</span>
                  <a href="tel:+923020722000">+92 302 0722000</a>
                </div>
              </div>
              <div className="blitz-contact-detail">
                <span className="blitz-contact-index">04</span>
                <div>
                  <span className="blitz-contact-detail-label">Factory hours</span>
                  <p>Mon – Sat: 9:00 AM – 6:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          <div className="blitz-contact-sidebar-footer">
            <span>BLITZLY SPORTS</span>
            <span>MANUFACTURING / WORLDWIDE</span>
          </div>
        </aside>

        <div className="blitz-contact-form-panel">
          <div className="blitz-contact-form-topline">
            <span className="blitz-contact-pill blitz-contact-pill-light">
              <span className="blitz-contact-dot" />
              02 / PROJECT INQUIRY
            </span>
            <span className="blitz-contact-status">
              <span className="blitz-contact-status-dot" />
              MADE TO YOUR BRIEF
            </span>
          </div>

          <h2 className="blitz-contact-form-title">
            Instant Custom
            <span>Inquiry.</span>
          </h2>
          <p className="blitz-contact-description">
            Share your product brief, artwork, or technical pack. Our team will
            follow up about your requirements.
          </p>

          {cartItems.length > 0 && (
            <section className="blitz-contact-cart" aria-label="Products in your cart">
              <div className="blitz-contact-cart-heading">
                <span>Your cart selection</span>
                <span>{cartItems.length} ITEM{cartItems.length === 1 ? "" : "S"}</span>
              </div>
              <div className="blitz-contact-cart-items">
                {cartItems.map((item) => {
                  const product = item.product || {};
                  const imageUrl = getProductImageUrl(item);

                  return (
                    <article
                      className="blitz-contact-cart-item"
                      key={item._id || `${product._id}-${item.size}-${item.color}`}
                    >
                      {imageUrl ? (
                        <img
                          className="blitz-contact-cart-image"
                          src={imageUrl}
                          alt={product.title || "Selected product"}
                        />
                      ) : (
                        <div className="blitz-contact-cart-image blitz-contact-cart-image-empty">
                          No image
                        </div>
                      )}
                      <div className="blitz-contact-cart-copy">
                        <strong>{product.title || "Product"}</strong>
                        <span>{getProductCategory(item)}</span>
                        <small>
                          Qty {item.quantity || 1}
                          {item.size ? ` / Size ${item.size}` : ""}
                          {item.color ? ` / ${item.color}` : ""}
                        </small>
                      </div>
                      {product.sku && (
                        <span className="blitz-contact-cart-sku">SKU {product.sku}</span>
                      )}
                      <button
                        className="blitz-contact-cart-remove"
                        type="button"
                        aria-label={`Remove ${product.title || "product"} from inquiry`}
                        disabled={!item._id || removingItemId === item._id}
                        onClick={() => handleRemoveProduct(item)}
                      >
                        {removingItemId === item._id ? "Removing..." : "Remove"}
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          <form
            ref={formRef}
            className="blitz-contact-form"
            onSubmit={(event) => event.preventDefault()}
          >
            <div className="blitz-contact-field blitz-contact-field-full">
              <label htmlFor="contact-name">Your name / brand name <span>*</span></label>
              <input
                id="contact-name"
                name="name"
                autoComplete="name"
                placeholder="e.g. Apex Streetwear / John Carter"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="blitz-contact-field-grid">
              <div className="blitz-contact-field">
                <label htmlFor="contact-email">Email address <span>*</span></label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="buyer@brand.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="blitz-contact-field">
                <label htmlFor="contact-phone">WhatsApp / phone <span>*</span></label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+1 / +44 / +92..."
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="blitz-contact-field">
                <label htmlFor="contact-category">Product category <span>*</span></label>
                <select
                  id="contact-category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="" disabled>Select a category</option>
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                  {cartCategories.length > 1 && (
                    <option value="Multiple categories">Multiple categories</option>
                  )}
                </select>
              </div>
              <div className="blitz-contact-field">
                <label htmlFor="contact-quantity">Target quantity</label>
                <input
                  id="contact-quantity"
                  name="quantity"
                  inputMode="numeric"
                  maxLength="100"
                  placeholder="e.g. 50 pcs, 250 pcs..."
                  value={formData.quantity}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="blitz-contact-field blitz-contact-field-full">
              <label htmlFor="contact-files">Attach designs / tech packs</label>
              <label className="blitz-contact-upload" htmlFor="contact-files">
                <span className="blitz-contact-upload-icon" aria-hidden="true">↑</span>
                <span className="blitz-contact-upload-copy">
                  <strong>
                    {files.length ? `${files.length} file${files.length === 1 ? "" : "s"} selected` : "Upload mockups, angles, or tech packs"}
                  </strong>
                  <small>
                    {files.length
                      ? files.map((file) => file.name).join(", ")
                      : "Select one or more images or PDF files"}
                  </small>
                </span>
                <span className="blitz-contact-upload-limit">MAX <b>10</b> MB</span>
                <input
                  id="contact-files"
                  type="file"
                  accept="image/avif,image/gif,image/jpeg,image/png,image/webp,.pdf,application/pdf"
                  multiple
                  onChange={handleFileChange}
                />
              </label>
              {fileError && (
                <p className="blitz-contact-file-error" role="alert">{fileError}</p>
              )}
            </div>

            <div className="blitz-contact-field blitz-contact-field-full">
              <label htmlFor="contact-details">Project details</label>
              <textarea
                id="contact-details"
                name="details"
                placeholder="Notes: fabric GSM, 3D puff embroidery, printing, custom labels..."
                value={formData.details}
                onChange={handleChange}
                maxLength="5000"
                rows="4"
              />
            </div>

            <div className="blitz-contact-actions">
              <button
                className="blitz-contact-send blitz-contact-send-email"
                type="button"
                disabled={isSubmitting || submitted}
                onClick={() => sendInquiry("email")}
              >
                <span>
                  {isSubmitting ? "Submitting..." : submitted ? "Inquiry sent" : "Send via email"}
                </span>
                <span aria-hidden="true">↗</span>
              </button>
              <button
                className="blitz-contact-send blitz-contact-send-whatsapp"
                type="button"
                disabled={isSubmitting || submitted}
                onClick={() => sendInquiry("whatsapp")}
              >
                <span>
                  {isSubmitting ? "Submitting..." : submitted ? "Inquiry sent" : "Send via WhatsApp"}
                </span>
                <span aria-hidden="true">↗</span>
              </button>
            </div>
            <p className="blitz-contact-note">
              <span aria-hidden="true" />
              Your details and attachments are sent to the Blitzly inquiry team.
            </p>
            {submissionError && (
              <p className="blitz-contact-submit-error" role="alert">
                {submissionError}
              </p>
            )}
            {submitted && (
              <p className="blitz-contact-submit-success" role="status">
                Your inquiry has been sent to the Blitzly team.
              </p>
            )}
            {followUpLink && (
              <a
                className="blitz-contact-follow-up"
                href={followUpLink}
                target="_blank"
                rel="noreferrer"
              >
                Continue to WhatsApp
              </a>
            )}
          </form>
        </div>
      </section>
      <Footer />
    </main>
  );
};

export default ContactUs;
