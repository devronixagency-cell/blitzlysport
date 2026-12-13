const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

export const getProductImageUrl = (item) => {
  try {
    const product = item?.product || item;
    const mainImage = product?.images?.main ?? product?.image ?? item?.image;

    if (!mainImage) return null;

    if (typeof mainImage === "object" && mainImage !== null) {
      if (mainImage.secure_url) return mainImage.secure_url;
      if (mainImage.url) {
        return mainImage.url.startsWith("//") ? `https:${mainImage.url}` : mainImage.url;
      }
    }

    if (typeof mainImage === "string") {
      if (mainImage.startsWith("http://") || mainImage.startsWith("https://")) return mainImage;
      if (mainImage.startsWith("//")) return `https:${mainImage}`;
      if (mainImage.includes("cloudinary.com")) return mainImage;

      const cleanPath = mainImage.replace(/^\/+/, "");
      if (cleanPath.startsWith("uploads/")) return `${API_BASE_URL}/${cleanPath}`;
      return `${API_BASE_URL}/uploads/products/${cleanPath}`;
    }

    return null;
  } catch {
    return null;
  }
};

export const WHATSAPP_BUSINESS_NUMBER = "923020722000";
