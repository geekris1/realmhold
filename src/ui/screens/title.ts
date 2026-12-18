import { persist, save } from '../../core/save';
import { applySettings, go, type Screen } from '../app';
import { h } from '../dom';
import { toast, unlock } from '../toast';
import { achievementsScreen } from './achievements';
import { bestiaryScreen } from './bestiary';
import { chinaScreen } from './china';
import { hometownScreen } from './hometown';
import { workshopScreen } from './workshop';

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

function triggerRetro() {
  unlock('retro');
  save.settings.retro = !save.settings.retro;
  persist();
  applySettings();
  toast(save.settings.retro ? '复古像素模式已开启' : '复古像素模式已关闭', 'egg');
}

export function titleScreen(): Screen {
  let typed: string[] = [];
  const onKey = (e: KeyboardEvent) => {
    typed = [...typed, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-KONAMI.length);
    if (typed.join() === KONAMI.join()) {
      typed = [];
      triggerRetro();
    }
  };
  window.addEventListener('keydown', onKey);

  let taps = 0;
  let tapTimer = 0;
  const onLogoTap = () => {
    taps++;
    window.clearTimeout(tapTimer);
    tapTimer = window.setTimeout(() => (taps = 0), 1500);
    if (taps === 9) {
      taps = 0;
      triggerRetro();
    }
  };

  const start = () => go(save.hometown ? chinaScreen : hometownScreen);

  const el = h(
    'div',
    { class: 'screen title-screen' },
    h(
      'div',
      { class: 'title-art' },
      h('div', { class: 'title-mountains' }),
      h('h1', { class: 'logo', onclick: onLogoTap }, '山河守卫'),
      h('p', { class: 'subtitle' }, '墨煞侵染山河，万物被邪气附身。筑塔布阵，净化神州。'),
    ),
    h(
      'nav',
      { class: 'title-menu' },
      h('button', { class: 'btn primary big', onclick: start }, save.hometown ? '继续守卫' : '开始游戏'),
      h('button', { class: 'btn', onclick: () => go(workshopScreen) }, '🔨 塔防工坊'),
      h('button', { class: 'btn', onclick: () => go(bestiaryScreen) }, '📖 山河图鉴'),
      h('button', { class: 'btn', onclick: () => go(achievementsScreen) }, '🏆 成就'),
    ),
    h('p', { class: 'title-foot' }, `第一章：湖北 · 金币 ${save.gold} · 碎片 ${save.fragments}`),
  );

  return { el, dispose: () => window.removeEventListener('keydown', onKey) };
}
