import { art } from '../../art';
import { isCleared, save } from '../../core/save';
import { MONSTER_MAP } from '../../data/monsters';
import { DISTRICT_MAP, HUBEI_CITIES, HUBEI_DISTRICTS } from '../../data/regions';
import { TERRAINS } from '../../data/terrain';
import type { DistrictDef } from '../../data/types';
import { go, stars, topBar, type Screen } from '../app';
import { atlas, svg } from '../atlas';
import { h } from '../dom';
import { toast } from '../toast';
import { chinaScreen } from './china';
import { prebattleScreen } from './prebattle';

const stages = (city: string) => HUBEI_DISTRICTS.filter((d) => d.cityId === city);
export const isUnlocked = (d: DistrictDef) => d.requires.every(isCleared);
export const levelCode = (d: DistrictDef) =>
  `${HUBEI_CITIES.findIndex((c) => c.id === d.cityId) + 1}-${stages(d.cityId).findIndex((s) => s.id === d.id) + 1}`;

const landmarks: Record<string, string> = {
  wuhan: 'yellowCrane', yichang: 'threeGorges', shennongjia: 'field-peak', jingzhou: 'archer', xiangyang: 'crossbow',
};

export function provinceScreen(): Screen {
  const map = atlas('hubei', (name) => {
    const city = HUBEI_CITIES.find((c) => c.name === name);
    if (!city) return {
      label: name.startsWith('恩施') ? '恩施州' : name.replace(/市$/, ''),
      click: () => toast(`${name}暂无关卡，点击有地标的城市查看关卡。`),
    };
    const levels = stages(city.id);
    return {
      label: city.name === '神农架林区' ? '神农架' : city.name,
      active: levels.some(isUnlocked),
      detail: `${levels.filter((d) => isCleared(d.id)).length} / ${levels.length}`,
      icon: landmarks[city.id],
      click: () => go(() => cityScreen(city.id)),
    };
  });
  const next = HUBEI_DISTRICTS.find((d) => isUnlocked(d) && !isCleared(d.id));
  const city = HUBEI_CITIES.find((c) => c.id === next?.cityId);
  return { el: h('div', { class: 'screen map-screen' },
    topBar('湖北省', () => go(chinaScreen)),
    map,
    h('footer', { class: 'map-foot' }, art('flag', 28),
      next ? `下一关　${city?.name} · ${levelCode(next)} ${next.name}` : '湖北省全部通关',
    ),
  ) };
}

// Scenic game routes, not district boundaries. Positions are percentages of the valley.
const routes: Record<string, number[][]> = {
  wuhan: [[16, 45], [40, 72], [58, 35], [83, 57]],
  yichang: [[32, 62], [65, 36]],
  shennongjia: [[28, 36], [67, 65]],
  jingzhou: [[25, 59], [72, 44]],
  xiangyang: [[49, 47]],
};

export function cityScreen(id: string): Screen {
  const city = HUBEI_CITIES.find((c) => c.id === id)!;
  const levels = stages(id);
  const positions = routes[id];
  const trail = svg('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', class: 'trail', 'aria-hidden': 'true' });
  positions.slice(1).forEach(([x, y], i) => {
    if (!levels[i + 1].requires.includes(levels[i].id)) return;
    const [x0, y0] = positions[i];
    const mid = (x0 + x) / 2;
    const d = `M${x0} ${y0} C${mid} ${y0} ${mid} ${y} ${x} ${y}`;
    trail.append(svg('path', { d }), svg('path', { d, class: 'trail-dots' }));
  });
  const pins = levels.map((d, i) => {
    const unlocked = isUnlocked(d);
    const code = levelCode(d);
    const [x, y] = positions[i];
    const boss = MONSTER_MAP[d.boss];
    const finale = d.requires.some((r) => DISTRICT_MAP[r].cityId !== city.id);
    const requirements = d.requires.filter((r) => !isCleared(r)).map((r) => {
      const stage = DISTRICT_MAP[r];
      const from = HUBEI_CITIES.find((c) => c.id === stage.cityId)!;
      return `${from.name} ${levelCode(stage)} ${stage.name}`;
    });
    const desc = `${TERRAINS[d.terrain].name} · 难度 ${d.difficulty} · ${boss.name}`;
    const status = isCleared(d.id) ? `已通关 ${save.progress[d.id].stars} 星` : unlocked ? '可挑战' : '未解锁';
    return h('button', {
      class: `level-pin ${unlocked ? 'open' : 'locked'} ${isCleared(d.id) ? 'cleared' : ''}`,
      style: `left:${x}%;top:${y}%`,
      title: desc,
      'aria-label': `${code} ${d.name} ${finale ? '省会决战' : ''} ${status} ${desc}`,
      onclick: () => {
        if (unlocked) go(() => prebattleScreen(d));
        else toast(`请先通关：${requirements.join('、')}`);
      },
    },
    finale && h('span', { class: 'finale' }, '省会决战'),
    h('span', { class: 'level-boss' }, art(boss.id, 72), !unlocked && art('lock', 32)),
    h('b', null, code, h('span', null, d.name)),
    isCleared(d.id) ? stars(save.progress[d.id].stars) : null);
  });
  return { el: h('div', { class: 'screen map-screen city-screen' },
    topBar(city.name, () => go(provinceScreen)),
    h('div', { class: `valley ${city.id}` }, trail, ...pins),
    h('footer', { class: 'map-foot' }, art('star', 25), city.note, '　',
      `已通关 ${levels.filter((d) => isCleared(d.id)).length}/${levels.length}`),
  ) };
}
