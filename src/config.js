/**
 * Configuration constants for the EnergyGrid Data Aggregator
 */

module.exports = {
  baseUrl: "http://localhost:3000",
  endpoint: "/device/real/query",
  token: "interview_token_123",
  batchSize: 10,
  rateLimit: 1000, // 1 request per second (in ms)
  totalDevices: 500,
  maxRetries: 3,
  retryDelay: 2000, // Wait 2s before retry on 429
};
