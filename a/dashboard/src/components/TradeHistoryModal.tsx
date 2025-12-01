'use client';

import React from 'react';
import { Order } from '@/types';
import styles from './TradeHistoryModal.module.css';

interface TradeHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    traderName: string;
    history: Order[];
}

export const TradeHistoryModal: React.FC<TradeHistoryModalProps> = ({ isOpen, onClose, traderName, history }) => {
    if (!isOpen) return null;

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <div className={styles.header}>
                    <h2>{traderName} - Trade History</h2>
                    <button className={styles.closeBtn} onClick={onClose}>&times;</button>
                </div>
                <div className={styles.content}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Symbol</th>
                                <th>Side</th>
                                <th>Price</th>
                                <th>Qty</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.length > 0 ? (
                                history.map((order, index) => (
                                    <tr key={order.id || `${order.time}-${index}`}>
                                        <td>{new Date(order.time).toLocaleString('ko-KR')}</td>
                                        <td>{order.symbol}</td>
                                        <td className={order.side === 'BUY' ? styles.buy : styles.sell}>{order.side}</td>
                                        <td>{!isNaN(order.price) && order.price !== undefined ? order.price.toLocaleString() : 'N/A'}</td>
                                        <td>{!isNaN(order.qty) && order.qty !== undefined ? order.qty : 'N/A'}</td>
                                        <td>{order.status}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className={styles.empty}>No trade history available</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
