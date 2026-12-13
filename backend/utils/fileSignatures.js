const MIME_KIND = {
  "image/avif": "image",
  "image/gif": "image",
  "image/jpeg": "image",
  "image/jpg": "image",
  "image/png": "image",
  "image/webp": "image",
  "application/pdf": "document",
  "video/mp4": "video",
  "video/quicktime": "video",
  "video/x-matroska": "video",
  "video/x-msvideo": "video",
  "video/webm": "video",
};

const getSignatureType = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return null;
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
    return "image/jpeg";
  }
  if (
    buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    )
  ) {
    return "image/png";
  }
  if (
    ["GIF87a", "GIF89a"].some((signature) =>
      buffer.subarray(0, 6).equals(Buffer.from(signature)),
    )
  ) {
    return "image/gif";
  }
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  if (
    buffer.subarray(4, 8).toString("ascii") === "ftyp" &&
    /^(avif|avis)$/.test(buffer.subarray(8, 12).toString("ascii"))
  ) {
    return "image/avif";
  }

  if (buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return "application/pdf";
  }

  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "AVI "
  ) {
    return "video/x-msvideo";
  }

  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    const brands = buffer.subarray(8, 32).toString("ascii");
    if (/qt  /.test(brands)) {
      return "video/quicktime";
    }
    if (/(isom|iso[2-9]|mp4[12]|avc1|3gp[0-9]|M4V )/.test(brands)) {
      return "video/mp4";
    }
  }

  if (buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) {
    return "video/ebml";
  }

  return null;
};

const validateFileBuffer = (buffer, mimetype, allowedKinds) => {
  const declaredKind = MIME_KIND[mimetype];
  const signatureType = getSignatureType(buffer);
  const normalizedMime = mimetype === "image/jpg" ? "image/jpeg" : mimetype;
  const signatureKind =
    signatureType === "video/ebml"
      ? "video"
      : MIME_KIND[signatureType] || null;
  return Boolean(
    declaredKind &&
      allowedKinds.includes(declaredKind) &&
      signatureKind === declaredKind &&
      (signatureType === "video/ebml"
        ? ["video/webm", "video/x-matroska"].includes(normalizedMime)
        : normalizedMime === signatureType),
  );
};

const getSignatureKind = (buffer) => {
  const signatureType = getSignatureType(buffer);
  return signatureType === "video/ebml"
    ? "video"
    : MIME_KIND[signatureType] || null;
};

const extensionForMime = (mimetype) => {
  const extensions = {
    "image/avif": ".avif",
    "image/gif": ".gif",
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "application/pdf": ".pdf",
    "video/mp4": ".mp4",
    "video/quicktime": ".mov",
    "video/x-matroska": ".mkv",
    "video/x-msvideo": ".avi",
    "video/webm": ".webm",
  };
  return extensions[mimetype] || "";
};

const getDeclaredKind = (mimetype) => MIME_KIND[mimetype] || null;

module.exports = {
  extensionForMime,
  getDeclaredKind,
  getSignatureKind,
  getSignatureType,
  validateFileBuffer,
};
