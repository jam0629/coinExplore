'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/Header';
import { TraderCard } from '@/components/TraderCard';
import { ApiKeyModal } from '@/components/ApiKeyModal';
import { TradeHistoryModal } from '@/components/TradeHistoryModal';
import { Trader, SortOption } from '@/types';
import { getApiKeys } from '@/utils/storage';
import { getAccountInfo, getOrders, getAllPrices } from '@/services/binance';
import styles from './page.module.css';

export default function Dashboard() {
  const [traders, setTraders] = useState<Trader[]>([]);
  const [sortOption, setSortOption] = useState<SortOption>('BALANCE_DESC');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [selectedTraderId, setSelectedTraderId] = useState<string | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  const fetchTraderData = useCallback(async () => {
    const keys = getApiKeys();
    console.log('Fetched keys from storage:', keys);

    if (keys.length === 0) {
      setIsModalOpen(true);
      return;
    }

    const updatedTraders: Trader[] = await Promise.all(keys.map(async (k, index) => {
      const username = k.username?.trim();
      const proxyPort = k.proxyPort?.trim();

      if (!proxyPort) {
        console.log(`Skipping Trader ${index + 1}: Missing port`);
        return {
          id: k.id,
          name: username || `Trader ${index + 1}`,
          username: username,
          avatarUrl: `/images/traders/${username || 'd'}.png`,
          proxyPort: '',
          assets: [],
          totalBalanceBtc: 0,
          totalBalanceUsdt: 0,
          totalProfit: 0,
          totalProfitPercent: 0,
          weeklyProfit: 0,
          weeklyProfitPercent: 0,
          history: []
        };
      }

      try {
        const [assets, orders, prices] = await Promise.all([
          getAccountInfo(proxyPort),
          getOrders(proxyPort),
          getAllPrices()
        ]);

        let totalBalanceUsdt = 0;
        let totalBalanceBtc = 0;

        const valuedAssets = assets.map((asset: any) => {
          let usdtValue = 0;
          let btcValue = 0;

          if (asset.asset === 'USDT') {
            usdtValue = asset.total;
            btcValue = asset.total / (prices['BTCUSDT'] || 1);
          } else {
            const symbol = `${asset.asset}USDT`;
            const btcSymbol = `${asset.asset}BTC`;

            const price = prices[symbol] || 0;
            const btcPrice = prices[btcSymbol] || 0;

            usdtValue = asset.total * price;
            // If direct BTC pair doesn't exist, estimate via USDT
            btcValue = asset.total * btcPrice;
            if (btcValue === 0 && price > 0 && prices['BTCUSDT']) {
              btcValue = usdtValue / prices['BTCUSDT'];
            }
          }

          totalBalanceBtc += btcValue;

          return {
            ...asset,
            usdtValue,
            btcValue
          };
        });

        // Recalculate Total Balance based ONLY on BTC and USDT
        totalBalanceUsdt = valuedAssets.reduce((sum: number, a: any) => {
          if (a.asset === 'BTC' || a.asset === 'USDT') {
            return sum + a.usdtValue;
          }
          return sum;
        }, 0);

        // Dynamic Profit Calculation
        // Baseline: (1 BTC * Current Price) + 10,000 USDT
        // Profit based ONLY on BTC and USDT holdings
        const btcPrice = prices['BTCUSDT'] || 0;
        const baseline = btcPrice + 10000;

        const btcAndUsdtBalance = valuedAssets.reduce((sum: number, a: any) => {
          if (a.asset === 'BTC' || a.asset === 'USDT') {
            return sum + a.usdtValue;
          }
          return sum;
        }, 0);

        const totalProfit = btcAndUsdtBalance - baseline;
        const totalProfitPercent = baseline > 0 ? (totalProfit / baseline) * 100 : 0;

        return {
          id: k.id,
          name: username || `Trader ${index + 1}`,
          username: username,
          avatarUrl: `/images/traders/${username || 'd'}.png`,
          proxyPort,
          assets: valuedAssets,
          totalBalanceBtc,
          totalBalanceUsdt,
          totalProfit,
          totalProfitPercent,
          weeklyProfit: 0, // Unused
          weeklyProfitPercent: 0, // Unused
          history: orders
        };
      } catch (error) {
        console.error(`Error fetching data for ${k.id}:`, error);
        return {
          id: k.id,
          name: username || `Trader ${index + 1} (Error)`,
          username: username,
          avatarUrl: `/images/traders/${username || 'd'}.png`,
          proxyPort,
          assets: [],
          totalBalanceBtc: 0,
          totalBalanceUsdt: 0,
          totalProfit: 0,
          totalProfitPercent: 0,
          weeklyProfit: 0,
          weeklyProfitPercent: 0,
          history: []
        };
      }
    }));

    // Add Benchmark Trader "돌맹이" (Rock)
    // Holdings: 1 BTC + 10,000 USDT
    // No API connection, purely simulated based on current BTC price
    try {
      const prices = await getAllPrices();
      const btcPrice = prices['BTCUSDT'] || 0;
      const rockBtcValue = 1 * btcPrice;
      const rockUsdtValue = 10000;
      const rockTotalValue = rockBtcValue + rockUsdtValue;

      const rockTrader: Trader = {
        id: 'rock-benchmark',
        name: '돌맹이',
        avatarUrl: '/images/traders/rock.png',
        proxyPort: '',
        assets: [
          { asset: 'BTC', free: 1, locked: 0, total: 1, btcValue: 1, usdtValue: rockBtcValue },
          { asset: 'USDT', free: 10000, locked: 0, total: 10000, btcValue: 10000 / btcPrice, usdtValue: 10000 }
        ],
        totalBalanceBtc: 1 + (10000 / btcPrice),
        totalBalanceUsdt: rockTotalValue,
        totalProfit: 0, // Not used for Benchmark
        totalProfitPercent: 0, // Not used for Benchmark
        weeklyProfit: 0,
        weeklyProfitPercent: 0,
        history: [],
        isSimulation: true
      };

      updatedTraders.push(rockTrader);
    } catch (e) {
      console.error('Failed to add benchmark trader:', e);
    }

    setTraders(updatedTraders);
    setLastUpdated(new Date());
  }, []);

  useEffect(() => {
    fetchTraderData();
    const interval = setInterval(fetchTraderData, 5000);
    return () => clearInterval(interval);
  }, [fetchTraderData]);

  const handleSort = (option: SortOption) => {
    setSortOption(option);
  };

  const sortedTraders = [...traders].sort((a, b) => {
    switch (sortOption) {
      case 'BALANCE_DESC':
        return b.totalBalanceUsdt - a.totalBalanceUsdt;
      case 'BALANCE_ASC':
        return a.totalBalanceUsdt - b.totalBalanceUsdt;
      default:
        return 0;
    }
  });

  const handleDetailClick = (traderId: string) => {
    setSelectedTraderId(traderId);
    setIsHistoryModalOpen(true);
  };

  const handleCloseHistoryModal = () => {
    setIsHistoryModalOpen(false);
    setSelectedTraderId(null);
  };

  const selectedTrader = traders.find(t => t.id === selectedTraderId);

  return (
    <main className={styles.main}>
      <Header onSortChange={handleSort} />

      <div className={styles.container}>
        <div className={styles.toolbar}>
          <span className={styles.updateTime}>
            Last updated: {lastUpdated ? lastUpdated.toLocaleTimeString() : 'Loading...'}
          </span>
          <button className={styles.settingsBtn} onClick={() => setIsModalOpen(true)}>
            API Settings
          </button>
        </div>

        <div className={styles.grid}>
          {sortedTraders.map((trader) => (
            <TraderCard
              key={trader.id}
              trader={trader}
              onDetailClick={handleDetailClick}
            />
          ))}
        </div>
      </div>

      <ApiKeyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={fetchTraderData}
      />

      {selectedTrader && (
        <TradeHistoryModal
          isOpen={isHistoryModalOpen}
          onClose={handleCloseHistoryModal}
          traderName={selectedTrader.name}
          history={selectedTrader.history}
        />
      )}
    </main>
  );
}
