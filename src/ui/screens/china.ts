import { isCleared, save } from '../../core/save';
import { AREAS, HUBEI_DISTRICTS, PROVINCES } from '../../data/regions';
import { go, topBar, type Screen } from '../app';
import { h } from '../dom';
import { toast } from '../toast';
import { provinceScreen } from './province';
import { titleScreen } from './title';

export function chinaScreen(): Screen {
  const cleared = HUBEI_DISTRICTS.filter((d) => isCleared(d.id)).length;
  const el = h(
    'div',
    { class: 'screen' },
    topBar('神州山河', () => go(titleScreen)),
    h('p', { class: 'hint center' }, '大关卡是省份，小关卡是市，每个区县都是一场战斗。'),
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
            PROVINCES.filter((p) => p.area === area).map((p) => {
              const home = save.hometown === p.id;
              if (p.available) {
                return h(
                  'button',
                  { class: 'province-chip available', onclick: () => go(provinceScreen) },
                  h('b', null, p.short),
                  p.name,
                  home ? ' 🏠' : '',
                  h('small', null, `${cleared}/${HUBEI_DISTRICTS.length}`),
                );
              }
              return h(
                'button',
                { class: 'province-chip locked', onclick: () => toast(`${p.name}正在建设中，敬请期待`) },
                h('b', null, p.short),
                p.name,
                home ? ' 🏠' : '',
                h('small', null, '🔒'),
              );
            }),
          ),
        ),
      ),
    ),
  );
  return { el };
}
