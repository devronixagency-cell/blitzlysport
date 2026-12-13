const crypto = require("crypto");
const multer = require("multer");
const createDiskUploadValidator = require("./validatedDiskUpload");
const {
  extensionForMime,
  getDeclaredKind,
} = require("../utils/fileSignatures");

const createLocalMediaUpload = ({
  uploadDir,
  kindForField,
  maxFiles = 25,
  maxImageBytes = 10 * 1024 * 1024,
  maxVideoBytes = 50 * 1024 * 1024,
}) => {
  const maximumFileSize = Math.max(maxImageBytes, maxVideoBytes);
  const parser = multer({
    storage: multer.diskStorage({
      destination: (_req, _file, callback) => callback(null, uploadDir),
      filename: (_req, file, callback) => {
        callback(
          null,
          `${crypto.randomBytes(16).toString("hex")}${extensionForMime(file.mimetype)}`,
        );
      },
    }),
    limits: {
      fileSize: maximumFileSize,
      files: maxFiles,
      fields: 32,
      fieldSize: 64 * 1024,
      parts: maxFiles + 32,
    },
    fileFilter: (_req, file, callback) => {
      const expectedKind = kindForField(file.fieldname);
      if (
        !expectedKind ||
        getDeclaredKind(file.mimetype) !== expectedKind ||
        !extensionForMime(file.mimetype)
      ) {
        callback(new Error("Unsupported file field or media type."));
        return;
      }
      callback(null, true);
    },
  });

  const validateFiles = createDiskUploadValidator({
    allowedKinds: ["image", "video", "document"],
    kindForField,
    maxImageBytes,
    maxVideoBytes,
  });

  return (req, res, next) => {
    parser.any()(req, res, (error) => {
      if (error) {
        error.statusCode = 400;
        return next(error);
      }
      validateFiles(req, res, next);
    });
  };
};

module.exports = createLocalMediaUpload;
