import { art } from '../../art';
import { save } from '../../core/save';
import { MONSTERS, MOVE_LABEL, RANK_LABEL, SKILL_LABEL } from '../../data/monsters';
import type { MonsterDef } from '../../data/types';
import { go, topBar, type Screen } from '../app';
import { clear, h } from '../dom';
import { titleScreen } from './title';

export function bestiaryScreen(): Screen {
  const detail = h('section', { class: 'panel bestiary-detail' },
    h('div', { class: 'bestiary-hero' }, art('book', 128)),
    h('h3', null, '山河异兽'),
    h('p', { class: 'muted' }, '在战斗中遇见动物后，就能在这里查看它的栖息地、属性与技能。'));

  const show = (m: MonsterDef) => {
    clear(detail);
    detail.append(
      h('div', { class: 'bestiary-hero' }, art(m.id, 144)),
      h('h3', null, m.name, h('small', null, `  ${RANK_LABEL[m.rank]} · ${MOVE_LABEL[m.move]}`)),
      h('p', null, h('b', null, '栖息地：'), m.habitat),
      h('p', null, h('b', null, '保护等级：'), m.protection),
      h('p', null, m.science),
      h(
        'div',
        { class: 'creature-stats' },
        ...[
          ['生命', m.hp],
          ['护甲', m.armor],
          ['魔抗', m.mres],
          ['移速', m.speed],
        ].map(([k, v]) => h('div', null, h('span', null, String(k)), h('b', null, String(v)))),
      ),
      h('div', { class: 'tags' }, m.skills.map((s) => h('span', { class: 'tag' }, art(`trait-${s.id}`, 26), SKILL_LABEL[s.id]))),
    );
  };

  const seen = MONSTERS.filter((m) => save.bestiary.includes(m.id)).length;
  const first = MONSTERS.find((m) => save.bestiary.includes(m.id));
  if (first) show(first);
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
            { class: `bestiary-cell rank-${m.rank} ${known ? '' : 'unknown'}`, disabled: !known, onclick: () => {
              show(m);
              if (matchMedia('(max-width:760px)').matches) detail.scrollIntoView({ block: 'nearest' });
            } },
            art(m.id, 78),
            h('small', null, known ? m.name : art('lock', 16), !known && '未发现'),
          );
        }),
      ),
      detail,
    ),
  );
  return { el };
}
