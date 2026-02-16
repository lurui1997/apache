// 用户相关类型
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  balance: number; // 余额，单位：元
  totalUsed: number; // 总使用量
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  updateBalance: (amount: number) => void;
  deductBalance: (amount: number) => boolean;
}

// 对话相关类型
export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  tokens?: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  model: string;
  createdAt: string;
  updatedAt: string;
}

// API密钥类型
export interface ApiKey {
  id: string;
  name: string;
  key: string;
  prefix: string; // 脱敏显示的前缀
  createdAt: string;
  lastUsed?: string;
  callCount: number;
}

// 套餐类型
export interface Package {
  id: string;
  name: string;
  price: number;
  tokens: number;
  description: string;
  recommended?: boolean;
}

// 充值记录类型
export interface RechargeRecord {
  id: string;
  packageId: string;
  packageName: string;
  amount: number;
  tokens: number;
  paymentMethod: 'wechat' | 'alipay';
  status: 'pending' | 'success' | 'failed';
  createdAt: string;
  paidAt?: string;
}

// 使用记录类型
export interface UsageRecord {
  id: string;
  type: 'chat' | 'api';
  model: string;
  tokens: number;
  cost: number;
  createdAt: string;
}

// 模型类型
export interface Model {
  id: string;
  name: string;
  description: string;
  pricePer1K: number; // 每1000 tokens的价格
  maxTokens: number;
  available: boolean;
}
