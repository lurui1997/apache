import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthState } from '@/types';

// 模拟用户数据库
const mockUsers: Record<string, { user: User; password: string }> = {};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      token: null,

      login: async (email: string, password: string) => {
        // 模拟登录验证
        const mockUser = mockUsers[email];
        if (!mockUser || mockUser.password !== password) {
          // 如果是默认测试账号
          if (email === 'test@example.com' && password === '123456') {
            const user: User = {
              id: '1',
              email: 'test@example.com',
              name: '测试用户',
              balance: 50,
              totalUsed: 0,
              createdAt: new Date().toISOString(),
            };
            set({ user, isAuthenticated: true, token: 'mock-token-' + Date.now() });
            return;
          }
          throw new Error('邮箱或密码错误');
        }
        set({ user: mockUser.user, isAuthenticated: true, token: 'mock-token-' + Date.now() });
      },

      register: async (email: string, password: string, name: string) => {
        // 检查邮箱是否已存在
        if (mockUsers[email]) {
          throw new Error('邮箱已被注册');
        }
        
        // 创建新用户，赠送10元初始额度
        const user: User = {
          id: Date.now().toString(),
          email,
          name,
          balance: 10, // 注册赠送10元
          totalUsed: 0,
          createdAt: new Date().toISOString(),
        };
        
        mockUsers[email] = { user, password };
        set({ user, isAuthenticated: true, token: 'mock-token-' + Date.now() });
      },

      logout: () => {
        set({ user: null, isAuthenticated: false, token: null });
      },

      updateBalance: (amount: number) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, balance: user.balance + amount } });
        }
      },

      deductBalance: (amount: number) => {
        const { user } = get();
        if (!user) return false;
        if (user.balance < amount) return false;
        
        set({ 
          user: { 
            ...user, 
            balance: user.balance - amount,
            totalUsed: user.totalUsed + amount
          } 
        });
        return true;
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
