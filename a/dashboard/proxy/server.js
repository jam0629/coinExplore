const express = require('express');
const cors = require('cors');
const axios = require('axios');
const crypto = require('crypto');

const app = express();
const PORT = process.argv[2] || 8080; // Get port from command line arg or default to 8080

app.use(cors());
app.use(express.json());

const BASE_URL = 'https://testnet.binance.vision';

// Helper to sign query string
const signRequest = (queryString, apiSecret) => {
  return crypto
    .createHmac('sha256', apiSecret)
    .update(queryString)
    .digest('hex');
};

// Proxy Middleware for Binance API
const binanceProxy = async (req, res) => {
  const { apiKey, secretKey, ...params } = req.query;

  if (!apiKey || !secretKey) {
    return res.status(400).json({ msg: 'Missing apiKey or secretKey' });
  }

  const timestamp = Date.now();
  const queryParams = {
    ...params,
    timestamp,
    recvWindow: 5000,
  };

  const queryString = new URLSearchParams(queryParams).toString();
  const signature = signRequest(queryString, secretKey);
  
  const endpoint = req.path.replace('/api', '/api/v3'); // Map /api/account -> /api/v3/account
  const url = `${BASE_URL}${endpoint}?${queryString}&signature=${signature}`;

  try {
    const response = await axios.get(url, {
      headers: {
        'X-MBX-APIKEY': apiKey,
      },
    });
    res.json(response.data);
  } catch (error) {
    console.error(`Proxy Error [${endpoint}]:`, error.response?.data || error.message);
    res.status(error.response?.status || 500).json(error.response?.data || { msg: 'Proxy Request Failed' });
  }
};

// Routes
app.get('/api/account', binanceProxy);
app.get('/api/orders', (req, res) => {
    // Map /api/orders to /api/v3/myTrades or /api/v3/allOrders based on needs.
    // Dashboard uses /api/orders to get trade history.
    // Binance Spot API for trades is /api/v3/myTrades
    req.url = '/api/myTrades'; 
    req.path = '/api/myTrades'; // Manually adjust path for the proxy logic if needed, or just call binanceProxy directly with adjusted path logic
    
    // Actually, let's just create a specific handler or adjust the generic one.
    // Let's make binanceProxy more flexible or just hardcode for now.
    
    // Re-implementing for clarity:
    const { apiKey, secretKey, symbol = 'BTCUSDT', ...params } = req.query;

    if (!apiKey || !secretKey) {
        return res.status(400).json({ msg: 'Missing apiKey or secretKey' });
    }

    const timestamp = Date.now();
    const queryParams = {
        symbol,
        ...params,
        timestamp,
        recvWindow: 5000,
    };

    const queryString = new URLSearchParams(queryParams).toString();
    const signature = signRequest(queryString, secretKey);
    const url = `${BASE_URL}/api/v3/myTrades?${queryString}&signature=${signature}`;

    axios.get(url, { headers: { 'X-MBX-APIKEY': apiKey } })
        .then(response => res.json(response.data))
        .catch(error => {
            console.error('Proxy Orders Error:', error.response?.data || error.message);
            res.status(error.response?.status || 500).json(error.response?.data || { msg: 'Proxy Request Failed' });
        });
});

app.listen(PORT, () => {
  console.log(`Local Proxy Server running on http://localhost:${PORT}`);
  console.log(`Target: ${BASE_URL}`);
});
