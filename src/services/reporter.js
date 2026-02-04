/**
 * Reporter Service
 * Generates and displays aggregation reports
 */

const fs = require("fs");

/**
 * Generate a summary report from device data
 * @param {Object[]} results - Array of device data objects
 * @param {string} totalTime - Total fetch time in seconds
 * @returns {Object} Aggregated report object
 */
function generateReport(results, totalTime) {
  const onlineDevices = results.filter((d) => d.status === "Online");
  const offlineDevices = results.filter((d) => d.status === "Offline");

  const totalPower = results.reduce((sum, d) => {
    return sum + parseFloat(d.power);
  }, 0);

  const report = {
    summary: {
      totalDevices: results.length,
      onlineCount: onlineDevices.length,
      offlineCount: offlineDevices.length,
      totalPowerKW: totalPower.toFixed(2) + " kW",
      averagePowerKW: (totalPower / results.length).toFixed(2) + " kW",
      fetchTimeSeconds: totalTime,
    },
    devicesByStatus: {
      online: onlineDevices.map((d) => d.sn),
      offline: offlineDevices.map((d) => d.sn),
    },
    rawData: results,
  };

  return report;
}

/**
 * Display report summary to console
 * @param {Object} report - The aggregated report object
 */
function displayReport(report) {
  console.log("=".repeat(50));
  console.log("AGGREGATION REPORT");
  console.log("=".repeat(50));
  console.log("\nSummary:");
  console.log(`  - Total Devices:    ${report.summary.totalDevices}`);
  console.log(`  - Online:           ${report.summary.onlineCount}`);
  console.log(`  - Offline:          ${report.summary.offlineCount}`);
  console.log(`  - Total Power:      ${report.summary.totalPowerKW}`);
  console.log(`  - Average Power:    ${report.summary.averagePowerKW}`);
  console.log(`  - Fetch Time:       ${report.summary.fetchTimeSeconds}s`);

  if (report.devicesByStatus.offline.length > 0) {
    console.log(`\nOffline Devices (${report.devicesByStatus.offline.length}):`);
    console.log(`  ${report.devicesByStatus.offline.join(", ")}`);
  }

  console.log("\n" + "=".repeat(50));
  console.log("Data aggregation complete!");
  console.log("=".repeat(50));
}

/**
 * Save report to JSON file
 * @param {Object} report - The report to save
 * @param {string} outputPath - File path for output
 */
function saveReport(report, outputPath) {
  fs.writeFileSync(outputPath, JSON.stringify(report, null, 2));
  console.log(`\nFull report saved to: ${outputPath}`);
}

module.exports = { generateReport, displayReport, saveReport };
