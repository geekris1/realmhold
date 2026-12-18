import { persist, save } from '../core/save';
import type { DistrictDef } from '../data/types';
import type { BattleResult } from './battle';

export interface Rewards {
  gold: number;
  fragments: number;
  firstClear: boolean;
  newBest: boolean;
  repeatPenalty: boolean;
  unlockedWind: boolean;
  achievements: string[];
}

export function applyRewards(d: DistrictDef, r: BattleResult): Rewards {
  const prev = save.progress[d.id] ?? { stars: 0, clears: 0 };
  if (!r.victory) {
    const consolation = Math.round(10 * d.difficulty * (r.wave / r.totalWaves));
    save.gold += consolation;
    persist();
    return { gold: consolation, fragments: 0, firstClear: false, newBest: false, repeatPenalty: false, unlockedWind: false, achievements: [] };
  }

  const firstClear = prev.clears === 0;
  let gold = 50 + 30 * d.difficulty + r.stars * 20;
  let fragments = 1 + Math.floor(d.difficulty / 2) + (r.stars === 3 ? 1 : 0);
  const isBossLevel = ['sturgeon', 'monkeyking', 'crayfishking', 'jiutouniao'].includes(d.boss);
  if (isBossLevel) fragments += 2;
  if (firstClear) {
    gold *= 2;
    fragments *= 2;
  }
  const repeatPenalty = prev.clears >= 3;
  if (repeatPenalty) {
    gold = Math.round(gold * 0.3);
    fragments = Math.floor(fragments * 0.3);
  }

  save.gold += gold;
  save.fragments += fragments;
  save.progress[d.id] = { stars: Math.max(prev.stars, r.stars), clears: prev.clears + 1 };

  const achievements = ['first_win'];
  if (r.stars === 3) achievements.push('three_star');

  let unlockedWind = false;
  if (d.id === 'xiangcheng' && r.stars === 3 && !save.globalSkills.includes('jiedongfeng')) {
    save.globalSkills.push('jiedongfeng');
    achievements.push('wolong');
    unlockedWind = true;
  }
  persist();
  return { gold, fragments, firstClear, newBest: r.stars > prev.stars, repeatPenalty, unlockedWind, achievements };
}
