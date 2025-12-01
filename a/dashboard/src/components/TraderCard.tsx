'use client';

import React from 'react';
import { Trader } from '@/types';
import Chart from './Chart';
import styles from './TraderCard.module.css';

interface TraderCardProps {
    trader: Trader;
    onDetailClick: (traderId: string) => void;
}

export const TraderCard: React.FC<TraderCardProps> = ({ trader, onDetailClick }) => {
    const chartSymbol = 'BTCUSDT';

    return (
        <div className={styles.card}>
            <div className={styles.left}>
                <div className={styles.avatar}>
                    {trader.avatarUrl ? (
                        <img
                            src={trader.avatarUrl}
                            alt={trader.name}
                            onError={(e) => {
                                const target = e.currentTarget;
                                if (target.src !== '/images/traders/d.png') {
                                    target.src = '/images/traders/d.png';
                                }
                            }}
                            className={styles.avatarImage}
                        />
                    ) : (
                        <div className={styles.avatarPlaceholder}>{trader.name.charAt(0)}</div>
                    )}
                </div>
                <div className={styles.info}>
                    <h3>{trader.name}</h3>
                    <span className={styles.id}>ID: {trader.id}</span>

                </div>
            </div>

            <div className={styles.center}>
                <Chart symbol={chartSymbol} />
            </div>

            <div className={styles.right}>
                {trader.isSimulation ? (
                    <div className={styles.statRow}>
                        <span className={styles.label}>Total Value</span>
                        <span className={styles.value} style={{ color: '#E0E3EB' }}>
                            ${trader.totalBalanceUsdt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                    </div>
                ) : (
                    <div className={styles.statRow}>
                        <span className={styles.label}>Profit</span>
                        <span className={styles.value} style={{ color: trader.totalProfit >= 0 ? '#26a69a' : '#ef5350' }}>
                            {trader.totalProfit >= 0 ? '+' : ''}{trader.totalProfitPercent.toFixed(2)}%
                            <span style={{ fontSize: '0.8em', marginLeft: '4px', color: '#888' }}>
                                (${trader.totalProfit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                            </span>
                        </span>
                    </div>
                )}

                <div className={styles.assetList}>
                    {trader.assets
                        .filter(a => a.asset === 'BTC' || a.asset === 'USDT')
                        .map((asset, idx) => (
                            <div key={idx} className={styles.assetItem}>
                                <span>{asset.asset}</span>
                                <span>${asset.usdtValue ? asset.usdtValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}</span>
                            </div>
                        ))}
                </div>

                {!trader.isSimulation && (
                    <button className={styles.detailBtn} onClick={() => onDetailClick(trader.id)}>
                        Detail
                    </button>
                )}
            </div>
        </div>
    );
};
