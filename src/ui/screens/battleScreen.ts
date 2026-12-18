import { art } from '../../art';
import { recordSeen, skillLevel } from '../../core/save';
import { MONSTER_MAP } from '../../data/monsters';
import { HUBEI_CITIES } from '../../data/regions';
import { MAX_TOWER_LEVEL, TOWER_MAP } from '../../data/towers';
import type { DistrictDef } from '../../data/types';
import { Battle, PRIORITY_LABEL, type BattleResult, type Priority, type Tower } from '../../game/battle';
import { HEIGHT, TILE, WIDTH } from '../../game/map';
import { Renderer } from '../../game/render';
import { applyRewards } from '../../game/rewards';
import { go, stars, type Screen } from '../app';
import { bindAltPress, h } from '../dom';
import { toast, unlock } from '../toast';
import { prebattleScreen } from './prebattle';
import { cityScreen } from './province';
import { workshopScreen } from './workshop';
import './battle.css';

const PRIORITIES: Priority[] = ['first', 'strong', 'boss'];
const CAST_FAIL: Record<string, string> = {
  cd: '技能冷却中',
  mana: '魔法值不足',
  silenced: '塔被沉默或眩晕了',
  target: '范围内没有合适的目标',
};

function setText(el: HTMLElement, value: string | number) {
  const text = String(value);
  if (el.textContent !== text) el.textContent = text;
}

export function battleScreen(district: DistrictDef, loadout: string[]): Screen {
  const city = HUBEI_CITIES.find((c) => c.id === district.cityId)!;
  const returnToMap = () => go(() => cityScreen(district.cityId));
  let ended = false;
  let resultTimer = 0;

  const battle = new Battle(district, loadout, {
    toast: (msg, kind) => toast(msg, kind),
    achievement: (id) => unlock(id),
    seen: (id) => recordSeen(id),
    end: (r) => {
      ended = true;
      shell.inert = true;
      resultTimer = window.setTimeout(() => showResult(r), 900);
    },
  });
  if (import.meta.env.DEV) (window as unknown as { __battle: Battle }).__battle = battle;
  if (battle.night) {
    toast('夜深了，萤火虫出来了，怪物也犯困了', 'egg');
    unlock('night_owl');
  }

  const canvas = h('canvas', { class: 'stage-canvas', 'aria-label': `${district.name}战场，点空地建塔，点塔查看技能` });
  const marker = h('span', { class: 'plot-marker', 'aria-hidden': 'true' });
  const stage = h('div', { class: 'stage' }, canvas, marker);
  const panel = h('aside', { class: 'battle-panel', 'aria-label': '防御塔详情', hidden: true });
  const livesEl = h('b');
  const coinsEl = h('b');
  const waveEl = h('b');
  const statusEl = h('span', { class: 'field-status' });
  const seconds = h('b');
  const opening = h('span', { class: 'opening-timer', role: 'timer' }, art('flag', 23), '首波倒计时', seconds);
  const nextLabel = h('span');
  const nextBtn = h('button', { class: 'btn primary call-wave', title: '召唤下一波 (N)', onclick: () => battle.callNextWave() }, art('flag', 21), nextLabel);
  const speedBtn = h('button', { class: 'btn speed', title: '切换速度', onclick: cycleSpeed }, '1倍');
  const pauseBtn = h('button', { class: 'btn pause', title: '暂停 (空格)', 'aria-label': '暂停', onclick: () => togglePause() }, art('pause', 22));
  const exitBtn = h('button', { class: 'btn exit', title: '返回地图', 'aria-label': '返回地图', onclick: exit }, art('map', 23));
  const windBtn = h('button', {
    class: 'btn ability', title: '击退并减速所有敌人，每关一次',
    onclick: () => battle.castWind() || toast(battle.windUsed ? '借东风每关只能用一次' : '开战后可借东风'),
  }, art('wind', 26), '借东风');
  const landmarkBtn = district.landmark && battle.map.landmark ? h('button', {
    class: 'btn ability', title: '借用地标力量，每关一次', onclick: useLandmark,
  }, art(district.landmark, 26), district.landmark === 'yellowCrane' ? '黄鹤楼' : '三峡大坝') : null;

  const shell = h(
    'div', { class: 'battle-shell' },
    h(
      'header', { class: 'battle-hud' },
      h('h1', null, h('span', null, `${city.name} `), district.name),
      h('div', { class: 'battle-counts' },
        h('span', { title: '剩余生命' }, art('heart', 23), livesEl),
        h('span', { title: '可用铜钱' }, art('coin', 23), coinsEl),
        h('span', { title: '当前波次' }, art('wave', 23), waveEl),
      ),
      h('div', { class: 'battle-controls' }, opening, nextBtn, speedBtn, pauseBtn, exitBtn),
    ),
    h('div', { class: 'battle-field' }, stage, panel),
    h('footer', { class: 'battle-footer' },
      h('div', { class: 'terrain' }, h('b', null, battle.terrain.name), h('span', null, battle.terrain.rule)),
      statusEl, landmarkBtn, battle.hasWind ? windBtn : null,
    ),
  );
  const el = h('div', { class: 'screen battle' }, shell);

  function useLandmark() {
    if (!battle.triggerLandmark()) toast('地标的力量每关只能借用一次');
  }

  // ------------------------------------------------------------ 画布与输入
  const ctx = canvas.getContext('2d')!;
  const renderer = new Renderer(ctx);
  const view = { selected: null as Tower | null, hoverCell: null as { col: number; row: number } | null, previewRange: 0 };
  let buildCell: { col: number; row: number } | null = null;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
    positionWheel();
    renderer.draw(battle, view);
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
  shell.addEventListener('contextmenu', (e) => {
    if (e.defaultPrevented) return; // 技能的右键由 bindAltPress 处理。
    e.preventDefault();
    clearSelection();
  });
  canvas.addEventListener('click', (e) => {
    if (ended) return;
    const { col, row } = toCell(e);
    if (buildCell?.col === col && buildCell.row === row) return clearSelection();
    const pickup = battle.pickupAt(col, row);
    if (pickup) return battle.collectPickup(pickup);
    const lm = battle.map.landmark;
    if (lm && lm.col === col && lm.row === row) return useLandmark();
    const tower = battle.towerAt(col, row);
    if (tower) return openTower(tower);
    if (battle.canBuild(col, row)) return openBuild(col, row);
    clearSelection();
  });

  // 轮盘复用本局编队，切换地块时只需更新锚点。
  const cancelBtn = h('button', {
    class: 'cancel-build', 'aria-label': '取消建造', title: '取消建造 (Esc)', onclick: clearSelection,
  }, art('close', 26));
  const items = loadout.map((id, index) => {
    const def = TOWER_MAP[id];
    const angle = index * 2 * Math.PI / loadout.length - Math.PI / 2;
    const preview = () => {
      if (buildCell) view.previewRange = def.range * battle.terrain.towerRange;
    };
    const resetPreview = () => { view.previewRange = 0; };
    const btn = h(
      'button', {
        class: 'build-item', title: `${def.name} · ${def.role}\n${def.desc}`,
        'aria-label': `建造${def.name}，${def.cost}铜钱`,
        style: `left:${50 + 33 * Math.cos(angle)}%;top:${50 + 33 * Math.sin(angle)}%`,
        onpointerenter: preview, onfocus: preview, onpointerleave: resetPreview, onblur: resetPreview,
        onclick: () => {
          if (!buildCell || ended) return;
          const { col, row } = buildCell;
          if (!battle.canBuild(col, row)) return clearSelection();
          const t = battle.build(id, col, row);
          if (!t) return toast(`还差 ${def.cost - battle.coins} 铜钱`);
          openTower(t);
        },
      },
      art(id, 52),
      h('span', { class: 'build-name' }, def.name),
      h('span', { class: 'cost' }, art('coin', 15), def.cost),
    );
    return { btn, def };
  });
  const wheel = h('div', { class: 'build-wheel', role: 'group', 'aria-label': '选择防御塔', hidden: true },
    items.map(({ btn }) => btn), cancelBtn);
  stage.append(wheel);
  let refreshPanel: (() => void) | null = null;

  function positionWheel() {
    if (!buildCell) return;
    const { clientWidth: w, clientHeight: h } = stage;
    const cell = w * TILE / WIDTH;
    const x = (buildCell.col + .5) * cell;
    const y = (buildCell.row + .5) * h * TILE / HEIGHT;
    let diameter = Math.min(272, h - 12);
    let cx = x;
    // 靠边时将整个轮盘放在地块内侧，原格留空，避免再次点击误建塔。
    if (Math.min(x, w - x, y, h - y) < diameter / 2 + 6) {
      const gap = cell / 2 + 6;
      diameter = Math.min(diameter, Math.max(x, w - x) - gap - 6);
      cx += (x < w / 2 ? 1 : -1) * (diameter / 2 + gap);
    }
    const inset = diameter / 2 + 6;
    wheel.style.width = `${diameter}px`;
    wheel.style.left = `${cx}px`;
    wheel.style.top = `${Math.max(inset, Math.min(y, h - inset))}px`;
  }

  function updateBuild() {
    if (!buildCell) return;
    if (!battle.canBuild(buildCell.col, buildCell.row)) return clearSelection();
    for (const { btn, def } of items) {
      btn.classList.toggle('poor', battle.coins < def.cost);
    }
  }

  function clearSelection() {
    buildCell = null;
    wheel.hidden = marker.hidden = panel.hidden = true;
    view.selected = view.hoverCell = null;
    view.previewRange = 0;
    refreshPanel = null;
  }

  function openBuild(col: number, row: number) {
    clearSelection();
    buildCell = view.hoverCell = { col, row };
    marker.style.left = `${(col * TILE / WIDTH) * 100}%`;
    marker.style.top = `${(row * TILE / HEIGHT) * 100}%`;
    wheel.hidden = marker.hidden = false;
    positionWheel();
    refreshPanel = updateBuild;
    refreshPanel();
  }

  function openTower(t: Tower) {
    clearSelection();
    panel.hidden = false;
    panel.classList.toggle('left', t.x > WIDTH / 2);
    view.selected = t;
    const { def } = t;
    const level = h('small');
    const head = h('div', { class: 'panel-head' }, art(def.id, 40),
      h('h2', null, def.name, level),
      h('button', { class: 'btn small', 'aria-label': '关闭塔详情', onclick: clearSelection }, art('close', 18)),
    );
    const stats = h('div', { class: 'tower-stats' });
    function stat(label: string) {
      const value = h('b');
      stats.append(h('span', null, label, value));
      return value;
    }
    const powerName = def.damageType === 'physical' ? '攻击力' : '法术强度';
    const power = stat(powerName);
    const mana = stat('魔法值');
    const interval = stat('攻击间隔');
    const range = stat('射程');
    const damage = stat('输出');
    const kills = stat('净化');
    const status = h('b', { class: 'tower-status' });
    const upLabel = h('span');
    const price = h('b');
    const upCost = h('span', { class: 'upgrade-cost' }, art('coin', 22), price);
    const gains = h('div', { class: 'upgrade-gains' });
    const shortage = h('small', { class: 'upgrade-shortage' });
    const sellLabel = h('span');
    const prioLabel = h('span');
    const upBtn = h('button', {
      class: 'btn primary tower-upgrade',
      onclick: () => {
        if (battle.upgrade(t)) refreshHud();
      },
    }, art('upgrade', 23), upLabel, upCost);
    const sellBtn = h('button', {
      class: 'btn ghost small',
      onclick: () => {
        battle.sell(t);
        clearSelection();
      },
    }, art('sell', 18), sellLabel);
    const prioBtn = h('button', {
      class: 'btn small priority', title: '切换优先攻击目标',
      onclick: () => {
        t.priority = PRIORITIES[(PRIORITIES.indexOf(t.priority) + 1) % PRIORITIES.length];
        refreshPanel?.();
      },
    }, art('target', 18), prioLabel);

    const skills = def.actives.map((a, i) => {
      const total = battle.skillCooldown(a.id, a.cooldown);
      const cooldown = h('small', { class: 'cooldown' });
      const cast = h('button', {
        class: 'skill-btn', title: `${a.desc}\n自动施法：${a.autoHint}\n右键或长按切换自动施法`,
      },
      h('span', { class: 'skill-art' }, art(a.id, 39), cooldown),
      h('span', null, h('b', null, a.name, h('small', null, ` ${skillLevel(a.id)}级`)),
        h('small', { class: 'skill-cost' }, art('mana', 15), `${a.mana} / ${+total.toFixed(1)}秒`)),
      h('kbd', null, i === 0 ? 'Q' : 'W'));
      const toggle = () => {
        t.auto[i] = !t.auto[i];
        auto.setAttribute('aria-pressed', String(t.auto[i]));
        toast(`${a.name}：${t.auto[i] ? '已开启自动施法' : '已关闭自动施法'}`);
      };
      const auto = h('button', {
        class: 'auto-cast', title: a.autoHint, 'aria-label': `${a.name}自动施法`,
        'aria-pressed': String(t.auto[i]), onclick: toggle,
      }, '自动');
      bindAltPress(cast, toggle, () => castSkill(t, i));
      const row = h('div', { class: 'skill-row' }, cast, auto);
      return { row, cast, cooldown, a, i };
    });

    panel.replaceChildren(head, h('div', { class: 'panel-body tower-detail' },
      h('div', { class: 'upgrade-block' }, upBtn, shortage, gains),
      stats, status,
      h('div', { class: 'tower-actions' }, prioBtn, sellBtn),
      ...skills.map((s) => s.row),
      h('p', { class: 'passive' }, art(def.passive.id, 32),
        h('span', null, h('b', null, `被动：${def.passive.name} `), def.passive.desc)),
      h('details', { class: 'skill-help' }, h('summary', null, '技能说明'),
        ...def.actives.map((a) => h('p', null, h('b', null, `${a.name} `), a.desc, ` 自动：${a.autoHint}。`)),
        h('p', null, '点技能释放，右键或长按也可切换自动施法。')),
    ));

    refreshPanel = () => {
      if (!battle.towers.includes(t)) return clearSelection();
      const currentPower = Math.round(battle.power(t));
      const currentMana = Math.round(battle.maxMana(t));
      const currentRange = Math.round(battle.range(t));
      setText(level, `${t.level}/${MAX_TOWER_LEVEL} 级`);
      setText(power, currentPower);
      setText(mana, `${Math.floor(t.mana)}/${currentMana}`);
      setText(interval, `${(def.interval / battle.attackSpeedMult(t)).toFixed(2)}秒`);
      setText(range, currentRange);
      setText(damage, Math.round(t.damage));
      setText(kills, t.kills);
      setText(status, [t.weakened && '被削弱', battle.isTowerSilenced(t) && '沉默', battle.isTowerStunned(t) && '眩晕'].filter(Boolean).join('、'));
      const cost = battle.nextUpgradeCost(t);
      const next = t.level + 1;
      upBtn.disabled = cost === null || battle.coins < cost;
      upCost.hidden = gains.hidden = cost === null;
      setText(upLabel, cost === null ? '已满级' : `升级至 ${next} 级`);
      setText(shortage, cost !== null && battle.coins < cost ? `还差 ${cost - battle.coins} 铜钱` : '');
      if (cost !== null) {
        setText(price, cost);
        const powerGain = Math.round(battle.power(t, next)) - currentPower;
        const rangeGain = Math.round(battle.range(t, next)) - currentRange;
        const manaGain = Math.round(battle.maxMana(t, next)) - currentMana;
        setText(gains, `${powerName} +${powerGain}　射程 +${rangeGain}　魔法上限 +${manaGain}`);
      }
      setText(sellLabel, `出售 +${battle.sellValue(t)}`);
      setText(prioLabel, `优先攻击：${PRIORITY_LABEL[t.priority]}`);
      for (const { cast, cooldown, a, i } of skills) {
        setText(cooldown, t.cds[i] > 0 ? `${Math.ceil(t.cds[i])}秒` : '');
        cast.classList.toggle('nomana', t.mana < a.mana);
      }
    };
    refreshPanel();
  }

  function castSkill(t: Tower, i: number) {
    const r = battle.tryCast(t, i, true);
    if (r !== 'ok') toast(CAST_FAIL[r]);
  }

  // ------------------------------------------------------------ 控制
  const speeds = [1, 2, 3];
  function cycleSpeed() {
    battle.speed = speeds[(speeds.indexOf(battle.speed) + 1) % speeds.length];
    speedBtn.textContent = `${battle.speed}倍`;
  }

  function togglePause(force?: boolean) {
    battle.paused = force ?? !battle.paused;
    last = performance.now();
    const label = battle.paused ? '继续' : '暂停';
    pauseBtn.title = `${label} (空格)`;
    pauseBtn.setAttribute('aria-label', label);
    pauseBtn.replaceChildren(art(battle.paused ? 'play' : 'pause', 22));
    shell.classList.toggle('paused', battle.paused);
    refreshHud();
  }

  function exit() {
    if (!ended && window.confirm('放弃本关并返回地图？已消耗的体力不会返还。')) returnToMap();
  }

  const onKey = (e: KeyboardEvent) => {
    if (ended || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (e.key === ' ') {
      e.preventDefault();
      togglePause();
    } else if (e.key === 'Escape') clearSelection();
    else if (e.key.toLowerCase() === 'q' && view.selected) castSkill(view.selected, 0);
    else if (e.key.toLowerCase() === 'w' && view.selected) castSkill(view.selected, 1);
    else if (e.key.toLowerCase() === 'n' && battle.waveIndex >= 0) battle.callNextWave();
  };
  window.addEventListener('keydown', onKey);
  const onVisibility = () => {
    if (document.hidden && !ended) togglePause(true);
  };
  document.addEventListener('visibilitychange', onVisibility);

  // ------------------------------------------------------------ HUD 与主循环
  let last = performance.now();
  let lastHud = 0;
  let raf = 0;

  function refreshHud() {
    setText(livesEl, battle.lives);
    setText(coinsEl, battle.coins);
    setText(waveEl, `${battle.waveIndex + 1}/${battle.waves.length}`);
    const status: string[] = [];
    if (battle.paused) status.push('已暂停');
    if (battle.heatUntil > battle.time) status.push('热浪');
    if (battle.hasteAllUntil > battle.time) status.push('过早');
    if (battle.night) status.push('深夜');
    setText(statusEl, status.join(' '));

    const preparing = battle.waveIndex < 0;
    opening.hidden = !preparing;
    nextBtn.hidden = preparing;
    if (preparing) setText(seconds, `${Math.ceil(battle.countdown)}秒`);
    else setText(nextLabel, battle.canCallWave ? `下一波 ${Math.ceil(battle.countdown)}秒` : '进行中');
    nextBtn.toggleAttribute('disabled', !battle.canCallWave);
    windBtn.toggleAttribute('disabled', battle.windUsed);
    landmarkBtn?.toggleAttribute('disabled', battle.landmarkUsed);
    refreshPanel?.();
  }

  const frame = (now: number) => {
    const dt = (now - last) / 1000;
    last = now;
    battle.update(dt);
    // 画布保持原帧率，文字和按钮状态限频；暂停时仍可布防。
    const hudDue = now - lastHud >= 80 || ended;
    if (!battle.paused || hudDue) renderer.draw(battle, view);
    if (hudDue) {
      refreshHud();
      lastHud = now;
    }
    if (!ended) raf = requestAnimationFrame(frame);
  };
  clearSelection();
  refreshHud();
  raf = requestAnimationFrame(frame);

  // ------------------------------------------------------------ 结算
  function showResult(r: BattleResult) {
    const rewards = applyRewards(district, r);
    rewards.achievements.forEach((id) => unlock(id));
    if (rewards.unlockedWind) toast('卧龙出山！习得全局技能"借东风"', 'egg');
    const boss = MONSTER_MAP[district.boss];
    const back = h('button', { class: 'btn primary', onclick: returnToMap }, art('map', 22), '返回地图');
    const title = r.victory ? '守卫成功' : '防线失守';
    const modal = h('div', { class: 'battle-result', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('section', { class: 'result-sheet' },
        h('div', { class: 'result-heading' },
          art(r.victory ? 'trophy' : 'shield', 64),
          h('h2', null, title),
          r.victory ? stars(r.stars) : h('p', null, `坚持到第 ${r.wave}/${r.totalWaves} 波`)),
        h('div', { class: 'result-report' },
          h('b', null, `${city.name} ${district.name}`),
          h('p', null, `剩余生命 ${r.lives}/${r.maxLives}，净化 ${r.kills} 只`),
          r.victory && boss.rank === 'boss' && !battle.leakStats[boss.id] ? h('p', null, art(boss.id, 34), `${boss.name}已被净化，回归山林`) : null,
          h('div', { class: 'result-loot' },
            h('b', null, art('coin', 29), `金币 +${rewards.gold}`),
            rewards.fragments ? h('b', null, art('gem', 29), `碎片 +${rewards.fragments}`) : null),
          rewards.firstClear ? h('b', { class: 'first-clear' }, '首次通关，奖励翻倍！') : null,
          rewards.reducedFragments ? h('p', { class: 'muted' }, '第 4 次起，碎片减少，金币照常获得。') : null,
          !r.victory ? h('p', { class: 'muted' }, '去工坊强化常用塔。重打已通关的关卡也能赚金币。') : null,
          rewards.unlockedWind ? h('p', null, art('wind', 26), '已习得借东风') : null,
        ),
        h('div', { class: 'result-actions' },
          h('button', { class: 'btn', onclick: () => go(() => prebattleScreen(district)) }, '再来一次'),
          h('button', { class: 'btn', onclick: () => go(workshopScreen) }, '塔防工坊'),
          back),
      ));
    el.append(modal);
    back.focus({ preventScroll: true });
  }

  return {
    el,
    dispose: () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resultTimer);
      ro.disconnect();
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
