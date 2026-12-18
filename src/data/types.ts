export type DamageType = 'physical' | 'magic';
export type MoveType = 'ground' | 'flying' | 'water';
export type Rank = 'minion' | 'elite' | 'boss';
export type TerrainId = 'plain' | 'jiangcheng' | 'gorge' | 'forest' | 'wetland' | 'hills';

export type MonsterSkillId =
  | 'dash'
  | 'charge'
  | 'stealth'
  | 'stealGold'
  | 'pack'
  | 'healAura'
  | 'regen'
  | 'shield'
  | 'split'
  | 'weakenAura'
  | 'silenceTower'
  | 'stunTower'
  | 'drainAura'
  | 'revive'
  | 'summon'
  | 'dodge'
  | 'harmless'
  | 'heads';

export interface MonsterSkill {
  id: MonsterSkillId;
  /** 通用数值：百分比、数量、护盾量等，含义由技能决定 */
  value?: number;
  interval?: number;
  duration?: number;
  radius?: number;
  spawn?: string;
}

export interface MonsterDef {
  id: string;
  name: string;
  tint: string;
  rank: Rank;
  move: MoveType;
  hp: number;
  armor: number;
  mres: number;
  speed: number;
  bounty: number;
  leak: number;
  size: number;
  skills: MonsterSkill[];
  habitat: string;
  protection: string;
  science: string;
}

export interface PassiveDef {
  id: string;
  name: string;
  desc: string;
}

export interface ActiveDef {
  id: string;
  name: string;
  desc: string;
  mana: number;
  cooldown: number;
  autoHint: string;
}

export interface TowerDef {
  id: string;
  name: string;
  color: string;
  role: string;
  desc: string;
  cost: number;
  unlockGold: number;
  damageType: DamageType;
  atk: number;
  ap: number;
  maxMana: number;
  manaRegen: number;
  interval: number;
  range: number;
  projectileSpeed: number;
  hitsAir: boolean;
  passive: PassiveDef;
  actives: [ActiveDef, ActiveDef];
}

export interface DistrictDef {
  id: string;
  name: string;
  cityId: string;
  terrain: TerrainId;
  water: boolean;
  difficulty: number;
  /** 普通兵、精英的血量修正，补偿路线分流、射程和兵种差异。 */
  pressure: number;
  waves: number;
  seed: number;
  pool: string[];
  elites: string[];
  boss: string;
  requires: string[];
  blurb: string;
  landmark?: 'yellowCrane' | 'threeGorges';
  reganmian?: boolean;
}

export interface CityDef {
  id: string;
  name: string;
  note: string;
}

export interface ProvinceDef {
  id: string;
  name: string;
  short: string;
  area: string;
  available: boolean;
}
