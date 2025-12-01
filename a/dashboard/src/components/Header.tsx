'use client';

import React from 'react';
import { SortOption } from '@/types';
import styles from './Header.module.css';

interface HeaderProps {
    onSortChange: (option: SortOption) => void;
}

export const Header: React.FC<HeaderProps> = ({ onSortChange }) => {
    return (
        <header className={styles.header}>
            <div className={styles.motto}>
                <h1>투자는 본인의 판단과 책임으로</h1>
            </div>
            <div className={styles.controls}>
                <select
                    className={styles.select}
                    onChange={(e) => onSortChange(e.target.value as SortOption)}
                >
                    <option value="BALANCE_DESC">총 자산순 (내림차순)</option>
                    <option value="BALANCE_ASC">총 자산순 (오름차순)</option>
                </select>
            </div>
        </header>
    );
};
