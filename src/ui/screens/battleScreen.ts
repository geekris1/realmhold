import { recordSeen, skillLevel } from '../../core/save';
import { MONSTER_MAP } from '../../data/monsters';
import { HUBEI_CITIES } from '../../data/regions';
import { TOWER_MAP, upgradeCost } from '../../data/towers';
import type { DistrictDef } from '../../data/types';
import { Battle, PRIORITY_LABEL, type BattleResult, type Priority, type Tower } from '../../game/battle';
import { HEIGHT, TILE, WIDTH } from '../../game/map';
import { Renderer } from '../../game/render';
import { applyRewards } from '../../game/rewards';
import { go, stars, type Screen } from '../app';
import { bindAltPress, clear, h } from '../dom';
import { toast, unlock } from '../toast';
import { prebattleScreen } from './prebattle';
import { provinceScreen } from './province';
import { workshopScreen } from './workshop';

const PRIORITIES: Priority[] = ['first', 'strong', 'boss'];
const CAST_FAIL: Record<string, string> = {
  cd: '技能冷却中',
  mana: '魔法值不足',
  silenced: '塔被沉默或眩晕了',
  target: '范围内没有合适的目标',
};

export function battleScreen(district: DistrictDef, loadout: string[]): Screen {
  const city = HUBEI_CITIES.find((c) => c.id === district.cityId)!;
  let ended = false;

  const battle = new Battle(district, loadout, {
    toast: (msg, kind) => toast(msg, kind),
    achievement: (id) => unlock(id),
    seen: (id) => recordSeen(id),
    end: (r) => {
      ended = true;
      window.setTimeout(() => showResult(r), 900);
    },
  });
  if (import.meta.env.DEV) (window as unknown as { __battle: Battle }).__battle = battle;
  if (battle.night) {
    toast('夜深了，萤火虫出来了，怪物也犯困了', 'egg');
    unlock('night_owl');
  }

  // ------------------------------------------------------------ DOM 骨架
  const canvas = h('canvas', { class: 'stage-canvas' });
  const popup = h('div', { class: 'popup hidden' });
  const stage = h('div', { class: 'stage' }, canvas, popup);

  const livesEl = h('span', { class: 'stat lives' });
  const coinsEl = h('span', { class: 'stat coins' });
  const waveEl = h('span', { class: 'stat wave' });
  const statusEl = h('span', { class: 'stat status' });
  const nextBtn = h('button', { class: 'btn primary', onclick: () => battle.callNextWave() }, '开始第 1 波');
  const speedBtn = h('button', { class: 'btn', onclick: () => cycleSpeed() }, '1×');
  const pauseBtn = h('button', { class: 'btn', onclick: () => togglePause() }, '⏸');
  const exitBtn = h('button', { class: 'btn ghost', onclick: () => exit() }, '✕');

  const windBtn = h('button', { class: 'btn ability', onclick: () => battle.castWind() || toast('借东风每关只能用一次') }, '🌬️ 借东风');
  const bottom = h(
    'div',
    { class: 'hud-bottom' },
    h('span', { class: 'terrain-badge' }, `${battle.terrain.name}：${battle.terrain.rule}`),
    battle.hasWind ? windBtn : null,
  );

  const el = h(
    'div',
    { class: 'screen battle' },
    h(
      'div',
      { class: 'hud-top' },
      h('b', { class: 'level-name' }, `${city.name}·${district.name}`),
      livesEl,
      coinsEl,
      waveEl,
      statusEl,
      h('span', { class: 'spacer' }),
      nextBtn,
      speedBtn,
      pauseBtn,
      exitBtn,
    ),
    stage,
    bottom,
  );

  // ------------------------------------------------------------ 画布与输入
  const ctx = canvas.getContext('2d')!;
  const renderer = new Renderer(ctx);
  const view = { selected: null as Tower | null, hoverCell: null as { col: number; row: number } | null, previewRange: 0 };
  let buildCell: { col: number; row: number } | null = null;

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform((rect.width * dpr) / WIDTH, 0, 0, (rect.height * dpr) / HEIGHT, 0, 0);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  const toCell = (e: PointerEvent | MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * WIDTH;
    const y = ((e.clientY - rect.top) / rect.height) * HEIGHT;
    return { col: Math.floor(x / TILE), row: Math.floor(y / TILE) };
  };

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || buildCell) return;
    view.hoverCell = toCell(e);
  });
  canvas.addEventListener('pointerleave', () => {
    if (!buildCell) view.hoverCell = null;
  });
  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    closePopup();
  });
  canvas.addEventListener('click', (e) => {
    if (ended) return;
    const { col, row } = toCell(e);
    const pickup = battle.pickupAt(col, row);
    if (pickup) return battle.collectPickup(pickup);
    const lm = battle.map.landmark;
    if (lm && lm.col === col && lm.row === row) {
      if (!battle.triggerLandmark()) toast('地标的力量每关只能借用一次');
      return;
    }
    const tower = battle.towerAt(col, row);
    if (tower) return openTower(tower);
    if (battle.canBuild(col, row)) return openBuild(col, row);
    closePopup();
  });

  // ------------------------------------------------------------ 弹出面板
  let refreshPopup: (() => void) | null = null;

  function placePopup(col: number) {
    popup.classList.remove('hidden', 'left', 'right');
    popup.classList.add(col >= 8 ? 'left' : 'right');
  }

  function closePopup() {
    popup.classList.add('hidden');
    clear(popup);
    view.selected = null;
    view.hoverCell = null;
    view.previewRange = 0;
    buildCell = null;
    refreshPopup = null;
  }

  function openBuild(col: number, row: number) {
    closePopup();
    buildCell = { col, row };
    view.hoverCell = { col, row };
    placePopup(col);
    const items = loadout.map((id) => {
      const def = TOWER_MAP[id];
      const btn = h(
        'button',
        {
          class: 'build-item',
          style: `--c:${def.color}`,
          onclick: () => {
            const t = battle.build(id, col, row);
            if (!t) return toast('铜钱不够');
            openTower(t);
          },
          onpointerenter: () => (view.previewRange = def.range * battle.terrain.towerRange),
        },
        h('span', { class: 'glyph' }, def.glyph),
        h('span', { class: 'build-name' }, def.name, h('small', null, def.role)),
        h('span', { class: 'cost' }, `💰${def.cost}`),
      );
      return { btn, def };
    });
    popup.append(h('h4', null, '建造'), ...items.map((i) => i.btn));
    view.previewRange = TOWER_MAP[loadout[0]].range * battle.terrain.towerRange;
    refreshPopup = () => {
      for (const { btn, def } of items) btn.classList.toggle('poor', battle.coins < def.cost);
    };
  }

  function openTower(t: Tower) {
    closePopup();
    view.selected = t;
    placePopup(t.col);
    const def = t.def;

    const title = h('h4', null);
    const stats = h('div', { class: 'tower-stats' });
    const upBtn = h('button', { class: 'btn primary small', onclick: () => battle.upgrade(t) || toast(t.level >= 3 ? '已满级' : '铜钱不够') });
    const sellBtn = h('button', {
      class: 'btn ghost small',
      onclick: () => {
        battle.sell(t);
        closePopup();
      },
    });
    const prioBtn = h('button', {
      class: 'btn small',
      onclick: () => {
        t.priority = PRIORITIES[(PRIORITIES.indexOf(t.priority) + 1) % PRIORITIES.length];
      },
    });

    const skillBtns = def.actives.map((a, i) => {
      const cdMask = h('span', { class: 'cd-mask' });
      const btn = h(
        'button',
        { class: 'skill-btn', title: `${a.desc}\n自动施法：${a.autoHint}\n右键或长按切换自动施法` },
        cdMask,
        h('b', null, a.name, h('small', null, ` Lv${skillLevel(a.id)}`)),
        h('small', null, `💧${a.mana} · ${a.cooldown}s`),
        h('span', { class: 'auto-tag' }, '自动'),
      );
      bindAltPress(
        btn,
        () => {
          t.auto[i] = !t.auto[i];
          toast(`${a.name}：${t.auto[i] ? '已开启自动施法' : '已关闭自动施法'}`);
        },
        () => castSkill(t, i),
      );
      return { btn, cdMask, a, i };
    });

    popup.append(
      title,
      stats,
      h('p', { class: 'passive' }, h('b', null, `被动·${def.passive.name}`), ` ${def.passive.desc}`),
      h('div', { class: 'skill-row' }, skillBtns.map((s) => s.btn)),
      h('p', { class: 'hint' }, '点击技能释放；右键或长按切换自动施法'),
      h('div', { class: 'tower-actions' }, upBtn, prioBtn, sellBtn),
    );

    refreshPopup = () => {
      if (!battle.towers.includes(t)) return closePopup();
      title.textContent = `${def.name} Lv${t.level}`;
      const isPhys = def.damageType === 'physical';
      const aspd = battle.attackSpeedMult(t);
      const status: string[] = [];
      if (t.weakened) status.push('被削弱');
      if (battle.isTowerSilenced(t)) status.push('沉默');
      if (battle.isTowerStunned(t)) status.push('眩晕');
      stats.textContent = '';
      stats.append(
        row(isPhys ? '攻击力' : '法术强度', Math.round(battle.power(t))),
        row('魔法值', `${Math.floor(t.mana)}/${Math.round(battle.maxMana(t))}`),
        row('攻击间隔', `${(def.interval / aspd).toFixed(2)}s`),
        row('射程', Math.round(battle.range(t))),
        row('输出', Math.round(t.damage)),
        row('净化', t.kills),
      );
      if (status.length) stats.append(row('状态', status.join('、'), 'warn'));
      upBtn.textContent = t.level >= 3 ? '已满级' : `升级 💰${upgradeCost(def, t.level + 1)}`;
      upBtn.toggleAttribute('disabled', t.level >= 3 || battle.coins < upgradeCost(def, t.level + 1));
      sellBtn.textContent = `出售 +${battle.sellValue(t)}`;
      prioBtn.textContent = `优先：${PRIORITY_LABEL[t.priority]}`;
      for (const s of skillBtns) {
        const cdTotal = battle.skillCooldown(s.a.id, s.a.cooldown);
        s.cdMask.style.height = `${(t.cds[s.i] / cdTotal) * 100}%`;
        s.btn.classList.toggle('auto', t.auto[s.i]);
        s.btn.classList.toggle('nomana', t.mana < s.a.mana);
      }
    };
  }

  function row(label: string, value: string | number, cls = '') {
    return h('div', { class: `stat-row ${cls}` }, h('span', null, label), h('b', null, String(value)));
  }

  function castSkill(t: Tower, i: number) {
    const r = battle.tryCast(t, i, true);
    if (r !== 'ok') toast(CAST_FAIL[r]);
  }

  // ------------------------------------------------------------ 控制
  const speeds = [1, 2, 3];
  function cycleSpeed() {
    battle.speed = speeds[(speeds.indexOf(battle.speed) + 1) % speeds.length];
    speedBtn.textContent = `${battle.speed}×`;
  }

  function togglePause(force?: boolean) {
    battle.paused = force ?? !battle.paused;
    pauseBtn.textContent = battle.paused ? '▶' : '⏸';
    stage.classList.toggle('paused', battle.paused);
  }

  function exit() {
    if (ended || window.confirm('放弃本关并返回地图？')) go(provinceScreen);
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key === ' ') {
      e.preventDefault();
      togglePause();
    } else if (e.key === 'Escape') closePopup();
    else if (e.key.toLowerCase() === 'q' && view.selected) castSkill(view.selected, 0);
    else if (e.key.toLowerCase() === 'w' && view.selected) castSkill(view.selected, 1);
    else if (e.key.toLowerCase() === 'n') battle.callNextWave();
  };
  window.addEventListener('keydown', onKey);
  const onVisibility = () => {
    if (document.hidden && !ended) togglePause(true);
  };
  document.addEventListener('visibilitychange', onVisibility);

  // ------------------------------------------------------------ HUD 与主循环
  let last = performance.now();
  let raf = 0;
  const hudCache: Record<string, string> = {};
  const setText = (el: HTMLElement, key: string, text: string) => {
    if (hudCache[key] !== text) {
      hudCache[key] = text;
      el.textContent = text;
    }
  };

  const frame = (now: number) => {
    const dt = (now - last) / 1000;
    last = now;
    battle.update(dt);
    renderer.draw(battle, view);

    setText(livesEl, 'lives', `❤️ ${battle.lives}`);
    setText(coinsEl, 'coins', `💰 ${battle.coins}`);
    setText(waveEl, 'wave', `🌊 ${Math.max(0, battle.waveIndex + 1)}/${battle.waves.length}`);
    const status: string[] = [];
    if (battle.heatUntil > battle.time) status.push('🔥热浪');
    if (battle.hasteAllUntil > battle.time) status.push('🍜过早');
    if (battle.night) status.push('🌙深夜');
    setText(statusEl, 'status', status.join(' '));

    const label = !battle.canCallWave
      ? '进行中'
      : battle.waveIndex < 0
        ? '开始第 1 波'
        : `下一波 ${Math.ceil(battle.countdown)}s`;
    setText(nextBtn, 'next', label);
    nextBtn.toggleAttribute('disabled', !battle.canCallWave);
    windBtn.toggleAttribute('disabled', battle.windUsed);

    refreshPopup?.();
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  // ------------------------------------------------------------ 结算
  function showResult(r: BattleResult) {
    closePopup();
    const rewards = applyRewards(district, r);
    rewards.achievements.forEach((id) => unlock(id));
    if (rewards.unlockedWind) toast('卧龙出山！习得全局技能"借东风"', 'egg');
    const boss = MONSTER_MAP[district.boss];
    const modal = h(
      'div',
      { class: 'modal' },
      h(
        'div',
        { class: 'modal-card' },
        h('h2', null, r.victory ? '守卫成功' : '防线失守'),
        r.victory ? h('div', { class: 'big-stars' }, stars(r.stars)) : h('p', null, `坚持到第 ${r.wave}/${r.totalWaves} 波`),
        h(
          'ul',
          { class: 'reward-list' },
          h('li', null, `剩余生命 ${r.lives}/${r.maxLives}，净化 ${r.kills} 只`),
          h('li', null, `🪙 金币 +${rewards.gold}`),
          rewards.fragments ? h('li', null, `💠 碎片 +${rewards.fragments}`) : null,
          rewards.firstClear ? h('li', { class: 'hl' }, '首次通关，奖励翻倍！') : null,
          rewards.repeatPenalty ? h('li', { class: 'muted' }, '重复挑战超过 3 次，奖励减少') : null,
          r.victory && boss.rank === 'boss' ? h('li', null, `${boss.emoji} ${boss.name}已被净化，回归山林`) : null,
        ),
        h(
          'div',
          { class: 'modal-actions' },
          h('button', { class: 'btn', onclick: () => go(() => prebattleScreen(district)) }, '再来一次'),
          h('button', { class: 'btn', onclick: () => go(workshopScreen) }, '塔防工坊'),
          h('button', { class: 'btn primary', onclick: () => go(provinceScreen) }, '返回地图'),
        ),
      ),
    );
    el.append(modal);
  }

  return {
    el,
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
