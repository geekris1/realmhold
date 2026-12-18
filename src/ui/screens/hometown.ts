import { persist, save } from '../../core/save';
import { AREAS, PROVINCES, PROVINCE_MAP, SOUTHERN_AREAS } from '../../data/regions';
import { go, topBar, type Screen } from '../app';
import { h } from '../dom';
import { toast, unlock } from '../toast';
import { chinaScreen } from './china';
import { titleScreen } from './title';

function greet(id: string) {
  const p = PROVINCE_MAP[id];
  if (id === 'hubei') {
    toast('老乡，过早了冇？湖北就是你的主场！', 'egg');
    unlock('laoxiang');
  } else if (SOUTHERN_AREAS.has(p.area)) {
    toast(`欢迎来自${p.name}的守卫者！湖北的热干面管够`, 'egg');
  } else {
    toast(`欢迎来自${p.name}的守卫者！${p.short}地的山河也在等你`, 'egg');
  }
}

export function hometownScreen(): Screen {
  const pick = (id: string) => {
    save.hometown = id;
    persist();
    greet(id);
    go(chinaScreen);
  };
  const el = h(
    'div',
    { class: 'screen' },
    topBar('选择你的家乡', () => go(titleScreen)),
    h('p', { class: 'hint center' }, '家乡会影响开场问候和部分彩蛋。第一章从湖北开始，其他省份陆续开放。'),
    h(
      'div',
      { class: 'area-list' },
      AREAS.map((area) =>
        h(
          'section',
          { class: 'area' },
          h('h3', null, area),
          h(
            'div',
            { class: 'province-grid' },
            PROVINCES.filter((p) => p.area === area).map((p) =>
              h('button', { class: 'province-chip', onclick: () => pick(p.id) }, h('b', null, p.short), p.name),
            ),
          ),
        ),
      ),
    ),
  );
  return { el };
}
