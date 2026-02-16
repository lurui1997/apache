import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useChatStore } from '@/store/chatStore';
import { useRechargeStore } from '@/store/rechargeStore';
import { MessageSquare, CreditCard, Bot, Calendar } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { useState, useEffect } from 'react';

// 模拟每日使用数据
const mockDailyUsage = [
  { date: '01-10', chat: 1200, api: 800, cost: 0.40 },
  { date: '01-11', chat: 3500, api: 1200, cost: 0.94 },
  { date: '01-12', chat: 2800, api: 900, cost: 0.74 },
  { date: '01-13', chat: 5200, api: 1500, cost: 1.34 },
  { date: '01-14', chat: 1800, api: 600, cost: 0.48 },
  { date: '01-15', chat: 4200, api: 1100, cost: 1.06 },
  { date: '01-16', chat: 3100, api: 850, cost: 0.79 },
];

export default function Usage() {
  const { conversations } = useChatStore();
  const { rechargeRecords } = useRechargeStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 计算统计数据
  const totalTokens = mockDailyUsage.reduce((sum, day) => sum + day.chat + day.api, 0);
  const totalCost = mockDailyUsage.reduce((sum, day) => sum + day.cost, 0);
  const totalChats = conversations.length;
  const totalRecharges = rechargeRecords.filter((r) => r.status === 'success').length;

  const stats = [
    {
      title: '总Token消耗',
      value: totalTokens.toLocaleString(),
      icon: Bot,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: '总消费金额',
      value: `¥${totalCost.toFixed(2)}`,
      icon: CreditCard,
      color: 'text-pink-400',
      bgColor: 'bg-pink-500/10',
    },
    {
      title: '对话次数',
      value: totalChats.toString(),
      icon: MessageSquare,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: '充值次数',
      value: totalRecharges.toString(),
      icon: Calendar,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10',
    },
  ];

  // 合并使用记录和充值记录
  const allRecords = [
    ...conversations.slice(0, 10).map((conv) => ({
      id: conv.id,
      type: 'chat' as const,
      description: conv.title,
      amount: `¥${(conv.messages.length * 0.02).toFixed(2)}`,
      date: conv.updatedAt,
    })),
    ...rechargeRecords.slice(0, 5).map((record) => ({
      id: record.id,
      type: 'recharge' as const,
      description: `${record.packageName}充值`,
      amount: `+¥${record.amount}`,
      date: record.createdAt,
      status: record.status,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold text-white">使用记录</h1>
        <p className="text-gray-400 mt-1">查看你的使用情况和消费记录</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.title}
              className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-all duration-300"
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
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 使用趋势图 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Token使用趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {mounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockDailyUsage}>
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
                      dataKey="chat"
                      name="对话"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      dot={{ fill: '#8b5cf6', strokeWidth: 2 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="api"
                      name="API"
                      stroke="#ec4899"
                      strokeWidth={2}
                      dot={{ fill: '#ec4899', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">每日消费</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {mounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockDailyUsage}>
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
                      formatter={(value: number) => `¥${value.toFixed(2)}`}
                    />
                    <Bar
                      dataKey="cost"
                      name="消费金额"
                      fill="url(#colorGradient)"
                      radius={[4, 4, 0, 0]}
                    />
                    <defs>
                      <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#ec4899" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 最近活动 */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">最近活动</CardTitle>
        </CardHeader>
        <CardContent>
          {allRecords.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">类型</TableHead>
                  <TableHead className="text-gray-400">描述</TableHead>
                  <TableHead className="text-gray-400">金额</TableHead>
                  <TableHead className="text-gray-400">时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allRecords.map((record) => (
                  <TableRow key={record.id} className="border-gray-700">
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          record.type === 'chat'
                            ? 'bg-purple-500/10 text-purple-400'
                            : record.type === 'recharge'
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-blue-500/10 text-blue-400'
                        }`}
                      >
                        {record.type === 'chat'
                          ? '对话'
                          : record.type === 'recharge'
                          ? '充值'
                          : 'API'}
                      </span>
                    </TableCell>
                    <TableCell className="text-white">{record.description}</TableCell>
                    <TableCell
                      className={`font-medium ${
                        record.type === 'recharge'
                          ? 'text-green-400'
                          : 'text-white'
                      }`}
                    >
                      {record.amount}
                    </TableCell>
                    <TableCell className="text-gray-400">
                      {formatDate(record.date)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400">暂无活动记录</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
