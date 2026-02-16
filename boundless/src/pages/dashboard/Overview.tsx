import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { useApiKeyStore } from '@/store/apiKeyStore';
import { useRechargeStore } from '@/store/rechargeStore';
import {
  Wallet,
  MessageSquare,
  Key,
  TrendingUp,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

// 模拟使用数据
const mockUsageData = [
  { date: '01-10', tokens: 1200, cost: 0.24 },
  { date: '01-11', tokens: 3500, cost: 0.70 },
  { date: '01-12', tokens: 2800, cost: 0.56 },
  { date: '01-13', tokens: 5200, cost: 1.04 },
  { date: '01-14', tokens: 1800, cost: 0.36 },
  { date: '01-15', tokens: 4200, cost: 0.84 },
  { date: '01-16', tokens: 3100, cost: 0.62 },
];

export default function Overview() {
  const { user } = useAuthStore();
  const { conversations } = useChatStore();
  const { apiKeys } = useApiKeyStore();
  const { rechargeRecords } = useRechargeStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const stats = [
    {
      title: '剩余额度',
      value: `¥${user?.balance.toFixed(2) || '0.00'}`,
      icon: Wallet,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      description: '账户可用余额',
    },
    {
      title: '本月使用',
      value: `¥${user?.totalUsed.toFixed(2) || '0.00'}`,
      icon: TrendingUp,
      color: 'text-pink-400',
      bgColor: 'bg-pink-500/10',
      description: '累计消费金额',
    },
    {
      title: '对话次数',
      value: conversations.length.toString(),
      icon: MessageSquare,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      description: '历史对话数量',
    },
    {
      title: 'API密钥',
      value: apiKeys.length.toString(),
      icon: Key,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10',
      description: '已创建密钥数',
    },
  ];

  const recentRecharges = rechargeRecords.slice(0, 5);
  const lowBalance = (user?.balance || 0) < 10;

  return (
    <div className="space-y-6">
      {/* 余额不足警告 */}
      {lowBalance && (
        <div className="flex items-center space-x-3 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <AlertCircle className="w-5 h-5 text-yellow-400" />
          <div className="flex-1">
            <p className="text-sm text-yellow-200">
              余额不足，请及时充值以避免服务中断
            </p>
          </div>
        </div>
      )}

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.title}
              className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-all duration-300"
              style={{
                animationDelay: `${index * 100}ms`,
              }}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-gray-400">{stat.title}</p>
                  <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 使用趋势图 */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">近7天使用趋势</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            {mounted && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockUsageData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="date" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1f2937',
                      border: '1px solid #374151',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="tokens"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    dot={{ fill: '#8b5cf6', strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: '#ec4899' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 最近充值记录 */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">最近充值</CardTitle>
        </CardHeader>
        <CardContent>
          {recentRecharges.length > 0 ? (
            <div className="space-y-3">
              {recentRecharges.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`p-2 rounded-lg ${
                        record.status === 'success'
                          ? 'bg-green-500/10'
                          : record.status === 'pending'
                          ? 'bg-yellow-500/10'
                          : 'bg-red-500/10'
                      }`}
                    >
                      {record.status === 'success' ? (
                        <ArrowUpRight className="w-4 h-4 text-green-400" />
                      ) : record.status === 'pending' ? (
                        <AlertCircle className="w-4 h-4 text-yellow-400" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4 text-red-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">
                        {record.packageName}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(record.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-white">
                      ¥{record.amount}
                    </p>
                    <p
                      className={`text-xs ${
                        record.status === 'success'
                          ? 'text-green-400'
                          : record.status === 'pending'
                          ? 'text-yellow-400'
                          : 'text-red-400'
                      }`}
                    >
                      {record.status === 'success'
                        ? '成功'
                        : record.status === 'pending'
                        ? '处理中'
                        : '失败'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400">暂无充值记录</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
