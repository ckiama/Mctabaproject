// mpesa.js
const axios = require('axios');

// Token cache in memory
let cachedToken = null;
let tokenExpiryTime = null;

/**
 * Get the base URL for the Daraja API based on current environment.
 *
 * @returns {string} The base URL
 */
function getBaseUrl() {
  return process.env.MPESA_ENV === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';
}

/**
 * Get an OAuth access token from the Daraja API.
 * Uses caching to avoid unnecessary requests. Tokens are valid for ~1 hour.
 *
 * @returns {Promise<string>} The access token
 */
async function getAccessToken() {
  // Check if we have a valid cached token
  // Subtract 60 seconds (60,000 ms) buffer to avoid tokens expiring mid-flight
  if (cachedToken && tokenExpiryTime && Date.now() < tokenExpiryTime - 60000) {
    return cachedToken;
  }

  const consumerKey = process.env.MPESA_CONSUMER_KEY;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET;

  if (!consumerKey || !consumerSecret) {
    throw new Error(
      'Missing M-Pesa credentials. Set MPESA_CONSUMER_KEY and MPESA_CONSUMER_SECRET in your .env file.'
    );
  }

  // Base64 encode key:secret
  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
  const baseUrl = getBaseUrl();

  try {
    const response = await axios.get(
      `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      }
    );

    const { access_token, expires_in } = response.data;

    // Cache the token
    cachedToken = access_token;
    // expires_in is in seconds, convert to milliseconds and add to current time
    tokenExpiryTime = Date.now() + parseInt(expires_in, 10) * 1000;

    console.log(
      `[Daraja OAuth] New access token obtained. Expires in ${expires_in} seconds.`
    );

    return cachedToken;
  } catch (error) {
    // Clear cache on error so next attempt tries fresh
    cachedToken = null;
    tokenExpiryTime = null;

    if (error.response) {
      console.error('[Daraja OAuth] Error response:', error.response.status, error.response.data);
      throw new Error(`Daraja OAuth failed (${error.response.status}): ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      console.error('[Daraja OAuth] No response received:', error.message);
      throw new Error('Could not reach Daraja API. Check your internet connection.');
    } else {
      console.error('[Daraja OAuth] Error:', error.message);
      throw error;
    }
  }
}

/**
 * Clear the cached token manually (useful for testing or resetting state).
 */
function clearTokenCache() {
  cachedToken = null;
  tokenExpiryTime = null;
}

module.exports = {
  getAccessToken,
  getBaseUrl,
  clearTokenCache,
};
