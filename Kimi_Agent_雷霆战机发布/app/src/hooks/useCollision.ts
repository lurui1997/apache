import { useCallback } from 'react';
import type { Bullet, Enemy, PowerUp, Plane } from '@/types/game';

// 矩形碰撞检测
export function checkRectCollision(
  x1: number, y1: number, w1: number, h1: number,
  x2: number, y2: number, w2: number, h2: number
): boolean {
  return (
    x1 < x2 + w2 &&
    x1 + w1 > x2 &&
    y1 < y2 + h2 &&
    y1 + h1 > y2
  );
}

export function useCollision() {
  // 检测子弹与敌人碰撞
  const checkBulletEnemyCollisions = useCallback((
    bullets: Bullet[],
    enemies: Enemy[],
    onHit: (bullet: Bullet, enemy: Enemy) => void
  ) => {
    const hitPairs: { bullet: Bullet; enemy: Enemy }[] = [];
    
    for (const bullet of bullets) {
      if (!bullet.isPlayer) continue;
      
      for (const enemy of enemies) {
        if (
          checkRectCollision(
            bullet.x, bullet.y, bullet.width, bullet.height,
            enemy.x, enemy.y, enemy.width, enemy.height
          )
        ) {
          hitPairs.push({ bullet, enemy });
          onHit(bullet, enemy);
          break;
        }
      }
    }
    
    return hitPairs;
  }, []);

  // 检测敌人子弹与玩家碰撞
  const checkEnemyBulletCollisions = useCallback((
    bullets: Bullet[],
    plane: Plane,
    onHit: (bullet: Bullet) => void
  ) => {
    const hitBullets: Bullet[] = [];
    
    for (const bullet of bullets) {
      if (bullet.isPlayer) continue;
      
      if (
        checkRectCollision(
          bullet.x, bullet.y, bullet.width, bullet.height,
          plane.x, plane.y, plane.width, plane.height
        )
      ) {
        hitBullets.push(bullet);
        onHit(bullet);
      }
    }
    
    return hitBullets;
  }, []);

  // 检测玩家与敌人碰撞
  const checkPlaneEnemyCollisions = useCallback((
    plane: Plane,
    enemies: Enemy[],
    onHit: (enemy: Enemy) => void
  ) => {
    const hitEnemies: Enemy[] = [];
    
    for (const enemy of enemies) {
      if (
        checkRectCollision(
          plane.x, plane.y, plane.width, plane.height,
          enemy.x, enemy.y, enemy.width, enemy.height
        )
      ) {
        hitEnemies.push(enemy);
        onHit(enemy);
      }
    }
    
    return hitEnemies;
  }, []);

  // 检测玩家与道具碰撞
  const checkPowerUpCollisions = useCallback((
    plane: Plane,
    powerUps: PowerUp[],
    onCollect: (powerUp: PowerUp) => void
  ) => {
    const collectedPowerUps: PowerUp[] = [];
    
    for (const powerUp of powerUps) {
      if (
        checkRectCollision(
          plane.x, plane.y, plane.width, plane.height,
          powerUp.x, powerUp.y, powerUp.width, powerUp.height
        )
      ) {
        collectedPowerUps.push(powerUp);
        onCollect(powerUp);
      }
    }
    
    return collectedPowerUps;
  }, []);

  return {
    checkBulletEnemyCollisions,
    checkEnemyBulletCollisions,
    checkPlaneEnemyCollisions,
    checkPowerUpCollisions,
    checkRectCollision,
  };
}
