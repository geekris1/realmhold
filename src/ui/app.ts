import { art } from '../art';
import { MAX_STAMINA, save, STAMINA_INTERVAL, STAMINA_REGEN, staminaStatus } from '../core/save';
import { clear, h } from './dom';

export interface Screen {
  el: HTMLElement;
  dispose?: () => void;
}

let current: Screen | null = null;
let staminaTimer = 0;

export function go(make: () => Screen) {
  current?.dispose?.();
  window.clearInterval(staminaTimer);
  const root = document.getElementById('app')!;
  clear(root);
  current = make();
  root.append(current.el);
  window.scrollTo(0, 0);
}

export function applySettings() {
  document.body.classList.toggle('retro', save.settings.retro);
}

export const recoveryRule = `每 ${STAMINA_INTERVAL / 60000} 分钟恢复 ${STAMINA_REGEN} 点体力`;
type StaminaListener = (points: number, countdown: string) => void;

export function refreshCurrencies(bar: HTMLElement) {
  bar.querySelector('.wallet-gold')!.textContent = String(save.gold);
  bar.querySelector('.wallet-fragments')!.textContent = String(save.fragments);
}

export function wallet(onStamina?: StaminaListener) {
  const amount = h('b');
  const stamina = h('span', { role: 'img' }, art('stamina', 26), amount);
  const refresh = () => {
    const { points, remainingMs } = staminaStatus();
    const seconds = Math.ceil(remainingMs / 1000);
    const countdown = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    const value = `${points}/${MAX_STAMINA}`;
    if (amount.textContent !== value) {
      amount.textContent = value;
      stamina.setAttribute('aria-label', `体力 ${value}`);
    }
    stamina.title = `体力 ${value}，${remainingMs ? `${countdown} 后恢复 ${STAMINA_REGEN} 点` : '已满'}。${recoveryRule}`;
    onStamina?.(points, remainingMs ? countdown : '');
    if (!remainingMs) window.clearInterval(staminaTimer);
  };
  staminaTimer = window.setInterval(refresh, 1000);
  refresh();
  const bar = h('div', { class: 'wallet' },
    stamina,
    h('span', { title: '金币：解锁和强化防御塔' }, art('coin', 26), h('b', { class: 'wallet-gold' })),
    h('span', { title: '塔防碎片：升级技能' }, art('gem', 26), h('b', { class: 'wallet-fragments' })),
  );
  refreshCurrencies(bar);
  return bar;
}

export function topBar(title: string, onBack: (() => void) | null, onStamina?: StaminaListener) {
  return h(
    'header',
    { class: 'topbar' },
    onBack ? h('button', { class: 'btn back', onclick: onBack, 'aria-label': '返回' }, art('back'), h('span', null, '返回')) : h('span'),
    h('h2', null, title),
    wallet(onStamina),
  );
}

export function stars(n: number, max = 3) {
  return h('span', { class: 'stars', 'aria-label': `${n} 星` }, Array.from({ length: max }, (_, i) => {
    const star = art('star');
    if (i >= n) star.classList.add('empty');
    return star;
  }));
}
