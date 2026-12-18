import { art } from '../../art';
import { save } from '../../core/save';
import { ACHIEVEMENTS } from '../../data/achievements';
import { go, topBar, type Screen } from '../app';
import { h } from '../dom';
import { titleScreen } from './title';

const badges: Record<string, string> = {
  first_win: 'shield', three_star: 'star', sturgeon: 'sturgeon', crayfish: 'crayfishking',
  monkeyking: 'monkeyking', jiutouniao: 'jiutouniao', yeren_seen: 'yeren', yeren_beaten: 'target',
  reganmian: 'field-noodles', yellow_crane: 'field-crane', three_gorges: 'threeGorges',
  jingzhou: 'field-exit', wolong: 'wind', retro: 'field-stun', night_owl: 'leopardcat', laoxiang: 'home',
};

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
          art(secret ? 'lock' : badges[a.id] ?? 'trophy', 46),
          h('div', null, h('b', null, secret ? '隐藏成就' : a.name), h('small', null, secret ? '彩蛋藏在湖北的某个角落……' : a.desc)),
          done && h('span', { title: '已达成', 'aria-label': '已达成' }, art('trophy', 28)),
          h('span', { class: 'frag' }, art('gem', 25), a.fragments),
        );
      }),
    ),
  );
  return { el };
}
