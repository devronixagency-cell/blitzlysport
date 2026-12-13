const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const express = require("express");
const test = require("node:test");
const createCloudinaryUpload = require("../middleware/cloudinaryUpload");
const createDiskUploadValidator = require("../middleware/validatedDiskUpload");
const {
  getDeclaredKind,
  getSignatureKind,
  validateFileBuffer,
} = require("../utils/fileSignatures");

test("upload validation recognizes supported signatures, not claimed MIME types", () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
  const pdf = Buffer.from("%PDF-1.7");

  assert.equal(getSignatureKind(png), "image");
  assert.equal(getSignatureKind(jpeg), "image");
  assert.equal(getSignatureKind(pdf), "document");
  assert.equal(validateFileBuffer(png, "image/png", ["image"]), true);
  assert.equal(validateFileBuffer(png, "image/svg+xml", ["image"]), false);
  assert.equal(validateFileBuffer(jpeg, "image/png", ["image"]), false);
  assert.equal(validateFileBuffer(png, "application/pdf", ["document"]), false);
  assert.equal(getDeclaredKind("video/mp4"), "video");
  assert.equal(getDeclaredKind("image/svg+xml"), null);
});

test("disk upload validator rejects spoofed contents and removes the rejected file", async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "upload-check-"));
  const filePath = path.join(directory, "spoofed.png");
  await fs.writeFile(filePath, Buffer.from("<svg onload='x'>"));
  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  let nextCalled = false;
  const validate = createDiskUploadValidator({
    allowedKinds: ["image"],
    kindForField: () => "image",
  });

  try {
    await validate(
      {
        files: [
          {
            fieldname: "profilePicture",
            mimetype: "image/png",
            size: 15,
            path: filePath,
          },
        ],
      },
      response,
      () => {
        nextCalled = true;
      },
    );

    assert.equal(response.statusCode, 400);
    assert.equal(nextCalled, false);
    await assert.rejects(fs.access(filePath));
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});

test("Cloudinary middleware validates bytes before forwarding images", async () => {
  let cloudinaryUploads = 0;
  const cloudinary = {
    uploader: {
      async upload(filePath) {
        cloudinaryUploads += 1;
        const content = await fs.readFile(filePath);
        assert.equal(getSignatureKind(content), "image");
        return {
          secure_url: "https://images.example.test/product.webp",
          public_id: "products/product-1",
        };
      },
    },
  };
  const app = express();
  app.post(
    "/upload",
    createCloudinaryUpload({
      cloudinary,
      folder: "products",
      maxFileSize: 1024,
      maxFiles: 1,
      transformation: [],
    }).fields([{ name: "mainImage", maxCount: 1 }]),
    (req, res) =>
      res.json({
        path: req.files.mainImage[0].path,
        filename: req.files.mainImage[0].filename,
      }),
  );
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

  try {
    const endpoint = `http://127.0.0.1:${server.address().port}/upload`;
    const validForm = new FormData();
    validForm.append(
      "mainImage",
      new Blob(
        [Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
        { type: "image/png" },
      ),
      "product.png",
    );
    const validResponse = await fetch(endpoint, {
      method: "POST",
      body: validForm,
    });
    const uploaded = await validResponse.json();
    assert.equal(validResponse.status, 200);
    assert.equal(uploaded.path, "https://images.example.test/product.webp");
    assert.equal(uploaded.filename, "products/product-1");

    const invalidForm = new FormData();
    invalidForm.append(
      "mainImage",
      new Blob([Buffer.from("<svg onload='x'>")], { type: "image/png" }),
      "spoofed.png",
    );
    const invalidResponse = await fetch(endpoint, {
      method: "POST",
      body: invalidForm,
    });
    assert.equal(invalidResponse.status, 400);
    assert.equal(cloudinaryUploads, 1);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
