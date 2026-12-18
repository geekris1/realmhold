import { persist, save } from '../../core/save';
import { art } from '../../art';
import logo from '../../art/title.svg';
import { applySettings, go, wallet, type Screen } from '../app';
import { h } from '../dom';
import { toast, unlock } from '../toast';
import { achievementsScreen } from './achievements';
import { bestiaryScreen } from './bestiary';
import { chinaScreen } from './china';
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

  const started = !!save.hometown || save.bestiary.length > 0;

  const el = h(
    'div',
    { class: 'screen title-screen' },
    h('header', { class: 'title-bar' },
      h('div', { class: 'chapter' }, art('flag', 28), '第一章 · 湖北'),
      wallet(),
    ),
    h(
      'div',
      { class: 'title-art' },
      h('h1', { class: 'logo', onclick: onLogoTap }, h('img', { src: logo, alt: '山河守卫', draggable: false })),
      h('p', { class: 'subtitle' }, '筑塔布阵，净化神州'),
    ),
    h(
      'nav',
      { class: 'title-menu' },
      h('button', { class: 'btn primary start', onclick: () => go(chinaScreen) }, art('play', 32), started ? '继续守卫' : '开始游戏'),
      h('div', { class: 'menu-tools' },
        h('button', { onclick: () => go(workshopScreen) }, art('hammer', 56), '塔防工坊'),
        h('button', { onclick: () => go(bestiaryScreen) }, art('book', 56), '山河图鉴'),
        h('button', { onclick: () => go(achievementsScreen) }, art('trophy', 56), '成就'),
      ),
    ),
  );

  return { el, dispose: () => {
    window.removeEventListener('keydown', onKey);
    window.clearTimeout(tapTimer);
  } };
}
