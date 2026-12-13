const unsafeKeyNames = new Set(["__proto__", "prototype", "constructor"]);

const hasUnsafeMongoKey = (value, depth = 0) => {
  if (!value || typeof value !== "object") {
    return false;
  }

  if (depth > 20) {
    return true;
  }

  return Object.entries(value).some(
    ([key, nestedValue]) =>
      key.startsWith("$") ||
      key.includes(".") ||
      unsafeKeyNames.has(key) ||
      hasUnsafeMongoKey(nestedValue, depth + 1),
  );
};

const mongoKeyGuard = (req, res, next) => {
  if (
    hasUnsafeMongoKey(req.body) ||
    hasUnsafeMongoKey(req.query) ||
    hasUnsafeMongoKey(req.params)
  ) {
    return res.status(400).json({
      success: false,
      message: "Request contains unsupported field names.",
    });
  }

  next();
};

module.exports = mongoKeyGuard;
