// server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { getAccessToken, clearTokenCache } = require('./mpesa');

const app = express();
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mpesa_configured: !!process.env.MPESA_CONSUMER_KEY && !!process.env.MPESA_CONSUMER_SECRET,
    environment: process.env.MPESA_ENV || 'not set',
  });
});

// Test OAuth endpoint with latency inspection for cache verification
app.get('/api/mpesa/token', async (req, res) => {
  try {
    const startTime = Date.now();
    const token = await getAccessToken();
    const duration = Date.now() - startTime;

    res.json({
      success: true,
      token_preview: token ? `${token.substring(0, 20)}...` : null,
      fetch_time_ms: duration,
      source: duration < 20 ? 'cache' : 'daraja_network',
      message:
        duration < 20
          ? 'Token returned from cache (fast)'
          : 'Token fetched from Daraja (network request)',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Helper endpoint to manually clear cache for testing practical exercises
app.post('/api/mpesa/clear-cache', (req, res) => {
  clearTokenCache();
  res.json({ success: true, message: 'Token cache cleared' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.MPESA_ENV || 'sandbox'}`);
});
