import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const getAuthHeaders = () => {
  const token = localStorage.getItem("clothingAdminToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const useClothingPagesAdmin = () => {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPages = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/clothing-pages`, {
        headers: getAuthHeaders(),
      });
      setPages(response.data.pages || []);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      if (err.response?.status === 401) {
        setError("Session expired. Please login again.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const getPageBySlug = (slug) => pages.find((p) => p.slug === slug);

  return { pages, loading, error, refetch: fetchPages, getPageBySlug };
};

export const useUpdateClothingPage = () => {
  const [loading, setLoading] = useState(false);

  const updatePage = async (slug, data, files = {}) => {
    const formData = new FormData();
    const skipFields = new Set();
    if (files.headerImage) skipFields.add("headerImage");

    Object.keys(data).forEach((key) => {
      if (key === "_id" || key === "__v" || key === "createdAt" || key === "updatedAt" || key === "slug") return;
      if (skipFields.has(key)) return;
      if (Array.isArray(data[key]) || (typeof data[key] === "object" && data[key] !== null)) {
        formData.append(key, JSON.stringify(data[key]));
      } else if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });

    Object.entries(files).forEach(([field, file]) => {
      if (file instanceof File || (file && file.name)) {
        formData.append(field, file);
      }
    });

    const response = await axios.put(
      `${API_BASE_URL}/api/clothing-pages/${slug}`,
      formData,
      { headers: getAuthHeaders() },
    );
    return response.data;
  };

  return { updatePage, loading };
};
