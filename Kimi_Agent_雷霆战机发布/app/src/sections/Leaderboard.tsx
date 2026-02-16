import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Trophy, Clock, Target, Trash2 } from 'lucide-react';
import type { LeaderboardEntry } from '@/types/game';
import { PLANE_CONFIGS } from '@/config/gameConfig';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  onBack: () => void;
  onClear: () => void;
  formatTime: (ms: number) => string;
}

export function Leaderboard({ entries, onBack, onClear, formatTime }: LeaderboardProps) {
  const sortedEntries = [...entries].sort((a, b) => {
    if (b.maxLevel !== a.maxLevel) return b.maxLevel - a.maxLevel;
    if (a.completionTime !== b.completionTime) return a.completionTime - b.completionTime;
    return b.score - a.score;
  });

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-4">
      {/* 头部 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            返回
          </Button>
          <h2 className="text-2xl font-bold text-white ml-4">排行榜</h2>
        </div>
        {entries.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
          >
            <Trash2 className="w-4 h-4 mr-1" />
            清空
          </Button>
        )}
      </div>

      {/* 排行榜列表 */}
      {sortedEntries.length > 0 ? (
        <div className="space-y-3 max-w-md mx-auto w-full">
          {sortedEntries.map((entry, index) => {
            const planeConfig = PLANE_CONFIGS[entry.planeType];
            return (
              <Card
                key={entry.id}
                className={`bg-slate-800/80 border-0 ${
                  index === 0 ? 'ring-2 ring-yellow-500/50' : ''
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    {/* 排名 */}
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                        index === 0
                          ? 'bg-yellow-500 text-yellow-950'
                          : index === 1
                          ? 'bg-slate-400 text-slate-950'
                          : index === 2
                          ? 'bg-amber-600 text-amber-950'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {index + 1}
                    </div>

                    {/* 飞机图标 */}
                    <div
                      className={`w-12 h-12 rounded-lg bg-gradient-to-br ${planeConfig.gradient} flex items-center justify-center`}
                    >
                      <span className="text-white font-bold text-lg">
                        {entry.planeName.charAt(0)}
                      </span>
                    </div>

                    {/* 信息 */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold">{entry.planeName}</span>
                        <Badge variant="outline" className="text-xs border-cyan-500 text-cyan-400">
                          关卡 {entry.maxLevel}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatTime(entry.completionTime)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Target className="w-3 h-3" />
                          {entry.score.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* 日期 */}
                    <div className="text-xs text-slate-500">{entry.date}</div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center">
          <Trophy className="w-20 h-20 text-slate-600 mb-4" />
          <p className="text-slate-400 text-lg">暂无记录</p>
          <p className="text-slate-500 text-sm mt-2">开始游戏创造你的记录吧！</p>
        </div>
      )}

      {/* 统计信息 */}
      {entries.length > 0 && (
        <div className="mt-6 grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="bg-slate-800/50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-cyan-400">{entries.length}</div>
            <div className="text-xs text-slate-500">总记录</div>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-purple-400">
              {Math.max(...entries.map(e => e.maxLevel))}
            </div>
            <div className="text-xs text-slate-500">最高关卡</div>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-yellow-400">
              {Math.max(...entries.map(e => e.score)).toLocaleString()}
            </div>
            <div className="text-xs text-slate-500">最高分</div>
          </div>
        </div>
      )}
    </div>
  );
}
