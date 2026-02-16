import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RotateCcw, Home, Target, Clock, Layers } from 'lucide-react';
import type { PlaneType } from '@/types/game';
import { PLANE_CONFIGS } from '@/config/gameConfig';

interface GameOverProps {
  score: number;
  maxLevel: number;
  completionTime: number;
  planeType: PlaneType;
  isVictory: boolean;
  onRestart: () => void;
  onMenu: () => void;
  formatTime: (ms: number) => string;
}

export function GameOver({
  score,
  maxLevel,
  completionTime,
  planeType,
  isVictory,
  onRestart,
  onMenu,
  formatTime,
}: GameOverProps) {
  const planeConfig = PLANE_CONFIGS[planeType];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-4">
      {/* 结果卡片 */}
      <Card className="w-full max-w-md bg-slate-800/90 border-0 shadow-2xl">
        <CardContent className="p-8">
          {/* 标题 */}
          <div className="text-center mb-8">
            <h1
              className={`text-5xl font-bold mb-2 ${
                isVictory
                  ? 'bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent'
                  : 'bg-gradient-to-r from-red-400 to-pink-500 bg-clip-text text-transparent'
              }`}
            >
              {isVictory ? '胜利！' : '游戏结束'}
            </h1>
            <p className="text-slate-400">
              {isVictory ? '恭喜通关所有关卡！' : '再接再厉，下次一定能行！'}
            </p>
          </div>

          {/* 使用的飞机 */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div
              className={`w-14 h-14 rounded-xl bg-gradient-to-br ${planeConfig.gradient} flex items-center justify-center shadow-lg`}
            >
              <span className="text-white font-bold text-xl">
                {planeConfig.name.charAt(0)}
              </span>
            </div>
            <div>
              <div className="text-white font-semibold">{planeConfig.name}</div>
              <div className="text-xs text-slate-500">{planeConfig.description}</div>
            </div>
          </div>

          {/* 统计数据 */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-900/50 rounded-lg p-4 text-center">
              <Layers className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{maxLevel}</div>
              <div className="text-xs text-slate-500">到达关卡</div>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-4 text-center">
              <Target className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-white">{score.toLocaleString()}</div>
              <div className="text-xs text-slate-500">总得分</div>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-4 text-center">
              <Clock className="w-6 h-6 text-purple-400 mx-auto mb-2" />
              <div className="text-lg font-bold text-white">{formatTime(completionTime)}</div>
              <div className="text-xs text-slate-500">用时</div>
            </div>
          </div>

          {/* 评价 */}
          <div className="text-center mb-8">
            <Badge
              className={`text-lg px-4 py-2 ${
                isVictory
                  ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500'
                  : score > 1000
                  ? 'bg-purple-500/20 text-purple-400 border-purple-500'
                  : 'bg-slate-500/20 text-slate-400 border-slate-500'
              }`}
            >
              {isVictory
                ? '★★★ 完美通关 ★★★'
                : score > 2000
                ? '★★☆ 表现出色'
                : score > 1000
                ? '★☆☆ 继续努力'
                : '☆☆☆ 再接再厉'}
            </Badge>
          </div>

          {/* 按钮 */}
          <div className="flex gap-3">
            <Button
              onClick={onRestart}
              className="flex-1 h-14 text-lg font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              再来一局
            </Button>
            <Button
              onClick={onMenu}
              variant="outline"
              className="h-14 px-6 border-2 border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <Home className="w-5 h-5 mr-2" />
              主菜单
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 装饰粒子 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {isVictory && (
          <>
            <div className="absolute top-1/4 left-1/4 w-3 h-3 bg-yellow-400 rounded-full animate-bounce" />
            <div className="absolute top-1/3 right-1/3 w-2 h-2 bg-orange-400 rounded-full animate-pulse" />
            <div className="absolute bottom-1/3 left-1/3 w-4 h-4 bg-yellow-300 rounded-full animate-ping" />
          </>
        )}
      </div>
    </div>
  );
}
