import { Asset, Order, KlineData } from '@/types';

const proxyFetch = async (port: string, endpoint: string, params: Record<string, any> = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const url = `http://localhost:${port}${endpoint}${queryParams ? `?${queryParams}` : ''}`;

    try {
        const res = await fetch(url);

        if (!res.ok) {
            const text = await res.text();
            let error;
            try {
                error = JSON.parse(text);
            } catch {
                error = { msg: text };
            }
            console.error(`Proxy API Error (${res.status}):`, error);
            throw new Error(error.msg || error.message || 'API Request Failed');
        }

        return res.json();
    } catch (error) {
        console.error('Fetch Error:', error);
        throw error;
    }
};

export const getAccountInfo = async (proxyPort: string) => {
    const data = await proxyFetch(proxyPort, '/api/account');

    // Filter assets with non-zero balance
    const balances = data.balances.filter((b: any) => parseFloat(b.free) > 0 || parseFloat(b.locked) > 0);

    return balances.map((b: any) => ({
        asset: b.asset,
        free: parseFloat(b.free),
        locked: parseFloat(b.locked),
        total: parseFloat(b.free) + parseFloat(b.locked),
        btcValue: 0,
        usdtValue: 0
    }));
};

export const getOrders = async (proxyPort: string, symbol: string = 'BTCUSDT'): Promise<Order[]> => {
    const data = await proxyFetch(proxyPort, '/api/orders', { symbol });
    return data.slice(0, 10).map((order: any) => ({
        id: order.id,
        symbol: order.symbol,
        side: order.side,
        price: parseFloat(order.price),
        qty: parseFloat(order.qty),
        time: order.time,
        status: order.status || 'FILLED',
    }));
};

export const getPrice = async (symbol: string) => {
    const res = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${symbol}`);
    const data = await res.json();
    return parseFloat(data.price);
};

// Fetch all ticker prices efficiently
export const getAllPrices = async (): Promise<Record<string, number>> => {
    const res = await fetch('https://api.binance.com/api/v3/ticker/price');
    const data = await res.json();

    const priceMap: Record<string, number> = {};
    data.forEach((item: any) => {
        priceMap[item.symbol] = parseFloat(item.price);
    });
    return priceMap;
};

// Fetch historical klines from Binance Mainnet (Public API)
export const getKlines = async (symbol: string = 'BTCUSDT', interval: string = '1m', limit: number = 100): Promise<KlineData[]> => {
    const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`);
    const data = await res.json();

    return data.map((k: any) => ({
        time: k[0] / 1000, // Convert ms to seconds for lightweight-charts
        open: parseFloat(k[1]),
        high: parseFloat(k[2]),
        low: parseFloat(k[3]),
        close: parseFloat(k[4]),
    }));
};
