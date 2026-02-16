import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles,
  MessageSquare,
  Zap,
  Shield,
  Code,
  Wallet,
  Clock,
  ArrowRight,
  Check,
  Github,
  Twitter,
  Mail,
} from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  const features = [
    {
      icon: MessageSquare,
      title: '多模型支持',
      description: '接入Kimi-2.5等顶级大模型，享受强大的AI能力',
    },
    {
      icon: Wallet,
      title: '按量付费',
      description: '用多少付多少，无隐藏费用，透明定价',
    },
    {
      icon: Code,
      title: 'API接入',
      description: '简单REST API，快速集成到你的应用',
    },
    {
      icon: Zap,
      title: '额度管理',
      description: '实时查看余额，用完自动提醒',
    },
    {
      icon: Shield,
      title: '安全可靠',
      description: '数据隔离，安全传输，保障隐私',
    },
    {
      icon: Clock,
      title: '7x24支持',
      description: '全天候技术支持，随时为你服务',
    },
  ];

  const packages = [
    {
      name: '入门版',
      price: 29,
      tokens: '10万',
      description: '适合个人用户体验',
      features: ['10万 tokens', '标准响应速度', '邮件支持'],
    },
    {
      name: '专业版',
      price: 99,
      tokens: '50万',
      description: '适合开发者和小团队',
      features: ['50万 tokens', '优先响应速度', 'API访问', '优先支持'],
      recommended: true,
    },
    {
      name: '企业版',
      price: 299,
      tokens: '200万',
      description: '适合企业级应用',
      features: ['200万 tokens', '最快响应速度', '完整API访问', '专属客服', '定制服务'],
    },
  ];

  return (
    <div className="min-h-screen bg-black">
      {/* 导航栏 */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-xl border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold text-white">AI代理平台</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-300 hover:text-white transition-colors">
                特性
              </a>
              <a href="#pricing" className="text-gray-300 hover:text-white transition-colors">
                定价
              </a>
              <a href="#api" className="text-gray-300 hover:text-white transition-colors">
                API文档
              </a>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => navigate('/login')}
                className="text-gray-300 hover:text-white"
              >
                登录
              </Button>
              <Button
                onClick={() => navigate('/register')}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                注册
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* 背景装饰 */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-600/20 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge className="mb-6 bg-purple-500/10 text-purple-400 border-purple-500/30">
            新用户注册即送10元额度
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              AI代理平台
            </span>
          </h1>
          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            接入顶级大模型，按量付费，简单高效。
            <br />
            让AI为你的应用赋能。
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Button
              size="lg"
              onClick={() => navigate('/register')}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-lg px-8"
            >
              立即开始
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/login')}
              className="border-gray-600 text-gray-300 hover:bg-gray-800 text-lg px-8"
            >
              查看演示
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">强大功能，简单易用</h2>
            <p className="text-gray-400">为你提供完整的AI接入解决方案</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={index}
                  className="bg-gray-900 border-gray-800 hover:border-purple-500/50 transition-all duration-300 group"
                >
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center mb-4 group-hover:bg-purple-500/20 transition-colors">
                      <Icon className="w-6 h-6 text-purple-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                    <p className="text-gray-400">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">简单透明的定价</h2>
            <p className="text-gray-400">选择适合你的套餐，随时升级或降级</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {packages.map((pkg, index) => (
              <Card
                key={index}
                className={`relative ${
                  pkg.recommended
                    ? 'bg-gray-800 border-purple-500 scale-105'
                    : 'bg-gray-900 border-gray-800'
                }`}
              >
                {pkg.recommended && (
                  <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600">
                    推荐
                  </Badge>
                )}
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold text-white mb-2">{pkg.name}</h3>
                  <p className="text-gray-400 text-sm mb-4">{pkg.description}</p>
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-white">¥{pkg.price}</span>
                    <span className="text-gray-400">/{pkg.tokens}tokens</span>
                  </div>
                  <ul className="space-y-3 mb-6">
                    {pkg.features.map((feature, fIndex) => (
                      <li key={fIndex} className="flex items-center text-gray-300">
                        <Check className="w-4 h-4 text-purple-400 mr-2" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    onClick={() => navigate('/register')}
                    className={`w-full ${
                      pkg.recommended
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                        : 'bg-gray-700 hover:bg-gray-600'
                    }`}
                  >
                    选择套餐
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* API Section */}
      <section id="api" className="py-20 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-white mb-4">简单的API集成</h2>
              <p className="text-gray-400 mb-6">
                几行代码即可接入强大的AI能力。我们提供完整的REST API和详细的文档。
              </p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center text-gray-300">
                  <Check className="w-5 h-5 text-purple-400 mr-3" />
                  RESTful API设计
                </li>
                <li className="flex items-center text-gray-300">
                  <Check className="w-5 h-5 text-purple-400 mr-3" />
                  多种编程语言SDK
                </li>
                <li className="flex items-center text-gray-300">
                  <Check className="w-5 h-5 text-purple-400 mr-3" />
                  详细的API文档
                </li>
                <li className="flex items-center text-gray-300">
                  <Check className="w-5 h-5 text-purple-400 mr-3" />
                  实时调用监控
                </li>
              </ul>
              <Button
                onClick={() => navigate('/register')}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                开始使用
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
            <div className="bg-gray-800 rounded-lg p-6">
              <pre className="text-sm text-gray-300 overflow-x-auto">
                <code>{`// 使用JavaScript SDK
import { AIAgent } from '@ai-agent/sdk';

const client = new AIAgent({
  apiKey: 'your-api-key'
});

const response = await client.chat.completions.create({
  model: 'kimi-2.5',
  messages: [
    { role: 'user', content: 'Hello!' }
  ]
});

console.log(response.choices[0].message);`}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">准备好开始了吗？</h2>
          <p className="text-gray-400 mb-8">
            注册即送10元免费额度，立即体验AI的强大能力。
          </p>
          <Button
            size="lg"
            onClick={() => navigate('/register')}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-lg px-8"
          >
            免费注册
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="text-xl font-bold text-white">AI代理平台</span>
              </div>
              <p className="text-gray-400 text-sm">
                让AI为你的应用赋能，简单高效的AI接入服务。
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">产品</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-gray-400 hover:text-white">特性</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">定价</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">API文档</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">支持</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-gray-400 hover:text-white">帮助中心</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">联系我们</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">状态页面</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">法律</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-gray-400 hover:text-white">隐私政策</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white">服务条款</a></li>
              </ul>
            </div>
          </div>
          <div className="flex items-center justify-between pt-8 border-t border-gray-800">
            <p className="text-gray-400 text-sm">
              © 2024 AI代理平台. All rights reserved.
            </p>
            <div className="flex items-center space-x-4">
              <a href="#" className="text-gray-400 hover:text-white">
                <Github className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white">
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
