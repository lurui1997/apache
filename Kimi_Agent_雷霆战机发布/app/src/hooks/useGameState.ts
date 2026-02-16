import { useState, useCallback, useRef } from 'react';
import type { GameState, GameScreen, Plane, Bullet, Enemy, PowerUp, Particle, PlaneType } from '@/types/game';
import { GAME_CONSTANTS } from '@/config/gameConfig';

const initialState: GameState = {
  screen: 'menu',
  level: 1,
  score: 0,
  lives: GAME_CONSTANTS.MAX_LIVES,
  startTime: 0,
  elapsedTime: 0,
  plane: null,
  bullets: [],
  enemies: [],
  powerUps: [],
  particles: [],
  keys: {},
  lastShot: 0,
  enemySpawnTimer: 0,
  levelStartTime: 0,
  bossSpawned: false,
  bossDefeated: false,
  isPaused: false,
};

export function useGameState() {
  const [gameState, setGameState] = useState<GameState>(initialState);
  const gameStateRef = useRef(gameState);

  // 更新ref保持同步
  const updateGameState = useCallback((updater: (prev: GameState) => GameState) => {
    setGameState(prev => {
      const next = updater(prev);
      gameStateRef.current = next;
      return next;
    });
  }, []);

  // 设置屏幕
  const setScreen = useCallback((screen: GameScreen) => {
    updateGameState(prev => ({ ...prev, screen }));
  }, [updateGameState]);

  // 初始化游戏
  const initGame = useCallback((_planeType: PlaneType) => {
    const now = Date.now();
    updateGameState(() => ({
      ...initialState,
      screen: 'playing',
      startTime: now,
      levelStartTime: now,
    }));
  }, [updateGameState]);

  // 设置飞机
  const setPlane = useCallback((plane: Plane) => {
    updateGameState(prev => ({ ...prev, plane }));
  }, [updateGameState]);

  // 更新按键状态
  const setKeyState = useCallback((key: string, pressed: boolean) => {
    updateGameState(prev => ({ ...prev, keys: { ...prev.keys, [key]: pressed } }));
  }, [updateGameState]);

  // 发射子弹
  const addBullet = useCallback((bullet: Bullet) => {
    updateGameState(prev => ({
      ...prev,
      bullets: [...prev.bullets, bullet],
      lastShot: Date.now(),
    }));
  }, [updateGameState]);

  // 添加敌人
  const addEnemy = useCallback((enemy: Enemy) => {
    updateGameState(prev => ({
      ...prev,
      enemies: [...prev.enemies, enemy],
    }));
  }, [updateGameState]);

  // 添加道具
  const addPowerUp = useCallback((powerUp: PowerUp) => {
    updateGameState(prev => ({
      ...prev,
      powerUps: [...prev.powerUps, powerUp],
    }));
  }, [updateGameState]);

  // 添加粒子效果
  const addParticles = useCallback((x: number, y: number, color: string, count: number = 10) => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = 2 + Math.random() * 3;
      newParticles.push({
        id: `particle-${Date.now()}-${i}`,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 30,
        maxLife: 30,
        size: 2 + Math.random() * 4,
        color,
        alpha: 1,
      });
    }
    updateGameState(prev => ({
      ...prev,
      particles: [...prev.particles, ...newParticles],
    }));
  }, [updateGameState]);

  // 更新游戏状态（每帧调用）
  const updateGame = useCallback((_deltaTime: number) => {
    const now = Date.now();
    
    updateGameState(prev => {
      if (prev.isPaused || prev.screen !== 'playing') return prev;

      const newState = { ...prev };
      newState.elapsedTime = now - prev.startTime;

      // 更新子弹位置
      newState.bullets = prev.bullets
        .map(bullet => ({
          ...bullet,
          y: bullet.isPlayer ? bullet.y - bullet.speed : bullet.y + bullet.speed,
        }))
        .filter(bullet => bullet.y > -20 && bullet.y < GAME_CONSTANTS.CANVAS_HEIGHT + 20);

      // 更新敌人位置
      newState.enemies = prev.enemies
        .map(enemy => {
          let newX = enemy.x;
          let newY = enemy.y + enemy.speed;

          if (enemy.pattern === 'sine' && enemy.initialX !== undefined) {
            newX = enemy.initialX + Math.sin(newY * (enemy.frequency || 0.01)) * (enemy.amplitude || 50);
          } else if (enemy.pattern === 'chase' && prev.plane) {
            const dx = prev.plane.x - enemy.x;
            newX += Math.sign(dx) * enemy.speed * 0.5;
          }

          return { ...enemy, x: newX, y: newY };
        })
        .filter(enemy => enemy.y < GAME_CONSTANTS.CANVAS_HEIGHT + 100 && enemy.health > 0);

      // 更新道具位置
      newState.powerUps = prev.powerUps
        .map(powerUp => ({ ...powerUp, y: powerUp.y + powerUp.speed }))
        .filter(powerUp => powerUp.y < GAME_CONSTANTS.CANVAS_HEIGHT + 50);

      // 更新粒子
      newState.particles = prev.particles
        .map(particle => ({
          ...particle,
          x: particle.x + particle.vx,
          y: particle.y + particle.vy,
          life: particle.life - 1,
          alpha: particle.life / particle.maxLife,
        }))
        .filter(particle => particle.life > 0);

      // 更新大招状态
      if (prev.plane) {
        const plane = { ...prev.plane };
        if (plane.isUltimateActive && now > plane.ultimateEndTime) {
          plane.isUltimateActive = false;
        }
        if (!plane.ultimateReady && now >= plane.ultimateCooldownEnd) {
          plane.ultimateReady = true;
        }
        newState.plane = plane;
      }

      return newState;
    });
  }, [updateGameState]);

  // 受到伤害
  const takeDamage = useCallback((damage: number) => {
    updateGameState(prev => {
      if (!prev.plane) return prev;
      
      const newPlane = { ...prev.plane };
      newPlane.health = Math.max(0, newPlane.health - damage);
      
      const newState = { ...prev, plane: newPlane };
      
      if (newPlane.health <= 0) {
        newState.lives = prev.lives - 1;
        if (newState.lives > 0) {
          // 复活
          newPlane.health = newPlane.maxHealth;
          newPlane.x = GAME_CONSTANTS.CANVAS_WIDTH / 2 - GAME_CONSTANTS.PLAYER_SIZE / 2;
          newPlane.y = GAME_CONSTANTS.CANVAS_HEIGHT - 100;
        } else {
          // 游戏结束
          newState.screen = 'gameOver';
        }
      }
      
      return newState;
    });
  }, [updateGameState]);

  // 恢复生命
  const heal = useCallback((amount: number) => {
    updateGameState(prev => {
      if (!prev.plane) return prev;
      return {
        ...prev,
        plane: {
          ...prev.plane,
          health: Math.min(prev.plane.maxHealth, prev.plane.health + amount),
        },
      };
    });
  }, [updateGameState]);

  // 增加分数
  const addScore = useCallback((points: number) => {
    updateGameState(prev => ({
      ...prev,
      score: prev.score + points,
    }));
  }, [updateGameState]);

  // 下一关
  const nextLevel = useCallback(() => {
    updateGameState(prev => {
      if (prev.level >= 3) {
        return { ...prev, screen: 'victory' };
      }
      return {
        ...prev,
        level: prev.level + 1,
        bossSpawned: false,
        bossDefeated: false,
        levelStartTime: Date.now(),
        enemies: [],
        bullets: [],
        powerUps: [],
      };
    });
  }, [updateGameState]);

  // 暂停/继续
  const togglePause = useCallback(() => {
    updateGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
  }, [updateGameState]);

  // 重置游戏
  const resetGame = useCallback(() => {
    setGameState(initialState);
  }, []);

  return {
    gameState,
    gameStateRef,
    setScreen,
    initGame,
    setPlane,
    setKeyState,
    addBullet,
    addEnemy,
    addPowerUp,
    addParticles,
    updateGame,
    takeDamage,
    heal,
    addScore,
    nextLevel,
    togglePause,
    resetGame,
  };
}
