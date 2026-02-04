# EnergyGrid Data Aggregator - Client

A Node.js client application to fetch real-time telemetry from 500 solar inverters via the EnergyGrid Mock API.

## Prerequisites

- Node.js (v14 or higher)
- The Mock API server running on `http://localhost:3000`

## How to Run

### Step 1: Start the Mock API Server

```bash
# In the project root directory
npm install
npm start
```

Wait until you see:
```
⚡ EnergyGrid Mock API running on port 3000
   Constraints: 1 req/sec, Max 10 items/batch
```

### Step 2: Run the Client (in a new terminal)

```bash
node src/index.js
```

## Expected Output

```
==================================================
EnergyGrid Data Aggregator
==================================================

[1/4] Generating 500 serial numbers...
      Generated: SN-000 to SN-499

[2/4] Creating batches (max 10 per batch)...
      Created 50 batches

[3/4] Fetching data (rate limit: 1 req/sec)...
      Estimated time: ~50 seconds

      Progress: 50/50 batches (100%) | 500 devices fetched | 50.2s elapsed

[4/4] Aggregating results...

==================================================
AGGREGATION REPORT
==================================================

Summary:
  - Total Devices:    500
  - Online:           ~450 (varies)
  - Offline:          ~50 (varies)
  - Total Power:      ~1250.00 kW (varies)
  - Average Power:    ~2.50 kW (varies)
  - Fetch Time:       ~50s

==================================================
Data aggregation complete!
==================================================

Full report saved to: aggregated_report.json
```

## Approach & Design Decisions

### 1. Rate Limiting Strategy
- **Implementation**: Sequential requests with a 1-second delay between each batch
- **Why**: Simple and reliable. With 50 batches at 1 req/sec, total time is ~50 seconds
- **Trade-off**: Could use a token bucket or sliding window, but the simple `sleep(1000ms)` approach is robust and easy to understand

### 2. Batching Strategy
- **Batch Size**: 10 devices per request (maximum allowed)
- **Total Batches**: 500 devices / 10 = 50 batches
- **Why**: Maximizing batch size minimizes total requests, reducing overall fetch time

### 3. Security Implementation
- **Signature**: `MD5(URL + Token + Timestamp)`
- **Fresh Timestamp**: Generated for each request to ensure validity
- **No External Libraries**: Uses Node.js built-in `crypto` module

### 4. Error Handling
- **429 Rate Limit**: Automatic retry after 2-second delay (up to 3 retries)
- **Network Errors**: Same retry logic with exponential backoff consideration
- **Graceful Degradation**: Continues processing even if individual batches fail

### 5. Code Structure (Modular)
```
src/
├── config.js                 # Configuration constants
├── index.js                  # Entry point
├── api/
│   └── client.js             # API requests & retry logic
├── services/
│   ├── aggregator.js         # Main orchestration logic
│   └── reporter.js           # Report generation & display
└── utils/
    ├── helpers.js            # Batch creation & sleep utility
    ├── serialGenerator.js    # Serial number generation
    └── signature.js          # MD5 signature generation
```

**Separation of Concerns**:
- **API Layer** (`api/client.js`): HTTP requests, signature injection, retry logic
- **Business Logic** (`services/`): Aggregation orchestration, report generation
- **Utilities** (`utils/`): Reusable helpers (batching, signing, serial generation)
- **Configuration** (`config.js`): Centralized constants

## Assumptions

1. **Serial Number Format**: `SN-000` to `SN-499` with zero-padding to 3 digits
2. **Server Availability**: Mock API is running and accessible at `localhost:3000`
3. **Network Stability**: Reasonable network conditions (retries handle transient failures)
4. **Response Format**: Server returns `{ data: [...] }` with device objects

## Output Files

After running, you'll find:
- `aggregated_report.json` - Full JSON report with all device data and summary statistics

## Performance

| Metric | Value |
|--------|-------|
| Total Devices | 500 |
| Batch Size | 10 |
| Total Batches | 50 |
| Rate Limit | 1 req/sec |
| **Expected Time** | **~50 seconds** |
