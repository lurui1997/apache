import { Button } from '@/components/ui/button';
import { Trophy, Play, BookOpen } from 'lucide-react';

interface MainMenuProps {
  onStart: () => void;
  onLeaderboard: () => void;
  onHelp: () => void;
}

export function MainMenu({ onStart, onLeaderboard, onHelp }: MainMenuProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900 p-4">
      {/* 标题区域 */}
      <div className="text-center mb-12">
        <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-pulse">
          雷霆战机
        </h1>
        <p className="text-xl text-slate-300">Thunder Fighter</p>
      </div>

      {/* 装饰性元素 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-2 h-2 bg-cyan-400 rounded-full animate-ping" />
        <div className="absolute top-40 right-20 w-3 h-3 bg-purple-400 rounded-full animate-ping delay-300" />
        <div className="absolute bottom-32 left-1/4 w-2 h-2 bg-pink-400 rounded-full animate-ping delay-500" />
        <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-yellow-400 rounded-full animate-ping delay-700" />
      </div>

      {/* 按钮区域 */}
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <Button
          onClick={onStart}
          className="h-16 text-xl font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 shadow-lg shadow-cyan-500/30"
        >
          <Play className="w-6 h-6 mr-2" />
          开始游戏
        </Button>

        <Button
          onClick={onLeaderboard}
          variant="outline"
          className="h-14 text-lg font-semibold border-2 border-purple-500 text-purple-300 hover:bg-purple-500/20 transition-all duration-300"
        >
          <Trophy className="w-5 h-5 mr-2" />
          排行榜
        </Button>

        <Button
          onClick={onHelp}
          variant="outline"
          className="h-14 text-lg font-semibold border-2 border-emerald-500 text-emerald-300 hover:bg-emerald-500/20 transition-all duration-300"
        >
          <BookOpen className="w-5 h-5 mr-2" />
          游戏说明
        </Button>
      </div>

      {/* 版本信息 */}
      <div className="absolute bottom-4 text-slate-500 text-sm">
        v1.0.0
      </div>
    </div>
  );
}
