import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Package, RechargeRecord } from '@/types';

interface RechargeState {
  packages: Package[];
  rechargeRecords: RechargeRecord[];
  
  // Actions
  createRechargeOrder: (packageId: string, paymentMethod: 'wechat' | 'alipay') => RechargeRecord;
  completeRecharge: (orderId: string) => void;
  failRecharge: (orderId: string) => void;
}

// 预定义套餐
export const defaultPackages: Package[] = [
  {
    id: 'pkg-1',
    name: '入门版',
    price: 29,
    tokens: 100000,
    description: '适合个人用户体验',
  },
  {
    id: 'pkg-2',
    name: '专业版',
    price: 99,
    tokens: 500000,
    description: '适合开发者和小团队',
    recommended: true,
  },
  {
    id: 'pkg-3',
    name: '企业版',
    price: 299,
    tokens: 2000000,
    description: '适合企业级应用',
  },
];

export const useRechargeStore = create<RechargeState>()(
  persist(
    (set, get) => ({
      packages: defaultPackages,
      rechargeRecords: [],

      createRechargeOrder: (packageId: string, paymentMethod: 'wechat' | 'alipay') => {
        const pkg = get().packages.find((p) => p.id === packageId);
        if (!pkg) throw new Error('套餐不存在');
        
        const order: RechargeRecord = {
          id: 'order-' + Date.now(),
          packageId: pkg.id,
          packageName: pkg.name,
          amount: pkg.price,
          tokens: pkg.tokens,
          paymentMethod,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        
        set((state) => ({
          rechargeRecords: [order, ...state.rechargeRecords],
        }));
        
        return order;
      },

      completeRecharge: (orderId: string) => {
        set((state) => ({
          rechargeRecords: state.rechargeRecords.map((record) =>
            record.id === orderId
              ? { ...record, status: 'success', paidAt: new Date().toISOString() }
              : record
          ),
        }));
      },

      failRecharge: (orderId: string) => {
        set((state) => ({
          rechargeRecords: state.rechargeRecords.map((record) =>
            record.id === orderId
              ? { ...record, status: 'failed' }
              : record
          ),
        }));
      },
    }),
    {
      name: 'recharge-storage',
    }
  )
);
