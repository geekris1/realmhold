import { save } from '../../core/save';
import { ACHIEVEMENTS } from '../../data/achievements';
import { go, topBar, type Screen } from '../app';
import { h } from '../dom';
import { titleScreen } from './title';

export function achievementsScreen(): Screen {
  const got = ACHIEVEMENTS.filter((a) => save.achievements.includes(a.id)).length;
  const el = h(
    'div',
    { class: 'screen' },
    topBar(`成就 ${got}/${ACHIEVEMENTS.length}`, () => go(titleScreen)),
    h(
      'div',
      { class: 'achievement-list' },
      ACHIEVEMENTS.map((a) => {
        const done = save.achievements.includes(a.id);
        const secret = a.hidden && !done;
        return h(
          'div',
          { class: `achievement ${done ? 'done' : ''}` },
          h('span', { class: 'medal' }, done ? '🏆' : secret ? '❔' : '🔒'),
          h('div', null, h('b', null, secret ? '隐藏成就' : a.name), h('small', null, secret ? '彩蛋藏在湖北的某个角落……' : a.desc)),
          h('span', { class: 'frag' }, `💠${a.fragments}`),
        );
      }),
    ),
  );
  return { el };
}
