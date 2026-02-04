/**
 * API Client
 * Handles HTTP requests to the EnergyGrid API
 */

const http = require("http");
const config = require("../config");
const { generateSignature } = require("../utils/signature");
const { sleep } = require("../utils/helpers");

/**
 * Make a single API request to fetch device data
 * @param {string[]} snList - Array of serial numbers to query
 * @returns {Promise<Object>} Response object with success status and data
 */
function makeRequest(snList) {
  return new Promise((resolve, reject) => {
    const timestamp = Date.now().toString();
    const signature = generateSignature(config.endpoint, config.token, timestamp);

    const postData = JSON.stringify({ sn_list: snList });

    const options = {
      hostname: "localhost",
      port: 3000,
      path: config.endpoint,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(postData),
        timestamp: timestamp,
        signature: signature,
      },
    };

    const req = http.request(options, (res) => {
      let data = "";

      res.on("data", (chunk) => {
        data += chunk;
      });

      res.on("end", () => {
        if (res.statusCode === 200) {
          try {
            const parsed = JSON.parse(data);
            resolve({ success: true, data: parsed.data, statusCode: res.statusCode });
          } catch (e) {
            reject(new Error("Failed to parse response"));
          }
        } else if (res.statusCode === 429) {
          resolve({ success: false, statusCode: 429, message: "Rate limited" });
        } else {
          resolve({ success: false, statusCode: res.statusCode, message: data });
        }
      });
    });

    req.on("error", (e) => {
      reject(e);
    });

    req.write(postData);
    req.end();
  });
}

/**
 * Fetch a batch of devices with automatic retry on failure
 * @param {string[]} batch - Array of serial numbers
 * @param {number} batchNumber - Current batch number (for logging)
 * @param {number} totalBatches - Total number of batches (for logging)
 * @param {number} retries - Current retry count
 * @returns {Promise<Object[]>} Array of device data objects
 */
async function fetchBatchWithRetry(batch, batchNumber, totalBatches, retries = 0) {
  try {
    const result = await makeRequest(batch);

    if (result.success) {
      return result.data;
    } else if (result.statusCode === 429 && retries < config.maxRetries) {
      console.log(
        `  [Batch ${batchNumber}/${totalBatches}] Rate limited. Retrying in ${config.retryDelay}ms... (Attempt ${retries + 1}/${config.maxRetries})`
      );
      await sleep(config.retryDelay);
      return fetchBatchWithRetry(batch, batchNumber, totalBatches, retries + 1);
    } else {
      throw new Error(`Request failed with status ${result.statusCode}: ${result.message}`);
    }
  } catch (error) {
    if (retries < config.maxRetries) {
      console.log(
        `  [Batch ${batchNumber}/${totalBatches}] Network error. Retrying... (Attempt ${retries + 1}/${config.maxRetries})`
      );
      await sleep(config.retryDelay);
      return fetchBatchWithRetry(batch, batchNumber, totalBatches, retries + 1);
    }
    throw error;
  }
}

module.exports = { makeRequest, fetchBatchWithRetry };
