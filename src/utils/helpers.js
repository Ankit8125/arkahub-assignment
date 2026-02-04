/**
 * Helper Utilities
 * Common utility functions for batching and rate limiting
 */

/**
 * Split an array into smaller batches
 * @param {Array} items - Array to split
 * @param {number} batchSize - Maximum items per batch
 * @returns {Array[]} Array of batches
 */
function createBatches(items, batchSize) {
  const batches = [];
  for (let i = 0; i < items.length; i += batchSize) {
    batches.push(items.slice(i, i + batchSize));
  }
  return batches;
}

/**
 * Sleep for specified milliseconds (for rate limiting)
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { createBatches, sleep };
