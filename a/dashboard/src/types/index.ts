export interface Trader {
  id: string;
  name: string;
  username?: string;
  avatarUrl: string;
  proxyPort?: string;
  assets: Asset[];
  totalBalanceBtc: number;
  totalBalanceUsdt: number;
  totalProfit: number;
  totalProfitPercent: number;
  weeklyProfit: number;
  weeklyProfitPercent: number;
  history: Order[];
  isSimulation?: boolean;
}

export interface Asset {
  asset: string;
  free: number;
  locked: number;
  total: number;
  btcValue: number; // Estimated value in BTC
  usdtValue: number; // Estimated value in USDT
}

export interface Order {
  id: number;
  symbol: string;
  side: 'BUY' | 'SELL';
  price: number;
  qty: number;
  time: number;
  status: string;
}

export interface KlineData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export type SortOption = 'BALANCE_DESC' | 'BALANCE_ASC';
