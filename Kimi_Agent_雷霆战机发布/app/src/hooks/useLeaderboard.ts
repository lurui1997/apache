import { useState, useCallback, useEffect } from 'react';
import type { LeaderboardEntry, PlaneType } from '@/types/game';
import { PLANE_CONFIGS } from '@/config/gameConfig';

const LEADERBOARD_KEY = 'thunder-fighter-leaderboard';
const MAX_ENTRIES = 10;

export function useLeaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

  // 从本地存储加载
  useEffect(() => {
    const stored = localStorage.getItem(LEADERBOARD_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setEntries(parsed);
      } catch (e) {
        console.error('Failed to parse leaderboard:', e);
      }
    }
  }, []);

  // 保存到本地存储
  const saveToStorage = useCallback((newEntries: LeaderboardEntry[]) => {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(newEntries));
  }, []);

  // 添加新记录
  const addEntry = useCallback((
    planeType: PlaneType,
    maxLevel: number,
    completionTime: number,
    score: number
  ): boolean => {
    const newEntry: LeaderboardEntry = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      planeType,
      planeName: PLANE_CONFIGS[planeType].name,
      maxLevel,
      completionTime,
      date: new Date().toLocaleDateString('zh-CN'),
      score,
    };

    setEntries(prev => {
      // 合并并排序：先按关卡数降序，再按时间升序
      const combined = [...prev, newEntry];
      combined.sort((a, b) => {
        if (b.maxLevel !== a.maxLevel) {
          return b.maxLevel - a.maxLevel; // 关卡数高的在前
        }
        if (a.completionTime !== b.completionTime) {
          return a.completionTime - b.completionTime; // 时间短的在前
        }
        return b.score - a.score; // 分数高的在前
      });

      // 只保留前MAX_ENTRIES条
      const trimmed = combined.slice(0, MAX_ENTRIES);
      saveToStorage(trimmed);
      
      return trimmed;
    });

    return true;
  }, [saveToStorage]);

  // 获取排行榜（已排序）
  const getSortedLeaderboard = useCallback((): LeaderboardEntry[] => {
    return [...entries].sort((a, b) => {
      if (b.maxLevel !== a.maxLevel) {
        return b.maxLevel - a.maxLevel;
      }
      if (a.completionTime !== b.completionTime) {
        return a.completionTime - b.completionTime;
      }
      return b.score - a.score;
    });
  }, [entries]);

  // 清除排行榜
  const clearLeaderboard = useCallback(() => {
    setEntries([]);
    localStorage.removeItem(LEADERBOARD_KEY);
  }, []);

  // 格式化时间显示
  const formatTime = useCallback((ms: number): string => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const centiseconds = Math.floor((ms % 1000) / 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
  }, []);

  return {
    entries,
    addEntry,
    getSortedLeaderboard,
    clearLeaderboard,
    formatTime,
  };
}
