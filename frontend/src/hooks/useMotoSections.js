import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const getAuthHeaders = () => {
  const token = localStorage.getItem("adminToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const useMotoSections = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSections = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/moto-sections/sections`);
      setSections(Array.isArray(response.data) ? response.data : response.data?.sections || []);
      setError(null);
    } catch (err) {
      console.error("Failed to load moto sections:", err);
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSections();
  }, [fetchSections]);

  const getSectionByType = (type) => sections.find((s) => s.sectionType === type);

  return { sections, loading, error, refetch: fetchSections, getSectionByType };
};

export const useMotoSectionsAdmin = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSections = useCallback(async () => {
    try {
      setLoading(true);
      const headers = getAuthHeaders();

      let response;
      try {
        response = await axios.get(`${API_BASE_URL}/api/moto-sections/sections/all`, { headers });
      } catch (primaryErr) {
        if (primaryErr.response?.status === 404) {
          response = await axios.get(`${API_BASE_URL}/api/moto-sections/sections`);
        } else {
          throw primaryErr;
        }
      }

      const data = response.data;
      setSections(Array.isArray(data) ? data : data?.sections || []);
      setError(null);
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setError(msg);
      if (err.response?.status === 401) {
        setError("Session expired. Please login again.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSections();
  }, [fetchSections]);

  return { sections, loading, error, refetch: fetchSections };
};

export const useUpdateMotoSection = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateSection = async (id, type, data, files = {}) => {
    try {
      setLoading(true);
      const formData = new FormData();
      const skipFields = new Set();
      if (files.heroVideo) skipFields.add("heroVideoUrl");
      if (files.storyImage) skipFields.add("storyImage");

      Object.keys(data).forEach((key) => {
        if (key === "_id" || key === "__v" || key === "createdAt" || key === "updatedAt") return;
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

      const endpoints = {
        HERO: `/api/moto-sections/section-hero/${id}`,
        GEAR_SCROLL: `/api/moto-sections/section-gear/${id}`,
        STORY: `/api/moto-sections/section-story/${id}`,
        CUSTOM: `/api/moto-sections/section-custom/${id}`,
      };

      const response = await axios.put(`${API_BASE_URL}${endpoints[type]}`, formData, {
        headers: {
          ...getAuthHeaders(),
        },
      });

      setError(null);
      return response.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message;
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { updateSection, loading, error };
};
