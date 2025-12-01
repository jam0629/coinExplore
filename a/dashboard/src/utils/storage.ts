import { Trader } from '@/types';

const STORAGE_KEY = 'trader_api_keys';

interface StoredKey {
    id: string;
    username: string;
    proxyPort: string;
}

export const saveApiKeys = (keys: StoredKey[]) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
    }
};

export const getApiKeys = (): StoredKey[] => {
    if (typeof window !== 'undefined') {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    }
    return [];
};

export const clearApiKeys = () => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
    }
};
