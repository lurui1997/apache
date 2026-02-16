import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/store/authStore';
import { useRechargeStore, defaultPackages } from '@/store/rechargeStore';
import { Check, Sparkles, Zap, Crown, Loader2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function Recharge() {
  const { user, updateBalance } = useAuthStore();
  const { createRechargeOrder, completeRecharge } = useRechargeStore();
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'wechat' | 'alipay'>('wechat');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showQrDialog, setShowQrDialog] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<any>(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const handleSelectPackage = (packageId: string) => {
    setSelectedPackage(packageId);
  };

  const handlePayment = async () => {
    if (!selectedPackage) return;

    setIsProcessing(true);
    
    // 创建订单
    const order = createRechargeOrder(selectedPackage, paymentMethod);
    setCurrentOrder(order);
    setShowQrDialog(true);
    setIsProcessing(false);
  };

  const handlePaymentComplete = () => {
    if (currentOrder) {
      completeRecharge(currentOrder.id);
      
      // 更新用户余额
      const pkg = defaultPackages.find((p) => p.id === selectedPackage);
      if (pkg) {
        // 将token转换为余额（简化计算）
        const balanceToAdd = pkg.price;
        updateBalance(balanceToAdd);
      }
      
      setPaymentSuccess(true);
      setTimeout(() => {
        setShowQrDialog(false);
        setPaymentSuccess(false);
        setSelectedPackage(null);
        setCurrentOrder(null);
      }, 2000);
    }
  };

  const formatTokens = (tokens: number) => {
    if (tokens >= 1000000) {
      return `${(tokens / 1000000).toFixed(0)}M`;
    }
    if (tokens >= 1000) {
      return `${(tokens / 1000).toFixed(0)}K`;
    }
    return tokens.toString();
  };

  const getPackageIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Zap className="w-6 h-6" />;
      case 1:
        return <Sparkles className="w-6 h-6" />;
      case 2:
        return <Crown className="w-6 h-6" />;
      default:
        return <Sparkles className="w-6 h-6" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold text-white">充值中心</h1>
        <p className="text-gray-400 mt-1">选择套餐充值，继续享受AI服务</p>
      </div>

      {/* 当前余额 */}
      <Card className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border-purple-500/30">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400">当前余额</p>
              <p className="text-3xl font-bold text-white mt-1">
                ¥{user?.balance.toFixed(2) || '0.00'}
              </p>
            </div>
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 套餐选择 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {defaultPackages.map((pkg, index) => (
          <Card
            key={pkg.id}
            onClick={() => handleSelectPackage(pkg.id)}
            className={`relative cursor-pointer transition-all duration-300 ${
              selectedPackage === pkg.id
                ? 'border-purple-500 ring-2 ring-purple-500/20'
                : 'border-gray-700 hover:border-gray-600'
            } ${pkg.recommended ? 'bg-gray-800' : 'bg-gray-900'}`}
          >
            {pkg.recommended && (
              <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                推荐
              </Badge>
            )}
            <CardHeader className="text-center pb-4">
              <div
                className={`w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center ${
                  pkg.recommended
                    ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white'
                    : 'bg-gray-700 text-gray-300'
                }`}
              >
                {getPackageIcon(index)}
              </div>
              <CardTitle className="text-xl text-white">{pkg.name}</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div>
                <span className="text-3xl font-bold text-white">¥{pkg.price}</span>
              </div>
              <p className="text-gray-400 text-sm">{pkg.description}</p>
              <div className="pt-4 border-t border-gray-700">
                <p className="text-purple-400 font-medium">
                  {formatTokens(pkg.tokens)} tokens
                </p>
                <p className="text-gray-500 text-sm mt-1">
                  约 {(pkg.tokens / 1000).toFixed(0)}K 次对话
                </p>
              </div>
              {selectedPackage === pkg.id && (
                <div className="absolute top-4 right-4">
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 支付方式 */}
      {selectedPackage && (
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">选择支付方式</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex space-x-4">
              <Button
                variant={paymentMethod === 'wechat' ? 'default' : 'outline'}
                onClick={() => setPaymentMethod('wechat')}
                className={`flex-1 h-16 ${
                  paymentMethod === 'wechat'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'border-gray-600 text-gray-300 hover:bg-gray-800'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.269-.03-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z"/>
                  </svg>
                  <span>微信支付</span>
                </div>
              </Button>
              <Button
                variant={paymentMethod === 'alipay' ? 'default' : 'outline'}
                onClick={() => setPaymentMethod('alipay')}
                className={`flex-1 h-16 ${
                  paymentMethod === 'alipay'
                    ? 'bg-blue-600 hover:bg-blue-700'
                    : 'border-gray-600 text-gray-300 hover:bg-gray-800'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M5.5 2h13A2.5 2.5 0 0 1 21 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 19.5v-15A2.5 2.5 0 0 1 5.5 2zm0 1A1.5 1.5 0 0 0 4 4.5v15A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-15A1.5 1.5 0 0 0 18.5 3h-13zm2.5 4a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5zm0 3a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5zm0 3a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5z"/>
                  </svg>
                  <span>支付宝</span>
                </div>
              </Button>
            </div>

            <Button
              onClick={handlePayment}
              disabled={isProcessing}
              className="w-full h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  处理中...
                </>
              ) : (
                `立即支付 ¥${defaultPackages.find((p) => p.id === selectedPackage)?.price}`
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* 支付二维码对话框 */}
      <Dialog open={showQrDialog} onOpenChange={setShowQrDialog}>
        <DialogContent className="bg-gray-900 border-gray-700 max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white text-center">
              {paymentSuccess ? '支付成功' : '扫码支付'}
            </DialogTitle>
          </DialogHeader>
          
          {paymentSuccess ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-white" />
              </div>
              <p className="text-white text-lg">充值成功！</p>
              <p className="text-gray-400 mt-2">余额已到账</p>
            </div>
          ) : (
            <div className="text-center py-4">
              <div className="w-48 h-48 mx-auto mb-4 bg-white rounded-lg flex items-center justify-center">
                {/* 模拟二维码 */}
                <div className="text-center">
                  <div className="w-32 h-32 bg-gray-900 mx-auto mb-2 flex items-center justify-center">
                    <div className="grid grid-cols-8 gap-0.5">
                      {Array.from({ length: 64 }).map((_, i) => (
                        <div
                          key={i}
                          className={`w-3 h-3 ${
                            Math.random() > 0.5 ? 'bg-white' : 'bg-black'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-900 text-xs">模拟二维码</p>
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-4">
                请使用{paymentMethod === 'wechat' ? '微信' : '支付宝'}扫码支付
              </p>
              <p className="text-white text-lg font-medium">
                ¥{currentOrder?.amount}
              </p>
              <Button
                onClick={handlePaymentComplete}
                className="mt-4 w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                模拟支付成功
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 说明 */}
      <Alert className="bg-gray-800 border-gray-700">
        <AlertCircle className="w-4 h-4 text-gray-400" />
        <AlertDescription className="text-gray-400">
          充值后余额永久有效，可随时使用。如有问题请联系客服。
        </AlertDescription>
      </Alert>
    </div>
  );
}
