/**
 * EnergyGrid Data Aggregator - Entry Point
 *
 * Fetches real-time telemetry from 500 solar inverters while respecting:
 * - Rate limit: 1 request per second
 * - Batch limit: Max 10 devices per request
 * - Security: MD5 signature required
 */

const { aggregateDeviceData } = require("./services/aggregator");
const { displayReport, saveReport } = require("./services/reporter");

async function main() {
  try {
    const report = await aggregateDeviceData();
    displayReport(report);
    saveReport(report, "aggregated_report.json");
  } catch (error) {
    console.error("\nFatal error:", error.message);
    process.exit(1);
  }
}

main();
