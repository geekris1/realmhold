import { createRng } from '../core/rng';
import { MONSTER_MAP } from '../data/monsters';
import type { DistrictDef } from '../data/types';

export interface SpawnEntry {
  monsterId: string;
  /** 距离上一个怪物出生的间隔（秒） */
  delay: number;
  hpMult: number;
}

export interface Wave {
  entries: SpawnEntry[];
  hasElite: boolean;
  hasBoss: boolean;
}

export const levelHpMult = (difficulty: number) => 1 + 0.2 * (difficulty - 1);

export function buildWaves(d: DistrictDef, extraBoss: string | null): Wave[] {
  const rng = createRng(d.seed * 7 + 13);
  const base = levelHpMult(d.difficulty);
  const waves: Wave[] = [];
  // 双线需要分摊火力，单线则用更快的成长抵消集中布塔的优势。
  const growth = d.water ? 0.095 : 0.14;

  for (let i = 0; i < d.waves; i++) {
    const hpMult = base * d.pressure * (1 + growth * i);
    const isLast = i === d.waves - 1;
    const rush = !isLast && i % 4 === 2;
    const pool = d.pool.slice(0, Math.min(d.pool.length, 2 + i));
    const entries: SpawnEntry[] = [];
    const count = 8 + Math.floor(i * (isLast ? 0.9 : 1.4)) + (rush ? 2 : 0);

    // 每轮抽完再洗牌，避免连续抽到治疗或隐身怪；突袭波集中成队。
    const remaining: string[] = [];
    while (entries.length < count) {
      if (!remaining.length) remaining.push(...pool);
      const [id] = remaining.splice(rng.int(0, remaining.length - 1), 1);
      const group = Math.min(count - entries.length, rush ? 3 : rng.int(1, 2));
      for (let g = 0; g < group; g++) {
        entries.push({ monsterId: id, delay: g === 0 ? 0.75 + rng.next() * 0.5 : 0.35, hpMult });
      }
    }

    let hasElite = false;
    if (!isLast && d.elites.length && (i + 1) % 4 === 0) {
      const elites = Math.floor((i + 1) / 4);
      for (let e = 0; e < elites; e++) {
        entries.push({ monsterId: d.elites[(elites - 1 + e) % d.elites.length], delay: 1.5, hpMult });
      }
      hasElite = true;
    }

    if (isLast) {
      // 真正的首领自带高基础血量；精英守关时不能比前一波同类更弱。
      const bossHp = MONSTER_MAP[d.boss].rank === 'boss' ? base * 1.25 : hpMult * 1.15;
      entries.push({ monsterId: d.boss, delay: 2.5, hpMult: bossHp });
      if (extraBoss) entries.push({ monsterId: extraBoss, delay: 4, hpMult: base });
    }

    if (i === 0) entries[0].delay = 0.2;
    waves.push({ entries, hasElite, hasBoss: isLast });
  }
  return waves;
}
