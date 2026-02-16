// 游戏类型定义

// 飞机类型
export type PlaneType = 'fighter' | 'bomber' | 'speed' | 'defense' | 'laser';

// 飞机配置
export interface PlaneConfig {
  id: PlaneType;
  name: string;
  description: string;
  maxHealth: number;
  speed: number;
  bulletDamage: number;
  bulletSpeed: number;
  fireRate: number; // 发射间隔（毫秒）
  ultimateName: string;
  ultimateDescription: string;
  ultimateCooldown: number; // 冷却时间（毫秒）
  color: string;
  gradient: string;
}

// 飞机状态
export interface Plane {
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
}

// 子弹
export interface Bullet {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  damage: number;
  isPlayer: boolean;
  color: string;
  isUltimate?: boolean;
}

// 敌人类型
export type EnemyType = 'basic' | 'fast' | 'tank' | 'shooter' | 'boss';

// 敌人
export interface Enemy {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  speed: number;
  type: EnemyType;
  score: number;
  lastShot: number;
  fireRate: number;
  color: string;
  pattern: 'straight' | 'sine' | 'chase';
  amplitude?: number; // 正弦波振幅
  frequency?: number; // 正弦波频率
  initialX?: number; // 初始X位置（用于正弦波）
}

// 道具类型
export type PowerUpType = 'health' | 'power' | 'shield' | 'speed';

// 道具
export interface PowerUp {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: PowerUpType;
  speed: number;
}

// 粒子效果
export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  alpha: number;
}

// 游戏状态
export type GameScreen = 'menu' | 'select' | 'playing' | 'paused' | 'gameOver' | 'victory' | 'leaderboard' | 'help';

// 关卡配置
export interface LevelConfig {
  id: number;
  name: string;
  background: string;
  enemySpawnRate: number; // 敌人生成间隔（毫秒）
  enemyTypes: EnemyType[];
  bossHealth: number;
  bossPattern: 'basic' | 'advanced' | 'extreme';
  duration: number; // 关卡持续时间（毫秒）
}

// 游戏状态对象
export interface GameState {
  screen: GameScreen;
  level: number;
  score: number;
  lives: number;
  startTime: number;
  elapsedTime: number;
  plane: Plane | null;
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

// 排行榜记录
export interface LeaderboardEntry {
  id: string;
  planeType: PlaneType;
  planeName: string;
  maxLevel: number;
  completionTime: number; // 完成时间（毫秒）
  date: string;
  score: number;
}

// 大招效果
export interface UltimateEffect {
  id: PlaneType;
  name: string;
  duration: number;
  effect: () => void;
}
