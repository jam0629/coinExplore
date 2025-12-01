import { KlineData } from '@/types';
const WS_BASE_URL = 'wss://stream.binance.com:9443/ws';


export class BinanceWebSocket {
    private ws: WebSocket | null = null;
    private subscribers: Set<(data: KlineData) => void> = new Set(); // Use Set to prevent duplicates
    private currentSymbol: string | null = null;
    private isConnecting: boolean = false;
    private reconnectTimeout: NodeJS.Timeout | null = null;

    constructor() { }

    connect(symbol: string = 'BTCUSDT', interval: string = '1m') {
        // 1. If already connected to the same symbol, do nothing.
        if (this.ws && this.ws.readyState === WebSocket.OPEN && this.currentSymbol === symbol) {
            return;
        }

        // 2. If connection is already in progress, do nothing.
        if (this.isConnecting) {
            return;
        }

        // 3. If connected to a different symbol, close it first.
        if (this.ws) {
            this.disconnect();
        }

        this.isConnecting = true;
        this.currentSymbol = symbol;

        const streamName = `${symbol.toLowerCase()}@kline_${interval}`;
        const url = `${WS_BASE_URL}/${streamName}`;

        console.log(`[WS] Connecting to ${url}...`);

        try {
            this.ws = new WebSocket(url);

            this.ws.onopen = () => {
                console.log(`[WS] Connected to ${symbol}`);
                this.isConnecting = false;
                if (this.reconnectTimeout) {
                    clearTimeout(this.reconnectTimeout);
                    this.reconnectTimeout = null;
                }
            };

            this.ws.onmessage = (event) => {
                try {
                    const message = JSON.parse(event.data);
                    if (message.e === 'kline') {
                        const kline = message.k;
                        const data: KlineData = {
                            time: kline.t / 1000,
                            open: parseFloat(kline.o),
                            high: parseFloat(kline.h),
                            low: parseFloat(kline.l),
                            close: parseFloat(kline.c),
                        };
                        this.notifySubscribers(data);
                    }
                } catch (err) {
                    console.error('[WS] Parse Error:', err);
                }
            };

            this.ws.onerror = (error) => {
                console.error('[WS] Error:', error);
                // Do not immediately reconnect here, onclose will handle it
            };

            this.ws.onclose = () => {
                console.log('[WS] Disconnected');
                this.ws = null;
                this.isConnecting = false;

                // Only reconnect if we still have subscribers
                if (this.subscribers.size > 0) {
                    this.scheduleReconnect(symbol, interval);
                } else {
                    this.currentSymbol = null;
                }
            };
        } catch (e) {
            console.error('[WS] Connection Failed:', e);
            this.isConnecting = false;
            this.scheduleReconnect(symbol, interval);
        }
    }

    private scheduleReconnect(symbol: string, interval: string) {
        if (this.reconnectTimeout) return; // Already scheduled

        console.log('[WS] Scheduling reconnect in 3s...');
        this.reconnectTimeout = setTimeout(() => {
            this.reconnectTimeout = null;
            this.connect(symbol, interval);
        }, 3000); // 3-second delay to avoid rate limiting
    }

    subscribe(callback: (data: KlineData) => void) {
        this.subscribers.add(callback);

        // If not connected and not connecting, start connection
        if (!this.ws && !this.isConnecting && !this.reconnectTimeout) {
            this.connect();
        }
    }

    unsubscribe(callback: (data: KlineData) => void) {
        this.subscribers.delete(callback);

        // If no subscribers left, disconnect to save resources
        if (this.subscribers.size === 0) {
            this.disconnect();
        }
    }

    private notifySubscribers(data: KlineData) {
        this.subscribers.forEach((cb) => cb(data));
    }

    disconnect() {
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
            this.reconnectTimeout = null;
        }

        if (this.ws) {
            // Remove onclose handler to prevent auto-reconnect during manual disconnect
            this.ws.onclose = null;
            this.ws.close();
            this.ws = null;
        }
        this.currentSymbol = null;
        this.isConnecting = false;
    }
}

export const wsService = new BinanceWebSocket();
