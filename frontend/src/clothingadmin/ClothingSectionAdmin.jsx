import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useClothingSectionsAdmin, useUpdateClothingSection } from "../hooks/useClothingSections";
import { resolveMotoMediaUrl } from "../utils/resolveMotoMediaUrl";
import "../admin/MotoSectionAdmin.css";

const TABS = [
  { key: "CLOTHING_HERO", label: "Hero Section", icon: "🎬" },
  { key: "CLOTHING_PUFFIN", label: "About Section", icon: "📖" },
  { key: "CLOTHING_SCROLL", label: "Product Scroll", icon: "🛍️" },
  { key: "CLOTHING_GALLERY", label: "Lookbook Gallery", icon: "🖼️" },
  { key: "CLOTHING_CUSTOM", label: "Production", icon: "⚙️" },
];

const Field = ({ label, children, hint }) => (
  <div className="moto-field">
    <label>{label}</label>
    {children}
    {hint && <small>{hint}</small>}
  </div>
);

const ClothingSectionAdmin = () => {
  const navigate = useNavigate();
  const { sections, loading, error, refetch } = useClothingSectionsAdmin();
  const { updateSection, loading: saving } = useUpdateClothingSection();
  const [activeTab, setActiveTab] = useState("CLOTHING_HERO");
  const [form, setForm] = useState({});
  const [files, setFiles] = useState({});

  const current = sections.find((s) => s.sectionType === activeTab);

  useEffect(() => {
    if (current) {
      setForm(JSON.parse(JSON.stringify(current)));
      setFiles({});
    }
  }, [current?._id, activeTab]);

  useEffect(() => {
    if (error && !loading && sections.length === 0) {
      Swal.fire({
        icon: "error",
        title: "Failed to Load Sections",
        text: error,
        confirmButtonColor: "#000",
        showCancelButton: true,
        cancelButtonText: "Retry",
        confirmButtonText: error.includes("login") || error.includes("Session") ? "Go to Login" : "Retry",
      }).then((result) => {
        if (result.isConfirmed && (error.includes("login") || error.includes("Session"))) {
          navigate("/clothing-admin/login");
        } else {
          refetch();
        }
      });
    }
  }, [error, loading, sections.length]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!current) {
      Swal.fire({ icon: "warning", title: "No Section Found", text: "Please refresh the page.", confirmButtonColor: "#000" });
      return;
    }

    const confirm = await Swal.fire({
      title: "Save Changes?",
      text: "This will update the live clothing page content.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#000",
      cancelButtonColor: "#666",
      confirmButtonText: "Yes, Save",
      cancelButtonText: "Cancel",
    });

    if (!confirm.isConfirmed) return;

    Swal.fire({ title: "Saving...", allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
      const result = await updateSection(current._id, activeTab, form, files);
      setFiles({});
      if (result?.section) setForm(JSON.parse(JSON.stringify(result.section)));
      await refetch();
      Swal.fire({
        icon: "success",
        title: "Saved!",
        text: "Clothing page section updated successfully.",
        confirmButtonColor: "#000",
        timer: 2500,
        showConfirmButton: true,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Save Failed",
        text: err.response?.data?.message || err.message || "Could not save section.",
        confirmButtonColor: "#000",
      });
    }
  };

  if (loading) {
    return (
      <div className="moto-admin-loader">
        <div className="moto-admin-spinner" />
        Loading clothing page sections...
      </div>
    );
  }

  if (!sections.length) {
    return (
      <div className="moto-section-admin">
        <div className="moto-admin-empty">
          <h2>No Sections Found</h2>
          <p>Could not load clothing page sections from the server.</p>
          <button type="button" className="moto-save-btn" onClick={refetch}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="moto-section-admin">
      <div className="moto-admin-header">
        <div>
          <h1>Clothing Page Sections</h1>
          <p>Manage hero, about, scroll, gallery & production content</p>
        </div>
        <div className="moto-admin-status">
          <span className="status-dot" />
          Live CMS
        </div>
      </div>

      <div className="moto-admin-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`moto-tab-btn ${activeTab === tab.key ? "active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
          >
            <span>{tab.icon}</span> {tab.label}
          </button>
        ))}
      </div>

      <form className="moto-admin-form" onSubmit={handleSave}>
        {activeTab === "CLOTHING_HERO" && (
          <HeroForm form={form} setField={setField} setFiles={setFiles} files={files} />
        )}
        {activeTab === "CLOTHING_PUFFIN" && (
          <PuffinForm form={form} setField={setField} setFiles={setFiles} files={files} />
        )}
        {activeTab === "CLOTHING_SCROLL" && (
          <ScrollForm form={form} setField={setField} setFiles={setFiles} files={files} />
        )}
        {activeTab === "CLOTHING_GALLERY" && (
          <GalleryForm form={form} setField={setField} setFiles={setFiles} files={files} />
        )}
        {activeTab === "CLOTHING_CUSTOM" && (
          <CustomForm form={form} setField={setField} setFiles={setFiles} files={files} />
        )}

        <div className="moto-form-footer">
          <label className="moto-toggle">
            <input
              type="checkbox"
              checked={form.isActive !== false}
              onChange={(e) => setField("isActive", e.target.checked)}
            />
            Section visible on clothing page
          </label>
          <button type="submit" className="moto-save-btn" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

const HeroForm = ({ form, setField, setFiles, files }) => {
  const [localPreview, setLocalPreview] = React.useState(null);
  const previewSrc = localPreview || (form.heroVideoUrl ? resolveMotoMediaUrl(form.heroVideoUrl) : null);

  return (
    <div className="moto-form-grid">
      <div className="moto-form-col">
        <h3>Hero Content</h3>
        <Field label="Badge Text">
          <input value={form.heroBadge || ""} onChange={(e) => setField("heroBadge", e.target.value)} />
        </Field>
        <Field label="Title Line 1">
          <input value={form.heroTitleLine1 || ""} onChange={(e) => setField("heroTitleLine1", e.target.value)} />
        </Field>
        <Field label="Title Line 2">
          <input value={form.heroTitleLine2 || ""} onChange={(e) => setField("heroTitleLine2", e.target.value)} />
        </Field>
        <Field label="Description">
          <textarea rows={4} value={form.heroDescription || ""} onChange={(e) => setField("heroDescription", e.target.value)} />
        </Field>
        <Field label="Button Text">
          <input value={form.heroButtonText || ""} onChange={(e) => setField("heroButtonText", e.target.value)} />
        </Field>
        <Field label="Button Link">
          <input value={form.heroButtonLink || ""} onChange={(e) => setField("heroButtonLink", e.target.value)} placeholder="/clothing-shop" />
        </Field>
      </div>
      <div className="moto-form-col">
        <h3>Hero Video</h3>
        <Field label="Video URL / Path" hint="Optional — or upload a file below">
          <input value={form.heroVideoUrl || ""} onChange={(e) => setField("heroVideoUrl", e.target.value)} placeholder="/assets/img/video.mp4" />
        </Field>
        <Field label="Upload Video File">
          <input
            type="file"
            accept="video/*,.mp4,.webm,.mov"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                if (localPreview) URL.revokeObjectURL(localPreview);
                setLocalPreview(URL.createObjectURL(file));
                setFiles((p) => ({ ...p, heroVideo: file }));
              }
            }}
          />
          {files.heroVideo && <small style={{ color: "#22c55e" }}>Ready: {files.heroVideo.name}</small>}
        </Field>
        {previewSrc && (
          <video key={previewSrc} src={previewSrc} muted controls style={{ width: "100%", borderRadius: 8, maxHeight: 220 }} />
        )}
      </div>
    </div>
  );
};

const PuffinForm = ({ form, setField, setFiles, files }) => {
  const features = form.puffinFeatures || [];
  const updateFeature = (index, value) => {
    const next = [...features];
    next[index] = value;
    setField("puffinFeatures", next);
  };
  const addFeature = () => setField("puffinFeatures", [...features, ""]);
  const removeFeature = (index) => setField("puffinFeatures", features.filter((_, i) => i !== index));

  const imageFields = [
    { key: "puffinMainImage", fileKey: "puffinMainImage", label: "Main Image" },
    { key: "puffinTopRightImage", fileKey: "puffinTopRightImage", label: "Top Right Image" },
    { key: "puffinBottomLeftImage", fileKey: "puffinBottomLeftImage", label: "Bottom Left Image" },
  ];

  return (
    <>
      <div className="moto-form-grid">
        <Field label="Eyebrow">
          <input value={form.puffinEyebrow || ""} onChange={(e) => setField("puffinEyebrow", e.target.value)} />
        </Field>
        <Field label="Badge Text">
          <input value={form.puffinBadgeText || ""} onChange={(e) => setField("puffinBadgeText", e.target.value)} />
        </Field>
        <Field label="Heading (HTML allowed)" hint="Use &lt;br /&gt; and &lt;em&gt; tags">
          <textarea rows={3} value={form.puffinHeading || ""} onChange={(e) => setField("puffinHeading", e.target.value)} />
        </Field>
        <Field label="Description (HTML allowed)">
          <textarea rows={4} value={form.puffinDescription || ""} onChange={(e) => setField("puffinDescription", e.target.value)} />
        </Field>
        <Field label="Years of Experience">
          <input type="number" value={form.puffinYearsExperience ?? ""} onChange={(e) => setField("puffinYearsExperience", e.target.value)} />
        </Field>
        <Field label="Projects Display (e.g. 10M)">
          <input value={form.puffinProjectsDisplay || ""} onChange={(e) => setField("puffinProjectsDisplay", e.target.value)} />
        </Field>
        <Field label="Happy Clients">
          <input type="number" value={form.puffinHappyClients ?? ""} onChange={(e) => setField("puffinHappyClients", e.target.value)} />
        </Field>
        <Field label="Primary Button Text">
          <input value={form.puffinPrimaryBtnText || ""} onChange={(e) => setField("puffinPrimaryBtnText", e.target.value)} />
        </Field>
        <Field label="Primary Button Link">
          <input value={form.puffinPrimaryBtnLink || ""} onChange={(e) => setField("puffinPrimaryBtnLink", e.target.value)} />
        </Field>
        <Field label="Secondary Button Text">
          <input value={form.puffinSecondaryBtnText || ""} onChange={(e) => setField("puffinSecondaryBtnText", e.target.value)} />
        </Field>
        <Field label="Secondary Button Link">
          <input value={form.puffinSecondaryBtnLink || ""} onChange={(e) => setField("puffinSecondaryBtnLink", e.target.value)} />
        </Field>
      </div>

      <div className="moto-form-grid">
        {imageFields.map(({ key, fileKey, label }) => (
          <div key={key} className="moto-form-col">
            <Field label={`${label} URL`}>
              <input value={form[key] || ""} onChange={(e) => setField(key, e.target.value)} />
            </Field>
            <Field label={`Upload ${label}`}>
              <input type="file" accept="image/*" onChange={(e) => setFiles((p) => ({ ...p, [fileKey]: e.target.files[0] }))} />
            </Field>
            {form[key] && <img src={resolveMotoMediaUrl(form[key])} alt="" className="moto-thumb" />}
          </div>
        ))}
      </div>

      <div className="moto-items-list">
        <div className="moto-items-header">
          <h3>Features ({features.length})</h3>
          <button type="button" className="moto-add-btn" onClick={addFeature}>+ Add Feature</button>
        </div>
        {features.map((f, index) => (
          <div key={index} className="moto-item-card">
            <div className="moto-item-card-head">
              <strong>Feature #{index + 1}</strong>
              <button type="button" className="moto-remove-btn" onClick={() => removeFeature(index)}>Remove</button>
            </div>
            <input value={f} onChange={(e) => updateFeature(index, e.target.value)} />
          </div>
        ))}
      </div>
    </>
  );
};

const ScrollForm = ({ form, setField, setFiles, files }) => {
  const items = form.scrollItems || [];
  const [localPreviews, setLocalPreviews] = React.useState({});

  const updateItem = (index, key, value) => {
    const next = [...items];
    next[index] = { ...next[index], [key]: value };
    setField("scrollItems", next);
  };

  const addItem = () => setField("scrollItems", [...items, { heading: "", image: "" }]);
  const removeItem = (index) => setField("scrollItems", items.filter((_, i) => i !== index));

  return (
    <>
      <div className="moto-form-grid">
        <Field label="Title">
          <input value={form.scrollTitle || ""} onChange={(e) => setField("scrollTitle", e.target.value)} />
        </Field>
        <Field label="Title Accent (colored span)">
          <input value={form.scrollTitleAccent || ""} onChange={(e) => setField("scrollTitleAccent", e.target.value)} />
        </Field>
      </div>

      <div className="moto-items-list">
        <div className="moto-items-header">
          <h3>Scroll Cards ({items.length})</h3>
          <button type="button" className="moto-add-btn" onClick={addItem}>+ Add Card</button>
        </div>
        {items.map((item, index) => (
          <div key={index} className="moto-item-card">
            <div className="moto-item-card-head">
              <strong>Card #{index + 1}</strong>
              <button type="button" className="moto-remove-btn" onClick={() => removeItem(index)}>Remove</button>
            </div>
            <div className="moto-form-grid">
              <Field label="Heading">
                <input value={item.heading || ""} onChange={(e) => updateItem(index, "heading", e.target.value)} />
              </Field>
              <Field label="Image URL">
                <input value={item.image || ""} onChange={(e) => updateItem(index, "image", e.target.value)} />
              </Field>
              <Field label="Upload Image">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setFiles((p) => ({ ...p, [`scrollImage_${index}`]: file }));
                      setLocalPreviews((p) => ({ ...p, [index]: URL.createObjectURL(file) }));
                    }
                  }}
                />
              </Field>
            </div>
            {(localPreviews[index] || item.image) && (
              <img src={localPreviews[index] || resolveMotoMediaUrl(item.image)} alt="" className="moto-thumb" />
            )}
          </div>
        ))}
      </div>
    </>
  );
};

const GalleryForm = ({ form, setField, setFiles, files }) => {
  const items = form.galleryItems || [];
  const [localPreviews, setLocalPreviews] = React.useState({});

  const updateItem = (index, key, value) => {
    const next = [...items];
    next[index] = { ...next[index], [key]: value };
    setField("galleryItems", next);
  };

  const addItem = () => setField("galleryItems", [...items, { title: "", category: "", number: "", img: "" }]);
  const removeItem = (index) => setField("galleryItems", items.filter((_, i) => i !== index));

  return (
    <>
      <div className="moto-form-grid">
        <Field label="Subtitle">
          <input value={form.gallerySubtitle || ""} onChange={(e) => setField("gallerySubtitle", e.target.value)} />
        </Field>
        <Field label="Main Title">
          <input value={form.galleryTitle || ""} onChange={(e) => setField("galleryTitle", e.target.value)} />
        </Field>
      </div>

      <div className="moto-items-list">
        <div className="moto-items-header">
          <h3>Gallery Items ({items.length})</h3>
          <button type="button" className="moto-add-btn" onClick={addItem}>+ Add Item</button>
        </div>
        {items.map((item, index) => (
          <div key={index} className="moto-item-card">
            <div className="moto-item-card-head">
              <strong>Item #{index + 1}: {item.title || "Untitled"}</strong>
              <button type="button" className="moto-remove-btn" onClick={() => removeItem(index)}>Remove</button>
            </div>
            <div className="moto-form-grid">
              <Field label="Title">
                <input value={item.title || ""} onChange={(e) => updateItem(index, "title", e.target.value)} />
              </Field>
              <Field label="Category">
                <input value={item.category || ""} onChange={(e) => updateItem(index, "category", e.target.value)} />
              </Field>
              <Field label="Number">
                <input value={item.number || ""} onChange={(e) => updateItem(index, "number", e.target.value)} />
              </Field>
              <Field label="Image URL">
                <input value={item.img || ""} onChange={(e) => updateItem(index, "img", e.target.value)} />
              </Field>
              <Field label="Upload Image">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setFiles((p) => ({ ...p, [`galleryImage_${index}`]: file }));
                      setLocalPreviews((p) => ({ ...p, [index]: URL.createObjectURL(file) }));
                    }
                  }}
                />
              </Field>
            </div>
            {(localPreviews[index] || item.img) && (
              <img src={localPreviews[index] || resolveMotoMediaUrl(item.img)} alt="" className="moto-thumb" />
            )}
          </div>
        ))}
      </div>
    </>
  );
};

const CustomForm = ({ form, setField, setFiles, files }) => {
  const services = form.customServices || [];

  const updateService = (index, key, value) => {
    const next = [...services];
    next[index] = { ...next[index], [key]: value };
    setField("customServices", next);
  };

  const updateSpecs = (index, text) => {
    updateService(index, "specs", text.split("\n").filter(Boolean));
  };

  const addService = () =>
    setField("customServices", [
      ...services,
      { number: String(services.length + 1).padStart(2, "0"), label: "", tagline: "", icon: "⚙️", image: "", shortDesc: "", specs: [], leadTime: "" },
    ]);

  const removeService = (index) => setField("customServices", services.filter((_, i) => i !== index));

  return (
    <>
      <div className="moto-form-grid">
        <Field label="Badge">
          <input value={form.customBadge || ""} onChange={(e) => setField("customBadge", e.target.value)} />
        </Field>
        <Field label="Title">
          <input value={form.customTitle || ""} onChange={(e) => setField("customTitle", e.target.value)} />
        </Field>
        <Field label="Subtitle">
          <input value={form.customSubtitle || ""} onChange={(e) => setField("customSubtitle", e.target.value)} />
        </Field>
        <Field label="Description">
          <textarea rows={3} value={form.customDescription || ""} onChange={(e) => setField("customDescription", e.target.value)} />
        </Field>
      </div>

      <div className="moto-items-list">
        <div className="moto-items-header">
          <h3>Production Steps ({services.length})</h3>
          <button type="button" className="moto-add-btn" onClick={addService}>+ Add Step</button>
        </div>
        {services.map((service, index) => (
          <div key={index} className="moto-item-card">
            <div className="moto-item-card-head">
              <strong>Step {service.number || index + 1}: {service.label || "Untitled"}</strong>
              <button type="button" className="moto-remove-btn" onClick={() => removeService(index)}>Remove</button>
            </div>
            <div className="moto-form-grid">
              <Field label="Number">
                <input value={service.number || ""} onChange={(e) => updateService(index, "number", e.target.value)} />
              </Field>
              <Field label="Label">
                <input value={service.label || ""} onChange={(e) => updateService(index, "label", e.target.value)} />
              </Field>
              <Field label="Tagline">
                <input value={service.tagline || ""} onChange={(e) => updateService(index, "tagline", e.target.value)} />
              </Field>
              <Field label="Icon (emoji)">
                <input value={service.icon || ""} onChange={(e) => updateService(index, "icon", e.target.value)} />
              </Field>
              <Field label="Lead Time">
                <input value={service.leadTime || ""} onChange={(e) => updateService(index, "leadTime", e.target.value)} />
              </Field>
              <Field label="Image URL">
                <input value={service.image || ""} onChange={(e) => updateService(index, "image", e.target.value)} />
              </Field>
              <Field label="Upload Image">
                <input type="file" accept="image/*" onChange={(e) => setFiles((p) => ({ ...p, [`serviceImage_${index}`]: e.target.files[0] }))} />
              </Field>
              <Field label="Description">
                <textarea rows={3} value={service.shortDesc || ""} onChange={(e) => updateService(index, "shortDesc", e.target.value)} />
              </Field>
              <Field label="Specs (one per line)">
                <textarea rows={4} value={(service.specs || []).join("\n")} onChange={(e) => updateSpecs(index, e.target.value)} />
              </Field>
            </div>
            {service.image && <img src={resolveMotoMediaUrl(service.image)} alt="" className="moto-thumb" />}
          </div>
        ))}
      </div>
    </>
  );
};

export default ClothingSectionAdmin;
