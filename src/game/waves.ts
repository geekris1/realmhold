import { createRng } from '../core/rng';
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

  for (let i = 0; i < d.waves; i++) {
    const hpMult = base * (1 + 0.1 * i);
    const isLast = i === d.waves - 1;
    const pool = d.pool.slice(0, Math.min(d.pool.length, 2 + i));
    const entries: SpawnEntry[] = [];
    const count = isLast ? 6 + Math.floor(i * 0.6) : 6 + Math.floor(i * 1.4);

    let n = 0;
    while (n < count) {
      const id = rng.pick(pool);
      const group = rng.next() < 0.3 ? Math.min(3, count - n) : 1;
      for (let g = 0; g < group; g++) {
        entries.push({ monsterId: id, delay: g === 0 ? 0.6 + rng.next() * 0.5 : 0.3, hpMult });
        n++;
      }
    }

    let hasElite = false;
    if (!isLast && d.elites.length && (i + 1) % 4 === 0) {
      const elites = 1 + Math.floor(i / 6);
      for (let e = 0; e < elites; e++) entries.push({ monsterId: rng.pick(d.elites), delay: 1.5, hpMult });
      hasElite = true;
    }

    if (isLast) {
      entries.push({ monsterId: d.boss, delay: 2.5, hpMult: base * 1.3 });
      if (extraBoss) entries.push({ monsterId: extraBoss, delay: 4, hpMult: base });
    }

    if (i === 0) entries[0].delay = 0.2;
    waves.push({ entries, hasElite, hasBoss: isLast });
  }
  return waves;
}
