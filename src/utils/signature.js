/**
 * Signature Generator
 * Creates MD5 signatures for API authentication
 */

const crypto = require("crypto");

/**
 * Generate MD5 signature for API requests
 * @param {string} url - The API endpoint URL
 * @param {string} token - The authentication token
 * @param {string} timestamp - Current timestamp in milliseconds
 * @returns {string} MD5 hash signature
 */
function generateSignature(url, token, timestamp) {
  const data = url + token + timestamp;
  return crypto.createHash("md5").update(data).digest("hex");
}

module.exports = { generateSignature };
