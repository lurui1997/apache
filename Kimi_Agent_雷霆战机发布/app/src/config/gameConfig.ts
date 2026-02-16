import type { PlaneConfig, LevelConfig, EnemyType } from '@/types/game';

// 5款飞机配置
export const PLANE_CONFIGS: Record<string, PlaneConfig> = {
  fighter: {
    id: 'fighter',
    name: '雷霆战机',
    description: '均衡型战机，攻防兼备',
    maxHealth: 100,
    speed: 5,
    bulletDamage: 25,
    bulletSpeed: 8,
    fireRate: 200,
    ultimateName: '雷霆万钧',
    ultimateDescription: '召唤雷电风暴，全屏攻击',
    ultimateCooldown: 15000,
    color: '#3b82f6',
    gradient: 'from-blue-500 to-cyan-400',
  },
  bomber: {
    id: 'bomber',
    name: '毁灭者',
    description: '重型战机，火力强大但速度较慢',
    maxHealth: 150,
    speed: 3,
    bulletDamage: 50,
    bulletSpeed: 6,
    fireRate: 350,
    ultimateName: '核弹打击',
    ultimateDescription: '发射核弹，造成大范围伤害',
    ultimateCooldown: 20000,
    color: '#ef4444',
    gradient: 'from-red-500 to-orange-500',
  },
  speed: {
    id: 'speed',
    name: '闪电',
    description: '轻型战机，速度极快',
    maxHealth: 70,
    speed: 8,
    bulletDamage: 15,
    bulletSpeed: 10,
    fireRate: 120,
    ultimateName: '时间减缓',
    ultimateDescription: '减缓时间，获得极速射击',
    ultimateCooldown: 12000,
    color: '#22d3ee',
    gradient: 'from-cyan-400 to-teal-300',
  },
  defense: {
    id: 'defense',
    name: '堡垒',
    description: '防御型战机，血量超高',
    maxHealth: 200,
    speed: 3.5,
    bulletDamage: 20,
    bulletSpeed: 7,
    fireRate: 250,
    ultimateName: '能量护盾',
    ultimateDescription: '生成无敌护盾，反弹子弹',
    ultimateCooldown: 18000,
    color: '#10b981',
    gradient: 'from-emerald-500 to-green-400',
  },
  laser: {
    id: 'laser',
    name: '光子',
    description: '激光战机，穿透伤害',
    maxHealth: 85,
    speed: 4.5,
    bulletDamage: 35,
    bulletSpeed: 12,
    fireRate: 180,
    ultimateName: '光子炮',
    ultimateDescription: '发射贯穿全屏的激光束',
    ultimateCooldown: 16000,
    color: '#a855f7',
    gradient: 'from-purple-500 to-violet-400',
  },
};

// 3关配置
export const LEVEL_CONFIGS: LevelConfig[] = [
  {
    id: 1,
    name: '星际边境',
    background: 'linear-gradient(180deg, #0a0a1a 0%, #1a1a3a 50%, #0f0f2f 100%)',
    enemySpawnRate: 1500,
    enemyTypes: ['basic', 'fast'],
    bossHealth: 500,
    bossPattern: 'basic',
    duration: 30000, // 30秒
  },
  {
    id: 2,
    name: '陨石带',
    background: 'linear-gradient(180deg, #1a0a1a 0%, #3a1a2a 50%, #2f0f1f 100%)',
    enemySpawnRate: 1200,
    enemyTypes: ['basic', 'fast', 'tank', 'shooter'],
    bossHealth: 1000,
    bossPattern: 'advanced',
    duration: 45000, // 45秒
  },
  {
    id: 3,
    name: '敌舰核心',
    background: 'linear-gradient(180deg, #0f0a0a 0%, #2a1a1a 50%, #1f0f0f 100%)',
    enemySpawnRate: 800,
    enemyTypes: ['fast', 'tank', 'shooter'],
    bossHealth: 2000,
    bossPattern: 'extreme',
    duration: 60000, // 60秒
  },
];

// 敌人配置
export const ENEMY_CONFIGS: Record<EnemyType, {
  width: number;
  height: number;
  health: number;
  speed: number;
  score: number;
  fireRate: number;
  color: string;
  pattern: 'straight' | 'sine' | 'chase';
}> = {
  basic: {
    width: 40,
    height: 40,
    health: 30,
    speed: 2,
    score: 10,
    fireRate: 0,
    color: '#ef4444',
    pattern: 'straight',
  },
  fast: {
    width: 35,
    height: 35,
    health: 20,
    speed: 4,
    score: 15,
    fireRate: 0,
    color: '#f97316',
    pattern: 'sine',
  },
  tank: {
    width: 55,
    height: 55,
    health: 80,
    speed: 1.5,
    score: 30,
    fireRate: 0,
    color: '#84cc16',
    pattern: 'straight',
  },
  shooter: {
    width: 45,
    height: 45,
    health: 40,
    speed: 2.5,
    score: 25,
    fireRate: 2000,
    color: '#a855f7',
    pattern: 'chase',
  },
  boss: {
    width: 120,
    height: 100,
    health: 500,
    speed: 1,
    score: 500,
    fireRate: 800,
    color: '#dc2626',
    pattern: 'chase',
  },
};

// 游戏常量
export const GAME_CONSTANTS = {
  CANVAS_WIDTH: 400,
  CANVAS_HEIGHT: 700,
  PLAYER_SIZE: 50,
  BULLET_WIDTH: 4,
  BULLET_HEIGHT: 12,
  ENEMY_BULLET_SPEED: 4,
  POWERUP_SIZE: 30,
  INVINCIBILITY_TIME: 2000, // 受伤后无敌时间（毫秒）
  MAX_LIVES: 3,
  ULTIMATE_DURATION: 3000, // 大招持续时间（毫秒）
};

// 道具配置
export const POWERUP_CONFIGS: Record<string, {
  color: string;
  icon: string;
  effect: string;
}> = {
  health: {
    color: '#22c55e',
    icon: '❤️',
    effect: '恢复30点生命值',
  },
  power: {
    color: '#f59e0b',
    icon: '⚡',
    effect: '攻击力翻倍（10秒）',
  },
  shield: {
    color: '#3b82f6',
    icon: '🛡️',
    effect: '获得护盾（5秒）',
  },
  speed: {
    color: '#06b6d4',
    icon: '💨',
    effect: '移动速度提升（10秒）',
  },
};
