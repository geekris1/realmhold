import { save } from '../core/save';
import { HUBEI_DISTRICTS } from '../data/regions';
import { TOWER_MAP, upgradeCost } from '../data/towers';
import type { DistrictDef } from '../data/types';
import { Battle } from '../game/battle';
import { COLS, ROWS, TILE } from '../game/map';

/**
 * 开发用平衡模拟：一个贪心 AI 自动布塔、升级、开启全部自动施法，
 * 报告每关的剩余生命。浏览器控制台里运行 __balance()。
 */
function coverage(b: Battle, col: number, row: number, range: number) {
  const x = (col + 0.5) * TILE;
  const y = (row + 0.5) * TILE;
  let n = 0;
  for (const path of [b.map.road, b.map.water].filter(Boolean)) {
    for (let d = 0; d < path!.length; d += 20) {
      const p = path!.at(d);
      if ((p.x - x) ** 2 + (p.y - y) ** 2 <= range * range) n++;
    }
  }
  return n;
}

function aiSpend(b: Battle, order: string[], turn: { i: number }) {
  for (let guard = 0; guard < 20; guard++) {
    const id = order[turn.i % order.length];
    const def = TOWER_MAP[id];
    const cheapestUp = b.towers
      .filter((t) => t.level < 3)
      .sort((a, c) => upgradeCost(a.def, a.level + 1) - upgradeCost(c.def, c.level + 1))[0];
    if (b.towers.length >= 8 && cheapestUp && b.coins >= upgradeCost(cheapestUp.def, cheapestUp.level + 1)) {
      b.upgrade(cheapestUp);
      continue;
    }
    if (b.coins < def.cost) {
      if (cheapestUp && b.coins >= upgradeCost(cheapestUp.def, cheapestUp.level + 1)) {
        b.upgrade(cheapestUp);
        continue;
      }
      return;
    }
    let best: [number, number] | null = null;
    let bestScore = -1;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!b.canBuild(c, r)) continue;
        const s = coverage(b, c, r, def.range * b.terrain.towerRange);
        if (s > bestScore) {
          bestScore = s;
          best = [c, r];
        }
      }
    }
    if (!best) return;
    const t = b.build(id, best[0], best[1]);
    if (t) t.auto = [true, true];
    turn.i++;
  }
}

export function simulate(d: DistrictDef, loadout: string[], metaLevel: number) {
  const backup = JSON.stringify({ p: save.towerPower, m: save.towerMana, s: save.skillLevels });
  for (const id of loadout) {
    save.towerPower[id] = metaLevel;
    save.towerMana[id] = metaLevel;
  }
  const noop = () => {};
  let result = { lives: 0, victory: false, wave: 0 };
  const b = new Battle(d, loadout, {
    toast: noop,
    achievement: noop,
    seen: noop,
    end: (r) => (result = { lives: r.lives, victory: r.victory, wave: r.wave }),
  });
  const restored = JSON.parse(backup);
  save.towerPower = restored.p;
  save.towerMana = restored.m;
  save.skillLevels = restored.s;

  const turn = { i: 0 };
  b.speed = 1;
  for (let step = 0; step < 60 * 60 * 20 && b.state !== 'victory' && b.state !== 'defeat'; step++) {
    if (step % 30 === 0) aiSpend(b, loadout, turn);
    if (b.state === 'prep' && (b.waveIndex < 0 || b.monsters.length === 0)) b.callNextWave();
    b.update(1 / 60);
  }
  return { ...result, towers: b.towers.length, coins: b.coins, leaks: b.leakStats };
}

export function runBalance(metaLevel = 0) {
  const rows = HUBEI_DISTRICTS.map((d) => {
    const basic = simulate(d, ['archer', 'catapult', 'frost'], metaLevel);
    const full = simulate(d, ['archer', 'frost', 'talisman', 'thunder', 'bell', 'catapult'], metaLevel);
    return {
      关卡: d.name,
      难度: d.difficulty,
      基础三塔: basic.victory ? `胜 ${basic.lives}` : `败 第${basic.wave}波`,
      全塔: full.victory ? `胜 ${full.lives}` : `败 第${full.wave}波`,
    };
  });
  console.table(rows);
  return rows;
}
