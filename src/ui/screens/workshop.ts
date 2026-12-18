import { art } from '../../art';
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
import { go, refreshCurrencies, topBar, type Screen } from '../app';
import { clear, h } from '../dom';
import { toast } from '../toast';
import { titleScreen } from './title';

export function workshopScreen(): Screen {
  const bar = topBar('塔防工坊', () => go(titleScreen));
  const roster = h('nav', { class: 'roster', 'aria-label': '防御塔' });
  const detail = h('div', { class: 'panel tower-card' });
  let selected = TOWERS[0];
  const refresh = () => {
    refreshCurrencies(bar);
    clear(roster);
    for (const [index, tower] of TOWERS.entries()) {
      roster.append(h('button', {
        class: 'tower-chip', 'aria-pressed': String(selected === tower),
        onclick: () => {
          selected = tower;
          refresh();
          roster.querySelectorAll('button')[index].focus({ preventScroll: true });
        },
      }, art(tower.id, 75), tower.name,
      save.unlockedTowers.includes(tower.id) ? null : h('span', { class: 'roster-lock' }, art('lock', 24))));
    }
    detail.replaceChildren(card(selected));
  };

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
      art(label === '法力强化' ? 'mana' : 'sword', 42),
      h('div', null, h('b', null, `${label} Lv${lvl}/${MAX_META_LEVEL}`), h('small', null, desc)),
      lvl >= MAX_META_LEVEL
        ? h('span', { class: 'muted' }, '已满级')
        : h('button', { class: 'btn small', onclick: onBuy }, art('coin', 22), cost),
    );

  const skillRow = (id: string, name: string, kind: string, desc: string) => {
    const lvl = skillLevel(id);
    const cost = skillCost(lvl);
    return h(
      'div',
      { class: 'meta-row' },
      art(id, 46),
      h('div', null, h('b', null, `${kind}·${name} Lv${lvl}/${MAX_SKILL_LEVEL}`), h('small', null, desc)),
      !save.unlockedTowers.includes(selected.id) ? null : lvl >= MAX_SKILL_LEVEL
        ? h('span', { class: 'muted' }, '已满级')
        : h('button', { class: 'btn small frag', onclick: () => spendFrag(cost, () => (save.skillLevels[id] = lvl + 1)) }, art('gem', 22), cost),
    );
  };

  const card = (t: TowerDef) => {
    const unlocked = save.unlockedTowers.includes(t.id);
    const pl = powerLevel(t.id);
    const ml = manaLevel(t.id);
    return h(
      'section',
      { class: 'tower-sheet' },
      h(
        'header',
        null,
        art(t.id, 186),
        h('div', null, h('h3', null, t.name), h('small', null, `${t.role} · 建造 ${t.cost} 铜钱`)),
        h('p', null, t.desc),
        !unlocked && h('button', {
          class: 'btn primary',
          onclick: () => spendGold(t.unlockGold, () => {
            save.unlockedTowers.push(t.id);
            toast(`${t.name}已解锁，记得在出战编队里带上它`, 'info');
          }),
        }, '解锁', art('coin'), t.unlockGold),
      ),
      h('div', { class: 'enhancements' },
        unlocked && metaRow(
          t.damageType === 'physical' ? '攻击强化' : '法术强化',
          `每级 +6%${t.damageType === 'physical' ? '攻击力' : '法术强度'}`,
          pl,
          powerCost(pl),
          () => spendGold(powerCost(pl), () => (save.towerPower[t.id] = pl + 1)),
        ),
        unlocked && metaRow('法力强化', '每级 +6% 魔法上限和回复', ml, manaCost(ml), () =>
          spendGold(manaCost(ml), () => (save.towerMana[t.id] = ml + 1)),
        ),
        h('p', { class: 'hint' }, '技能每级：效果 +15%，冷却 -5%'),
        skillRow(t.passive.id, t.passive.name, '被动', t.passive.desc),
        t.actives.map((a) => skillRow(a.id, a.name, '主动', a.desc)),
      ),
    );
  };

  refresh();
  const el = h(
    'div',
    { class: 'screen' },
    bar,
    h('div', { class: 'workshop' }, roster, detail),
  );
  return { el };
}
