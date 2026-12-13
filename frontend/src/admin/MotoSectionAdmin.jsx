import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useMotoSectionsAdmin, useUpdateMotoSection } from "../hooks/useMotoSections";
import { resolveMotoMediaUrl } from "../utils/resolveMotoMediaUrl";
import "./MotoSectionAdmin.css";

const TABS = [
  { key: "HERO", label: "Hero Section", icon: "🎬" },
  { key: "GEAR_SCROLL", label: "Gear Scroll", icon: "🏍️" },
  { key: "STORY", label: "Story Section", icon: "📖" },
  { key: "CUSTOM", label: "Production", icon: "⚙️" },
];

const ICON_OPTIONS = ["Shield", "Zap", "Target", "Globe"];

const MotoSectionAdmin = () => {
  const navigate = useNavigate();
  const { sections, loading, error, refetch } = useMotoSectionsAdmin();
  const { updateSection, loading: saving } = useUpdateMotoSection();
  const [activeTab, setActiveTab] = useState("HERO");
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
        confirmButtonColor: "#e50d18",
        showCancelButton: true,
        cancelButtonText: "Retry",
        confirmButtonText: error.includes("login") || error.includes("Session") ? "Go to Login" : "Retry",
      }).then((result) => {
        if (result.isConfirmed && (error.includes("login") || error.includes("Session"))) {
          navigate("/admin/login");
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
      Swal.fire({ icon: "warning", title: "No Section Found", text: "Please refresh the page.", confirmButtonColor: "#e50d18" });
      return;
    }

    const confirm = await Swal.fire({
      title: "Save Changes?",
      text: "This will update the live homepage content.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#e50d18",
      cancelButtonColor: "#697580",
      confirmButtonText: "Yes, Save",
      cancelButtonText: "Cancel",
    });

    if (!confirm.isConfirmed) return;

    Swal.fire({
      title: "Saving...",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      const result = await updateSection(current._id, activeTab, form, files);
      setFiles({});
      if (result?.section) {
        setForm(JSON.parse(JSON.stringify(result.section)));
      }
      await refetch();
      Swal.fire({
        icon: "success",
        title: "Saved!",
        text: "Homepage section updated successfully.",
        confirmButtonColor: "#e50d18",
        timer: 2500,
        showConfirmButton: true,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Save Failed",
        text: err.response?.data?.message || err.message || "Could not save section.",
        confirmButtonColor: "#e50d18",
      });
    }
  };

  if (loading) {
    return (
      <div className="moto-admin-loader">
        <div className="moto-admin-spinner" />
        Loading homepage sections...
      </div>
    );
  }

  if (!sections.length) {
    return (
      <div className="moto-section-admin">
        <div className="moto-admin-empty">
          <h2>No Sections Found</h2>
          <p>Could not load homepage sections from the server.</p>
          <button type="button" className="moto-save-btn" onClick={refetch}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="moto-section-admin">
      <div className="moto-admin-header">
        <div>
          <h1>Homepage Sections</h1>
          <p>Manage hero, gear scroll, story & production content from one place</p>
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
        {activeTab === "HERO" && (
          <HeroForm form={form} setField={setField} setFiles={setFiles} files={files} />
        )}
        {activeTab === "GEAR_SCROLL" && (
          <GearForm form={form} setField={setField} setFiles={setFiles} files={files} />
        )}
        {activeTab === "STORY" && (
          <StoryForm form={form} setField={setField} setFiles={setFiles} files={files} />
        )}
        {activeTab === "CUSTOM" && (
          <CustomForm form={form} setField={setField} setFiles={setFiles} files={files} />
        )}

        <div className="moto-form-footer">
          <label className="moto-toggle">
            <input
              type="checkbox"
              checked={form.isActive !== false}
              onChange={(e) => setField("isActive", e.target.checked)}
            />
            Section visible on homepage
          </label>
          <button type="submit" className="moto-save-btn" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

const Field = ({ label, children, hint }) => (
  <div className="moto-field">
    <label>{label}</label>
    {children}
    {hint && <small>{hint}</small>}
  </div>
);

const HeroForm = ({ form, setField, setFiles, files }) => {
  const [localPreview, setLocalPreview] = React.useState(null);

  React.useEffect(() => {
    if (!files.heroVideo && localPreview) {
      URL.revokeObjectURL(localPreview);
      setLocalPreview(null);
    }
  }, [files.heroVideo, localPreview]);

  const previewSrc = localPreview || (form.heroVideoUrl ? resolveMotoMediaUrl(form.heroVideoUrl) : null);

  return (
  <div className="moto-form-grid">
    <div className="moto-form-col">
      <h3>Hero Content</h3>
      <Field label="Badge Text">
        <input value={form.heroBadge || ""} onChange={(e) => setField("heroBadge", e.target.value)} />
      </Field>
      <Field label="Title Line 1">
        <input value={form.heroTitle || ""} onChange={(e) => setField("heroTitle", e.target.value)} />
      </Field>
      <Field label="Highlighted Title">
        <input value={form.heroHighlight || ""} onChange={(e) => setField("heroHighlight", e.target.value)} />
      </Field>
      <Field label="Description">
        <textarea rows={4} value={form.heroDescription || ""} onChange={(e) => setField("heroDescription", e.target.value)} />
      </Field>
      <Field label="Button Text">
        <input value={form.heroButtonText || ""} onChange={(e) => setField("heroButtonText", e.target.value)} />
      </Field>
      <Field label="Button Link">
        <input value={form.heroButtonLink || ""} onChange={(e) => setField("heroButtonLink", e.target.value)} placeholder="/shop" />
      </Field>
    </div>
    <div className="moto-form-col">
      <h3>Hero Media</h3>
      <Field label="Video URL / Path" hint="Optional — or upload a file below from any folder on your PC">
        <input
          value={form.heroVideoUrl || ""}
          onChange={(e) => setField("heroVideoUrl", e.target.value)}
          placeholder="/assets/img/motorider.mp4"
        />
      </Field>
      <Field label="Upload Video File" hint="Browse and pick any video from your computer (MP4, WebM, MOV — max 150MB)">
        <input
          type="file"
          accept="video/*,.mp4,.webm,.mov,.avi,.mkv"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              if (localPreview) URL.revokeObjectURL(localPreview);
              setLocalPreview(URL.createObjectURL(file));
              setFiles((p) => ({ ...p, heroVideo: file }));
            }
          }}
        />
        {files.heroVideo && (
          <small style={{ color: "#22c55e" }}>
            Ready to upload: {files.heroVideo.name} ({(files.heroVideo.size / 1024 / 1024).toFixed(1)} MB) — click Save Changes
          </small>
        )}
      </Field>
      {previewSrc && (
        <div className="moto-preview">
          <video
            key={previewSrc}
            src={previewSrc}
            muted
            controls
            style={{ width: "100%", borderRadius: 8, maxHeight: 220 }}
          />
        </div>
      )}
    </div>
  </div>
  );
};

const GearForm = ({ form, setField, setFiles, files }) => {
  const items = form.gearItems || [];
  const [localPreviews, setLocalPreviews] = React.useState({});

  const updateItem = (index, key, value) => {
    const next = [...items];
    next[index] = { ...next[index], [key]: value };
    setField("gearItems", next);
  };

  const addItem = () => setField("gearItems", [...items, { heading: "", image: "", tag: "Blitzly Performance" }]);
  const removeItem = (index) => setField("gearItems", items.filter((_, i) => i !== index));

  const getPreviewSrc = (item, index) => {
    if (localPreviews[index]) return localPreviews[index];
    if (item.image) return resolveMotoMediaUrl(item.image);
    return null;
  };

  return (
    <>
      <div className="moto-form-grid">
        <Field label="Badge">
          <input value={form.gearScrollBadge || ""} onChange={(e) => setField("gearScrollBadge", e.target.value)} />
        </Field>
        <Field label="Title">
          <input value={form.gearScrollTitle || ""} onChange={(e) => setField("gearScrollTitle", e.target.value)} />
        </Field>
        <Field label="Subtitle (accent)">
          <input value={form.gearScrollSubtitle || ""} onChange={(e) => setField("gearScrollSubtitle", e.target.value)} />
        </Field>
      </div>

      <div className="moto-items-list">
        <div className="moto-items-header">
          <h3>Gear Cards ({items.length})</h3>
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
              <Field label="Tag">
                <input value={item.tag || ""} onChange={(e) => updateItem(index, "tag", e.target.value)} />
              </Field>
              <Field label="Image URL">
                <input value={item.image || ""} onChange={(e) => updateItem(index, "image", e.target.value)} />
              </Field>
              <Field label="Upload Image">
                <input
                  type="file"
                  accept="image/*,.png,.jpg,.jpeg,.webp,.gif"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setFiles((p) => ({ ...p, [`gearImage_${index}`]: file }));
                      setLocalPreviews((p) => ({
                        ...p,
                        [index]: URL.createObjectURL(file),
                      }));
                    }
                  }}
                />
                {files[`gearImage_${index}`] && (
                  <small style={{ color: "#22c55e" }}>Ready: {files[`gearImage_${index}`].name} — click Save</small>
                )}
              </Field>
            </div>
            {getPreviewSrc(item, index) && (
              <img src={getPreviewSrc(item, index)} alt="" className="moto-thumb" />
            )}
          </div>
        ))}
      </div>
    </>
  );
};

const StoryForm = ({ form, setField, setFiles }) => {
  const highlights = form.storyHighlights || [];

  const updateHighlight = (index, key, value) => {
    const next = [...highlights];
    next[index] = { ...next[index], [key]: value };
    setField("storyHighlights", next);
  };

  const addHighlight = () => setField("storyHighlights", [...highlights, { icon: "Shield", title: "", description: "" }]);
  const removeHighlight = (index) => setField("storyHighlights", highlights.filter((_, i) => i !== index));

  return (
    <>
      <div className="moto-form-grid">
        <Field label="Meta Label">
          <input value={form.storyMeta || ""} onChange={(e) => setField("storyMeta", e.target.value)} />
        </Field>
        <Field label="Title Prefix">
          <input value={form.storyTitle || ""} onChange={(e) => setField("storyTitle", e.target.value)} />
        </Field>
        <Field label="Highlight Word">
          <input value={form.storyHighlight || ""} onChange={(e) => setField("storyHighlight", e.target.value)} />
        </Field>
        <Field label="Title Suffix">
          <input value={form.storySubtitle || ""} onChange={(e) => setField("storySubtitle", e.target.value)} />
        </Field>
        <Field label="Main Paragraph">
          <textarea rows={4} value={form.storyDescription || ""} onChange={(e) => setField("storyDescription", e.target.value)} />
        </Field>
        <Field label="Secondary Paragraph">
          <textarea rows={3} value={form.storySecondaryDescription || ""} onChange={(e) => setField("storySecondaryDescription", e.target.value)} />
        </Field>
        <Field label="Badge Number">
          <input value={form.storyBadgeNumber || ""} onChange={(e) => setField("storyBadgeNumber", e.target.value)} />
        </Field>
        <Field label="Badge Label">
          <input value={form.storyBadgeLabel || ""} onChange={(e) => setField("storyBadgeLabel", e.target.value)} />
        </Field>
        <Field label="Button Text">
          <input value={form.storyButtonText || ""} onChange={(e) => setField("storyButtonText", e.target.value)} />
        </Field>
        <Field label="Button Link">
          <input value={form.storyButtonLink || ""} onChange={(e) => setField("storyButtonLink", e.target.value)} />
        </Field>
        <Field label="Image URL">
          <input value={form.storyImage || ""} onChange={(e) => setField("storyImage", e.target.value)} />
        </Field>
        <Field label="Upload Image">
          <input type="file" accept="image/*" onChange={(e) => setFiles((p) => ({ ...p, storyImage: e.target.files[0] }))} />
        </Field>
      </div>
      {form.storyImage && <img src={resolveMotoMediaUrl(form.storyImage)} alt="" className="moto-preview-img" />}

      <div className="moto-items-list">
        <div className="moto-items-header">
          <h3>Value Highlights ({highlights.length})</h3>
          <button type="button" className="moto-add-btn" onClick={addHighlight}>+ Add Highlight</button>
        </div>
        {highlights.map((h, index) => (
          <div key={index} className="moto-item-card">
            <div className="moto-item-card-head">
              <strong>Highlight #{index + 1}</strong>
              <button type="button" className="moto-remove-btn" onClick={() => removeHighlight(index)}>Remove</button>
            </div>
            <div className="moto-form-grid">
              <Field label="Icon">
                <select value={h.icon || "Shield"} onChange={(e) => updateHighlight(index, "icon", e.target.value)}>
                  {ICON_OPTIONS.map((icon) => <option key={icon} value={icon}>{icon}</option>)}
                </select>
              </Field>
              <Field label="Title">
                <input value={h.title || ""} onChange={(e) => updateHighlight(index, "title", e.target.value)} />
              </Field>
              <Field label="Description">
                <textarea rows={2} value={h.description || ""} onChange={(e) => updateHighlight(index, "description", e.target.value)} />
              </Field>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

const CustomForm = ({ form, setField, setFiles }) => {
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
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFiles((p) => ({ ...p, [`serviceImage_${index}`]: e.target.files[0] }))}
                />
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

export default MotoSectionAdmin;
