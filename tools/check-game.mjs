// node tools/check-game.mjs：不读写玩家存档，固定白天和战斗随机数。
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
});
const random = Math.random;
const getHours = Date.prototype.getHours;
const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
const key = 'realmhold.save.v1';
const data = new Map([[key, JSON.stringify({ version: 1, gold: 123 })]]);
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k) => data.get(k),
    setItem: (k, value) => data.set(k, value),
    removeItem: (k) => data.delete(k),
  },
});

try {
  const load = (path) => server.ssrLoadModule(`/src/${path}.ts`);
  const { save, resetSave, staminaStatus, spendBattleStamina, powerCost, manaCost } = await load('core/save');
  const { HUBEI_DISTRICTS, DISTRICT_MAP } = await load('data/regions');
  const { STARTER_TOWERS } = await load('data/towers');
  const { applyRewards, clearGold } = await load('game/rewards');
  const { buildWaves } = await load('game/waves');
  const { createRng } = await load('core/rng');
  const { simulate } = await load('dev/balance');

  const start = Date.now();
  const minute = 60_000;
  assert.equal(save.gold, 123);
  assert.equal(staminaStatus(start).points, 50);
  for (let i = 0; i < 10; i++) assert.ok(spendBattleStamina(start + i * minute));
  assert.equal(JSON.parse(data.get(key)).stamina, 0);
  assert.equal(spendBattleStamina(start + 30 * minute - 1), false);
  assert.equal(staminaStatus(start + 30 * minute).points, 5);
  assert.ok(spendBattleStamina(start + 75 * minute));
  assert.deepEqual(staminaStatus(start + 75 * minute), { points: 5, remainingMs: 15 * minute });
  assert.equal(staminaStatus(start + 90 * minute).points, 10);
  const later = start + 24 * 60 * minute;
  assert.equal(staminaStatus(later).points, 50);
  assert.ok(spendBattleStamina(later));
  assert.deepEqual(staminaStatus(later), { points: 45, remainingMs: 30 * minute });

  resetSave();
  const first = DISTRICT_MAP.hongshan;
  const win = { victory: true, stars: 3 };
  const gold = clearGold(first, 3);
  assert.equal(applyRewards(first, win).gold, gold * 2);
  for (let i = 0; i < 5; i++) assert.equal(applyRewards(first, win).gold, gold);
  const loss = (wave) => applyRewards(first, { victory: false, wave, totalWaves: first.waves }).gold;
  assert.ok(loss(2) < loss(first.waves) && loss(first.waves) < clearGold(first, 1));
  assert.equal(save.progress.hongshan.clears, 6);

  resetSave();
  Date.prototype.getHours = () => 12;
  const play = (d, level) => {
    Math.random = createRng(141).next;
    return simulate(d, STARTER_TOWERS, level);
  };
  assert.ok(play(first, 0).lives > play(DISTRICT_MAP.xiling, 0).lives);
  assert.ok(!play(DISTRICT_MAP.wuchang, 0).victory);

  // 只用此前关卡的一星首通收入，同步强化基础三塔的威力与法力。
  let budget = 0;
  let level = 0;
  const targetByDifficulty = [0, 0, 0, 1, 2, 2, 3, 3, 5];
  for (const d of HUBEI_DISTRICTS) {
    const waves = buildWaves(d, null);
    assert.equal(waves.length, d.waves);
    assert.equal(waves.at(-1).entries.at(-1).monsterId, d.boss);
    assert.deepEqual(waves, buildWaves(d, null));
    while (level < targetByDifficulty[d.difficulty]) {
      budget -= (powerCost(level) + manaCost(level)) * STARTER_TOWERS.length;
      assert.ok(budget >= 0, `${d.name} 强化预算不足`);
      level++;
    }
    const result = play(d, level);
    assert.ok(result.victory, `${d.name} 第 ${result.wave} 波失守`);
    budget += clearGold(d, 1) * 2;
    console.log(`${d.name}：${waves.length} 波，${waves.flatMap(w => w.entries).length} 只，强化 ${level} 级，剩余 ${result.lives} 生命`);
  }
  assert.equal(staminaStatus().points, 50, '开发模拟不消耗体力');
} finally {
  Math.random = random;
  Date.prototype.getHours = getHours;
  if (storage) Object.defineProperty(globalThis, 'localStorage', storage);
  else delete globalThis.localStorage;
  await server.close();
}
