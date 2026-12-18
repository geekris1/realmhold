import { art } from '../art';
import { save } from '../core/save';
import { clear, h } from './dom';

export interface Screen {
  el: HTMLElement;
  dispose?: () => void;
}

let current: Screen | null = null;

export function go(make: () => Screen) {
  current?.dispose?.();
  const root = document.getElementById('app')!;
  clear(root);
  current = make();
  root.append(current.el);
  window.scrollTo(0, 0);
}

export function applySettings() {
  document.body.classList.toggle('retro', save.settings.retro);
}

export function wallet() {
  return h('div', { class: 'wallet' },
    h('span', { title: '金币：解锁和强化防御塔' }, art('coin', 26), String(save.gold)),
    h('span', { title: '塔防碎片：升级技能' }, art('gem', 26), String(save.fragments)),
  );
}

export function topBar(title: string, onBack: (() => void) | null) {
  return h(
    'header',
    { class: 'topbar' },
    onBack ? h('button', { class: 'btn back', onclick: onBack, 'aria-label': '返回' }, art('back'), h('span', null, '返回')) : h('span'),
    h('h2', null, title),
    wallet(),
  );
}

export function stars(n: number, max = 3) {
  return h('span', { class: 'stars', 'aria-label': `${n} 星` }, Array.from({ length: max }, (_, i) => {
    const star = art('star');
    if (i >= n) star.classList.add('empty');
    return star;
  }));
}
