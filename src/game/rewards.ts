import { persist, save } from '../core/save';
import { MONSTER_MAP } from '../data/monsters';
import type { DistrictDef } from '../data/types';
import type { BattleResult } from './battle';

export interface Rewards {
  gold: number;
  fragments: number;
  firstClear: boolean;
  newBest: boolean;
  reducedFragments: boolean;
  unlockedWind: boolean;
  achievements: string[];
}

export function clearGold(d: DistrictDef, stars: number, firstClear = false) {
  return (50 + 30 * d.difficulty + stars * 20) * (firstClear ? 2 : 1);
}

export function applyRewards(d: DistrictDef, r: BattleResult): Rewards {
  const prev = save.progress[d.id] ?? { stars: 0, clears: 0 };
  if (!r.victory) {
    const consolation = Math.round(clearGold(d, 1) * 0.4 * (r.wave / r.totalWaves));
    save.gold += consolation;
    persist();
    return { gold: consolation, fragments: 0, firstClear: false, newBest: false, reducedFragments: false, unlockedWind: false, achievements: [] };
  }

  const firstClear = prev.clears === 0;
  const gold = clearGold(d, r.stars, firstClear);
  let fragments = 1 + Math.floor(d.difficulty / 2) + (r.stars === 3 ? 1 : 0);
  if (MONSTER_MAP[d.boss].rank === 'boss') fragments += 2;
  if (firstClear) fragments *= 2;
  const reducedFragments = prev.clears >= 3;
  if (reducedFragments) fragments = Math.floor(fragments * 0.3);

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
  return { gold, fragments, firstClear, newBest: r.stars > prev.stars, reducedFragments, unlockedWind, achievements };
}
