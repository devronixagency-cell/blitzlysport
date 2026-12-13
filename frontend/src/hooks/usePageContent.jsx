import { useState, useEffect } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";
const API = `${API_BASE_URL}/api/clothing-pages`;

export const resolvePageMediaUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/uploads/")) return `${API_BASE_URL}${url}`;
  if (url.startsWith("/")) return url;
  return `/${url}`;
};

export function usePageContent(slug) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API}/${slug}`);
        const data = await res.json();
        if (data.success && data.page) {
          setContent(data.page);
          localStorage.setItem(`cms_page_${slug}`, JSON.stringify(data.page));
        } else {
          const cached = localStorage.getItem(`cms_page_${slug}`);
          if (cached) {
            try {
              setContent(JSON.parse(cached));
            } catch (_) {}
          }
        }
      } catch (_) {
        const cached = localStorage.getItem(`cms_page_${slug}`);
        if (cached) {
          try {
            setContent(JSON.parse(cached));
          } catch (_) {}
        }
      }
      setLoading(false);
    };
    load();
  }, [slug]);

  return { content, loading };
}

export function renderBlock(block, index) {
  if (!block) return null;
  const key = block.id || index;

  switch (block.type) {
    case "h1":
      return <h1 key={key} className="cms-block-h1">{block.content}</h1>;
    case "h2":
      return <h2 key={key} className="cms-block-h2">{block.content}</h2>;
    case "h3":
      return <h3 key={key} className="cms-block-h3">{block.content}</h3>;
    case "h4":
      return <h4 key={key} className="cms-block-h4">{block.content}</h4>;
    case "h5":
      return <h5 key={key} className="cms-block-h5">{block.content}</h5>;
    case "h6":
      return <h6 key={key} className="cms-block-h6">{block.content}</h6>;
    case "p":
      return <p key={key} className="cms-block-p">{block.content}</p>;
    case "button":
      return (
        <div key={key} style={{ margin: "16px 0" }}>
          <a href={block.link || "#"} className="cms-block-btn">
            <span>{block.content}</span>
          </a>
        </div>
      );
    case "image":
      return block.src ? (
        <div key={key} style={{ margin: "32px 0" }}>
          <img
            src={resolvePageMediaUrl(block.src)}
            alt={block.alt || ""}
            style={{ width: "100%", borderRadius: "12px", objectFit: "cover", maxHeight: "540px", display: "block" }}
          />
          {block.alt && (
            <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "10px", textAlign: "center" }}>
              {block.alt}
            </p>
          )}
        </div>
      ) : null;
    default:
      return null;
  }
}
