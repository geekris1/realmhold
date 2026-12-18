import { art } from '../../art';
import { BATTLE_COST, isCleared, persist, sanitizeLoadout, save, spendBattleStamina, STAMINA_REGEN } from '../../core/save';
import { MONSTER_MAP, MOVE_LABEL, RANK_LABEL, SKILL_LABEL } from '../../data/monsters';
import { HUBEI_CITIES } from '../../data/regions';
import { TERRAINS } from '../../data/terrain';
import { MAX_LOADOUT, TOWERS } from '../../data/towers';
import type { DistrictDef } from '../../data/types';
import { clearGold } from '../../game/rewards';
import { buildWaves } from '../../game/waves';
import { go, recoveryRule, topBar, type Screen } from '../app';
import { clear, h } from '../dom';
import { toast } from '../toast';
import { battleScreen } from './battleScreen';
import { cityScreen, levelCode } from './province';

export function prebattleScreen(d: DistrictDef): Screen {
  sanitizeLoadout();
  const city = HUBEI_CITIES.find((c) => c.id === d.cityId)!;
  const terrain = TERRAINS[d.terrain];
  const troops = buildWaves(d, null).reduce((sum, wave) => sum + wave.entries.length, 0);
  const first = !isCleared(d.id);
  const reward = `${first ? '首通' : '通关'} ${clearGold(d, 1, first)}–${clearGold(d, 3, first)} 金币`;
  const ids = [...new Set([...d.pool, ...d.elites, d.boss])];
  const threats = new Set(ids.flatMap((id) => MONSTER_MAP[id].skills.map((s) => s.id)));

  const tips: string[] = [];
  if (d.difficulty === 1) tips.push('弯道旁建塔能多打几轮。点塔后，按技能旁的“自动”即可自动施法。');
  if (threats.has('stealth')) tips.push('有隐身怪：它们只在贴近塔时现形，编钟塔能让大范围内的隐身怪显形。');
  if (ids.some((id) => MONSTER_MAP[id].move === 'flying')) tips.push('有飞行怪，投石车打不到它们。');
  if (ids.some((id) => MONSTER_MAP[id].armor >= 40)) tips.push('有高护甲怪，魔法塔或碎甲更有效。');
  if (threats.has('weakenAura') || threats.has('silenceTower') || threats.has('stunTower')) tips.push('有针对塔的技能，编钟塔的清心钟可以解除。');

  const loadoutBox = h('div', { class: 'loadout' });
  const count = h('small');
  const renderLoadout = () => {
    clear(loadoutBox);
    count.textContent = `已选 ${save.loadout.length}/${MAX_LOADOUT}`;
    for (const [index, t] of TOWERS.entries()) {
      const unlocked = save.unlockedTowers.includes(t.id);
      const picked = save.loadout.includes(t.id);
      loadoutBox.append(
        h(
          'button',
          {
            class: `tower-chip ${picked ? 'picked' : ''} ${unlocked ? '' : 'locked'}`,
            'aria-pressed': String(picked),
            title: t.desc,
            onclick: () => {
              if (!unlocked) return toast(`在塔防工坊花 ${t.unlockGold} 金币解锁${t.name}`);
              if (picked) save.loadout = save.loadout.filter((x) => x !== t.id);
              else if (save.loadout.length >= MAX_LOADOUT) return toast(`最多带 ${MAX_LOADOUT} 种塔`);
              else save.loadout.push(t.id);
              persist();
              renderLoadout();
              loadoutBox.querySelectorAll('button')[index].focus({ preventScroll: true });
            },
          },
          art(t.id, 82),
          picked ? h('span', { class: 'tick' }, art('check', 20)) : null,
          h('b', null, t.name),
          h('small', null, unlocked ? t.role : art('lock', 16), unlocked ? null : ` ${t.unlockGold} 金币`),
        ),
      );
    }
  };
  renderLoadout();

  const start = () => {
    if (!save.loadout.length) return toast('至少带一种塔');
    if (!spendBattleStamina()) return toast('体力不足，请等体力恢复后再出战');
    go(() => battleScreen(d, [...save.loadout]));
  };
  const deploy = h('button', { class: 'btn primary big', onclick: start },
    art('sword', 29), '出战', h('span', null, `消耗 ${BATTLE_COST} 体力`));
  const recovery = h('div', { class: 'recovery' });
  const refreshStamina = (points: number, countdown: string) => {
    deploy.disabled = points < BATTLE_COST;
    recovery.classList.toggle('low', deploy.disabled);
    recovery.textContent = countdown
      ? `${deploy.disabled ? '体力不足，' : `剩余 ${points} 点体力，`}${countdown} 后恢复 ${STAMINA_REGEN} 点`
      : `体力已满，${recoveryRule}`;
  };

  const el = h(
    'div',
    { class: 'screen' },
    topBar(`${levelCode(d)} ${d.name}`, () => go(() => cityScreen(city.id)), refreshStamina),
    h(
      'div',
      { class: 'prebattle' },
      h(
        'section',
        { class: 'panel briefing' },
        h('div', { class: `brief-art ${city.id}` }, art(d.landmark ?? 'archer', 110)),
        h('h3', null, `${city.name} · ${d.name}`, h('small', null, `  难度 ${d.difficulty}`)),
        h('div', { class: 'battle-preview' },
          h('span', null, art('wave', 22), `${d.waves} 波 · ${troops} 只`),
          h('span', null, art('coin', 22), reward)),
        h('p', null, d.blurb),
        h('div', { class: 'terrain-tag' }, art(d.water ? 'wave' : 'mountains', 32), h('div', null, h('b', null, terrain.name), '　', terrain.rule)),
        tips.length ? h('ul', { class: 'tips' }, tips.map((t) => h('li', null, t))) : null,
      ),
      h(
        'section',
        { class: 'panel' },
        h('h3', null, '敌情'),
        h(
          'div',
          { class: 'intel' },
          ids.map((id) => {
            const m = MONSTER_MAP[id];
            return h(
              'div',
              { class: `intel-item rank-${m.rank}` },
              art(m.id, 55),
              h(
                'div',
                null,
                h('b', null, m.name, h('small', null, ` ${RANK_LABEL[m.rank]} · ${MOVE_LABEL[m.move]}`)),
                h(
                  'div',
                  { class: 'tags' },
                  m.skills.filter((s) => s.id !== 'harmless').map((s) => h('span', { class: 'tag' }, art(`trait-${s.id}`, 21), SKILL_LABEL[s.id])),
                  m.armor >= 40 ? h('span', { class: 'tag warn' }, '高护甲') : null,
                  m.mres >= 40 ? h('span', { class: 'tag warn' }, '高魔抗') : null,
                ),
              ),
            );
          }),
        ),
      ),
      h(
        'section',
        { class: 'panel wide' },
        h('h3', null, '出战编队　', count),
        loadoutBox,
        deploy,
        recovery,
      ),
    ),
  );
  return { el };
}
