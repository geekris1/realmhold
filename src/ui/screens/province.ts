import { isCleared, save } from '../../core/save';
import { DISTRICT_MAP, HUBEI_CITIES, HUBEI_DISTRICTS } from '../../data/regions';
import { MONSTER_MAP } from '../../data/monsters';
import { TERRAINS } from '../../data/terrain';
import type { DistrictDef } from '../../data/types';
import { go, stars, topBar, type Screen } from '../app';
import { h } from '../dom';
import { toast } from '../toast';
import { chinaScreen } from './china';
import { prebattleScreen } from './prebattle';

export const isUnlocked = (d: DistrictDef) => d.requires.every((id) => isCleared(id));

export function provinceScreen(): Screen {
  const node = (d: DistrictDef) => {
    const unlocked = isUnlocked(d);
    const prog = save.progress[d.id];
    const boss = MONSTER_MAP[d.boss];
    const onclick = () => {
      if (unlocked) go(() => prebattleScreen(d));
      else toast(`需要先通关：${d.requires.filter((r) => !isCleared(r)).map((r) => DISTRICT_MAP[r].name).join('、')}`);
    };
    return h(
      'button',
      { class: `district ${unlocked ? '' : 'locked'} ${prog?.clears ? 'cleared' : ''} ${boss.rank === 'boss' ? 'boss' : ''}`, onclick },
      h('span', { class: 'district-boss' }, unlocked ? boss.emoji : '🔒'),
      h('b', null, d.name),
      h('small', null, `${TERRAINS[d.terrain].name} · 难度 ${d.difficulty}`),
      prog?.clears ? stars(prog.stars) : h('small', { class: 'muted' }, unlocked ? '未通关' : '未解锁'),
    );
  };

  const el = h(
    'div',
    { class: 'screen' },
    topBar('湖北省 · 鄂', () => go(chinaScreen)),
    h('p', { class: 'hint center' }, '长江穿城而过，楚风浩荡。通关宜昌、神农架、洪湖的首领后，开启武昌决战。'),
    h(
      'div',
      { class: 'city-list' },
      HUBEI_CITIES.map((c) =>
        h(
          'section',
          { class: 'city' },
          h('header', null, h('h3', null, c.name), h('small', null, c.note)),
          h('div', { class: 'district-row' }, HUBEI_DISTRICTS.filter((d) => d.cityId === c.id).map(node)),
        ),
      ),
    ),
  );
  return { el };
}
