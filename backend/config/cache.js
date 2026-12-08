const NodeCache = require("node-cache");

// 60-second TTL for in-memory caching
const cache = new NodeCache({ stdTTL: 60 });

const DOCTORS_CACHE_KEY = "doctors:all";

module.exports = { cache, DOCTORS_CACHE_KEY };
