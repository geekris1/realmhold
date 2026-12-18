import { save } from '../../core/save';
import { MONSTERS, MOVE_LABEL, RANK_LABEL, SKILL_LABEL } from '../../data/monsters';
import type { MonsterDef } from '../../data/types';
import { go, topBar, type Screen } from '../app';
import { clear, h } from '../dom';
import { titleScreen } from './title';

export function bestiaryScreen(): Screen {
  const detail = h('section', { class: 'panel bestiary-detail' }, h('p', { class: 'muted' }, '选择一种动物查看介绍'));

  const show = (m: MonsterDef) => {
    clear(detail);
    detail.append(
      h('div', { class: 'bestiary-hero' }, m.emoji),
      h('h3', null, m.name, h('small', null, `  ${RANK_LABEL[m.rank]} · ${MOVE_LABEL[m.move]}`)),
      h('p', null, h('b', null, '栖息地：'), m.habitat),
      h('p', null, h('b', null, '保护等级：'), m.protection),
      h('p', null, m.science),
      h(
        'div',
        { class: 'tower-stats' },
        ...[
          ['生命', m.hp],
          ['护甲', m.armor],
          ['魔抗', m.mres],
          ['移速', m.speed],
        ].map(([k, v]) => h('div', { class: 'stat-row' }, h('span', null, String(k)), h('b', null, String(v)))),
      ),
      h('div', { class: 'tags' }, m.skills.map((s) => h('span', { class: 'tag' }, SKILL_LABEL[s.id]))),
    );
  };

  const seen = MONSTERS.filter((m) => save.bestiary.includes(m.id)).length;
  const el = h(
    'div',
    { class: 'screen' },
    topBar(`山河图鉴 ${seen}/${MONSTERS.length}`, () => go(titleScreen)),
    h(
      'div',
      { class: 'bestiary' },
      h(
        'div',
        { class: 'bestiary-grid' },
        MONSTERS.map((m) => {
          const known = save.bestiary.includes(m.id);
          return h(
            'button',
            { class: `bestiary-cell rank-${m.rank} ${known ? '' : 'unknown'}`, onclick: () => known && show(m) },
            h('span', null, known ? m.emoji : '❓'),
            h('small', null, known ? m.name : '未发现'),
          );
        }),
      ),
      detail,
    ),
  );
  return { el };
}
