# Daraja Lesson 3: OAuth and Access Tokens Exercise

This project implements the Daraja OAuth 2.0 Client Credentials flow with in-memory caching and automatic token expiry handling.

---

## 📁 Project Structure

- [.env](file:///d:/Mctaba/Mctaba-projects/daraja/.env) & [.env.example](file:///d:/Mctaba/Mctaba-projects/daraja/.env.example): Environment credentials (`MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_ENV`, `PORT`).
- [base64-demo.js](file:///d:/Mctaba/Mctaba-projects/daraja/base64-demo.js): Demonstrates combining credentials into `key:secret` and Base64-encoding them using native Node.js `Buffer`.
- [mpesa.js](file:///d:/Mctaba/Mctaba-projects/daraja/mpesa.js): Main Daraja client module using Axios, with in-memory caching and a 60-second safety buffer before expiry.
- [mpesa-fetch.js](file:///d:/Mctaba/Mctaba-projects/daraja/mpesa-fetch.js): Alternative zero-dependency implementation using Node.js native `fetch`.
- [server.js](file:///d:/Mctaba/Mctaba-projects/daraja/server.js): Express server testing endpoints:
  - `GET /api/health`: Verifies environment setup.
  - `GET /api/mpesa/token`: Returns access token preview and timing (`fetch_time_ms`) to observe caching.
  - `POST /api/mpesa/clear-cache`: Clears cached token for testing.

---

## 🚀 Step 1: Configure Credentials

Open [.env](file:///d:/Mctaba/Mctaba-projects/daraja/.env) and replace the placeholders with your actual Daraja sandbox credentials from the [Safaricom Developer Portal](https://developer.safaricom.co.ke/):

```env
PORT=3000
MPESA_ENV=sandbox
MPESA_CONSUMER_KEY=your_actual_consumer_key
MPESA_CONSUMER_SECRET=your_actual_consumer_secret
```

---

## 🧪 Step 2: Try Base64 Encoding Demo

Run the standalone script to see how credentials turn into an HTTP Basic Authorization header:

```bash
npm run demo:base64
```

---

## 🏃 Step 3: Start the Express Server

Run the development server:

```bash
npm run dev
# Or: npm start
```

---

## 🔬 Step 4: Run the Practical Exercise

### 1. Test Health Check
In another terminal, check that configuration is recognized:
```bash
curl http://localhost:3000/api/health
```

### 2. Verify Caching Latency
Hit the token endpoint multiple times in a row:
```bash
curl http://localhost:3000/api/mpesa/token
curl http://localhost:3000/api/mpesa/token
curl http://localhost:3000/api/mpesa/token
```
- **First request**: Takes **200–500ms** (network request to Daraja sandbox).
- **Subsequent requests**: Takes **< 5ms** (served instantly from in-memory cache).

### 3. Test Cache Expiry / Reset
You can clear the cache to observe a fresh network round-trip:
```bash
curl -X POST http://localhost:3000/api/mpesa/clear-cache
curl http://localhost:3000/api/mpesa/token
```
Restarting the server also resets memory cache as expected.
