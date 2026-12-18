import {
  manaCost,
  manaLevel,
  MAX_META_LEVEL,
  MAX_SKILL_LEVEL,
  persist,
  powerCost,
  powerLevel,
  save,
  skillCost,
  skillLevel,
} from '../../core/save';
import { TOWERS } from '../../data/towers';
import type { TowerDef } from '../../data/types';
import { go, topBar, type Screen } from '../app';
import { h } from '../dom';
import { toast } from '../toast';
import { titleScreen } from './title';

export function workshopScreen(): Screen {
  const refresh = () => go(workshopScreen);

  const spendGold = (cost: number, apply: () => void) => {
    if (save.gold < cost) return toast('金币不够，去通关赚一些吧');
    save.gold -= cost;
    apply();
    persist();
    refresh();
  };

  const spendFrag = (cost: number, apply: () => void) => {
    if (save.fragments < cost) return toast('碎片不够');
    save.fragments -= cost;
    apply();
    persist();
    refresh();
  };

  const metaRow = (label: string, desc: string, lvl: number, cost: number, onBuy: () => void) =>
    h(
      'div',
      { class: 'meta-row' },
      h('div', null, h('b', null, `${label} Lv${lvl}/${MAX_META_LEVEL}`), h('small', null, desc)),
      lvl >= MAX_META_LEVEL
        ? h('span', { class: 'muted' }, '已满级')
        : h('button', { class: 'btn small', onclick: onBuy }, `🪙 ${cost}`),
    );

  const skillRow = (id: string, name: string, kind: string, desc: string) => {
    const lvl = skillLevel(id);
    const cost = skillCost(lvl);
    return h(
      'div',
      { class: 'meta-row' },
      h('div', null, h('b', null, `${kind}·${name} Lv${lvl}/${MAX_SKILL_LEVEL}`), h('small', null, desc)),
      lvl >= MAX_SKILL_LEVEL
        ? h('span', { class: 'muted' }, '已满级')
        : h('button', { class: 'btn small frag', onclick: () => spendFrag(cost, () => (save.skillLevels[id] = lvl + 1)) }, `💠 ${cost}`),
    );
  };

  const card = (t: TowerDef) => {
    const unlocked = save.unlockedTowers.includes(t.id);
    const pl = powerLevel(t.id);
    const ml = manaLevel(t.id);
    return h(
      'section',
      { class: `panel tower-card ${unlocked ? '' : 'locked'}`, style: `--c:${t.color}` },
      h(
        'header',
        null,
        h('span', { class: 'glyph' }, t.glyph),
        h('div', null, h('h3', null, t.name), h('small', null, `${t.role} · 建造 ${t.cost} 铜钱`)),
      ),
      h('p', null, t.desc),
      unlocked
        ? h(
            'div',
            null,
            metaRow(
              t.damageType === 'physical' ? '攻击强化' : '法术强化',
              `每级 +6%${t.damageType === 'physical' ? '攻击力' : '法术强度'}`,
              pl,
              powerCost(pl),
              () => spendGold(powerCost(pl), () => (save.towerPower[t.id] = pl + 1)),
            ),
            metaRow('法力强化', '每级 +6% 魔法上限和回复', ml, manaCost(ml), () =>
              spendGold(manaCost(ml), () => (save.towerMana[t.id] = ml + 1)),
            ),
            h('p', { class: 'hint' }, '技能每级：效果 +15%，冷却 -5%'),
            skillRow(t.passive.id, t.passive.name, '被动', t.passive.desc),
            t.actives.map((a) => skillRow(a.id, a.name, '主动', a.desc)),
          )
        : h(
            'button',
            {
              class: 'btn primary',
              onclick: () =>
                spendGold(t.unlockGold, () => {
                  save.unlockedTowers.push(t.id);
                  toast(`${t.name}已解锁，记得在出战编队里带上它`, 'info');
                }),
            },
            `解锁 🪙 ${t.unlockGold}`,
          ),
    );
  };

  const el = h(
    'div',
    { class: 'screen' },
    topBar('塔防工坊', () => go(titleScreen)),
    h('p', { class: 'hint center' }, '金币用来解锁塔、提升基础属性；碎片用来升级技能。'),
    h('div', { class: 'workshop' }, TOWERS.map(card)),
  );
  return { el };
}
