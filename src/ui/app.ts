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

export function topBar(title: string, onBack: (() => void) | null, extra?: HTMLElement) {
  return h(
    'header',
    { class: 'topbar' },
    onBack ? h('button', { class: 'btn ghost', onclick: onBack }, '‹ 返回') : h('span'),
    h('h2', null, title),
    h(
      'div',
      { class: 'wallet' },
      extra ?? null,
      h('span', { class: 'coin', title: '金币：升级塔的属性' }, '🪙 ', String(save.gold)),
      h('span', { class: 'frag', title: '塔防碎片：升级技能' }, '💠 ', String(save.fragments)),
    ),
  );
}

export function stars(n: number, max = 3) {
  return h('span', { class: 'stars' }, '★'.repeat(n), h('i', null, '★'.repeat(max - n)));
}
