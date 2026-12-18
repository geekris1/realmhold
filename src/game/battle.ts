import { MONSTER_MAP } from '../data/monsters';
import { TERRAINS, type TerrainDef } from '../data/terrain';
import { MAX_TOWER_LEVEL, TOWER_LEVELS, TOWER_MAP, upgradeCost } from '../data/towers';
import type { DamageType, DistrictDef, MonsterDef, MonsterSkill, TowerDef } from '../data/types';
import { manaMult, powerMult, save, skillCdMult } from '../core/save';
import { buildMap, isBuildable, TILE, type GameMap, type Path, type Vec } from './map';
import { buildWaves, levelHpMult, type SpawnEntry, type Wave } from './waves';
import { ACTIVE_SKILLS } from './skills';

export type Priority = 'first' | 'strong' | 'boss';
export const PRIORITY_LABEL: Record<Priority, string> = { first: '最前', strong: '最强', boss: '首领' };

export interface Monster {
  uid: number;
  def: MonsterDef;
  path: Path;
  hpScale: number;
  hp: number;
  maxHp: number;
  shield: number;
  dist: number;
  x: number;
  y: number;
  alive: boolean;
  slow: number;
  slowUntil: number;
  stunUntil: number;
  silenceUntil: number;
  armorBreak: number;
  armorBreakUntil: number;
  dashUntil: number;
  dashMult: number;
  timers: number[];
  controlCount: number;
  revived: boolean;
  heads: number;
  revealed: boolean;
  /** 治疗光环不叠加：记录本帧是否已被治疗 */
  healedAt: number;
  hitFlash: number;
  bob: number;
}

export interface Tower {
  uid: number;
  def: TowerDef;
  level: number;
  col: number;
  row: number;
  x: number;
  y: number;
  mana: number;
  attackTimer: number;
  cds: [number, number];
  auto: [boolean, boolean];
  silenceUntil: number;
  stunUntil: number;
  immuneUntil: number;
  hasteUntil: number;
  weakened: boolean;
  bellBuff: boolean;
  shots: number;
  damage: number;
  kills: number;
  spent: number;
  priority: Priority;
  aim: number;
  recoil: number;
}

export type ProjectileKind = 'arrow' | 'rock' | 'bolt' | 'orb' | 'ice' | 'boulder';

export interface Projectile {
  kind: ProjectileKind;
  tower: Tower;
  x: number;
  y: number;
  target: Monster | null;
  tx: number;
  ty: number;
  speed: number;
  damage: number;
  type: DamageType;
  pen: number;
  splash: number;
  slow: number;
  stun: number;
  crit: boolean;
  dirX: number;
  dirY: number;
  travelled: number;
  maxTravel: number;
  hit: Set<number>;
  done: boolean;
  /** 投石的抛物线进度 */
  arcTotal: number;
}

export type EffectKind = 'text' | 'ring' | 'bolt' | 'rain' | 'flash' | 'crane' | 'flood' | 'wind' | 'purify';

export interface Effect {
  kind: EffectKind;
  x: number;
  y: number;
  r: number;
  t: number;
  dur: number;
  color: string;
  text?: string;
  points?: Vec[];
}

export interface Pickup {
  col: number;
  row: number;
  until: number;
}

export interface BattleResult {
  victory: boolean;
  lives: number;
  maxLives: number;
  stars: number;
  kills: number;
  wave: number;
  totalWaves: number;
  yerenBeaten: boolean;
}

export interface BattleEvents {
  toast(msg: string, kind?: 'info' | 'warn' | 'egg'): void;
  achievement(id: string): void;
  end(result: BattleResult): void;
  seen(monsterId: string): void;
}

const MAX_LIVES = 20;
const SLOW_CAP = 0.7;
const OPENING_TIME = 10;
const PREP_TIME = 15;
/** 隐身怪贴近任意塔时会被看见 */
const REVEAL_NEAR = 70;

export class Battle {
  readonly map: GameMap;
  readonly terrain: TerrainDef;
  readonly waves: Wave[];
  readonly levelMult: number;
  readonly night: boolean;
  readonly loadout: string[];

  time = 0;
  speed = 1;
  paused = false;
  lives = MAX_LIVES;
  coins: number;
  kills = 0;
  leakStats: Record<string, number> = {};

  monsters: Monster[] = [];
  towers: Tower[] = [];
  projectiles: Projectile[] = [];
  effects: Effect[] = [];
  pickups: Pickup[] = [];

  waveIndex = -1;
  state: 'prep' | 'wave' | 'victory' | 'defeat' = 'prep';
  countdown = OPENING_TIME;
  private queue: SpawnEntry[] = [];
  private spawnTimer = 0;
  private uid = 1;
  private later: { at: number; fn: () => void }[] = [];

  heatUntil = 0;
  private nextHeat: number;
  hasteAllUntil = 0;
  private nextPickup = 25;
  landmarkUsed = false;
  windUsed = false;
  readonly hasWind: boolean;
  private yerenBeaten = false;
  private leakedOnce = false;
  private meta: Record<string, { power: number; mana: number }> = {};

  constructor(
    readonly district: DistrictDef,
    loadout: string[],
    readonly events: BattleEvents,
  ) {
    this.loadout = loadout;
    this.map = buildMap(district);
    this.terrain = TERRAINS[district.terrain];
    this.levelMult = levelHpMult(district.difficulty);
    this.coins = 270 + 25 * (district.difficulty - 1);
    this.nextHeat = this.terrain.heatEvery ?? Infinity;
    this.hasWind = save.globalSkills.includes('jiedongfeng');
    const hour = new Date().getHours();
    this.night = hour < 5;

    let extraBoss: string | null = null;
    if (district.id === 'hongping') {
      const clears = save.progress[district.id]?.clears ?? 0;
      if (Math.random() < 0.15 + 0.1 * clears) extraBoss = 'yeren';
    }
    this.waves = buildWaves(district, extraBoss);

    for (const id of loadout) this.meta[id] = { power: powerMult(id), mana: manaMult(id) };
  }

  // ---------------------------------------------------------------- 主循环

  update(realDt: number) {
    if (this.paused || this.state === 'victory' || this.state === 'defeat') return;
    // 开场布防按真实秒计时，不受战斗倍速和模拟步长上限影响。
    if (this.waveIndex < 0) {
      this.updateWaveFlow(realDt);
      return;
    }
    let remaining = Math.min(realDt, 0.1) * this.speed;
    while (remaining > 0) {
      const dt = Math.min(remaining, 1 / 60);
      this.step(dt);
      remaining -= dt;
    }
  }

  private step(dt: number) {
    this.time += dt;
    this.runLater();
    this.updateWaveFlow(dt);
    this.updateTerrainEvents();
    this.updateTowerAuras();
    for (const m of this.monsters) if (m.alive) this.updateMonster(m, dt);
    for (const t of this.towers) this.updateTower(t, dt);
    for (const p of this.projectiles) this.updateProjectile(p, dt);
    this.projectiles = this.projectiles.filter((p) => !p.done);
    this.monsters = this.monsters.filter((m) => m.alive);
    for (const e of this.effects) e.t += dt;
    this.effects = this.effects.filter((e) => e.t < e.dur);
    this.pickups = this.pickups.filter((p) => p.until > this.time);
    this.checkEnd();
  }

  schedule(delay: number, fn: () => void) {
    this.later.push({ at: this.time + delay, fn });
  }

  private runLater() {
    if (!this.later.length) return;
    const due = this.later.filter((l) => l.at <= this.time);
    if (!due.length) return;
    this.later = this.later.filter((l) => l.at > this.time);
    for (const l of due) l.fn();
  }

  // ---------------------------------------------------------------- 波次

  get canCallWave() {
    return this.state === 'prep' && this.waveIndex < this.waves.length - 1;
  }

  callNextWave() {
    if (!this.canCallWave) return;
    if (this.waveIndex >= 0 && this.countdown > 0) {
      const bonus = Math.ceil(this.countdown) * 2;
      this.coins += bonus;
      this.addText(`提前召唤 +${bonus}`, 480, 40, '#ffd76a');
    }
    this.waveIndex++;
    const wave = this.waves[this.waveIndex];
    this.queue = [...wave.entries];
    this.spawnTimer = this.queue[0]?.delay ?? 0;
    this.state = 'wave';
    this.countdown = 0;
    if (wave.hasBoss) this.events.toast(`最后一波！${MONSTER_MAP[this.district.boss].name}来了`, 'warn');
    else if (wave.hasElite) this.events.toast('精英怪出现！', 'warn');
    else if (this.waveIndex === 0) this.events.toast('搞快点！墨煞来了', 'info');
  }

  private updateWaveFlow(dt: number) {
    if (this.state === 'wave') {
      this.spawnTimer -= dt;
      while (this.queue.length && this.spawnTimer <= 0) {
        const entry = this.queue.shift()!;
        this.spawnMonster(entry.monsterId, entry.hpMult);
        this.spawnTimer += this.queue[0]?.delay ?? 0;
      }
      if (!this.queue.length && this.waveIndex < this.waves.length - 1) {
        this.state = 'prep';
        this.countdown = PREP_TIME;
      }
    } else if (this.state === 'prep') {
      this.countdown -= dt;
      if (this.countdown <= 1e-8) {
        this.countdown = 0;
        this.callNextWave();
      }
    }
  }

  private checkEnd() {
    if (this.state === 'defeat' || this.state === 'victory') return;
    if (this.lives <= 0) {
      this.lives = 0;
      this.state = 'defeat';
      this.events.toast('么样搞的咯……防线失守了', 'warn');
      this.events.end(this.result(false));
      return;
    }
    const lastWave = this.waveIndex === this.waves.length - 1;
    if (lastWave && !this.queue.length && this.monsters.length === 0) {
      this.state = 'victory';
      this.events.toast('冇得问题！山河守住了', 'info');
      this.events.end(this.result(true));
    }
  }

  private result(victory: boolean): BattleResult {
    const ratio = this.lives / MAX_LIVES;
    const stars = !victory ? 0 : ratio >= 0.9 ? 3 : ratio >= 0.5 ? 2 : 1;
    return {
      victory,
      lives: this.lives,
      maxLives: MAX_LIVES,
      stars,
      kills: this.kills,
      wave: this.waveIndex + 1,
      totalWaves: this.waves.length,
      yerenBeaten: this.yerenBeaten,
    };
  }

  // ---------------------------------------------------------------- 怪物

  spawnMonster(id: string, hpScale: number, onPath?: Path, atDist = 0): Monster {
    const def = MONSTER_MAP[id];
    const path =
      onPath ?? (def.move === 'flying' ? this.map.air : def.move === 'water' ? this.map.water ?? this.map.road : this.map.road);
    const maxHp = Math.round(def.hp * hpScale);
    const heads = def.skills.find((s) => s.id === 'heads')?.value ?? 0;
    const m: Monster = {
      uid: this.uid++,
      def,
      path,
      hpScale,
      hp: maxHp,
      maxHp,
      shield: 0,
      dist: atDist,
      x: 0,
      y: 0,
      alive: true,
      slow: 0,
      slowUntil: 0,
      stunUntil: 0,
      silenceUntil: 0,
      armorBreak: 1,
      armorBreakUntil: 0,
      dashUntil: 0,
      dashMult: 1,
      timers: def.skills.map(() => 0),
      controlCount: 0,
      revived: false,
      heads,
      revealed: false,
      healedAt: -1,
      hitFlash: 0,
      bob: Math.random() * Math.PI * 2,
    };
    const pos = path.at(atDist);
    m.x = pos.x;
    m.y = pos.y;
    this.monsters.push(m);
    this.events.seen(id);
    if (id === 'yeren') {
      this.events.toast('等等……那是什么？！', 'egg');
      this.events.achievement('yeren_seen');
    }
    return m;
  }

  private skill(m: Monster, id: MonsterSkill['id']) {
    return m.def.skills.find((s) => s.id === id);
  }

  isSilenced(m: Monster) {
    return m.silenceUntil > this.time;
  }

  isTargetable(m: Monster) {
    return m.alive && (m.revealed || !this.skill(m, 'stealth'));
  }

  progress(m: Monster) {
    return m.path.length - m.dist;
  }

  private updateMonster(m: Monster, dt: number) {
    m.hitFlash = Math.max(0, m.hitFlash - dt);
    m.bob += dt * 6;
    if (m.armorBreakUntil <= this.time) m.armorBreak = 1;
    const silenced = this.isSilenced(m);

    let speedMult = m.def.move === 'water' ? this.terrain.waterSpeed : m.def.move === 'ground' ? this.terrain.monsterSpeed : 1;
    if (this.night) speedMult *= 0.9;
    if (m.slowUntil > this.time) speedMult *= 1 - Math.min(SLOW_CAP, m.slow);
    if (m.dashUntil > this.time) speedMult *= m.dashMult;
    if (m.heads) speedMult *= 1 + 0.06 * (this.skill(m, 'heads')!.value! - m.heads);

    if (!silenced) {
      m.def.skills.forEach((s, i) => this.runMonsterSkill(m, s, i, dt, (mult) => (speedMult *= mult)));
    }

    if (m.stunUntil <= this.time) {
      m.dist += m.def.speed * speedMult * dt;
    }
    const pos = m.path.at(m.dist);
    m.x = pos.x;
    m.y = pos.y;

    if (m.dist >= m.path.length) this.leak(m);
  }

  private runMonsterSkill(m: Monster, s: MonsterSkill, i: number, dt: number, mulSpeed: (v: number) => void) {
    switch (s.id) {
      case 'dash':
        m.timers[i] += dt;
        if (m.timers[i] >= (s.interval ?? 5)) {
          m.timers[i] = 0;
          m.dashUntil = this.time + (s.duration ?? 1);
          m.dashMult = 1 + (s.value ?? 1);
        }
        break;
      case 'charge':
        if (m.hp < m.maxHp * 0.3) mulSpeed(1 + (s.value ?? 0.5));
        break;
      case 'pack': {
        const r = s.radius ?? 70;
        const near = this.monsters.some((o) => o !== m && o.alive && o.def.id === m.def.id && dist2(o, m) < r * r);
        if (near) mulSpeed(1 + (s.value ?? 0.3));
        break;
      }
      case 'healAura': {
        const r = s.radius ?? 90;
        const heal = (s.value ?? 5) * m.hpScale * dt;
        for (const o of this.monsters) {
          if (o === m || !o.alive || o.healedAt === this.time || dist2(o, m) >= r * r) continue;
          o.healedAt = this.time;
          o.hp = Math.min(o.maxHp, o.hp + heal);
        }
        break;
      }
      case 'regen':
        m.hp = Math.min(m.maxHp, m.hp + m.maxHp * (s.value ?? 0.01) * dt);
        break;
      case 'shield':
        m.timers[i] += dt;
        if (m.timers[i] >= (s.interval ?? 10)) {
          m.timers[i] = 0;
          m.shield = Math.round((s.value ?? 200) * m.hpScale);
          this.addRing(m.x, m.y, 40, '#8fd3ff', 0.5);
        }
        break;
      case 'silenceTower':
      case 'stunTower': {
        m.timers[i] += dt;
        if (m.timers[i] < (s.interval ?? 6)) break;
        const r = s.radius ?? 140;
        const target = this.nearestTower(m, r, (t) => t.immuneUntil <= this.time);
        if (!target) break;
        m.timers[i] = 0;
        const until = this.time + (s.duration ?? 2);
        if (s.id === 'silenceTower') {
          target.silenceUntil = Math.max(target.silenceUntil, until);
          this.addText('沉默', target.x, target.y - 30, '#c9a3ff');
        } else {
          target.stunUntil = Math.max(target.stunUntil, until);
          this.addText('眩晕', target.x, target.y - 30, '#ffcf6a');
        }
        this.addBolt([{ x: m.x, y: m.y }, { x: target.x, y: target.y }], s.id === 'silenceTower' ? '#c9a3ff' : '#ffcf6a');
        break;
      }
      case 'drainAura': {
        const r = s.radius ?? 130;
        for (const t of this.towers) {
          if (t.immuneUntil <= this.time && dist2(t, m) < r * r) t.mana = Math.max(0, t.mana - (s.value ?? 3) * dt);
        }
        break;
      }
      case 'summon':
        if (!s.interval) break;
        m.timers[i] += dt;
        if (m.timers[i] >= s.interval) {
          m.timers[i] = 0;
          this.summon(m, s);
        }
        break;
      case 'heads': {
        const total = s.value ?? 9;
        while (m.heads > 1 && m.hp < (m.maxHp * (m.heads - 1)) / total) {
          m.heads--;
          this.addText(`断首！剩 ${m.heads} 首`, m.x, m.y - 40, '#ff8f6a');
          if (m.heads === 6 || m.heads === 3) {
            const flock = this.skill(m, 'summon');
            if (flock) this.summon(m, flock);
            for (const t of this.towers) {
              if (t.immuneUntil <= this.time && dist2(t, m) < 160 * 160) t.silenceUntil = this.time + 2.5;
            }
            this.addRing(m.x, m.y, 160, '#ff6a4a', 0.8);
            this.events.toast('九头鸟一声长啸，周围的塔被沉默了！', 'warn');
          }
        }
        break;
      }
      default:
        break;
    }
  }

  private summon(m: Monster, s: MonsterSkill) {
    const count = s.value ?? 2;
    for (let k = 0; k < count; k++) {
      const id = s.spawn ?? 'shrimp';
      const def = MONSTER_MAP[id];
      const path = def.move === 'flying' ? this.map.air : m.path;
      const ratio = m.dist / m.path.length;
      this.spawnMonster(id, m.hpScale * 0.8, path, Math.max(0, ratio * path.length - 20 - k * 14));
    }
  }

  private leak(m: Monster) {
    m.alive = false;
    this.leakStats[m.def.id] = (this.leakStats[m.def.id] ?? 0) + 1;
    if (this.skill(m, 'harmless')) {
      this.events.toast('野人又跑了，照片还是糊的……', 'egg');
      return;
    }
    this.lives -= m.def.leak;
    const steal = this.skill(m, 'stealGold');
    if (steal) {
      const lost = Math.min(this.coins, steal.value ?? 10);
      this.coins -= lost;
      if (lost > 0) this.events.toast(`${m.def.name}顺走了 ${lost} 铜钱！`, 'warn');
    }
    if (this.district.id === 'jingzhouqu' && !this.leakedOnce) {
      this.events.toast('大意了！大意失荆州！', 'egg');
      this.events.achievement('jingzhou');
    }
    this.leakedOnce = true;
  }

  damage(
    m: Monster,
    raw: number,
    type: DamageType,
    opts: { tower?: Tower; pen?: number; dodgeable?: boolean; show?: boolean; color?: string } = {},
  ): number {
    if (!m.alive || raw <= 0) return 0;
    const dodge = this.skill(m, 'dodge');
    if (dodge && type === 'physical' && opts.dodgeable && !this.isSilenced(m) && Math.random() < (dodge.value ?? 0.2)) {
      this.addText('闪避', m.x, m.y - 20, '#cfe8ff');
      return 0;
    }
    let amount: number;
    if (type === 'physical') {
      const armor = m.def.armor * this.terrain.monsterArmor * m.armorBreak;
      amount = (raw * 100) / (100 + armor);
    } else {
      const mres = m.def.mres * (1 - (opts.pen ?? 0));
      amount = (raw * 100) / (100 + mres);
    }
    if (m.shield > 0) {
      const absorbed = Math.min(m.shield, amount);
      m.shield -= absorbed;
      amount -= absorbed;
    }
    m.hp -= amount;
    m.hitFlash = 0.08;
    if (opts.tower) opts.tower.damage += amount;
    if (opts.show) this.addText(String(Math.round(amount)), m.x + (Math.random() - 0.5) * 16, m.y - 24, opts.color ?? '#fff');
    if (m.hp <= 0) this.kill(m, opts.tower);
    return amount;
  }

  private kill(m: Monster, by?: Tower) {
    const revive = this.skill(m, 'revive');
    if (revive && !m.revived) {
      m.revived = true;
      m.hp = m.maxHp * (revive.value ?? 0.3);
      this.addText('活化石复苏！', m.x, m.y - 40, '#8fd3ff');
      this.addRing(m.x, m.y, 60, '#8fd3ff', 0.8);
      return;
    }
    m.alive = false;
    this.kills++;
    if (by) by.kills++;
    const bounty = Math.round(m.def.bounty * (1 + 0.03 * (this.district.difficulty - 1)));
    this.coins += bounty;
    this.effects.push({ kind: 'purify', x: m.x, y: m.y, r: m.def.size, t: 0, dur: 0.8, color: m.def.tint, text: m.def.id });
    this.addText(`+${bounty}`, m.x, m.y - 12, '#ffd76a');

    const split = this.skill(m, 'split');
    if (split && !this.isSilenced(m)) {
      for (let k = 0; k < (split.value ?? 2); k++) {
        this.spawnMonster(split.spawn ?? 'shrimp', m.hpScale, m.path, Math.max(0, m.dist - k * 12));
      }
    }

    const achievementByBoss: Record<string, string> = {
      sturgeon: 'sturgeon',
      crayfishking: 'crayfish',
      monkeyking: 'monkeyking',
      jiutouniao: 'jiutouniao',
    };
    if (achievementByBoss[m.def.id]) this.events.achievement(achievementByBoss[m.def.id]);
    if (m.def.id === 'yeren') {
      this.yerenBeaten = true;
      this.events.achievement('yeren_beaten');
      this.events.toast('拍到了！这次是高清无码的野人！', 'egg');
    }
  }

  applySlow(m: Monster, value: number, duration: number) {
    const v = m.def.rank === 'boss' ? value * 0.7 : value;
    if (m.slowUntil > this.time && m.slow > v) {
      m.slowUntil = Math.max(m.slowUntil, this.time + duration);
      return;
    }
    m.slow = v;
    m.slowUntil = this.time + duration;
  }

  /** 眩晕、冰冻、定身统一走这里：精英 70%，首领每次递减 */
  applyStun(m: Monster, duration: number) {
    let d = duration;
    if (m.def.rank === 'elite') d *= 0.7;
    if (m.def.rank === 'boss') {
      d *= 0.5 * Math.pow(0.85, m.controlCount);
      m.controlCount++;
    }
    m.stunUntil = Math.max(m.stunUntil, this.time + d);
  }

  breakArmor(m: Monster, mult: number, duration: number) {
    m.armorBreak = Math.min(m.armorBreak, mult);
    m.armorBreakUntil = Math.max(m.armorBreakUntil, this.time + duration);
  }

  // ---------------------------------------------------------------- 塔

  towerAt(col: number, row: number) {
    return this.towers.find((t) => t.col === col && t.row === row);
  }

  canBuild(col: number, row: number) {
    return isBuildable(this.map, col, row) && !this.towerAt(col, row) && !this.pickupAt(col, row);
  }

  build(towerId: string, col: number, row: number): Tower | null {
    const def = TOWER_MAP[towerId];
    if (!def || !this.canBuild(col, row) || this.coins < def.cost) return null;
    this.coins -= def.cost;
    const t: Tower = {
      uid: this.uid++,
      def,
      level: 1,
      col,
      row,
      x: (col + 0.5) * TILE,
      y: (row + 0.5) * TILE,
      mana: 0,
      attackTimer: 0,
      cds: [0, 0],
      auto: [false, false],
      silenceUntil: 0,
      stunUntil: 0,
      immuneUntil: 0,
      hasteUntil: 0,
      weakened: false,
      bellBuff: false,
      shots: 0,
      damage: 0,
      kills: 0,
      spent: def.cost,
      priority: 'first',
      aim: -Math.PI / 2,
      recoil: 0,
    };
    t.mana = this.maxMana(t) * 0.5;
    this.towers.push(t);
    return t;
  }

  nextUpgradeCost(t: Tower) {
    return t.level < MAX_TOWER_LEVEL ? upgradeCost(t.def, t.level + 1) : null;
  }

  upgrade(t: Tower): boolean {
    const cost = this.nextUpgradeCost(t);
    if (cost === null || this.coins < cost || !this.towers.includes(t)) return false;
    this.coins -= cost;
    t.spent += cost;
    t.level++;
    this.addRing(t.x, t.y, 34, '#ffd76a', 0.5);
    this.addText(`升至 ${t.level} 级`, t.x, t.y - 10, '#fff1a0');
    return true;
  }

  sell(t: Tower) {
    const refund = this.sellValue(t);
    this.coins += refund;
    this.towers = this.towers.filter((o) => o !== t);
    this.addText(`+${refund}`, t.x, t.y - 20, '#ffd76a');
  }

  sellValue(t: Tower) {
    return Math.round(t.spent * 0.7);
  }

  atk(t: Tower, level = t.level) {
    return t.def.atk * TOWER_LEVELS[level - 1].power * this.meta[t.def.id].power * (t.weakened ? 0.75 : 1);
  }

  ap(t: Tower, level = t.level) {
    return t.def.ap * TOWER_LEVELS[level - 1].power * this.meta[t.def.id].power * (t.weakened ? 0.75 : 1);
  }

  power(t: Tower, level = t.level) {
    return t.def.damageType === 'physical' ? this.atk(t, level) : this.ap(t, level);
  }

  range(t: Tower, level = t.level) {
    return t.def.range * TOWER_LEVELS[level - 1].range * this.terrain.towerRange;
  }

  maxMana(t: Tower, level = t.level) {
    return t.def.maxMana * TOWER_LEVELS[level - 1].mana * this.meta[t.def.id].mana;
  }

  manaRegen(t: Tower) {
    return t.def.manaRegen * this.meta[t.def.id].mana * this.terrain.manaRegen;
  }

  attackSpeedMult(t: Tower) {
    let m = 1;
    if (t.bellBuff) m *= 1.2;
    if (t.hasteUntil > this.time) m *= 3;
    if (this.hasteAllUntil > this.time) m *= 1.3;
    if (this.heatUntil > this.time) m *= 0.8;
    return m;
  }

  skillCooldown(skillId: string, base: number) {
    return base * skillCdMult(skillId);
  }

  isTowerSilenced(t: Tower) {
    return t.silenceUntil > this.time;
  }

  isTowerStunned(t: Tower) {
    return t.stunUntil > this.time;
  }

  canHit(t: Tower, m: Monster) {
    return this.isTargetable(m) && (t.def.hitsAir || m.def.move !== 'flying');
  }

  inRange(t: Tower, filter?: (m: Monster) => boolean) {
    const r = this.range(t);
    return this.monsters.filter((m) => this.canHit(t, m) && dist2(m, t) <= r * r && (!filter || filter(m)));
  }

  pickTarget(t: Tower, list = this.inRange(t)): Monster | null {
    if (!list.length) return null;
    const rankScore = { boss: 2, elite: 1, minion: 0 };
    let best = list[0];
    for (const m of list) {
      if (t.priority === 'strong') {
        if (m.hp > best.hp) best = m;
      } else if (t.priority === 'boss') {
        const a = rankScore[m.def.rank];
        const b = rankScore[best.def.rank];
        if (a > b || (a === b && this.progress(m) < this.progress(best))) best = m;
      } else if (this.progress(m) < this.progress(best)) {
        best = m;
      }
    }
    return best;
  }

  private nearestTower(p: Vec, r: number, filter: (t: Tower) => boolean) {
    let best: Tower | null = null;
    let bd = r * r;
    for (const t of this.towers) {
      const d = dist2(t, p);
      if (d <= bd && filter(t)) {
        best = t;
        bd = d;
      }
    }
    return best;
  }

  private updateTowerAuras() {
    for (const t of this.towers) {
      t.weakened = false;
      t.bellBuff = false;
    }
    for (const m of this.monsters) {
      m.revealed = false;
    }
    for (const m of this.monsters) {
      const weaken = this.skill(m, 'weakenAura');
      if (!weaken || !m.alive || this.isSilenced(m)) continue;
      const r = weaken.radius ?? 110;
      for (const t of this.towers) {
        if (t.immuneUntil <= this.time && dist2(t, m) < r * r) t.weakened = true;
      }
    }
    for (const m of this.monsters) {
      if (!m.revealed && this.towers.some((t) => dist2(t, m) <= REVEAL_NEAR * REVEAL_NEAR)) m.revealed = true;
    }
    for (const b of this.towers) {
      if (b.def.id !== 'bell' || this.isTowerStunned(b)) continue;
      const r = this.range(b);
      for (const t of this.towers) if (t !== b && dist2(t, b) <= r * r) t.bellBuff = true;
      for (const m of this.monsters) if (dist2(m, b) <= r * r) m.revealed = true;
    }
  }

  private updateTower(t: Tower, dt: number) {
    t.recoil = Math.max(0, t.recoil - dt * 4);
    t.cds[0] = Math.max(0, t.cds[0] - dt);
    t.cds[1] = Math.max(0, t.cds[1] - dt);
    t.mana = Math.min(this.maxMana(t), t.mana + this.manaRegen(t) * dt);
    if (this.isTowerStunned(t)) return;

    if (!this.isTowerSilenced(t)) {
      for (let i = 0; i < 2; i++) if (t.auto[i]) this.tryCast(t, i, false);
    }

    t.attackTimer -= dt * this.attackSpeedMult(t);
    if (t.attackTimer > 0) return;
    const target = this.pickTarget(t);
    if (!target) {
      t.attackTimer = 0;
      return;
    }
    t.aim = Math.atan2(target.y - t.y, target.x - t.x);
    t.attackTimer = t.def.interval;
    t.recoil = 1;
    this.fire(t, target);
  }

  /** 释放主动技能，manual 为 true 时只要有目标就放 */
  tryCast(t: Tower, index: number, manual: boolean): 'ok' | 'cd' | 'mana' | 'silenced' | 'target' {
    const def = t.def.actives[index];
    if (this.isTowerSilenced(t) || this.isTowerStunned(t)) return 'silenced';
    if (t.cds[index] > 0) return 'cd';
    if (t.mana < def.mana) return 'mana';
    const impl = ACTIVE_SKILLS[def.id];
    if (!impl || !impl(this, t, manual)) return 'target';
    t.mana -= def.mana;
    t.cds[index] = this.skillCooldown(def.id, def.cooldown);
    this.addText(def.name, t.x, t.y - 36, '#ffe9a8');
    return 'ok';
  }

  private fire(t: Tower, target: Monster) {
    const id = t.def.id;
    if (id === 'thunder') {
      this.chainLightning(t, target, this.ap(t), 3);
      return;
    }
    const p: Projectile = {
      kind: 'arrow',
      tower: t,
      x: t.x,
      y: t.y - 10,
      target,
      tx: target.x,
      ty: target.y,
      speed: t.def.projectileSpeed,
      damage: this.power(t),
      type: t.def.damageType,
      pen: 0,
      splash: 0,
      slow: 0,
      stun: 0,
      crit: false,
      dirX: 0,
      dirY: 0,
      travelled: 0,
      maxTravel: 0,
      hit: new Set(),
      done: false,
      arcTotal: 0,
    };
    switch (id) {
      case 'archer':
        t.shots++;
        if (t.shots % 5 === 0) {
          p.crit = true;
          p.damage *= 2;
        }
        break;
      case 'catapult':
        p.kind = 'rock';
        p.target = null;
        p.splash = 55;
        p.arcTotal = Math.hypot(p.tx - p.x, p.ty - p.y);
        break;
      case 'frost':
        p.kind = 'ice';
        p.slow = 0.25;
        break;
      case 'talisman':
        p.kind = 'orb';
        p.pen = 0.3;
        break;
      case 'bell':
        p.kind = 'orb';
        break;
      case 'crossbow': {
        p.kind = 'bolt';
        p.target = null;
        const d = Math.hypot(target.x - p.x, target.y - p.y) || 1;
        p.dirX = (target.x - p.x) / d;
        p.dirY = (target.y - p.y) / d;
        p.maxTravel = this.range(t) * 1.25;
        break;
      }
    }
    this.projectiles.push(p);
  }

  launchRock(t: Tower, x: number, y: number, damage: number, splash: number, stun: number) {
    const p = this.makeProjectile(t, 'boulder', x, y, damage);
    p.splash = splash;
    p.stun = stun;
    p.speed = 260;
    p.arcTotal = Math.hypot(x - p.x, y - p.y);
    this.projectiles.push(p);
  }

  makeProjectile(t: Tower, kind: ProjectileKind, tx: number, ty: number, damage: number, target: Monster | null = null): Projectile {
    return {
      kind, tower: t, x: t.x, y: t.y - 10, target, tx, ty, speed: t.def.projectileSpeed || 400, damage,
      type: t.def.damageType, pen: 0, splash: 0, slow: 0, stun: 0, crit: false, dirX: 0, dirY: 0,
      travelled: 0, maxTravel: 0, hit: new Set(), done: false, arcTotal: 0,
    };
  }

  chainLightning(t: Tower, first: Monster, damage: number, jumps: number) {
    const points: Vec[] = [{ x: t.x, y: t.y - 18 }];
    const hit = new Set<number>();
    let cur: Monster | null = first;
    let dmg = damage;
    for (let k = 0; k <= jumps && cur; k++) {
      points.push({ x: cur.x, y: cur.y });
      hit.add(cur.uid);
      this.damage(cur, dmg, 'magic', { tower: t });
      dmg *= 0.75;
      const from: Monster = cur;
      cur = null;
      let bd = 110 * 110;
      for (const m of this.monsters) {
        if (hit.has(m.uid) || !this.isTargetable(m)) continue;
        const d = dist2(m, from);
        if (d < bd) {
          bd = d;
          cur = m;
        }
      }
    }
    this.addBolt(points, '#c7b3ff');
  }

  private updateProjectile(p: Projectile, dt: number) {
    if (p.done) return;
    const step = p.speed * dt;

    if (p.kind === 'bolt') {
      p.x += p.dirX * step;
      p.y += p.dirY * step;
      p.travelled += step;
      for (const m of this.monsters) {
        if (!m.alive || p.hit.has(m.uid) || !this.canHit(p.tower, m)) continue;
        if (dist2(m, p) < (m.def.size + 6) ** 2) {
          p.hit.add(m.uid);
          this.damage(m, p.damage, 'physical', { tower: p.tower, dodgeable: true });
          p.damage *= 0.85;
        }
      }
      if (p.travelled >= p.maxTravel) p.done = true;
      return;
    }

    if (p.target) {
      if (p.target.alive) {
        p.tx = p.target.x;
        p.ty = p.target.y;
      } else {
        p.target = null;
      }
    }
    const dx = p.tx - p.x;
    const dy = p.ty - p.y;
    const d = Math.hypot(dx, dy);
    if (d <= step) {
      p.x = p.tx;
      p.y = p.ty;
      p.done = true;
      this.impact(p);
      return;
    }
    p.x += (dx / d) * step;
    p.y += (dy / d) * step;
    p.travelled += step;
  }

  private impact(p: Projectile) {
    if (p.splash > 0) {
      const r2 = p.splash * p.splash;
      for (const m of [...this.monsters]) {
        if (!m.alive || m.def.move === 'flying' || dist2(m, p) > r2) continue;
        this.damage(m, p.damage, p.type, { tower: p.tower, show: p.kind === 'boulder', color: '#ffcf6a' });
        if (p.stun > 0) this.applyStun(m, p.stun);
      }
      this.addRing(p.x, p.y, p.splash, p.kind === 'boulder' ? '#e8c07a' : '#bfa98a', 0.35);
      return;
    }
    const m = p.target;
    if (!m || !m.alive) return;
    this.damage(m, p.damage, p.type, {
      tower: p.tower,
      pen: p.pen,
      dodgeable: true,
      show: p.crit,
      color: '#ffb36a',
    });
    if (p.slow > 0) this.applySlow(m, p.slow, 1.5);
  }

  // ---------------------------------------------------------------- 地形与彩蛋

  private updateTerrainEvents() {
    if (this.time >= this.nextHeat && this.state !== 'prep') {
      this.heatUntil = this.time + (this.terrain.heatFor ?? 5);
      this.nextHeat = this.time + (this.terrain.heatEvery ?? 30);
      this.events.toast('火炉热浪来袭！塔攻速暂时降低', 'warn');
    }
    if (this.district.reganmian && this.waveIndex >= 0 && this.time >= this.nextPickup) {
      this.nextPickup = this.time + 40;
      const spots: [number, number][] = [];
      for (let r = 0; r < this.map.cells.length; r++) {
        for (let c = 0; c < this.map.cells[0].length; c++) if (this.canBuild(c, r)) spots.push([c, r]);
      }
      if (spots.length) {
        const [col, row] = spots[Math.floor(Math.random() * spots.length)];
        this.pickups.push({ col, row, until: this.time + 12 });
        this.events.toast('地图上出现了一碗热干面！快点它', 'egg');
      }
    }
  }

  pickupAt(col: number, row: number) {
    return this.pickups.find((p) => p.col === col && p.row === row);
  }

  collectPickup(p: Pickup) {
    this.pickups = this.pickups.filter((o) => o !== p);
    this.hasteAllUntil = this.time + 8;
    this.addText('过早！攻速 +30%', (p.col + 0.5) * TILE, (p.row + 0.5) * TILE - 20, '#ffd76a');
    this.events.toast('过早吃热干面，所有塔攻速 +30%，持续 8 秒', 'egg');
    this.events.achievement('reganmian');
  }

  triggerLandmark(): boolean {
    if (this.landmarkUsed || !this.map.landmark) return false;
    this.landmarkUsed = true;
    if (this.district.landmark === 'yellowCrane') {
      const dmg = 300 * this.levelMult;
      this.effects.push({ kind: 'crane', x: 0, y: 0, r: 0, t: 0, dur: 2.5, color: '#fff3c4', points: this.map.road.points });
      for (const m of [...this.monsters]) {
        this.damage(m, dmg, 'magic', { show: true, color: '#fff3c4' });
        if (m.alive) this.applySlow(m, 0.4, 3);
      }
      this.events.toast('昔人已乘黄鹤去……黄鹤又飞回来了！', 'egg');
      this.events.achievement('yellow_crane');
    } else if (this.district.landmark === 'threeGorges') {
      if (this.map.water) this.effects.push({ kind: 'flood', x: 0, y: 0, r: 0, t: 0, dur: 2, color: '#7fc8ff', points: this.map.water.points });
      for (const m of this.monsters) {
        if (m.def.move === 'water') {
          m.dist = Math.max(0, m.dist - 200);
          this.applyStun(m, 2);
        } else if (m.def.move === 'ground') {
          this.applySlow(m, 0.3, 3);
        }
      }
      this.events.toast('三峡大坝开闸泄洪！水里的怪被冲回去了', 'egg');
      this.events.achievement('three_gorges');
    }
    return true;
  }

  castWind(): boolean {
    if (!this.hasWind || this.windUsed || this.waveIndex < 0) return false;
    this.windUsed = true;
    for (const m of this.monsters) {
      m.dist = Math.max(0, m.dist - 120);
      this.applySlow(m, 0.3, 3);
    }
    this.effects.push({ kind: 'wind', x: 0, y: 0, r: 0, t: 0, dur: 1.5, color: '#dff4ff' });
    this.events.toast('万事俱备，只欠东风——东风来了！', 'egg');
    return true;
  }

  // ---------------------------------------------------------------- 视觉效果

  addText(text: string, x: number, y: number, color: string) {
    this.effects.push({ kind: 'text', x, y, r: 0, t: 0, dur: 0.9, color, text });
  }

  addRing(x: number, y: number, r: number, color: string, dur: number) {
    this.effects.push({ kind: 'ring', x, y, r, t: 0, dur, color });
  }

  addBolt(points: Vec[], color: string) {
    this.effects.push({ kind: 'bolt', x: 0, y: 0, r: 0, t: 0, dur: 0.22, color, points });
  }

  addRain(x: number, y: number, r: number) {
    this.effects.push({ kind: 'rain', x, y, r, t: 0, dur: 0.6, color: '#e8d2a0' });
  }
}

export function dist2(a: Vec, b: Vec) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}
