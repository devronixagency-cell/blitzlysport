const crypto = require("crypto");
const fs = require("fs");
const multer = require("multer");
const os = require("os");
const path = require("path");
const { validateFileBuffer } = require("../utils/fileSignatures");

const IMAGE_MIME_TYPES = new Set([
  "image/gif",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const TEMP_UPLOAD_DIR = fs.mkdtempSync(
  path.join(os.tmpdir(), "blitzly-cloudinary-upload-"),
);
process.once("exit", () => {
  try {
    fs.rmSync(TEMP_UPLOAD_DIR, { recursive: true, force: true });
  } catch (error) {
    console.error("Temporary upload directory cleanup failed:", error.name || "Error");
  }
});

const readFileHeader = async (filePath) => {
  const handle = await fs.promises.open(filePath, "r");
  try {
    const header = Buffer.alloc(64);
    const { bytesRead } = await handle.read(header, 0, header.length, 0);
    return header.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
};

const cleanupFiles = async (files) => {
  const results = await Promise.allSettled(
    files.map((file) => fs.promises.unlink(file.path)),
  );
  results
    .filter((result) => result.status === "rejected")
    .forEach((result) =>
      console.error("Temporary upload cleanup failed:", result.reason?.name || "Error"),
    );
};

const createCloudinaryUpload = ({
  cloudinary,
  folder,
  maxFileSize,
  maxFiles,
  transformation,
  format,
}) => {
  const parser = multer({
    storage: multer.diskStorage({
      destination: (_req, _file, callback) => callback(null, TEMP_UPLOAD_DIR),
      filename: (_req, _file, callback) =>
        callback(null, crypto.randomBytes(24).toString("hex")),
    }),
    limits: {
      fileSize: maxFileSize,
      files: maxFiles,
      fields: 32,
      fieldSize: 64 * 1024,
      parts: maxFiles + 32,
    },
    fileFilter: (_req, file, callback) => {
      if (!IMAGE_MIME_TYPES.has(file.mimetype)) {
        callback(new Error("Only supported image files are allowed."));
        return;
      }
      callback(null, true);
    },
  });

  return {
    fields: (fieldDefinitions) => {
      const parse = parser.fields(fieldDefinitions);
      return (req, res, next) => {
        parse(req, res, async (parseError) => {
          if (parseError) {
            parseError.statusCode = 400;
            return next(parseError);
          }

          const files = Object.values(req.files || {}).flat();
          try {
            for (const file of files) {
              const header = await readFileHeader(file.path);
              if (!validateFileBuffer(header, file.mimetype, ["image"])) {
                return res.status(400).json({
                  success: false,
                  message: "File contents do not match an allowed image type.",
                });
              }
            }

            const options = {
              folder,
              resource_type: "image",
              allowed_formats: ["jpg", "jpeg", "png", "gif", "webp"],
              transformation,
              ...(format ? { format } : {}),
            };
            const results = await Promise.allSettled(
              files.map((file) =>
                cloudinary.uploader.upload(file.path, options),
              ),
            );
            const uploaded = results
              .filter((result) => result.status === "fulfilled")
              .map((result) => result.value);

            if (results.some((result) => result.status === "rejected")) {
              const cleanupResults = await Promise.allSettled(
                uploaded.map((asset) =>
                  cloudinary.uploader.destroy(asset.public_id, {
                    resource_type: "image",
                  }),
                ),
              );
              cleanupResults
                .filter((result) => result.status === "rejected")
                .forEach((result) =>
                  console.error("Cloudinary cleanup failed:", result.reason?.name || "Error"),
                );
              const error = new Error("Image storage service failed.");
              error.statusCode = 502;
              return next(error);
            }

            const assetsByFile = new Map(
              files.map((file, index) => [file, results[index].value]),
            );
            for (const field of fieldDefinitions) {
              const fieldFiles = req.files[field.name] || [];
              req.files[field.name] = fieldFiles.map((file) => {
                const asset = assetsByFile.get(file);
                return {
                  ...file,
                  filename: asset.public_id,
                  path: asset.secure_url,
                  public_id: asset.public_id,
                };
              });
            }

            next();
          } catch (error) {
            next(error);
          } finally {
            await cleanupFiles(files);
          }
        });
      };
    },
  };
};

module.exports = createCloudinaryUpload;
