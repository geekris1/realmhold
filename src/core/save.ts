import { ACHIEVEMENT_MAP } from '../data/achievements';
import { STARTER_TOWERS, TOWERS } from '../data/towers';

const KEY = 'realmhold.save.v1';
export const MAX_STAMINA = 50;
export const BATTLE_COST = 5;
export const STAMINA_REGEN = 5;
export const STAMINA_INTERVAL = 30 * 60 * 1000;

export interface DistrictProgress {
  stars: number;
  clears: number;
}

export interface SaveData {
  version: 1;
  hometown: string | null;
  gold: number;
  fragments: number;
  stamina: number;
  staminaAt: number;
  unlockedTowers: string[];
  towerPower: Record<string, number>;
  towerMana: Record<string, number>;
  skillLevels: Record<string, number>;
  progress: Record<string, DistrictProgress>;
  bestiary: string[];
  achievements: string[];
  loadout: string[];
  globalSkills: string[];
  settings: { retro: boolean };
}

function fresh(): SaveData {
  return {
    version: 1,
    hometown: null,
    gold: 0,
    fragments: 0,
    stamina: MAX_STAMINA,
    staminaAt: Date.now(),
    unlockedTowers: [...STARTER_TOWERS],
    towerPower: {},
    towerMana: {},
    skillLevels: {},
    progress: {},
    bestiary: [],
    achievements: [],
    loadout: [...STARTER_TOWERS],
    globalSkills: [],
    settings: { retro: false },
  };
}

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    return { ...fresh(), ...(JSON.parse(raw) as Partial<SaveData>) };
  } catch {
    return fresh();
  }
}

export const save: SaveData = load();

export function persist() {
  localStorage.setItem(KEY, JSON.stringify(save));
}

export function resetSave() {
  localStorage.removeItem(KEY);
  Object.assign(save, fresh());
}

/** 按上次扣费时的快照结算整段恢复，离线和页面挂起都不依赖定时器。 */
export function staminaStatus(now = Date.now()) {
  const elapsed = Math.max(0, now - save.staminaAt);
  const recovered = Math.floor(elapsed / STAMINA_INTERVAL) * STAMINA_REGEN;
  const points = Math.min(MAX_STAMINA, save.stamina + recovered);
  const remainingMs = points === MAX_STAMINA ? 0 : STAMINA_INTERVAL - elapsed % STAMINA_INTERVAL;
  return { points, remainingMs };
}

export function spendBattleStamina(now = Date.now()) {
  const { points, remainingMs } = staminaStatus(now);
  if (points < BATTLE_COST) return false;
  save.stamina = points - BATTLE_COST;
  // 满体力不储存额外时间；连续出战保留当前半小时内已等过的时间。
  save.staminaAt = remainingMs === 0 ? now : now + remainingMs - STAMINA_INTERVAL;
  persist();
  return true;
}

export const MAX_META_LEVEL = 10;
export const MAX_SKILL_LEVEL = 5;

export const powerLevel = (towerId: string) => save.towerPower[towerId] ?? 0;
export const manaLevel = (towerId: string) => save.towerMana[towerId] ?? 0;
export const skillLevel = (skillId: string) => save.skillLevels[skillId] ?? 1;

export const powerCost = (lvl: number) => Math.round(60 * Math.pow(1.35, lvl));
export const manaCost = (lvl: number) => Math.round(50 * Math.pow(1.35, lvl));
export const skillCost = (lvl: number) => lvl * 2;

/** 局外威力加成：每级 +6% 攻击力和法术强度 */
export const powerMult = (towerId: string) => 1 + 0.06 * powerLevel(towerId);
/** 局外法力加成：每级 +6% 魔法上限和回复 */
export const manaMult = (towerId: string) => 1 + 0.06 * manaLevel(towerId);
/** 技能等级：效果每级 +15%，冷却每级 -5% */
export const skillPower = (skillId: string) => 1 + 0.15 * (skillLevel(skillId) - 1);
export const skillCdMult = (skillId: string) => 1 - 0.05 * (skillLevel(skillId) - 1);

export function isCleared(districtId: string) {
  return (save.progress[districtId]?.clears ?? 0) > 0;
}

/** 解锁成就，返回 true 表示这次是新解锁 */
export function grantAchievement(id: string): boolean {
  if (save.achievements.includes(id)) return false;
  const def = ACHIEVEMENT_MAP[id];
  if (!def) return false;
  save.achievements.push(id);
  save.fragments += def.fragments;
  persist();
  return true;
}

export function recordSeen(monsterId: string) {
  if (!save.bestiary.includes(monsterId)) {
    save.bestiary.push(monsterId);
    persist();
  }
}

export function sanitizeLoadout() {
  save.loadout = save.loadout.filter((id) => save.unlockedTowers.includes(id));
  if (save.loadout.length === 0) save.loadout = [...STARTER_TOWERS];
}

export const ALL_SKILL_IDS = TOWERS.flatMap((t) => [t.passive.id, ...t.actives.map((a) => a.id)]);
