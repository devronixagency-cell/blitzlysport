import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import {
  CalendarDays,
  Download,
  Eye,
  Mail,
  Package,
  Paperclip,
  Phone,
  Search,
  Trash2,
  X,
} from "lucide-react";
import "./ContactInquiries.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";
const swalActionStyles = {
  buttonsStyling: false,
  customClass: {
    actions: "contact-inquiry-swal-actions",
    confirmButton: "contact-inquiry-swal-confirm",
    cancelButton: "contact-inquiry-swal-cancel",
  },
};

const formatDate = (date) =>
  new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));

const getAssetUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

const saveBlob = (blob, filename) => {
  const downloadUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 1000);
};

const getProductImageFilename = (product) => {
  let extension = "jpg";
  try {
    const pathname = new URL(
      getAssetUrl(product.imageUrl),
      window.location.origin,
    ).pathname;
    const match = pathname.match(/\.(avif|gif|jpe?g|png|webp)$/i);
    if (match) extension = match[1];
  } catch {
    // Keep the default extension for malformed image URLs.
  }

  const safeTitle =
    String(product.title || "product")
      .trim()
      .replace(/[^\w.-]+/g, "-")
      .replace(/^-+|-+$/g, "") || "product";
  return `${safeTitle}.${extension}`;
};

const ContactInquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("adminToken");
      const response = await axios.get(`${API_BASE_URL}/api/contact-inquiries`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Unable to load inquiries.");
      }

      setInquiries(response.data.inquiries || []);
    } catch (requestError) {
      console.error("Contact inquiries could not be loaded:", requestError);
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to load contact inquiries.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  useEffect(() => {
    if (!selectedInquiry) return undefined;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setSelectedInquiry(null);
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedInquiry]);

  const filteredInquiries = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    if (!searchTerm) return inquiries;

    return inquiries.filter((inquiry) =>
      [
        inquiry.name,
        inquiry.email,
        inquiry.phone,
        inquiry.category,
        ...(inquiry.products || []).map((product) => product.title),
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchTerm),
    );
  }, [inquiries, search]);

  const newCount = inquiries.filter((inquiry) => inquiry.status === "new").length;
  const productInquiryCount = inquiries.filter(
    (inquiry) => inquiry.products?.length,
  ).length;

  const downloadAttachment = async (inquiry, attachment) => {
    try {
      const token = localStorage.getItem("adminToken");
      const response = await axios.get(
        `${API_BASE_URL}/api/contact-inquiries/${encodeURIComponent(inquiry._id)}/attachments/${encodeURIComponent(attachment.filename)}`,
        {
          responseType: "blob",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      saveBlob(response.data, attachment.originalName);
    } catch (requestError) {
      console.error("Contact inquiry attachment could not be downloaded:", requestError);
      setError(
        requestError.response?.data?.message ||
          "Unable to download this attachment.",
      );
    }
  };

  const downloadProductImage = async (product) => {
    try {
      const response = await axios.get(getAssetUrl(product.imageUrl), {
        responseType: "blob",
      });
      saveBlob(response.data, getProductImageFilename(product));
    } catch (requestError) {
      console.error("Inquiry product image could not be downloaded:", requestError);
      setError("Unable to download this product image.");
    }
  };

  const deleteInquiry = async (inquiry) => {
    const confirmation = await Swal.fire({
      title: "Delete this inquiry?",
      text: `The inquiry from ${inquiry.name} will be permanently removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete inquiry",
      reverseButtons: true,
      ...swalActionStyles,
    });

    if (!confirmation.isConfirmed) return;

    try {
      setError("");
      const token = localStorage.getItem("adminToken");
      const response = await axios.delete(
        `${API_BASE_URL}/api/contact-inquiries/${encodeURIComponent(inquiry._id)}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Unable to delete inquiry.");
      }

      setInquiries((current) =>
        current.filter((item) => item._id !== inquiry._id),
      );
      setSelectedInquiry((current) =>
        current?._id === inquiry._id ? null : current,
      );

      if (response.data.warning) {
        setError(response.data.warning);
      }

      await Swal.fire({
        title: response.data.warning ? "Inquiry deleted with a warning" : "Inquiry deleted",
        text: response.data.warning || "The inquiry has been removed.",
        icon: response.data.warning ? "warning" : "success",
        ...swalActionStyles,
      });
    } catch (requestError) {
      console.error("Contact inquiry could not be deleted:", requestError);
      const message =
        requestError.response?.data?.message ||
        requestError.message ||
        "Unable to delete this inquiry.";
      setError(message);
      await Swal.fire({
        title: "Delete failed",
        text: message,
        icon: "error",
        ...swalActionStyles,
      });
    }
  };

  return (
    <div className="contact-inquiries-page">
      <header className="contact-inquiries-header">
        <div>
          <span className="contact-inquiries-eyebrow">CUSTOMER RELATIONS</span>
          <h1>Contact inquiries</h1>
          <p>Review product briefs and contact requests submitted from the website.</p>
        </div>
        <button
          className="contact-inquiries-refresh"
          type="button"
          onClick={fetchInquiries}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      <div className="contact-inquiries-stats">
        <article className="contact-inquiry-stat">
          <span>Total inquiries</span>
          <strong>{inquiries.length}</strong>
        </article>
        <article className="contact-inquiry-stat">
          <span>New inquiries</span>
          <strong>{newCount}</strong>
        </article>
        <article className="contact-inquiry-stat">
          <span>With cart products</span>
          <strong>{productInquiryCount}</strong>
        </article>
      </div>

      {error && <p className="contact-inquiries-error" role="alert">{error}</p>}

      <section className="contact-inquiries-list" aria-label="Inquiry list">
        <div className="contact-inquiries-list-header">
          <div>
            <h2>Recent submissions</h2>
            <p>{filteredInquiries.length} {filteredInquiries.length === 1 ? "inquiry" : "inquiries"}</p>
          </div>
          <label className="contact-inquiries-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search name, email, category or product"
              aria-label="Search inquiries"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>

        {loading && inquiries.length === 0 ? (
          <p className="contact-inquiries-empty">Loading inquiries...</p>
        ) : filteredInquiries.length === 0 ? (
          <div className="contact-inquiries-empty">
            <Mail size={24} />
            <strong>{search ? "No matching inquiries" : "No inquiries yet"}</strong>
            <span>
              {search
                ? "Try a different search term."
                : "New website submissions will appear here."}
            </span>
          </div>
        ) : (
          <div className="contact-inquiries-grid">
            {filteredInquiries.map((inquiry) => (
              <article className="contact-inquiry-card" key={inquiry._id}>
                <div className="contact-inquiry-card-top">
                  <span className={`contact-inquiry-status status-${inquiry.status || "new"}`}>
                    {inquiry.status || "new"}
                  </span>
                  <span className="contact-inquiry-date">
                    <CalendarDays size={13} />
                    {formatDate(inquiry.createdAt)}
                  </span>
                </div>

                <div className="contact-inquiry-card-person">
                  <div className="contact-inquiry-avatar" aria-hidden="true">
                    {(inquiry.name || "?").trim().charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3>{inquiry.name}</h3>
                    <a href={`mailto:${inquiry.email}`}>{inquiry.email}</a>
                  </div>
                </div>

                <div className="contact-inquiry-card-meta">
                  <span className="contact-inquiry-category">{inquiry.category}</span>
                  {inquiry.products?.length > 0 && (
                    <span className="contact-inquiry-product-count">
                      <Package size={13} />
                      {inquiry.products.length} {inquiry.products.length === 1 ? "product" : "products"}
                    </span>
                  )}
                </div>

                <div className="contact-inquiry-card-contact">
                  <Phone size={14} />
                  <a href={`tel:${inquiry.phone}`}>{inquiry.phone}</a>
                </div>

                <div className="contact-inquiry-card-actions">
                  <button
                    className="contact-inquiry-view-button"
                    type="button"
                    onClick={() => setSelectedInquiry(inquiry)}
                  >
                    <Eye size={15} />
                    View details
                  </button>
                  <button
                    className="contact-inquiry-delete-button"
                    type="button"
                    aria-label={`Delete inquiry from ${inquiry.name}`}
                    title="Delete inquiry"
                    onClick={() => deleteInquiry(inquiry)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedInquiry && (
        <div
          className="contact-inquiry-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedInquiry(null);
          }}
        >
          <section
            className="contact-inquiry-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-inquiry-modal-title"
          >
            <header className="contact-inquiry-modal-header">
              <div>
                <span className="contact-inquiries-eyebrow">INQUIRY DETAILS</span>
                <h2 id="contact-inquiry-modal-title">{selectedInquiry.name}</h2>
                <span className="contact-inquiry-modal-date">
                  <CalendarDays size={14} />
                  {formatDate(selectedInquiry.createdAt)}
                </span>
              </div>
              <div className="contact-inquiry-modal-header-actions">
                <span className={`contact-inquiry-status status-${selectedInquiry.status || "new"}`}>
                  {selectedInquiry.status || "new"}
                </span>
                <button
                  className="contact-inquiry-modal-close"
                  type="button"
                  aria-label="Close inquiry details"
                  onClick={() => setSelectedInquiry(null)}
                >
                  <X size={19} />
                </button>
              </div>
            </header>

            <div className="contact-inquiry-modal-body">
              <section className="contact-inquiry-modal-section">
                <h3>Contact information</h3>
                <div className="contact-inquiry-contact-grid">
                  <div>
                    <span>Email</span>
                    <a href={`mailto:${selectedInquiry.email}`}>
                      <Mail size={14} />
                      {selectedInquiry.email}
                    </a>
                  </div>
                  <div>
                    <span>Phone / WhatsApp</span>
                    <a href={`tel:${selectedInquiry.phone}`}>
                      <Phone size={14} />
                      {selectedInquiry.phone}
                    </a>
                  </div>
                  <div>
                    <span>Product category</span>
                    <strong>{selectedInquiry.category}</strong>
                  </div>
                  <div>
                    <span>Target quantity</span>
                    <strong>{selectedInquiry.quantity || "Not specified"}</strong>
                  </div>
                </div>
              </section>

              <section className="contact-inquiry-modal-section">
                <h3>Project details</h3>
                <p className="contact-inquiry-project-details">
                  {selectedInquiry.details || "No additional details provided."}
                </p>
              </section>

              <section className="contact-inquiry-modal-section">
                <h3>Cart products</h3>
                {selectedInquiry.products?.length ? (
                  <div className="contact-inquiry-products">
                    {selectedInquiry.products.map((product, index) => (
                      <article
                        className="contact-inquiry-product"
                        key={`${product.productId || product.sku || product.title}-${index}`}
                      >
                        {product.imageUrl ? (
                          <img
                            src={getAssetUrl(product.imageUrl)}
                            alt={product.title || "Product"}
                          />
                        ) : (
                          <div className="contact-inquiry-product-placeholder">No image</div>
                        )}
                        <div className="contact-inquiry-product-copy">
                          <strong>{product.title}</strong>
                          <span>{product.category}</span>
                          <small>
                            Qty {product.quantity || 1}
                            {product.size ? ` / Size ${product.size}` : ""}
                            {product.color ? ` / ${product.color}` : ""}
                            {product.sku ? ` / SKU ${product.sku}` : ""}
                          </small>
                        </div>
                        {product.imageUrl && (
                          <button
                            className="contact-inquiry-download-button"
                            type="button"
                            onClick={() => downloadProductImage(product)}
                          >
                            <Download size={14} />
                            Download image
                          </button>
                        )}
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="contact-inquiry-muted">No cart products were included.</p>
                )}
              </section>

              {selectedInquiry.attachments?.length > 0 && (
                <section className="contact-inquiry-modal-section">
                  <h3>Attachments</h3>
                  <ul className="contact-inquiry-attachments">
                    {selectedInquiry.attachments.map((attachment) => (
                      <li key={attachment.filename}>
                        <span className="contact-inquiry-attachment-name">
                          <Paperclip size={15} />
                          <span>
                            <strong>{attachment.originalName}</strong>
                            <small>{(attachment.size / (1024 * 1024)).toFixed(2)} MB</small>
                          </span>
                        </span>
                        <button
                          className="contact-inquiry-download-button"
                          type="button"
                          onClick={() => downloadAttachment(selectedInquiry, attachment)}
                        >
                          <Download size={14} />
                          Download
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <footer className="contact-inquiry-modal-footer">
              <button
                className="contact-inquiry-modal-delete"
                type="button"
                onClick={() => deleteInquiry(selectedInquiry)}
              >
                <Trash2 size={15} />
                Delete inquiry
              </button>
              <button
                className="contact-inquiry-modal-done"
                type="button"
                onClick={() => setSelectedInquiry(null)}
              >
                Close details
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
};

export default ContactInquiries;
