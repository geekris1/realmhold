import { art } from '../art';
import { ACHIEVEMENT_MAP } from '../data/achievements';
import { grantAchievement } from '../core/save';
import { h } from './dom';

const layer = () => document.getElementById('toast-layer')!;

export function toast(msg: string, kind: 'info' | 'warn' | 'egg' = 'info') {
  const el = h('div', { class: `toast toast-${kind}` }, msg);
  layer().append(el);
  const all = layer().children;
  while (all.length > 4) all[0].remove();
  setTimeout(() => el.classList.add('out'), 2600);
  setTimeout(() => el.remove(), 3100);
}

/** 解锁成就并弹出提示 */
export function unlock(id: string) {
  if (!grantAchievement(id)) return;
  const def = ACHIEVEMENT_MAP[id];
  const el = h(
    'div',
    { class: 'toast toast-achievement' },
    h('b', null, art('trophy', 26), ' 成就解锁：', def.name),
    h('span', null, `${def.desc}  碎片 +${def.fragments}`),
  );
  layer().append(el);
  setTimeout(() => el.classList.add('out'), 3600);
  setTimeout(() => el.remove(), 4100);
}
