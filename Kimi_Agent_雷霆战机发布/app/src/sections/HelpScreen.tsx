import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Keyboard, Smartphone, Zap, Heart, Target } from 'lucide-react';

interface HelpScreenProps {
  onBack: () => void;
}

export function HelpScreen({ onBack }: HelpScreenProps) {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-4">
      {/* 头部 */}
      <div className="flex items-center mb-6">
        <Button
          variant="ghost"
          onClick={onBack}
          className="text-slate-300 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5 mr-1" />
          返回
        </Button>
        <h2 className="text-2xl font-bold text-white ml-4">游戏说明</h2>
      </div>

      <div className="max-w-md mx-auto w-full space-y-4">
        {/* 操作说明 */}
        <Card className="bg-slate-800/80 border-0">
          <CardContent className="p-4">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center">
              <Keyboard className="w-5 h-5 mr-2 text-cyan-400" />
              操作方式
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex gap-1">
                  <span className="px-2 py-1 bg-slate-700 rounded text-white text-sm">W</span>
                  <span className="px-2 py-1 bg-slate-700 rounded text-white text-sm">A</span>
                  <span className="px-2 py-1 bg-slate-700 rounded text-white text-sm">S</span>
                  <span className="px-2 py-1 bg-slate-700 rounded text-white text-sm">D</span>
                </div>
                <span className="text-slate-400">或</span>
                <div className="flex gap-1">
                  <span className="px-2 py-1 bg-slate-700 rounded text-white text-sm">↑</span>
                  <span className="px-2 py-1 bg-slate-700 rounded text-white text-sm">↓</span>
                  <span className="px-2 py-1 bg-slate-700 rounded text-white text-sm">←</span>
                  <span className="px-2 py-1 bg-slate-700 rounded text-white text-sm">→</span>
                </div>
                <span className="text-slate-300">移动战机</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-slate-700 rounded text-white text-sm">空格</span>
                <span className="text-slate-300">释放大招</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-slate-700 rounded text-white text-sm">ESC</span>
                <span className="text-slate-300">暂停游戏</span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm text-slate-400">
              <Smartphone className="w-4 h-4" />
              <span>手机端支持触摸拖动控制战机移动</span>
            </div>
          </CardContent>
        </Card>

        {/* 游戏目标 */}
        <Card className="bg-slate-800/80 border-0">
          <CardContent className="p-4">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center">
              <Target className="w-5 h-5 mr-2 text-yellow-400" />
              游戏目标
            </h3>
            <ul className="space-y-2 text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-cyan-400">•</span>
                <span>控制战机躲避敌人攻击</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400">•</span>
                <span>击毁敌人获得分数</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400">•</span>
                <span>通过3个关卡获得胜利</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400">•</span>
                <span>初始3条生命，生命耗尽游戏结束</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* 道具说明 */}
        <Card className="bg-slate-800/80 border-0">
          <CardContent className="p-4">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center">
              <Heart className="w-5 h-5 mr-2 text-red-400" />
              道具说明
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">❤️</span>
                <div>
                  <div className="text-white font-medium">生命包</div>
                  <div className="text-xs text-slate-500">恢复30点生命</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">⚡</span>
                <div>
                  <div className="text-white font-medium">能量</div>
                  <div className="text-xs text-slate-500">攻击力翻倍</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">🛡️</span>
                <div>
                  <div className="text-white font-medium">护盾</div>
                  <div className="text-xs text-slate-500">获得护盾保护</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">💨</span>
                <div>
                  <div className="text-white font-medium">加速</div>
                  <div className="text-xs text-slate-500">移动速度提升</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 战机类型 */}
        <Card className="bg-slate-800/80 border-0">
          <CardContent className="p-4">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center">
              <Zap className="w-5 h-5 mr-2 text-purple-400" />
              战机类型
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-white font-medium">雷霆战机</span>
                <span className="text-slate-500">- 均衡型，大招：雷霆万钧</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-white font-medium">毁灭者</span>
                <span className="text-slate-500">- 重型火力，大招：核弹打击</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-cyan-400" />
                <span className="text-white font-medium">闪电</span>
                <span className="text-slate-500">- 极速型，大招：时间减缓</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-white font-medium">堡垒</span>
                <span className="text-slate-500">- 防御型，大招：能量护盾</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-500" />
                <span className="text-white font-medium">光子</span>
                <span className="text-slate-500">- 激光型，大招：光子炮</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
