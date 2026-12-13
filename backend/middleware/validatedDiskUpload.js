const fs = require("fs");
const { validateFileBuffer } = require("../utils/fileSignatures");

const flattenFiles = (files) => {
  if (!files) return [];
  if (Array.isArray(files)) return files;
  if (files.path) return [files];
  return Object.values(files).flat();
};

const createDiskUploadValidator = ({
  allowedKinds,
  kindForField,
  maxImageBytes = 10 * 1024 * 1024,
  maxVideoBytes = 50 * 1024 * 1024,
}) => async (req, res, next) => {
  const files = flattenFiles(req.files || req.file);
  try {
    for (const file of files) {
      const expectedKind = kindForField(file.fieldname, file);
      const maxBytes =
        expectedKind === "video" ? maxVideoBytes : maxImageBytes;
      if (
        !expectedKind ||
        !allowedKinds.includes(expectedKind) ||
        file.size > maxBytes
      ) {
        const error = new Error("Unsupported upload field or file size.");
        error.statusCode = 400;
        throw error;
      }

      const handle = await fs.promises.open(file.path, "r");
      let header;
      try {
        header = Buffer.alloc(64);
        const { bytesRead } = await handle.read(header, 0, header.length, 0);
        header = header.subarray(0, bytesRead);
      } finally {
        await handle.close();
      }

      if (!validateFileBuffer(header, file.mimetype, [expectedKind])) {
        const error = new Error(
          "File contents do not match an allowed image or video type.",
        );
        error.statusCode = 400;
        throw error;
      }
    }
    next();
  } catch (error) {
    const cleanupResults = await Promise.allSettled(
      files
        .filter((file) => file.path)
        .map((file) => fs.promises.unlink(file.path)),
    );
    cleanupResults
      .filter((result) => result.status === "rejected")
      .forEach((result) =>
        console.error("Rejected upload cleanup failed:", result.reason?.name || "Error"),
      );
    if (!error.statusCode) {
      return next(error);
    }
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = createDiskUploadValidator;
