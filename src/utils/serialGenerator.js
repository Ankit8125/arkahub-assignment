/**
 * Serial Number Generator
 * Generates device serial numbers in format SN-XXX
 */

/**
 * Generate an array of serial numbers
 * @param {number} count - Number of serial numbers to generate
 * @returns {string[]} Array of serial numbers (SN-000, SN-001, ..., SN-499)
 */
function generateSerialNumbers(count) {
  const serialNumbers = [];
  for (let i = 0; i < count; i++) {
    serialNumbers.push(`SN-${String(i).padStart(3, "0")}`);
  }
  return serialNumbers;
}

module.exports = { generateSerialNumbers };
