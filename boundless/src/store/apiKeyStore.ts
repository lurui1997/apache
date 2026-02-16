import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ApiKey } from '@/types';

interface ApiKeyState {
  apiKeys: ApiKey[];
  
  // Actions
  createApiKey: (name: string) => ApiKey;
  deleteApiKey: (id: string) => void;
  updateApiKeyName: (id: string, name: string) => void;
  incrementCallCount: (id: string) => void;
}

// 生成随机API密钥
const generateApiKey = (): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = 'sk-';
  for (let i = 0; i < 48; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

export const useApiKeyStore = create<ApiKeyState>()(
  persist(
    (set) => ({
      apiKeys: [],

      createApiKey: (name: string) => {
        const key = generateApiKey();
        const newApiKey: ApiKey = {
          id: Date.now().toString(),
          name,
          key,
          prefix: key.slice(0, 7) + '...' + key.slice(-4),
          createdAt: new Date().toISOString(),
          callCount: 0,
        };
        
        set((state) => ({
          apiKeys: [...state.apiKeys, newApiKey],
        }));
        
        return newApiKey;
      },

      deleteApiKey: (id: string) => {
        set((state) => ({
          apiKeys: state.apiKeys.filter((key) => key.id !== id),
        }));
      },

      updateApiKeyName: (id: string, name: string) => {
        set((state) => ({
          apiKeys: state.apiKeys.map((key) =>
            key.id === id ? { ...key, name } : key
          ),
        }));
      },

      incrementCallCount: (id: string) => {
        set((state) => ({
          apiKeys: state.apiKeys.map((key) =>
            key.id === id 
              ? { ...key, callCount: key.callCount + 1, lastUsed: new Date().toISOString() } 
              : key
          ),
        }));
      },
    }),
    {
      name: 'apikey-storage',
    }
  )
);
