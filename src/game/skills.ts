import { skillPower } from '../core/save';
import type { Battle, Monster, Tower } from './battle';
import { dist2 } from './battle';

/** 返回 true 表示技能已释放。manual 为 true 时放宽自动施法的条件 */
export type ActiveImpl = (b: Battle, t: Tower, manual: boolean) => boolean;

function densest(list: Monster[], radius: number): { center: Monster; count: number } | null {
  if (!list.length) return null;
  let best = list[0];
  let bestCount = 0;
  const r2 = radius * radius;
  for (const m of list) {
    let c = 0;
    for (const o of list) if (dist2(m, o) <= r2) c++;
    if (c > bestCount) {
      best = m;
      bestCount = c;
    }
  }
  return { center: best, count: bestCount };
}

function around(b: Battle, p: { x: number; y: number }, radius: number, filter?: (m: Monster) => boolean) {
  const r2 = radius * radius;
  return b.monsters.filter((m) => b.isTargetable(m) && dist2(m, p) <= r2 && (!filter || filter(m)));
}

const rankScore = (m: Monster) => (m.def.rank === 'boss' ? 2 : m.def.rank === 'elite' ? 1 : 0);

function strongest(list: Monster[]) {
  return list.reduce<Monster | null>((best, m) => {
    if (!best) return m;
    const a = rankScore(m);
    const c = rankScore(best);
    return a > c || (a === c && m.hp > best.hp) ? m : best;
  }, null);
}

function furthest(b: Battle, list: Monster[]) {
  return list.reduce<Monster | null>((best, m) => (!best || b.progress(m) < b.progress(best) ? m : best), null);
}

export const ACTIVE_SKILLS: Record<string, ActiveImpl> = {
  archer_rain(b, t, manual) {
    const spot = densest(b.inRange(t), 70);
    if (!spot || (!manual && spot.count < 3)) return false;
    const { x, y } = spot.center;
    const dmg = b.atk(t) * 1.6 * skillPower('archer_rain');
    b.addRain(x, y, 70);
    b.schedule(0.25, () => {
      for (const m of around(b, { x, y }, 70)) b.damage(m, dmg, 'physical', { tower: t, show: true, color: '#ffe0a0' });
    });
    return true;
  },

  archer_pierce(b, t, manual) {
    const list = b.inRange(t);
    const target = strongest(list);
    if (!target || (!manual && target.def.rank === 'minion' && list.length < 2)) return false;
    b.breakArmor(target, 0.5, 5 * skillPower('archer_pierce'));
    b.damage(target, b.atk(t) * 2 * skillPower('archer_pierce'), 'physical', { tower: t, show: true, color: '#ffb36a' });
    b.addBolt([{ x: t.x, y: t.y - 10 }, { x: target.x, y: target.y }], '#ffb36a');
    return true;
  },

  catapult_boulder(b, t, manual) {
    const spot = densest(b.inRange(t), 80);
    if (!spot || (!manual && spot.count < 3)) return false;
    b.launchRock(t, spot.center.x, spot.center.y, b.atk(t) * 3 * skillPower('catapult_boulder'), 80, 1);
    return true;
  },

  catapult_crush(b, t, manual) {
    const list = b.inRange(t, (m) => m.def.move !== 'flying');
    const armored = list.filter((m) => m.def.armor >= 30);
    const pool = manual ? list : armored;
    const spot = densest(pool, 80);
    if (!spot) return false;
    for (const m of around(b, spot.center, 80, (m) => m.def.move !== 'flying')) {
      b.breakArmor(m, 0.7, 6 * skillPower('catapult_crush'));
    }
    b.addRing(spot.center.x, spot.center.y, 80, '#d9a066', 0.5);
    return true;
  },

  frost_freeze(b, t) {
    const list = b.inRange(t);
    const target = furthest(b, list);
    if (!target) return false;
    b.applyStun(target, 2 * skillPower('frost_freeze'));
    b.damage(target, b.ap(t), 'magic', { tower: t, show: true, color: '#bfe9ff' });
    b.addRing(target.x, target.y, target.def.size + 8, '#bfe9ff', 0.6);
    return true;
  },

  frost_field(b, t, manual) {
    const list = b.inRange(t);
    if (!list.length || (!manual && list.length < 3)) return false;
    for (const m of list) b.applySlow(m, 0.45, 3 * skillPower('frost_field'));
    b.addRing(t.x, t.y, b.range(t), '#9fdcff', 0.8);
    return true;
  },

  talisman_seal(b, t, manual) {
    const list = b.inRange(t);
    const candidates = manual ? list : list.filter((m) => m.def.skills.length > 0 && !b.isSilenced(m));
    const target = strongest(candidates);
    if (!target) return false;
    target.silenceUntil = b.time + 3 * skillPower('talisman_seal');
    b.damage(target, b.ap(t) * 2 * skillPower('talisman_seal'), 'magic', { tower: t, pen: 0.3, show: true, color: '#ffe07a' });
    b.addText('镇！', target.x, target.y - 34, '#ffe07a');
    return true;
  },

  talisman_purify(b, t, manual) {
    const list = b.inRange(t);
    const buffed = list.filter(
      (m) => m.shield > 0 || m.dashUntil > b.time || m.def.skills.some((s) => s.id === 'healAura' || s.id === 'weakenAura'),
    );
    const target = strongest(manual ? list : buffed);
    if (!target) return false;
    for (const m of around(b, target, 80)) {
      m.shield = 0;
      m.dashUntil = 0;
      b.damage(m, b.ap(t) * 1.2 * skillPower('talisman_purify'), 'magic', { tower: t, pen: 0.3 });
    }
    b.addRing(target.x, target.y, 80, '#fff2a8', 0.6);
    return true;
  },

  crossbow_burst(b, t) {
    if (!b.inRange(t).length) return false;
    t.hasteUntil = b.time + 3 * skillPower('crossbow_burst');
    return true;
  },

  crossbow_pin(b, t, manual) {
    const target = furthest(b, b.inRange(t));
    if (!target) return false;
    if (!manual && b.progress(target) > target.path.length * 0.3) return false;
    b.applyStun(target, 1.5 * skillPower('crossbow_pin'));
    b.damage(target, b.atk(t) * 1.5, 'physical', { tower: t, show: true, color: '#ffb36a' });
    b.addBolt([{ x: t.x, y: t.y - 10 }, { x: target.x, y: target.y }], '#e0a070');
    return true;
  },

  thunder_storm(b, t, manual) {
    const list = b.inRange(t);
    if (!list.length || (!manual && list.length < 2)) return false;
    const dmg = b.ap(t) * 1.5 * skillPower('thunder_storm');
    for (let k = 0; k < 5; k++) {
      b.schedule(k * 0.18, () => {
        const now = b.inRange(t);
        if (!now.length) return;
        const m = now[Math.floor(Math.random() * now.length)];
        b.addBolt([{ x: m.x + (Math.random() - 0.5) * 30, y: m.y - 140 }, { x: m.x, y: m.y }], '#e3d6ff');
        b.damage(m, dmg, 'magic', { tower: t, show: true, color: '#e3d6ff' });
      });
    }
    return true;
  },

  thunder_paralyze(b, t, manual) {
    const spot = densest(b.inRange(t), 80);
    if (!spot || (!manual && spot.count < 3)) return false;
    for (const m of around(b, spot.center, 80)) b.applyStun(m, 0.8 * skillPower('thunder_paralyze'));
    b.addRing(spot.center.x, spot.center.y, 80, '#c7b3ff', 0.5);
    return true;
  },

  bell_cleanse(b, t, manual) {
    const r2 = b.range(t) ** 2;
    const allies = b.towers.filter((o) => dist2(o, t) <= r2);
    const troubled = allies.filter((o) => o.weakened || b.isTowerSilenced(o) || b.isTowerStunned(o));
    if (!manual && !troubled.length) return false;
    const immune = b.time + 4 * skillPower('bell_cleanse');
    for (const o of allies) {
      o.silenceUntil = 0;
      o.stunUntil = 0;
      o.immuneUntil = immune;
    }
    b.addRing(t.x, t.y, b.range(t), '#8ff0c8', 0.8);
    return true;
  },

  bell_resonance(b, t, manual) {
    const r2 = b.range(t) ** 2;
    const allies = b.towers.filter((o) => o !== t && dist2(o, t) <= r2);
    if (!allies.length) return false;
    if (!manual && !allies.some((o) => o.mana < b.maxMana(o) * 0.5)) return false;
    const amount = 30 * skillPower('bell_resonance');
    for (const o of allies) o.mana = Math.min(b.maxMana(o), o.mana + amount);
    b.addRing(t.x, t.y, b.range(t), '#7fe0ff', 0.8);
    return true;
  },
};
