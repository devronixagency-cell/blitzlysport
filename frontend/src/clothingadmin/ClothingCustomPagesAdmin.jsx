import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useClothingPagesAdmin, useUpdateClothingPage } from "../hooks/useClothingPages";
import { resolvePageMediaUrl } from "../hooks/usePageContent";
import "../admin/MotoSectionAdmin.css";

const PAGE_TABS = [
  { slug: "collars", label: "Collars", icon: "👔" },
  { slug: "fabrics", label: "Fabrics", icon: "🧵" },
  { slug: "gallery", label: "Gallery", icon: "🖼️" },
  { slug: "orders-fulfillment", label: "Orders & Fulfillment", icon: "📦" },
  { slug: "pantone-colours", label: "Pantone Colours", icon: "🎨" },
  { slug: "production-method", label: "Production Method", icon: "⚙️" },
];

const BLOCK_TYPES = ["h2", "p", "button", "image"];

const Field = ({ label, children, hint }) => (
  <div className="moto-field">
    <label>{label}</label>
    {children}
    {hint && <small>{hint}</small>}
  </div>
);

const ClothingCustomPagesAdmin = () => {
  const navigate = useNavigate();
  const { pages, loading, error, refetch } = useClothingPagesAdmin();
  const { updatePage, loading: saving } = useUpdateClothingPage();
  const [activeSlug, setActiveSlug] = useState("collars");
  const [form, setForm] = useState({});
  const [files, setFiles] = useState({});

  const current = pages.find((p) => p.slug === activeSlug);

  useEffect(() => {
    if (current) {
      setForm(JSON.parse(JSON.stringify(current)));
      setFiles({});
    }
  }, [current?._id, activeSlug]);

  useEffect(() => {
    if (error && !loading && pages.length === 0) {
      Swal.fire({
        icon: "error",
        title: "Failed to Load Pages",
        text: error,
        confirmButtonColor: "#000",
      }).then((result) => {
        if (result.isConfirmed && error.includes("login")) {
          navigate("/clothing-admin/login");
        } else {
          refetch();
        }
      });
    }
  }, [error, loading, pages.length]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!current) return;

    const confirm = await Swal.fire({
      title: "Save Page?",
      text: "This will update the live custom page.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#000",
      confirmButtonText: "Save",
    });
    if (!confirm.isConfirmed) return;

    Swal.fire({ title: "Saving...", allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
      const result = await updatePage(activeSlug, form, files);
      setFiles({});
      if (result?.page) setForm(JSON.parse(JSON.stringify(result.page)));
      await refetch();
      Swal.fire({ icon: "success", title: "Saved!", confirmButtonColor: "#000", timer: 2000 });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Save Failed",
        text: err.response?.data?.message || err.message,
        confirmButtonColor: "#000",
      });
    }
  };

  if (loading) {
    return (
      <div className="moto-admin-loader">
        <div className="moto-admin-spinner" />
        Loading custom pages...
      </div>
    );
  }

  return (
    <div className="moto-section-admin">
      <div className="moto-admin-header">
        <div>
          <h1>Custom Pages CMS</h1>
          <p>Edit collars, fabrics, gallery, fulfillment, pantone & production pages</p>
        </div>
      </div>

      <div className="moto-admin-tabs">
        {PAGE_TABS.map((tab) => (
          <button
            key={tab.slug}
            type="button"
            className={`moto-tab-btn ${activeSlug === tab.slug ? "active" : ""}`}
            onClick={() => setActiveSlug(tab.slug)}
          >
            <span>{tab.icon}</span> {tab.label}
          </button>
        ))}
      </div>

      <form className="moto-admin-form" onSubmit={handleSave}>
        <CommonFields form={form} setField={setField} setFiles={setFiles} files={files} />

        {activeSlug === "collars" && (
          <CollarsForm form={form} setField={setField} setFiles={setFiles} files={files} />
        )}
        {activeSlug === "fabrics" && (
          <FabricsForm form={form} setField={setField} setFiles={setFiles} />
        )}
        {activeSlug === "gallery" && (
          <GalleryPageForm form={form} setField={setField} setFiles={setFiles} />
        )}
        {(activeSlug === "orders-fulfillment") && (
          <ContentBlocksForm form={form} setField={setField} />
        )}
        {activeSlug === "pantone-colours" && (
          <PantoneForm form={form} setField={setField} setFiles={setFiles} />
        )}
        {activeSlug === "production-method" && (
          <SectionsForm form={form} setField={setField} setFiles={setFiles} />
        )}

        <div className="moto-form-footer">
          <label className="moto-toggle">
            <input
              type="checkbox"
              checked={form.isActive !== false}
              onChange={(e) => setField("isActive", e.target.checked)}
            />
            Page visible on website
          </label>
          <button type="submit" className="moto-save-btn" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

const CommonFields = ({ form, setField, setFiles, files }) => (
  <div className="moto-form-grid">
    <Field label="Page Title">
      <input value={form.pageTitle || ""} onChange={(e) => setField("pageTitle", e.target.value)} />
    </Field>
    <Field label="Subtitle">
      <input value={form.subtitle || ""} onChange={(e) => setField("subtitle", e.target.value)} />
    </Field>
    <Field label="Header Image URL">
      <input value={form.headerImage || ""} onChange={(e) => setField("headerImage", e.target.value)} />
    </Field>
    <Field label="Upload Header Image">
      <input type="file" accept="image/*" onChange={(e) => setFiles((p) => ({ ...p, headerImage: e.target.files[0] }))} />
      {files.headerImage && <small style={{ color: "#22c55e" }}>Ready: {files.headerImage.name}</small>}
    </Field>
    {form.headerImage && <img src={resolvePageMediaUrl(form.headerImage)} alt="" className="moto-thumb" />}
  </div>
);

const CollarsForm = ({ form, setField, setFiles }) => {
  const galleryBlockIndex = (form.blocks || []).findIndex((b) => b.type === "gallery");
  const galleryBlock = galleryBlockIndex >= 0 ? form.blocks[galleryBlockIndex] : { type: "gallery", images: [] };
  const images = galleryBlock.images || [];

  const setImages = (nextImages) => {
    const blocks = [...(form.blocks || [])];
    if (galleryBlockIndex >= 0) {
      blocks[galleryBlockIndex] = { ...blocks[galleryBlockIndex], images: nextImages };
    } else {
      blocks.push({ type: "gallery", images: nextImages });
    }
    setField("blocks", blocks);
  };

  const updateImage = (index, key, value) => {
    const next = [...images];
    next[index] = { ...next[index], [key]: value };
    setImages(next);
  };

  return (
    <>
      <Field label="Gallery Intro Title">
        <input value={form.galleryIntroTitle || ""} onChange={(e) => setField("galleryIntroTitle", e.target.value)} />
      </Field>
      <div className="moto-items-list">
        <div className="moto-items-header">
          <h3>Collar Images ({images.length})</h3>
          <button type="button" className="moto-add-btn" onClick={() => setImages([...images, { src: "", title: "" }])}>
            + Add Image
          </button>
        </div>
        {images.map((img, index) => (
          <div key={index} className="moto-item-card">
            <div className="moto-item-card-head">
              <strong>Image #{index + 1}</strong>
              <button type="button" className="moto-remove-btn" onClick={() => setImages(images.filter((_, i) => i !== index))}>
                Remove
              </button>
            </div>
            <div className="moto-form-grid">
              <Field label="Image URL">
                <input value={img.src || ""} onChange={(e) => updateImage(index, "src", e.target.value)} />
              </Field>
              <Field label="Title (optional)">
                <input value={img.title || ""} onChange={(e) => updateImage(index, "title", e.target.value)} />
              </Field>
              <Field label="Upload Image">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setFiles((p) => ({
                      ...p,
                      [`blockGalleryImage_${galleryBlockIndex >= 0 ? galleryBlockIndex : 0}_${index}`]: e.target.files[0],
                    }))
                  }
                />
              </Field>
            </div>
            {img.src && <img src={resolvePageMediaUrl(img.src)} alt="" className="moto-thumb" />}
          </div>
        ))}
      </div>
    </>
  );
};

const FabricsForm = ({ form, setField, setFiles }) => {
  const samples = form.fabricSamples || [];
  const updateSample = (index, key, value) => {
    const next = [...samples];
    next[index] = { ...next[index], [key]: value };
    setField("fabricSamples", next);
  };

  return (
    <div className="moto-items-list">
      <div className="moto-items-header">
        <h3>Fabric Samples ({samples.length})</h3>
        <button type="button" className="moto-add-btn" onClick={() => setField("fabricSamples", [...samples, { name: "", gsm: "", src: "" }])}>
          + Add Fabric
        </button>
      </div>
      {samples.map((sample, index) => (
        <div key={index} className="moto-item-card">
          <div className="moto-item-card-head">
            <strong>{sample.name || `Fabric #${index + 1}`}</strong>
            <button type="button" className="moto-remove-btn" onClick={() => setField("fabricSamples", samples.filter((_, i) => i !== index))}>
              Remove
            </button>
          </div>
          <div className="moto-form-grid">
            <Field label="Name">
              <input value={sample.name || ""} onChange={(e) => updateSample(index, "name", e.target.value)} />
            </Field>
            <Field label="GSM">
              <input value={sample.gsm || ""} onChange={(e) => updateSample(index, "gsm", e.target.value)} />
            </Field>
            <Field label="Image URL">
              <input value={sample.src || ""} onChange={(e) => updateSample(index, "src", e.target.value)} />
            </Field>
            <Field label="Upload Image">
              <input type="file" accept="image/*" onChange={(e) => setFiles((p) => ({ ...p, [`fabricImage_${index}`]: e.target.files[0] }))} />
            </Field>
          </div>
          {sample.src && <img src={resolvePageMediaUrl(sample.src)} alt="" className="moto-thumb" />}
        </div>
      ))}
    </div>
  );
};

const GalleryPageForm = ({ form, setField, setFiles }) => {
  const items = form.galleryItems || [];
  const categories = form.categories || [];

  const updateItem = (index, key, value) => {
    const next = [...items];
    next[index] = { ...next[index], [key]: value };
    setField("galleryItems", next);
  };

  return (
    <>
      <div className="moto-form-grid">
        <Field label="Header Pre-Title">
          <input value={form.headerPreTitle || ""} onChange={(e) => setField("headerPreTitle", e.target.value)} />
        </Field>
        <Field label="Header Lead Text">
          <textarea rows={2} value={form.headerLeadText || ""} onChange={(e) => setField("headerLeadText", e.target.value)} />
        </Field>
        <Field label="Section Title">
          <input value={form.sectionTitle || ""} onChange={(e) => setField("sectionTitle", e.target.value)} />
        </Field>
        <Field label="Section Subtitle">
          <input value={form.sectionSubtitle || ""} onChange={(e) => setField("sectionSubtitle", e.target.value)} />
        </Field>
        <Field label="Categories (comma separated)">
          <input
            value={categories.join(", ")}
            onChange={(e) => setField("categories", e.target.value.split(",").map((c) => c.trim()).filter(Boolean))}
            placeholder="all, production, product, team, showcase"
          />
        </Field>
      </div>
      <div className="moto-items-list">
        <div className="moto-items-header">
          <h3>Gallery Items ({items.length})</h3>
          <button type="button" className="moto-add-btn" onClick={() => setField("galleryItems", [...items, { src: "", title: "", category: "production", alt: "" }])}>
            + Add Item
          </button>
        </div>
        {items.map((item, index) => (
          <div key={index} className="moto-item-card">
            <div className="moto-item-card-head">
              <strong>{item.title || `Item #${index + 1}`}</strong>
              <button type="button" className="moto-remove-btn" onClick={() => setField("galleryItems", items.filter((_, i) => i !== index))}>
                Remove
              </button>
            </div>
            <div className="moto-form-grid">
              <Field label="Title">
                <input value={item.title || ""} onChange={(e) => updateItem(index, "title", e.target.value)} />
              </Field>
              <Field label="Category">
                <input value={item.category || ""} onChange={(e) => updateItem(index, "category", e.target.value)} />
              </Field>
              <Field label="Alt Text">
                <input value={item.alt || ""} onChange={(e) => updateItem(index, "alt", e.target.value)} />
              </Field>
              <Field label="Image URL">
                <input value={item.src || ""} onChange={(e) => updateItem(index, "src", e.target.value)} />
              </Field>
              <Field label="Upload Image">
                <input type="file" accept="image/*" onChange={(e) => setFiles((p) => ({ ...p, [`galleryItemImage_${index}`]: e.target.files[0] }))} />
              </Field>
            </div>
            {item.src && <img src={resolvePageMediaUrl(item.src)} alt="" className="moto-thumb" />}
          </div>
        ))}
      </div>
    </>
  );
};

const ContentBlocksForm = ({ form, setField }) => {
  const blocks = (form.blocks || []).filter((b) => b.type !== "gallery" && b.type !== "slider" && b.type !== "section");

  const updateBlock = (index, key, value) => {
    const allBlocks = [...(form.blocks || [])];
    const realIndex = allBlocks.findIndex((b, i) => {
      const filtered = allBlocks.filter((x) => x.type !== "gallery" && x.type !== "slider" && x.type !== "section");
      return filtered[index] === b;
    });
    if (realIndex >= 0) {
      allBlocks[realIndex] = { ...allBlocks[realIndex], [key]: value };
      setField("blocks", allBlocks);
    }
  };

  const addBlock = () => {
    setField("blocks", [...(form.blocks || []), { id: Date.now().toString(), type: "p", content: "" }]);
  };

  const removeBlock = (index) => {
    const allBlocks = [...(form.blocks || [])];
    const target = blocks[index];
    setField("blocks", allBlocks.filter((b) => b !== target));
  };

  return (
    <div className="moto-items-list">
      <div className="moto-items-header">
        <h3>Content Blocks ({blocks.length})</h3>
        <button type="button" className="moto-add-btn" onClick={addBlock}>+ Add Block</button>
      </div>
      {blocks.map((block, index) => (
        <div key={block.id || index} className="moto-item-card">
          <div className="moto-item-card-head">
            <strong>Block #{index + 1}</strong>
            <button type="button" className="moto-remove-btn" onClick={() => removeBlock(index)}>Remove</button>
          </div>
          <div className="moto-form-grid">
            <Field label="Type">
              <select value={block.type || "p"} onChange={(e) => updateBlock(index, "type", e.target.value)}>
                {BLOCK_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Content">
              <textarea rows={3} value={block.content || ""} onChange={(e) => updateBlock(index, "content", e.target.value)} />
            </Field>
            {block.type === "button" && (
              <Field label="Button Link">
                <input value={block.link || ""} onChange={(e) => updateBlock(index, "link", e.target.value)} />
              </Field>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

const PantoneForm = ({ form, setField, setFiles }) => {
  const sliderBlockIndex = (form.blocks || []).findIndex((b) => b.type === "slider");
  const sliderBlock = sliderBlockIndex >= 0 ? form.blocks[sliderBlockIndex] : { type: "slider", images: [] };
  const images = sliderBlock.images || [];

  const setImages = (nextImages) => {
    const blocks = [...(form.blocks || [])];
    if (sliderBlockIndex >= 0) {
      blocks[sliderBlockIndex] = { ...blocks[sliderBlockIndex], images: nextImages };
    } else {
      blocks.push({ type: "slider", images: nextImages });
    }
    setField("blocks", blocks);
  };

  return (
    <div className="moto-items-list">
      <div className="moto-items-header">
        <h3>Colour Images ({images.length})</h3>
        <button type="button" className="moto-add-btn" onClick={() => setImages([...images, { src: "" }])}>
          + Add Colour
        </button>
      </div>
      {images.map((img, index) => (
        <div key={index} className="moto-item-card">
          <div className="moto-item-card-head">
            <strong>Colour #{index + 1}</strong>
            <button type="button" className="moto-remove-btn" onClick={() => setImages(images.filter((_, i) => i !== index))}>
              Remove
            </button>
          </div>
          <div className="moto-form-grid">
            <Field label="Image URL">
              <input value={img.src || ""} onChange={(e) => {
                const next = [...images];
                next[index] = { ...next[index], src: e.target.value };
                setImages(next);
              }} />
            </Field>
            <Field label="Upload Image">
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setFiles((p) => ({
                    ...p,
                    [`blockSliderImage_${sliderBlockIndex >= 0 ? sliderBlockIndex : 0}_${index}`]: e.target.files[0],
                  }))
                }
              />
            </Field>
          </div>
          {img.src && <img src={resolvePageMediaUrl(img.src)} alt="" className="moto-thumb" />}
        </div>
      ))}
    </div>
  );
};

const SectionsForm = ({ form, setField, setFiles }) => {
  const sections = (form.blocks || []).filter((b) => b.type === "section");

  const updateSection = (index, key, value) => {
    const blocks = [...(form.blocks || [])];
    const sectionIndices = blocks.map((b, i) => (b.type === "section" ? i : -1)).filter((i) => i >= 0);
    const realIndex = sectionIndices[index];
    if (realIndex >= 0) {
      blocks[realIndex] = { ...blocks[realIndex], [key]: value };
      setField("blocks", blocks);
    }
  };

  const updateSectionContent = (index, field, value) => {
    const blocks = [...(form.blocks || [])];
    const sectionIndices = blocks.map((b, i) => (b.type === "section" ? i : -1)).filter((i) => i >= 0);
    const realIndex = sectionIndices[index];
    if (realIndex >= 0) {
      let info = {};
      try {
        info = JSON.parse(blocks[realIndex].leftContent || "{}");
      } catch (_) {}
      info[field] = value;
      blocks[realIndex] = { ...blocks[realIndex], leftContent: JSON.stringify(info) };
      setField("blocks", blocks);
    }
  };

  const addSection = () => {
    setField("blocks", [
      ...(form.blocks || []),
      {
        id: `s${Date.now()}`,
        type: "section",
        leftContent: JSON.stringify({ heading: "", badge: "", body: "" }),
        rightImage: "",
      },
    ]);
  };

  const removeSection = (index) => {
    const blocks = [...(form.blocks || [])];
    const sectionIndices = blocks.map((b, i) => (b.type === "section" ? i : -1)).filter((i) => i >= 0);
    blocks.splice(sectionIndices[index], 1);
    setField("blocks", blocks);
  };

  return (
    <div className="moto-items-list">
      <div className="moto-items-header">
        <h3>Production Sections ({sections.length})</h3>
        <button type="button" className="moto-add-btn" onClick={addSection}>+ Add Section</button>
      </div>
      {sections.map((section, index) => {
        let info = { heading: "", badge: "", body: "" };
        try {
          info = { ...info, ...JSON.parse(section.leftContent || "{}") };
        } catch (_) {}

        const sectionIndices = (form.blocks || []).map((b, i) => (b.type === "section" ? i : -1)).filter((i) => i >= 0);
        const realIndex = sectionIndices[index];

        return (
          <div key={section.id || index} className="moto-item-card">
            <div className="moto-item-card-head">
              <strong>{info.heading || `Section #${index + 1}`}</strong>
              <button type="button" className="moto-remove-btn" onClick={() => removeSection(index)}>Remove</button>
            </div>
            <div className="moto-form-grid">
              <Field label="Badge Number">
                <input value={info.badge || ""} onChange={(e) => updateSectionContent(index, "badge", e.target.value)} />
              </Field>
              <Field label="Heading">
                <input value={info.heading || ""} onChange={(e) => updateSectionContent(index, "heading", e.target.value)} />
              </Field>
              <Field label="Body Text">
                <textarea rows={4} value={info.body || ""} onChange={(e) => updateSectionContent(index, "body", e.target.value)} />
              </Field>
              <Field label="Right Image URL">
                <input value={section.rightImage || ""} onChange={(e) => updateSection(index, "rightImage", e.target.value)} />
              </Field>
              <Field label="Upload Right Image">
                <input type="file" accept="image/*" onChange={(e) => setFiles((p) => ({ ...p, [`sectionImage_${realIndex}`]: e.target.files[0] }))} />
              </Field>
            </div>
            {section.rightImage && <img src={resolvePageMediaUrl(section.rightImage)} alt="" className="moto-thumb" />}
          </div>
        );
      })}
    </div>
  );
};

export default ClothingCustomPagesAdmin;
