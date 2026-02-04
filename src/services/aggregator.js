/**
 * Aggregator Service
 * Main orchestration logic for fetching and aggregating device data
 */

const config = require("../config");
const { generateSerialNumbers } = require("../utils/serialGenerator");
const { createBatches, sleep } = require("../utils/helpers");
const { fetchBatchWithRetry } = require("../api/client");
const { generateReport } = require("./reporter");

/**
 * Main function to aggregate device data from all inverters
 * @returns {Promise<Object>} Aggregated report with all device data
 */
async function aggregateDeviceData() {
  console.log("=".repeat(50));
  console.log("EnergyGrid Data Aggregator");
  console.log("=".repeat(50));

  // Step 1: Generate serial numbers
  console.log(`\n[1/4] Generating ${config.totalDevices} serial numbers...`);
  const serialNumbers = generateSerialNumbers(config.totalDevices);
  console.log(`      Generated: ${serialNumbers[0]} to ${serialNumbers[serialNumbers.length - 1]}`);

  // Step 2: Create batches
  console.log(`\n[2/4] Creating batches (max ${config.batchSize} per batch)...`);
  const batches = createBatches(serialNumbers, config.batchSize);
  console.log(`      Created ${batches.length} batches`);

  // Step 3: Fetch data with rate limiting
  console.log(`\n[3/4] Fetching data (rate limit: 1 req/sec)...`);
  console.log(`      Estimated time: ~${batches.length} seconds\n`);

  const allResults = [];
  const startTime = Date.now();

  for (let i = 0; i < batches.length; i++) {
    const batchNumber = i + 1;

    // Rate limiting: wait before each request (except first)
    if (i > 0) {
      await sleep(config.rateLimit);
    }

    try {
      const batchData = await fetchBatchWithRetry(batches[i], batchNumber, batches.length);
      allResults.push(...batchData);

      // Progress indicator
      const progress = Math.round((batchNumber / batches.length) * 100);
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      process.stdout.write(
        `\r      Progress: ${batchNumber}/${batches.length} batches (${progress}%) | ${allResults.length} devices fetched | ${elapsed}s elapsed`
      );
    } catch (error) {
      console.error(`\n      Error on batch ${batchNumber}: ${error.message}`);
    }
  }

  const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log("\n");

  // Step 4: Aggregate results
  console.log("[4/4] Aggregating results...\n");

  const aggregatedReport = generateReport(allResults, totalTime);

  return aggregatedReport;
}

module.exports = { aggregateDeviceData };
