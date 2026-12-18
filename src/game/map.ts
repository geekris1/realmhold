import { createRng, type Rng } from '../core/rng';
import { TERRAINS } from '../data/terrain';
import type { DistrictDef } from '../data/types';

export const COLS = 16;
export const ROWS = 10;
export const TILE = 60;
export const WIDTH = COLS * TILE;
export const HEIGHT = ROWS * TILE;

export interface Vec {
  x: number;
  y: number;
}

export class Path {
  readonly cum: number[] = [0];
  readonly length: number;

  constructor(readonly points: Vec[]) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      this.cum.push(this.cum[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
    }
    this.length = this.cum[this.cum.length - 1];
  }

  at(dist: number): Vec {
    const d = Math.max(0, Math.min(this.length, dist));
    let i = 1;
    while (i < this.cum.length - 1 && this.cum[i] < d) i++;
    const a = this.points[i - 1];
    const b = this.points[i];
    const seg = this.cum[i] - this.cum[i - 1] || 1;
    const t = (d - this.cum[i - 1]) / seg;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }
}

export interface Cell {
  road: boolean;
  water: boolean;
  deco: string | null;
  landmark: boolean;
}

export interface GameMap {
  cells: Cell[][];
  road: Path;
  water: Path | null;
  air: Path;
  landmark: { col: number; row: number } | null;
}

type TilePt = [number, number];

function genTilePath(rng: Rng): TilePt[] {
  let c = 0;
  let r = rng.int(1, ROWS - 2);
  const pts: TilePt[] = [[c, r]];
  while (c < COLS - 1) {
    c = Math.min(COLS - 1, c + rng.int(2, 4));
    pts.push([c, r]);
    if (c >= COLS - 1) break;
    let nr = r;
    while (Math.abs(nr - r) < 2) nr = rng.int(1, ROWS - 2);
    r = nr;
    pts.push([c, r]);
  }
  return pts;
}

function walkTiles(pts: TilePt[], visit: (c: number, r: number) => void) {
  for (let i = 1; i < pts.length; i++) {
    const [c0, r0] = pts[i - 1];
    const [c1, r1] = pts[i];
    const dc = Math.sign(c1 - c0);
    const dr = Math.sign(r1 - r0);
    let c = c0;
    let r = r0;
    visit(c, r);
    while (c !== c1 || r !== r1) {
      c += dc;
      r += dr;
      visit(c, r);
    }
  }
}

const center = (c: number, r: number): Vec => ({ x: (c + 0.5) * TILE, y: (r + 0.5) * TILE });

function toPixelPath(pts: TilePt[]): Path {
  const first = pts[0];
  const last = pts[pts.length - 1];
  const px = [
    { x: -TILE, y: center(0, first[1]).y },
    ...pts.map(([c, r]) => center(c, r)),
    { x: WIDTH + TILE, y: center(0, last[1]).y },
  ];
  return new Path(px);
}

export function buildMap(district: DistrictDef): GameMap {
  const rng = createRng(district.seed);
  const terrain = TERRAINS[district.terrain];
  const cells: Cell[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ road: false, water: false, deco: null, landmark: false })),
  );

  const roadPts = genTilePath(rng);
  const roadSet = new Set<string>();
  walkTiles(roadPts, (c, r) => {
    cells[r][c].road = true;
    roadSet.add(`${c},${r}`);
  });

  let waterPts: TilePt[] | null = null;
  if (district.water) {
    let best: TilePt[] = [];
    let bestOverlap = Infinity;
    for (let attempt = 0; attempt < 30 && bestOverlap > 2; attempt++) {
      const cand = genTilePath(rng);
      let overlap = 0;
      walkTiles(cand, (c, r) => {
        if (roadSet.has(`${c},${r}`)) overlap++;
      });
      if (overlap < bestOverlap) {
        best = cand;
        bestOverlap = overlap;
      }
    }
    waterPts = best;
    walkTiles(waterPts, (c, r) => (cells[r][c].water = true));
  }

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = cells[r][c];
      if (!cell.road && !cell.water && rng.next() < terrain.decoRate) cell.deco = rng.pick(terrain.deco);
    }
  }

  let landmark: GameMap['landmark'] = null;
  if (district.landmark) {
    const mid = roadPts[Math.floor(roadPts.length / 2)];
    const candidates: TilePt[] = [];
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const c = mid[0] + dc;
        const r = mid[1] + dr;
        if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue;
        const cell = cells[r][c];
        if (!cell.road && !cell.water) candidates.push([c, r]);
      }
    }
    if (candidates.length) {
      const [c, r] = rng.pick(candidates);
      cells[r][c].deco = null;
      cells[r][c].landmark = true;
      landmark = { col: c, row: r };
    }
  }

  const road = toPixelPath(roadPts);
  const rp = road.points;
  const air = new Path([rp[0], ...rp.slice(1, -1).filter((_, i) => i % 2 === 1), rp[rp.length - 1]]);

  return { cells, road, water: waterPts ? toPixelPath(waterPts) : null, air, landmark };
}

export function isBuildable(map: GameMap, col: number, row: number) {
  if (col < 0 || row < 0 || col >= COLS || row >= ROWS) return false;
  const cell = map.cells[row][col];
  return !cell.road && !cell.water && !cell.deco && !cell.landmark;
}
