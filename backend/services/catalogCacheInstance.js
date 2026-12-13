const { redisClient } = require("../middleware/rateLimiters");
const createCatalogCache = require("./catalogCache");

module.exports = createCatalogCache(() => redisClient);
