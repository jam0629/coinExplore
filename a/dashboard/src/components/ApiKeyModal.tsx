'use client';

import React, { useState, useEffect } from 'react';
import { getApiKeys, saveApiKeys } from '@/utils/storage';
import styles from './ApiKeyModal.module.css';

interface ApiKeyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onSave }) => {
    const [keys, setKeys] = useState<{ id: string; username: string; proxyPort: string }[]>([]);

    useEffect(() => {
        if (isOpen) {
            const stored = getApiKeys();
            const filled = Array(5).fill(null).map((_, i) => stored[i] || { id: `trader-${i + 1}`, username: '', proxyPort: '' });
            setKeys(filled);
        }
    }, [isOpen]);

    const handleChange = (index: number, field: 'username' | 'proxyPort', value: string) => {
        const newKeys = [...keys];
        newKeys[index] = { ...newKeys[index], [field]: value };
        setKeys(newKeys);
    };

    const handleSave = () => {
        saveApiKeys(keys);
        onSave();
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <h2>Trader Settings</h2>
                <div className={styles.list}>
                    {keys.map((k, i) => (
                        <div key={i} className={styles.item}>
                            <h3>Trader {i + 1}</h3>
                            <input
                                type="text"
                                placeholder="Username (e.g. kim)"
                                value={k.username}
                                onChange={(e) => handleChange(i, 'username', e.target.value)}
                                className={styles.input}
                            />
                            <input
                                type="text"
                                placeholder="Proxy Port (e.g. 8083)"
                                value={k.proxyPort}
                                onChange={(e) => handleChange(i, 'proxyPort', e.target.value)}
                                className={styles.input}
                            />
                        </div>
                    ))}
                </div>
                <div className={styles.actions}>
                    <button onClick={onClose} className={styles.cancelBtn}>Cancel</button>
                    <button onClick={handleSave} className={styles.saveBtn}>Save</button>
                </div>
            </div>
        </div>
    );
};
