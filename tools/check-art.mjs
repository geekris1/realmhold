// Run with `node tools/check-art.mjs` after changing the game data or illustrations.
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
});

try {
  const load = (path) => server.ssrLoadModule(`/src/${path}`);
  const [
    { MONSTERS, SKILL_LABEL }, { TOWERS }, { TERRAINS },
    { PROVINCES, HUBEI_CITIES, HUBEI_DISTRICTS },
    { default: china }, { default: hubei },
    { animals }, { defenses }, { field }, { icons },
  ] = await Promise.all([
    'data/monsters.ts', 'data/towers.ts', 'data/terrain.ts', 'data/regions.ts',
    'data/chinaMap.json', 'data/hubeiMap.json',
    'art/animals.ts', 'art/defenses.ts', 'art/field.ts', 'art/icons.ts',
  ].map(load));

  const entries = [animals, defenses, field, icons].flatMap(Object.entries);
  const assets = new Map(entries);
  assert.equal(assets.size, entries.length, '不同图组不能占用同一 ID');
  const required = [
    ...MONSTERS.map((m) => m.id),
    ...Object.keys(SKILL_LABEL).map((id) => `trait-${id}`),
    ...TOWERS.flatMap((t) => [t.id, t.passive.id, ...t.actives.map((a) => a.id)]),
    ...Object.values(TERRAINS).flatMap((t) => t.deco),
    ...HUBEI_DISTRICTS.map((d) => d.landmark).filter(Boolean),
    'wind',
  ];
  assert.deepEqual(required.filter((id) => !assets.has(id)), [], '缺少美术资源');
  for (const [id, svg] of assets) {
    assert.match(svg, /<(path|circle|rect|ellipse|polygon)\b/, id);
    assert.doesNotMatch(svg, /undefined|NaN|<text|<image|\p{Extended_Pictographic}/u, id);
  }
  for (const [items, map] of [[PROVINCES, china], [HUBEI_CITIES, hubei]]) {
    for (const { name } of items) {
      assert.equal(map.regions.filter((p) => p.name === name && p.path).length, 1, name);
    }
  }
  console.log(`已核对 ${assets.size} 项插图、${PROVINCES.length} 个省级区域和 ${HUBEI_CITIES.length} 个关卡区域。`);
} finally {
  await server.close();
}
