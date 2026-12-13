const sanitizeHtml = require("sanitize-html");

const sanitizeRichText = (value) => {
  if (typeof value !== "string") {
    return value;
  }

  return sanitizeHtml(value, {
    allowedTags: ["br", "em", "strong"],
    allowedAttributes: {},
  });
};

module.exports = sanitizeRichText;
