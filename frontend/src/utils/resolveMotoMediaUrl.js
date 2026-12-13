const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

export const resolveMotoMediaUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/uploads/")) return `${API_BASE_URL}${url}`;
  if (url.startsWith("/")) return url;
  return `/${url}`;
};
