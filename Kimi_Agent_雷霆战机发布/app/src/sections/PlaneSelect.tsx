import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Zap, Shield, Wind, Crosshair, Bomb } from 'lucide-react';
import { PLANE_CONFIGS } from '@/config/gameConfig';
import type { PlaneType } from '@/types/game';

interface PlaneSelectProps {
  onSelect: (planeType: PlaneType) => void;
  onBack: () => void;
}

const planeIcons: Record<PlaneType, React.ReactNode> = {
  fighter: <Crosshair className="w-8 h-8" />,
  bomber: <Bomb className="w-8 h-8" />,
  speed: <Wind className="w-8 h-8" />,
  defense: <Shield className="w-8 h-8" />,
  laser: <Zap className="w-8 h-8" />,
};

export function PlaneSelect({ onSelect, onBack }: PlaneSelectProps) {
  const [selectedPlane, setSelectedPlane] = useState<PlaneType | null>(null);

  const planes = Object.values(PLANE_CONFIGS);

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
        <h2 className="text-2xl font-bold text-white ml-4">选择战机</h2>
      </div>

      {/* 飞机列表 */}
      <div className="grid grid-cols-1 gap-4 max-w-md mx-auto w-full">
        {planes.map((plane) => (
          <Card
            key={plane.id}
            className={`cursor-pointer transition-all duration-300 ${
              selectedPlane === plane.id
                ? 'ring-2 ring-cyan-400 bg-slate-800'
                : 'bg-slate-800/50 hover:bg-slate-800'
            }`}
            onClick={() => setSelectedPlane(plane.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                {/* 飞机图标 */}
                <div
                  className={`w-16 h-16 rounded-lg bg-gradient-to-br ${plane.gradient} flex items-center justify-center text-white shadow-lg`}
                >
                  {planeIcons[plane.id]}
                </div>

                {/* 飞机信息 */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold text-white">{plane.name}</h3>
                    {selectedPlane === plane.id && (
                      <Badge className="bg-cyan-500">已选择</Badge>
                    )}
                  </div>
                  <p className="text-sm text-slate-400 mb-2">{plane.description}</p>

                  {/* 属性条 */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 w-10">生命</span>
                      <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-red-500 rounded-full"
                          style={{ width: `${(plane.maxHealth / 200) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 w-10">速度</span>
                      <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-cyan-500 rounded-full"
                          style={{ width: `${(plane.speed / 8) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 w-10">火力</span>
                      <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-yellow-500 rounded-full"
                          style={{ width: `${(plane.bulletDamage / 50) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* 大招信息 */}
                  <div className="mt-2 p-2 bg-slate-900/50 rounded-lg">
                    <div className="flex items-center gap-1 text-yellow-400 text-xs">
                      <Zap className="w-3 h-3" />
                      <span className="font-semibold">{plane.ultimateName}</span>
                    </div>
                    <p className="text-xs text-slate-500">{plane.ultimateDescription}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 确认按钮 */}
      <div className="mt-auto pt-6">
        <Button
          onClick={() => selectedPlane && onSelect(selectedPlane)}
          disabled={!selectedPlane}
          className="w-full h-14 text-lg font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          确认选择
        </Button>
      </div>
    </div>
  );
}
