import { useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Pause, Play, Zap, Heart, Timer, Target } from 'lucide-react';
import type { GameState } from '@/types/game';
import { PLANE_CONFIGS, LEVEL_CONFIGS, GAME_CONSTANTS } from '@/config/gameConfig';

interface GameScreenProps {
  gameState: GameState;
  setKeyState: (key: string, pressed: boolean) => void;
  activateUltimate: () => void;
  togglePause: () => void;
  onQuit: () => void;
}

export function GameScreen({
  gameState,
  setKeyState,
  activateUltimate,
  togglePause,
  onQuit,
}: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 键盘事件处理
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setKeyState(e.key, true);
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        activateUltimate();
      }
      if (e.key === 'Escape') {
        togglePause();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      setKeyState(e.key, false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [setKeyState, activateUltimate, togglePause]);

  // 触摸控制
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    if (!containerRef.current || !gameState.plane) return;

    const rect = containerRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    // 将触摸位置转换为游戏坐标
    const scaleX = GAME_CONSTANTS.CANVAS_WIDTH / rect.width;
    const scaleY = GAME_CONSTANTS.CANVAS_HEIGHT / rect.height;

    const gameX = (x * scaleX) - gameState.plane.width / 2;
    const gameY = (y * scaleY) - gameState.plane.height / 2;

    // 更新飞机位置
    gameState.plane.x = Math.max(0, Math.min(GAME_CONSTANTS.CANVAS_WIDTH - gameState.plane.width, gameX));
    gameState.plane.y = Math.max(0, Math.min(GAME_CONSTANTS.CANVAS_HEIGHT - gameState.plane.height, gameY));
  }, [gameState.plane]);

  // 渲染游戏画面
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 设置画布大小
    canvas.width = GAME_CONSTANTS.CANVAS_WIDTH;
    canvas.height = GAME_CONSTANTS.CANVAS_HEIGHT;

    // 清空画布
    const levelConfig = LEVEL_CONFIGS[gameState.level - 1];
    ctx.fillStyle = levelConfig.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制星空背景
    ctx.save();
    for (let i = 0; i < 50; i++) {
      const x = (i * 37) % canvas.width;
      const y = ((i * 23) + (Date.now() / 50)) % canvas.height;
      const size = (i % 3) + 1;
      const alpha = 0.3 + (i % 5) / 10;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fillRect(x, y, size, size);
    }
    ctx.restore();

    // 绘制道具
    gameState.powerUps.forEach(powerUp => {
      ctx.save();
      ctx.translate(powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2);
      
      // 发光效果
      ctx.shadowColor = '#00ff00';
      ctx.shadowBlur = 10;
      
      // 道具背景
      ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
      ctx.beginPath();
      ctx.arc(0, 0, powerUp.width / 2, 0, Math.PI * 2);
      ctx.fill();
      
      // 道具图标
      ctx.fillStyle = '#00ff00';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const icons: Record<string, string> = {
        health: '❤️',
        power: '⚡',
        shield: '🛡️',
        speed: '💨',
      };
      ctx.fillText(icons[powerUp.type] || '✦', 0, 0);
      
      ctx.restore();
    });

    // 绘制敌人
    gameState.enemies.forEach(enemy => {
      ctx.save();
      ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);

      // 敌人发光效果
      ctx.shadowColor = enemy.color;
      ctx.shadowBlur = 15;

      // 敌人主体
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, enemy.width / 2);
      gradient.addColorStop(0, enemy.color);
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.5)');
      ctx.fillStyle = gradient;

      // 根据类型绘制不同形状
      ctx.beginPath();
      if (enemy.type === 'basic') {
        ctx.moveTo(0, enemy.height / 2);
        ctx.lineTo(-enemy.width / 2, -enemy.height / 2);
        ctx.lineTo(enemy.width / 2, -enemy.height / 2);
      } else if (enemy.type === 'fast') {
        ctx.moveTo(0, enemy.height / 2);
        ctx.lineTo(-enemy.width / 3, -enemy.height / 2);
        ctx.lineTo(enemy.width / 3, -enemy.height / 2);
      } else if (enemy.type === 'tank') {
        ctx.rect(-enemy.width / 2, -enemy.height / 2, enemy.width, enemy.height);
      } else if (enemy.type === 'shooter') {
        ctx.arc(0, 0, enemy.width / 2, 0, Math.PI * 2);
      } else if (enemy.type === 'boss') {
        ctx.moveTo(0, enemy.height / 2);
        ctx.lineTo(-enemy.width / 2, 0);
        ctx.lineTo(-enemy.width / 3, -enemy.height / 2);
        ctx.lineTo(enemy.width / 3, -enemy.height / 2);
        ctx.lineTo(enemy.width / 2, 0);
      }
      ctx.closePath();
      ctx.fill();

      // 血条
      if (enemy.type === 'boss' || enemy.health < enemy.maxHealth) {
        const barWidth = enemy.width;
        const barHeight = 4;
        ctx.fillStyle = '#333';
        ctx.fillRect(-barWidth / 2, -enemy.height / 2 - 10, barWidth, barHeight);
        ctx.fillStyle = '#ff4444';
        ctx.fillRect(-barWidth / 2, -enemy.height / 2 - 10, barWidth * (enemy.health / enemy.maxHealth), barHeight);
      }

      ctx.restore();
    });

    // 绘制子弹
    gameState.bullets.forEach(bullet => {
      ctx.save();
      ctx.shadowColor = bullet.color;
      ctx.shadowBlur = bullet.isUltimate ? 15 : 8;
      ctx.fillStyle = bullet.color;

      if (bullet.isUltimate && bullet.width > 10) {
        // 激光效果
        const gradient = ctx.createLinearGradient(bullet.x, bullet.y, bullet.x, bullet.y + bullet.height);
        gradient.addColorStop(0, 'rgba(168, 85, 247, 0)');
        gradient.addColorStop(0.5, 'rgba(168, 85, 247, 1)');
        gradient.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
      } else {
        // 普通子弹
        ctx.beginPath();
        ctx.roundRect(bullet.x, bullet.y, bullet.width, bullet.height, 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 绘制玩家飞机
    if (gameState.plane) {
      const plane = gameState.plane;
      const config = PLANE_CONFIGS[plane.type];

      ctx.save();
      ctx.translate(plane.x + plane.width / 2, plane.y + plane.height / 2);

      // 大招效果
      if (plane.isUltimateActive) {
        ctx.save();
        ctx.strokeStyle = config.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.5 + Math.sin(Date.now() / 100) * 0.3;
        ctx.beginPath();
        ctx.arc(0, 0, plane.width, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 飞机发光
      ctx.shadowColor = config.color;
      ctx.shadowBlur = 20;

      // 飞机主体渐变
      const gradient = ctx.createLinearGradient(0, -plane.height / 2, 0, plane.height / 2);
      gradient.addColorStop(0, config.color);
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
      ctx.fillStyle = gradient;

      // 绘制飞机形状
      ctx.beginPath();
      ctx.moveTo(0, -plane.height / 2);
      ctx.lineTo(-plane.width / 2, plane.height / 2);
      ctx.lineTo(0, plane.height / 3);
      ctx.lineTo(plane.width / 2, plane.height / 2);
      ctx.closePath();
      ctx.fill();

      // 引擎火焰
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ff6600';
      const flameHeight = 15 + Math.sin(Date.now() / 50) * 5;
      const flameGradient = ctx.createLinearGradient(0, plane.height / 3, 0, plane.height / 3 + flameHeight);
      flameGradient.addColorStop(0, '#ff6600');
      flameGradient.addColorStop(1, 'rgba(255, 102, 0, 0)');
      ctx.fillStyle = flameGradient;
      ctx.beginPath();
      ctx.moveTo(-plane.width / 4, plane.height / 3);
      ctx.lineTo(0, plane.height / 3 + flameHeight);
      ctx.lineTo(plane.width / 4, plane.height / 3);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    // 绘制粒子效果
    gameState.particles.forEach(particle => {
      ctx.save();
      ctx.globalAlpha = particle.alpha;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }, [gameState]);

  // 格式化时间
  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    return `${minutes.toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  const plane = gameState.plane;
  const config = plane ? PLANE_CONFIGS[plane.type] : null;
  const levelConfig = LEVEL_CONFIGS[gameState.level - 1];

  return (
    <div className="flex flex-col h-screen bg-slate-900">
      {/* 顶部信息栏 */}
      <div className="flex items-center justify-between p-3 bg-slate-800/80 backdrop-blur">
        <div className="flex items-center gap-4">
          {/* 生命 */}
          <div className="flex items-center gap-1">
            <Heart className="w-5 h-5 text-red-500 fill-red-500" />
            <span className="text-white font-bold">{gameState.lives}</span>
          </div>

          {/* 分数 */}
          <div className="flex items-center gap-1">
            <Target className="w-5 h-5 text-yellow-500" />
            <span className="text-white font-bold">{gameState.score.toLocaleString()}</span>
          </div>

          {/* 时间 */}
          <div className="flex items-center gap-1">
            <Timer className="w-5 h-5 text-cyan-500" />
            <span className="text-white font-bold">{formatTime(gameState.elapsedTime)}</span>
          </div>
        </div>

        {/* 关卡 */}
        <Badge variant="outline" className="text-purple-400 border-purple-400">
          关卡 {gameState.level}: {levelConfig.name}
        </Badge>

        {/* 控制按钮 */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={togglePause}
            className="text-white hover:bg-slate-700"
          >
            {gameState.isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onQuit}
            className="text-slate-400 hover:text-white"
          >
            退出
          </Button>
        </div>
      </div>

      {/* 游戏区域 */}
      <div
        ref={containerRef}
        className="flex-1 relative overflow-hidden"
        onTouchMove={handleTouchMove}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-contain"
          style={{ touchAction: 'none' }}
        />

        {/* 暂停遮罩 */}
        {gameState.isPaused && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <div className="text-center">
              <h3 className="text-3xl font-bold text-white mb-4">游戏暂停</h3>
              <Button onClick={togglePause} className="bg-cyan-500 hover:bg-cyan-600">
                继续游戏
              </Button>
            </div>
          </div>
        )}

        {/* Boss警告 */}
        {gameState.bossSpawned && !gameState.bossDefeated && (
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2">
            <div className="text-4xl font-bold text-red-500 animate-pulse">
              ⚠️ BOSS来袭 ⚠️
            </div>
          </div>
        )}
      </div>

      {/* 底部状态栏 */}
      {plane && config && (
        <div className="p-3 bg-slate-800/80 backdrop-blur">
          <div className="flex items-center gap-4">
            {/* 血量条 */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">生命值</span>
                <span className="text-xs text-white">{plane.health}/{plane.maxHealth}</span>
              </div>
              <Progress
                value={(plane.health / plane.maxHealth) * 100}
                className="h-2 bg-slate-700"
              />
            </div>

            {/* 大招按钮 */}
            <Button
              onClick={activateUltimate}
              disabled={!plane.ultimateReady}
              className={`h-12 px-4 font-bold transition-all ${
                plane.ultimateReady
                  ? 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 animate-pulse'
                  : 'bg-slate-700 text-slate-500'
              }`}
            >
              <Zap className={`w-5 h-5 mr-1 ${plane.ultimateReady ? 'fill-white' : ''}`} />
              {plane.ultimateReady ? config.ultimateName : '冷却中'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
