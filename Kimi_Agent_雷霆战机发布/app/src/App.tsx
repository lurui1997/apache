import { useState, useEffect, useCallback, useRef } from 'react';
import type { PlaneType, Bullet, Enemy, PowerUp, Particle, GameScreen } from '@/types/game';
import { PLANE_CONFIGS, LEVEL_CONFIGS, ENEMY_CONFIGS, GAME_CONSTANTS } from '@/config/gameConfig';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import { MainMenu } from '@/sections/MainMenu';
import { PlaneSelect } from '@/sections/PlaneSelect';
import { GameScreen as GameScreenComponent } from '@/sections/GameScreen';
import { Leaderboard } from '@/sections/Leaderboard';
import { GameOver } from '@/sections/GameOver';
import { HelpScreen } from '@/sections/HelpScreen';
import { checkRectCollision } from '@/hooks/useCollision';

// 游戏状态
interface GameState {
  screen: GameScreen;
  level: number;
  score: number;
  lives: number;
  startTime: number;
  elapsedTime: number;
  plane: {
    x: number;
    y: number;
    width: number;
    height: number;
    health: number;
    maxHealth: number;
    type: PlaneType;
    ultimateReady: boolean;
    ultimateCooldownEnd: number;
    isUltimateActive: boolean;
    ultimateEndTime: number;
  } | null;
  bullets: Bullet[];
  enemies: Enemy[];
  powerUps: PowerUp[];
  particles: Particle[];
  keys: Record<string, boolean>;
  lastShot: number;
  enemySpawnTimer: number;
  levelStartTime: number;
  bossSpawned: boolean;
  bossDefeated: boolean;
  isPaused: boolean;
}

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

function App() {
  const [gameState, setGameState] = useState<GameState>(initialState);
  const gameStateRef = useRef(gameState);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const { addEntry, getSortedLeaderboard, clearLeaderboard, formatTime } = useLeaderboard();

  // 同步ref
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  // 设置按键状态
  const setKeyState = useCallback((key: string, pressed: boolean) => {
    setGameState(prev => ({ ...prev, keys: { ...prev.keys, [key]: pressed } }));
  }, []);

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
    setGameState(prev => ({ ...prev, particles: [...prev.particles, ...newParticles] }));
  }, []);

  // 发射子弹
  const fireBullet = useCallback((isUltimate: boolean = false) => {
    const state = gameStateRef.current;
    if (!state.plane) return;

    const config = PLANE_CONFIGS[state.plane.type];
    const now = Date.now();

    if (now - state.lastShot < config.fireRate && !isUltimate) return;

    const bullets: Bullet[] = [];
    
    // 主子弹
    bullets.push({
      id: `bullet-${now}`,
      x: state.plane.x + state.plane.width / 2 - (isUltimate ? 4 : GAME_CONSTANTS.BULLET_WIDTH / 2),
      y: state.plane.y,
      width: isUltimate ? 8 : GAME_CONSTANTS.BULLET_WIDTH,
      height: isUltimate ? 20 : GAME_CONSTANTS.BULLET_HEIGHT,
      speed: config.bulletSpeed,
      damage: isUltimate ? config.bulletDamage * 3 : config.bulletDamage,
      isPlayer: true,
      color: config.color,
      isUltimate,
    });

    // 大招多发子弹
    if (isUltimate && state.plane.type !== 'laser') {
      for (let i = -2; i <= 2; i++) {
        if (i === 0) continue;
        bullets.push({
          id: `bullet-${now}-${i}`,
          x: state.plane.x + state.plane.width / 2 + i * 15,
          y: state.plane.y - 10,
          width: 6,
          height: 16,
          speed: config.bulletSpeed,
          damage: config.bulletDamage * 2,
          isPlayer: true,
          color: config.color,
          isUltimate: true,
        });
      }
    }

    setGameState(prev => ({
      ...prev,
      bullets: [...prev.bullets, ...bullets],
      lastShot: now,
    }));
  }, []);

  // 生成敌人
  const spawnEnemy = useCallback(() => {
    const state = gameStateRef.current;
    const levelConfig = LEVEL_CONFIGS[state.level - 1];
    
    const enemyTypes = levelConfig.enemyTypes;
    const type = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
    const config = ENEMY_CONFIGS[type];

    const enemy: Enemy = {
      id: `enemy-${Date.now()}-${Math.random()}`,
      x: Math.random() * (GAME_CONSTANTS.CANVAS_WIDTH - config.width),
      y: -config.height,
      width: config.width,
      height: config.height,
      health: config.health,
      maxHealth: config.health,
      speed: config.speed * (1 + state.level * 0.2),
      type,
      score: config.score,
      lastShot: 0,
      fireRate: config.fireRate,
      color: config.color,
      pattern: config.pattern,
      amplitude: 50,
      frequency: 0.01,
      initialX: 0,
    };

    enemy.initialX = enemy.x;
    
    setGameState(prev => ({ ...prev, enemies: [...prev.enemies, enemy] }));
  }, []);

  // 生成Boss
  const spawnBoss = useCallback(() => {
    const state = gameStateRef.current;
    const levelConfig = LEVEL_CONFIGS[state.level - 1];
    const config = ENEMY_CONFIGS.boss;

    const boss: Enemy = {
      id: `boss-${Date.now()}`,
      x: GAME_CONSTANTS.CANVAS_WIDTH / 2 - config.width / 2,
      y: -config.height,
      width: config.width,
      height: config.height,
      health: levelConfig.bossHealth,
      maxHealth: levelConfig.bossHealth,
      speed: 0.5,
      type: 'boss',
      score: 1000,
      lastShot: 0,
      fireRate: config.fireRate,
      color: config.color,
      pattern: 'chase',
    };

    setGameState(prev => ({ ...prev, enemies: [...prev.enemies, boss] }));
  }, []);

  // 生成道具
  const spawnPowerUp = useCallback((x: number, y: number) => {
    if (Math.random() > 0.15) return;

    const types: PowerUp['type'][] = ['health', 'power', 'shield', 'speed'];
    const type = types[Math.floor(Math.random() * types.length)];

    const powerUp: PowerUp = {
      id: `powerup-${Date.now()}`,
      x: x - 15,
      y: y,
      width: GAME_CONSTANTS.POWERUP_SIZE,
      height: GAME_CONSTANTS.POWERUP_SIZE,
      type,
      speed: 2,
    };

    setGameState(prev => ({ ...prev, powerUps: [...prev.powerUps, powerUp] }));
  }, []);

  // 激活大招
  const activateUltimate = useCallback(() => {
    const state = gameStateRef.current;
    if (!state.plane || !state.plane.ultimateReady) return;

    const config = PLANE_CONFIGS[state.plane.type];
    const now = Date.now();

    setGameState(prev => ({
      ...prev,
      plane: {
        ...prev.plane!,
        isUltimateActive: true,
        ultimateEndTime: now + GAME_CONSTANTS.ULTIMATE_DURATION,
        ultimateReady: false,
        ultimateCooldownEnd: now + config.ultimateCooldown,
      },
    }));

    // 执行大招效果
    switch (state.plane.type) {
      case 'fighter':
        // 雷霆万钧：全屏攻击
        for (let i = 0; i < 20; i++) {
          setTimeout(() => {
            setGameState(prev => {
              const bullet: Bullet = {
                id: `ultimate-${Date.now()}-${i}`,
                x: Math.random() * GAME_CONSTANTS.CANVAS_WIDTH,
                y: GAME_CONSTANTS.CANVAS_HEIGHT,
                width: 6,
                height: 20,
                speed: 15,
                damage: 50,
                isPlayer: true,
                color: '#3b82f6',
                isUltimate: true,
              };
              return { ...prev, bullets: [...prev.bullets, bullet] };
            });
          }, i * 50);
        }
        break;

      case 'bomber':
        // 核弹打击
        for (let i = 0; i < 5; i++) {
          setTimeout(() => {
            setGameState(prev => {
              const bullet: Bullet = {
                id: `nuke-${Date.now()}-${i}`,
                x: state.plane!.x + (i - 2) * 50,
                y: state.plane!.y,
                width: 20,
                height: 30,
                speed: 5,
                damage: 200,
                isPlayer: true,
                color: '#ef4444',
                isUltimate: true,
              };
              return { ...prev, bullets: [...prev.bullets, bullet] };
            });
          }, i * 200);
        }
        break;

      case 'laser':
        // 光子炮
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            setGameState(prev => {
              const laser: Bullet = {
                id: `laser-${Date.now()}-${i}`,
                x: state.plane!.x + state.plane!.width / 2 - 10,
                y: 0,
                width: 20,
                height: GAME_CONSTANTS.CANVAS_HEIGHT,
                speed: 0,
                damage: 100,
                isPlayer: true,
                color: '#a855f7',
                isUltimate: true,
              };
              return { ...prev, bullets: [...prev.bullets, laser] };
            });
          }, i * 500);
        }
        break;
    }
  }, []);

  // 游戏主循环
  const gameLoop = useCallback((currentTime: number) => {
    const state = gameStateRef.current;
    
    if (state.screen !== 'playing' || state.isPaused) {
      animationFrameRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    lastTimeRef.current = currentTime;

    const now = Date.now();

    setGameState(prev => {
      if (!prev.plane) return prev;

      const newState = { ...prev };
      newState.elapsedTime = now - prev.startTime;

      // 更新子弹
      newState.bullets = prev.bullets
        .map(bullet => ({
          ...bullet,
          y: bullet.isPlayer ? bullet.y - bullet.speed : bullet.y + bullet.speed,
        }))
        .filter(bullet => bullet.y > -50 && bullet.y < GAME_CONSTANTS.CANVAS_HEIGHT + 50);

      // 更新敌人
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
        .filter(enemy => enemy.y < GAME_CONSTANTS.CANVAS_HEIGHT + 100);

      // 更新道具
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
      const plane = { ...prev.plane };
      if (plane.isUltimateActive && now > plane.ultimateEndTime) {
        plane.isUltimateActive = false;
      }
      if (!plane.ultimateReady && now >= plane.ultimateCooldownEnd) {
        plane.ultimateReady = true;
      }

      // 玩家移动
      const config = PLANE_CONFIGS[plane.type];
      let moveSpeed = config.speed;
      if (plane.type === 'speed' && plane.isUltimateActive) {
        moveSpeed *= 1.5;
      }

      if (prev.keys['ArrowLeft'] || prev.keys['a']) {
        plane.x = Math.max(0, plane.x - moveSpeed);
      }
      if (prev.keys['ArrowRight'] || prev.keys['d']) {
        plane.x = Math.min(GAME_CONSTANTS.CANVAS_WIDTH - plane.width, plane.x + moveSpeed);
      }
      if (prev.keys['ArrowUp'] || prev.keys['w']) {
        plane.y = Math.max(0, plane.y - moveSpeed);
      }
      if (prev.keys['ArrowDown'] || prev.keys['s']) {
        plane.y = Math.min(GAME_CONSTANTS.CANVAS_HEIGHT - plane.height, plane.y + moveSpeed);
      }

      newState.plane = plane;

      return newState;
    });

    // 发射子弹
    const stateAfterUpdate = gameStateRef.current;
    if (stateAfterUpdate.plane) {
      if (stateAfterUpdate.plane.type === 'speed' && stateAfterUpdate.plane.isUltimateActive) {
        if (currentTime - stateAfterUpdate.lastShot > 50) {
          fireBullet(true);
        }
      } else {
        fireBullet(false);
      }
    }

    // 生成敌人
    const levelConfig = LEVEL_CONFIGS[stateAfterUpdate.level - 1];
    if (!stateAfterUpdate.bossSpawned && currentTime - stateAfterUpdate.enemySpawnTimer > levelConfig.enemySpawnRate) {
      spawnEnemy();
      setGameState(prev => ({ ...prev, enemySpawnTimer: currentTime }));
    }

    // 检查Boss生成
    const levelElapsed = currentTime - stateAfterUpdate.levelStartTime;
    if (!stateAfterUpdate.bossSpawned && levelElapsed > levelConfig.duration) {
      spawnBoss();
      setGameState(prev => ({ ...prev, bossSpawned: true }));
    }

    // 敌人射击
    stateAfterUpdate.enemies.forEach(enemy => {
      if (enemy.fireRate > 0 && currentTime - enemy.lastShot > enemy.fireRate) {
        enemy.lastShot = currentTime;
        setGameState(prev => {
          const bullet: Bullet = {
            id: `enemy-bullet-${Date.now()}-${enemy.id}`,
            x: enemy.x + enemy.width / 2 - 3,
            y: enemy.y + enemy.height,
            width: 6,
            height: 10,
            speed: GAME_CONSTANTS.ENEMY_BULLET_SPEED,
            damage: 10,
            isPlayer: false,
            color: '#ff4444',
          };
          return { ...prev, bullets: [...prev.bullets, bullet] };
        });
      }
    });

    // 碰撞检测
    const currentState = gameStateRef.current;
    if (!currentState.plane) return;

    const plane = currentState.plane;

    // 1. 玩家子弹击中敌人
    currentState.bullets.forEach(bullet => {
      if (!bullet.isPlayer) return;
      
      currentState.enemies.forEach(enemy => {
        if (checkRectCollision(
          bullet.x, bullet.y, bullet.width, bullet.height,
          enemy.x, enemy.y, enemy.width, enemy.height
        )) {
          enemy.health -= bullet.damage;
          addParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.color, 5);

          // 移除子弹
          setGameState(prev => ({
            ...prev,
            bullets: prev.bullets.filter(b => b.id !== bullet.id),
          }));

          if (enemy.health <= 0) {
            setGameState(prev => ({ ...prev, score: prev.score + enemy.score }));
            addParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.color, 20);
            spawnPowerUp(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);

            if (enemy.type === 'boss') {
              setGameState(prev => ({ ...prev, bossDefeated: true }));
              setTimeout(() => {
                const state = gameStateRef.current;
                if (state.level >= 3) {
                  setGameState(prev => ({ ...prev, screen: 'victory' }));
                  // 添加到排行榜
                  addEntry(
                    state.plane!.type,
                    3,
                    state.elapsedTime,
                    state.score
                  );
                } else {
                  setGameState(prev => ({
                    ...prev,
                    level: prev.level + 1,
                    bossSpawned: false,
                    bossDefeated: false,
                    levelStartTime: Date.now(),
                    enemies: [],
                    bullets: [],
                    powerUps: [],
                  }));
                }
              }, 2000);
            }
          }
        }
      });
    });

    // 2. 敌人子弹击中玩家
    if (!plane.isUltimateActive || plane.type !== 'defense') {
      currentState.bullets.forEach(bullet => {
        if (bullet.isPlayer) return;
        
        if (checkRectCollision(
          bullet.x, bullet.y, bullet.width, bullet.height,
          plane.x, plane.y, plane.width, plane.height
        )) {
          setGameState(prev => {
            const newPlane = { ...prev.plane! };
            newPlane.health = Math.max(0, newPlane.health - bullet.damage);
            
            const newState = { ...prev, plane: newPlane };
            newState.bullets = prev.bullets.filter(b => b.id !== bullet.id);
            
            if (newPlane.health <= 0) {
              newState.lives = prev.lives - 1;
              if (newState.lives > 0) {
                newPlane.health = newPlane.maxHealth;
                newPlane.x = GAME_CONSTANTS.CANVAS_WIDTH / 2 - GAME_CONSTANTS.PLAYER_SIZE / 2;
                newPlane.y = GAME_CONSTANTS.CANVAS_HEIGHT - 100;
              } else {
                newState.screen = 'gameOver';
                // 添加到排行榜
                addEntry(
                  prev.plane!.type,
                  prev.level,
                  prev.elapsedTime,
                  prev.score
                );
              }
            }
            
            return newState;
          });
          addParticles(plane.x + plane.width / 2, plane.y + plane.height / 2, '#ff0000', 10);
        }
      });
    }

    // 3. 玩家与敌人碰撞
    if (!plane.isUltimateActive || plane.type !== 'defense') {
      currentState.enemies.forEach(enemy => {
        if (checkRectCollision(
          plane.x, plane.y, plane.width, plane.height,
          enemy.x, enemy.y, enemy.width, enemy.height
        )) {
          setGameState(prev => {
            const newPlane = { ...prev.plane! };
            newPlane.health = Math.max(0, newPlane.health - 20);
            
            const newState = { ...prev, plane: newPlane };
            newState.enemies = prev.enemies.filter(e => e.id !== enemy.id);
            
            if (newPlane.health <= 0) {
              newState.lives = prev.lives - 1;
              if (newState.lives > 0) {
                newPlane.health = newPlane.maxHealth;
                newPlane.x = GAME_CONSTANTS.CANVAS_WIDTH / 2 - GAME_CONSTANTS.PLAYER_SIZE / 2;
                newPlane.y = GAME_CONSTANTS.CANVAS_HEIGHT - 100;
              } else {
                newState.screen = 'gameOver';
                addEntry(
                  prev.plane!.type,
                  prev.level,
                  prev.elapsedTime,
                  prev.score
                );
              }
            }
            
            return newState;
          });
          addParticles(plane.x + plane.width / 2, plane.y + plane.height / 2, '#ff0000', 15);
        }
      });
    }

    // 4. 收集道具
    currentState.powerUps.forEach(powerUp => {
      if (checkRectCollision(
        plane.x, plane.y, plane.width, plane.height,
        powerUp.x, powerUp.y, powerUp.width, powerUp.height
      )) {
        setGameState(prev => {
          const newState = { ...prev };
          newState.powerUps = prev.powerUps.filter(p => p.id !== powerUp.id);
          
          switch (powerUp.type) {
            case 'health':
              if (prev.plane) {
                newState.plane = {
                  ...prev.plane,
                  health: Math.min(prev.plane.maxHealth, prev.plane.health + 30),
                };
              }
              break;
          }
          
          return newState;
        });
        addParticles(powerUp.x + powerUp.width / 2, powerUp.y + powerUp.height / 2, '#00ff00', 8);
      }
    });

    animationFrameRef.current = requestAnimationFrame(gameLoop);
  }, [fireBullet, spawnEnemy, spawnBoss, spawnPowerUp, addParticles, addEntry]);

  // 启动游戏循环
  useEffect(() => {
    if (gameState.screen === 'playing') {
      lastTimeRef.current = performance.now();
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameState.screen, gameLoop]);

  // 开始游戏
  const handleStartGame = useCallback((planeType: PlaneType) => {
    const now = Date.now();
    const config = PLANE_CONFIGS[planeType];
    
    setGameState({
      ...initialState,
      screen: 'playing',
      startTime: now,
      levelStartTime: now,
      plane: {
        x: GAME_CONSTANTS.CANVAS_WIDTH / 2 - GAME_CONSTANTS.PLAYER_SIZE / 2,
        y: GAME_CONSTANTS.CANVAS_HEIGHT - 100,
        width: GAME_CONSTANTS.PLAYER_SIZE,
        height: GAME_CONSTANTS.PLAYER_SIZE,
        health: config.maxHealth,
        maxHealth: config.maxHealth,
        type: planeType,
        ultimateReady: true,
        ultimateCooldownEnd: 0,
        isUltimateActive: false,
        ultimateEndTime: 0,
      },
    });
  }, []);

  // 暂停/继续
  const togglePause = useCallback(() => {
    setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
  }, []);

  // 重置游戏
  const resetGame = useCallback(() => {
    setGameState(initialState);
  }, []);

  // 渲染当前屏幕
  switch (gameState.screen) {
    case 'menu':
      return (
        <MainMenu
          onStart={() => setGameState(prev => ({ ...prev, screen: 'select' }))}
          onLeaderboard={() => setGameState(prev => ({ ...prev, screen: 'leaderboard' }))}
          onHelp={() => setGameState(prev => ({ ...prev, screen: 'help' }))}
        />
      );

    case 'select':
      return (
        <PlaneSelect
          onSelect={handleStartGame}
          onBack={() => setGameState(prev => ({ ...prev, screen: 'menu' }))}
        />
      );

    case 'playing':
      return (
        <GameScreenComponent
          gameState={gameState}
          setKeyState={setKeyState}
          activateUltimate={activateUltimate}
          togglePause={togglePause}
          onQuit={() => {
            if (gameState.plane) {
              addEntry(
                gameState.plane.type,
                gameState.level,
                gameState.elapsedTime,
                gameState.score
              );
            }
            resetGame();
          }}
        />
      );

    case 'leaderboard':
      return (
        <Leaderboard
          entries={getSortedLeaderboard()}
          onBack={() => setGameState(prev => ({ ...prev, screen: 'menu' }))}
          onClear={clearLeaderboard}
          formatTime={formatTime}
        />
      );

    case 'gameOver':
      return (
        <GameOver
          score={gameState.score}
          maxLevel={gameState.level}
          completionTime={gameState.elapsedTime}
          planeType={gameState.plane?.type || 'fighter'}
          isVictory={false}
          onRestart={() => setGameState(prev => ({ ...prev, screen: 'select' }))}
          onMenu={resetGame}
          formatTime={formatTime}
        />
      );

    case 'victory':
      return (
        <GameOver
          score={gameState.score}
          maxLevel={3}
          completionTime={gameState.elapsedTime}
          planeType={gameState.plane?.type || 'fighter'}
          isVictory={true}
          onRestart={() => setGameState(prev => ({ ...prev, screen: 'select' }))}
          onMenu={resetGame}
          formatTime={formatTime}
        />
      );

    case 'help':
      return (
        <HelpScreen
          onBack={() => setGameState(prev => ({ ...prev, screen: 'menu' }))}
        />
      );

    default:
      return <MainMenu
        onStart={() => setGameState(prev => ({ ...prev, screen: 'select' }))}
        onLeaderboard={() => setGameState(prev => ({ ...prev, screen: 'leaderboard' }))}
        onHelp={() => setGameState(prev => ({ ...prev, screen: 'help' }))}
      />;
  }
}

export default App;
