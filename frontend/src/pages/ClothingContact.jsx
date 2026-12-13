import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { ArrowRight, Check, MapPin, MessageCircle, Package, Paperclip, Phone, ShieldCheck } from "lucide-react";
import ClothingFooter from "../ClothingComponents/ClothingFooter";
import { useCart } from "../context/ClothingCartContext";
import { getProductImageUrl, WHATSAPP_BUSINESS_NUMBER } from "../utils/whatsappOrder";
import "./ClothingContact.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";
const CONTACT_EMAIL = "info@blitzlysports.com";
const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;
const DEFAULT_CATEGORIES = [
  "Sportswear / teamwear",
  "Motorcycle gear",
  "Fitness / activewear",
  "Casual apparel",
  "Accessories",
  "Other",
];

const getProductCategory = (item) => {
  const product = item?.product || {};
  const category = product.category;

  if (category && typeof category === "object") {
    return (
      category.name ||
      product.productCategory ||
      product.parentCategory ||
      "Other"
    );
  }

  return (
    product.productCategory ||
    product.parentCategory ||
    category ||
    product.categoryName ||
    "Other"
  );
};

const ClothingContact = () => {
  const { cart, removeFromCart } = useCart();
  const formRef = useRef(null);
  const cartItems = useMemo(() => cart?.items || [], [cart?.items]);
  const cartCategories = useMemo(
    () => [...new Set(cartItems.map(getProductCategory).filter(Boolean))],
    [cartItems],
  );
  const categoryOptions = useMemo(
    () => [...new Set([...cartCategories, ...DEFAULT_CATEGORIES])],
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
  const [submissionError, setSubmissionError] = useState("");
  const [followUpLink, setFollowUpLink] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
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
    if (!item?._id || !window.confirm("Remove this product from your inquiry?")) {
      return;
    }

    setRemovingItemId(item._id);
    try {
      const result = await removeFromCart(item._id);
      if (!result.success) {
        setSubmissionError(result.message || "Unable to remove the product.");
      }
    } catch (error) {
      console.error("Could not remove clothing inquiry product:", error);
      setSubmissionError("Unable to remove the product. Please try again.");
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
        title: product.title || product.name || "Product",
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
              `- ${product.title || product.name || "Product"}`,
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
    const whatsappMessage = [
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
      if (channel === "email") {
        const subject = encodeURIComponent(
          `Clothing product inquiry - ${formData.name}`,
        );
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(whatsappMessage)}`;
      } else {
        const whatsappUrl = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;
        if (whatsappWindow && !whatsappWindow.closed) {
          whatsappWindow.location.href = whatsappUrl;
        } else {
          setFollowUpLink(whatsappUrl);
        }
      }
    } catch (error) {
      if (whatsappWindow && !whatsappWindow.closed) whatsappWindow.close();
      console.error("Clothing contact inquiry submission failed:", error);
      setSubmissionError(
        error.response?.data?.message ||
          error.message ||
          "Unable to submit your inquiry. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="clothing-contact-page">
      <section className="clothing-contact-hero">
        <div className="clothing-contact-hero-copy">
          <span className="clothing-contact-eyebrow">
            <span />
            BLITZLY SPORTS / CONTACT
          </span>
          <h1>
            Let&apos;s make
            <br />
            <span>your next move.</span>
          </h1>
          <p>
            Tell us what you&apos;re looking for. Our team can help with
            performance gear, teamwear, custom apparel, and product inquiries.
          </p>
        </div>
        <div className="clothing-contact-hero-mark" aria-hidden="true">
          <span>BS</span>
          <small>PERFORMANCE<br />DIVISION</small>
        </div>
      </section>

      <section className="clothing-contact-content">
        <aside className="clothing-contact-info">
          <div>
            <p className="clothing-contact-section-label">GET IN TOUCH</p>
            <h2>We&apos;re here to help.</h2>
            <p className="clothing-contact-info-copy">
              Have a question about a product, sizing, a custom project, or an
              order? Send us a message and we&apos;ll get back to you.
            </p>
          </div>
          <div className="clothing-contact-details">
            <a href="mailto:info@blitzlysports.com">
              <span><Paperclip size={17} aria-hidden="true" /></span>
              <span>
                <small>EMAIL</small>
                info@blitzlysports.com
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a href="tel:+923020722000">
              <span><Phone size={17} aria-hidden="true" /></span>
              <span>
                <small>PHONE / WHATSAPP</small>
                +92 302 0722000
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <div>
              <span><MapPin size={17} aria-hidden="true" /></span>
              <span>
                <small>HEADQUARTERS</small>
                Eiman Abad Road, Habib Pura, Sialkot,
                <br />
                Punjab 51310 - Pakistan
              </span>
            </div>
          </div>
          <div className="clothing-contact-info-footer">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>Factory hours · Mon – Sat, 9:00 AM – 6:00 PM</span>
          </div>
        </aside>

        <div className="clothing-contact-form-panel">
          <div className="clothing-contact-form-heading">
            <div>
              <p className="clothing-contact-section-label">PRODUCT INQUIRY</p>
              <h2>Tell us what you need.</h2>
            </div>
            <span className="clothing-contact-step">01 <i /> 02</span>
          </div>
          <p className="clothing-contact-form-intro">
            Your selected products are included automatically. Add your contact
            details and any project notes to send your inquiry.
          </p>

          {cartItems.length > 0 && (
            <section className="clothing-contact-products" aria-label="Products in your inquiry">
              <div className="clothing-contact-products-heading">
                <span><Package size={16} aria-hidden="true" /> Your selection</span>
                <strong>{cartItems.length} ITEM{cartItems.length === 1 ? "" : "S"}</strong>
              </div>
              <div className="clothing-contact-product-list">
                {cartItems.map((item) => {
                  const product = item.product || {};
                  const imageUrl = getProductImageUrl(item);
                  return (
                    <article
                      className="clothing-contact-product"
                      key={item._id || `${product._id}-${item.size}-${item.color}`}
                    >
                      {imageUrl ? (
                        <img src={imageUrl} alt={product.title || product.name || "Selected product"} />
                      ) : (
                        <span className="clothing-contact-product-placeholder">
                          <Package size={18} aria-hidden="true" />
                        </span>
                      )}
                      <span className="clothing-contact-product-copy">
                        <strong>{product.title || product.name || "Product"}</strong>
                        <small>
                          {getProductCategory(item)} · Qty {item.quantity || 1}
                          {item.size ? ` · Size ${item.size}` : ""}
                          {item.color ? ` · ${item.color}` : ""}
                        </small>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveProduct(item)}
                        disabled={!item._id || removingItemId === item._id}
                        aria-label={`Remove ${product.title || product.name || "product"} from inquiry`}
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
            className="clothing-contact-form"
            onSubmit={(event) => event.preventDefault()}
          >
            <div className="clothing-contact-field clothing-contact-field-full">
              <label htmlFor="clothing-contact-name">Name / brand name <b>*</b></label>
              <input
                id="clothing-contact-name"
                name="name"
                autoComplete="name"
                placeholder="Your name or company"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="clothing-contact-field-row">
              <div className="clothing-contact-field">
                <label htmlFor="clothing-contact-email">Email address <b>*</b></label>
                <input
                  id="clothing-contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="clothing-contact-field">
                <label htmlFor="clothing-contact-phone">Phone / WhatsApp <b>*</b></label>
                <input
                  id="clothing-contact-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+1 / +44 / +92..."
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="clothing-contact-field">
                <label htmlFor="clothing-contact-category">Product category <b>*</b></label>
                <select
                  id="clothing-contact-category"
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
              <div className="clothing-contact-field">
                <label htmlFor="clothing-contact-quantity">Target quantity</label>
                <input
                  id="clothing-contact-quantity"
                  name="quantity"
                  inputMode="numeric"
                  maxLength="100"
                  placeholder="e.g. 50 pieces"
                  value={formData.quantity}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="clothing-contact-field clothing-contact-field-full">
              <label htmlFor="clothing-contact-files">Attach designs / tech packs</label>
              <label className="clothing-contact-upload" htmlFor="clothing-contact-files">
                <Paperclip size={17} aria-hidden="true" />
                <span>
                  <strong>{files.length ? `${files.length} file${files.length === 1 ? "" : "s"} selected` : "Upload images or PDF files"}</strong>
                  <small>{files.length ? files.map((file) => file.name).join(", ") : "Artwork, mockups, or technical pack · 10 MB max"}</small>
                </span>
                <input
                  id="clothing-contact-files"
                  type="file"
                  accept="image/avif,image/gif,image/jpeg,image/png,image/webp,.pdf,application/pdf"
                  multiple
                  onChange={handleFileChange}
                />
              </label>
              {fileError && <p className="clothing-contact-error" role="alert">{fileError}</p>}
            </div>
            <div className="clothing-contact-field clothing-contact-field-full">
              <label htmlFor="clothing-contact-details">Project details</label>
              <textarea
                id="clothing-contact-details"
                name="details"
                placeholder="Tell us about your product, sizing, customization, or other requirements."
                value={formData.details}
                onChange={handleChange}
                maxLength="5000"
                rows="4"
              />
            </div>

            {submissionError && (
              <p className="clothing-contact-error" role="alert">{submissionError}</p>
            )}
            {submitted && (
              <p className="clothing-contact-success" role="status">
                <Check size={16} aria-hidden="true" />
                Your inquiry has been submitted to the BLITZLY team.
              </p>
            )}
            <div className="clothing-contact-actions">
              <button
                type="button"
                onClick={() => sendInquiry("email")}
                disabled={isSubmitting || submitted}
              >
                {isSubmitting ? "Submitting..." : submitted ? "Inquiry sent" : "Send via email"}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => sendInquiry("whatsapp")}
                disabled={isSubmitting || submitted}
              >
                <MessageCircle size={16} aria-hidden="true" />
                {isSubmitting ? "Submitting..." : submitted ? "Inquiry sent" : "Send via WhatsApp"}
              </button>
            </div>
            {followUpLink && (
              <a className="clothing-contact-follow-up" href={followUpLink} target="_blank" rel="noreferrer">
                Continue to WhatsApp <ArrowRight size={15} aria-hidden="true" />
              </a>
            )}
            <p className="clothing-contact-privacy">
              <ShieldCheck size={14} aria-hidden="true" />
              Your details and attachments are sent securely to our inquiry team.
            </p>
          </form>
        </div>
      </section>
      <section className="clothing-contact-map">
        <div className="clothing-contact-map-heading">
          <div>
            <p className="clothing-contact-section-label">FIND BLITZLY SPORTS</p>
            <h2>Visit our Sialkot headquarters.</h2>
          </div>
          <a
            href="https://maps.google.com/?q=Blitzly+Sports+Pvt+Limited+Sialkot"
            target="_blank"
            rel="noreferrer"
          >
            Open in Google Maps <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
        <iframe
          title="Blitzly Sports headquarters in Sialkot"
          src="https://maps.google.com/maps?q=Blitzly%20Sports%20Pvt%20Limited%20Sialkot&t=&z=14&ie=UTF8&iwloc=&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </section>
      <ClothingFooter />
    </main>
  );
};

export default ClothingContact;
