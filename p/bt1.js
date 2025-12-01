const express = require("express");
const crypto = require("crypto");
const fetch = require("node-fetch");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// 🔑 하드코딩된 Binance TESTNET API Keys
//병조
const API_KEY =
  "v02mPNUQHXFgdbHtJaEHamTsAxFGviZFfJ7oICwgkCmyaxTQTHBK1DArDaGXXQtR";
const SECRET_KEY =
  "n5RU62HXAlvUEocVAK71mBvXc9vcxDE4yUqvNN4Ec0ZgZ6i3bcINZBcyr59T9znr";

const BASE_URL = "https://testnet.binance.vision";

// 서명(Signature) 생성
function createSignature(queryString, secretKey) {
  return crypto
    .createHmac("sha256", secretKey)
    .update(queryString)
    .digest("hex");
}

// 1) 계좌 정보 조회
app.get("/api/account", async (req, res) => {
  try {
    const timestamp = Date.now();
    const recvWindow = 5000;

    const query = `timestamp=${timestamp}&recvWindow=${recvWindow}`;
    const signature = createSignature(query, SECRET_KEY); // ✅ 하드코딩

    const url = `${BASE_URL}/api/v3/account?${query}&signature=${signature}`;

    const response = await fetch(url, {
      headers: { "X-MBX-APIKEY": API_KEY }, // ✅ 하드코딩
    });

    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("Error /api/account:", err);
    res.status(500).json({ error: "Proxy error" });
  }
});

// 2) 최근 거래 내역
app.get("/api/orders", async (req, res) => {
  try {
    const symbol = req.query.symbol || "BTCUSDT";

    const timestamp = Date.now();
    const recvWindow = 5000;

    const query = `symbol=${symbol}&timestamp=${timestamp}&recvWindow=${recvWindow}`;
    const signature = createSignature(query, SECRET_KEY); // ✅ 하드코딩

    const url = `${BASE_URL}/api/v3/allOrders?${query}&signature=${signature}`;

    const response = await fetch(url, {
      headers: { "X-MBX-APIKEY": API_KEY }, // ✅ 하드코딩
    });

    const rawData = await response.json();
    console.log("RAW ORDERS:", rawData);

    const normalized = rawData.map((o) => ({
      id: o.orderId,
      symbol: o.symbol,
      side: o.side,
      status: o.status,
      time: o.updateTime || o.time,
      price: Number(o.price),
      qty: Number(o.executedQty || o.origQty),
    }));

    res.json(normalized);
  } catch (err) {
    console.error("Error /api/orders:", err);
    res.status(500).json({ error: "Proxy error" });
  }
});

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
  console.log(`🚀 Proxy server running on http://localhost:${PORT}`);
});
