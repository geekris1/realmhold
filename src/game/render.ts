import type { Battle, Monster, Tower } from './battle';
import { COLS, HEIGHT, ROWS, TILE, WIDTH } from './map';

const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
const emojiCache = new Map<string, HTMLCanvasElement>();

function emojiSprite(emoji: string, size: number): HTMLCanvasElement {
  const key = `${emoji}|${size}`;
  let c = emojiCache.get(key);
  if (c) return c;
  c = document.createElement('canvas');
  const px = Math.ceil(size * 1.4 * 2);
  c.width = px;
  c.height = px;
  const ctx = c.getContext('2d')!;
  ctx.scale(2, 2);
  ctx.font = `${size}px ${EMOJI_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, px / 4, px / 4 + size * 0.06);
  emojiCache.set(key, c);
  return c;
}

function drawEmoji(ctx: CanvasRenderingContext2D, emoji: string, x: number, y: number, size: number, flip = false) {
  const s = emojiSprite(emoji, size);
  const w = s.width / 2;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(s, -w / 2, -w / 2, w, w);
  ctx.restore();
}

export interface RenderView {
  selected: Tower | null;
  hoverCell: { col: number; row: number } | null;
  previewRange: number;
}

export class Renderer {
  private bg: HTMLCanvasElement | null = null;
  private fireflies = Array.from({ length: 24 }, () => ({
    x: Math.random() * WIDTH,
    y: Math.random() * HEIGHT,
    p: Math.random() * Math.PI * 2,
  }));

  constructor(private ctx: CanvasRenderingContext2D) {}

  private buildBackground(b: Battle) {
    const c = document.createElement('canvas');
    c.width = WIDTH * 2;
    c.height = HEIGHT * 2;
    const ctx = c.getContext('2d')!;
    ctx.scale(2, 2);
    const terr = b.terrain;
    for (let r = 0; r < ROWS; r++) {
      for (let col = 0; col < COLS; col++) {
        ctx.fillStyle = (r + col) % 2 ? terr.ground : terr.groundAlt;
        ctx.fillRect(col * TILE, r * TILE, TILE, TILE);
      }
    }
    const cells = b.map.cells;
    for (let r = 0; r < ROWS; r++) {
      for (let col = 0; col < COLS; col++) {
        const cell = cells[r][col];
        const x = col * TILE;
        const y = r * TILE;
        if (cell.water) {
          ctx.fillStyle = '#3f7fa8';
          ctx.fillRect(x, y, TILE, TILE);
          ctx.strokeStyle = 'rgba(200,235,255,0.35)';
          ctx.lineWidth = 2;
          for (let k = 0; k < 2; k++) {
            ctx.beginPath();
            const yy = y + 18 + k * 22;
            ctx.moveTo(x + 8, yy);
            ctx.quadraticCurveTo(x + 20, yy - 6, x + 30, yy);
            ctx.quadraticCurveTo(x + 40, yy + 6, x + 52, yy);
            ctx.stroke();
          }
        }
        if (cell.road) {
          ctx.fillStyle = cell.water ? '#8a6a44' : terr.road;
          ctx.fillRect(x + (cell.water ? 6 : 0), y + (cell.water ? 6 : 0), TILE - (cell.water ? 12 : 0), TILE - (cell.water ? 12 : 0));
          ctx.fillStyle = 'rgba(0,0,0,0.06)';
          ctx.fillRect(x + 10, y + 10, 6, 6);
          ctx.fillRect(x + 38, y + 34, 5, 5);
        }
        if (!cell.road && !cell.water && !cell.deco && !cell.landmark) {
          ctx.strokeStyle = 'rgba(255,255,255,0.05)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 4.5, y + 4.5, TILE - 9, TILE - 9);
        }
        if (cell.deco) drawEmoji(ctx, cell.deco, x + TILE / 2, y + TILE / 2, 30);
      }
    }
    for (const path of [b.map.road, b.map.water]) {
      if (!path) continue;
      const start = path.points[1];
      const end = path.points[path.points.length - 2];
      drawEmoji(ctx, '🌀', start.x - TILE * 0.2, start.y, 26);
      drawEmoji(ctx, '🚩', end.x + TILE * 0.15, end.y, 28);
    }
    this.bg = c;
  }

  invalidate() {
    this.bg = null;
  }

  draw(b: Battle, view: RenderView) {
    const ctx = this.ctx;
    if (!this.bg) this.buildBackground(b);
    ctx.drawImage(this.bg!, 0, 0, WIDTH, HEIGHT);

    this.drawLandmark(b);
    this.drawPickups(b);
    this.drawHover(b, view);
    for (const t of b.towers) this.drawTower(b, t, t === view.selected);
    const sorted = [...b.monsters].sort((a, c) => a.y - c.y);
    for (const m of sorted) if (m.def.move !== 'flying') this.drawMonster(b, m);
    for (const m of sorted) if (m.def.move === 'flying') this.drawMonster(b, m);
    this.drawProjectiles(b);
    this.drawEffects(b);
    this.drawOverlays(b);
  }

  private drawLandmark(b: Battle) {
    const lm = b.map.landmark;
    if (!lm) return;
    const ctx = this.ctx;
    const x = (lm.col + 0.5) * TILE;
    const y = (lm.row + 0.5) * TILE;
    if (!b.landmarkUsed) {
      const pulse = 0.5 + 0.5 * Math.sin(b.time * 3);
      ctx.fillStyle = `rgba(255,220,120,${0.18 + pulse * 0.2})`;
      ctx.beginPath();
      ctx.arc(x, y, 28 + pulse * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = b.landmarkUsed ? 0.5 : 1;
    drawEmoji(ctx, b.district.landmark === 'yellowCrane' ? '🏯' : '🌊', x, y, 36);
    ctx.globalAlpha = 1;
  }

  private drawPickups(b: Battle) {
    const ctx = this.ctx;
    for (const p of b.pickups) {
      const x = (p.col + 0.5) * TILE;
      const y = (p.row + 0.5) * TILE;
      const left = (p.until - b.time) / 12;
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left);
      ctx.stroke();
      drawEmoji(ctx, '🍜', x, y + Math.sin(b.time * 5) * 3, 30);
    }
  }

  private drawHover(b: Battle, view: RenderView) {
    const ctx = this.ctx;
    if (view.selected) {
      this.rangeCircle(view.selected.x, view.selected.y, b.range(view.selected), 'rgba(255,230,150,0.12)', 'rgba(255,230,150,0.6)');
    }
    if (view.hoverCell) {
      const { col, row } = view.hoverCell;
      const ok = b.canBuild(col, row);
      ctx.fillStyle = ok ? 'rgba(255,255,255,0.15)' : 'rgba(255,80,80,0.15)';
      ctx.fillRect(col * TILE + 2, row * TILE + 2, TILE - 4, TILE - 4);
      if (ok && view.previewRange > 0) {
        this.rangeCircle((col + 0.5) * TILE, (row + 0.5) * TILE, view.previewRange, 'rgba(160,220,255,0.1)', 'rgba(160,220,255,0.5)');
      }
    }
  }

  private rangeCircle(x: number, y: number, r: number, fill: string, stroke: string) {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
  }

  private drawTower(b: Battle, t: Tower, selected: boolean) {
    const ctx = this.ctx;
    const { x, y } = t;
    const stunned = b.isTowerStunned(t);

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(x, y + 20, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    const size = 40 + t.level * 2;
    ctx.fillStyle = '#3a2c22';
    roundRect(ctx, x - size / 2 - 2, y - size / 2 - 2, size + 4, size + 4, 10);
    ctx.fill();
    ctx.fillStyle = t.def.color;
    roundRect(ctx, x - size / 2, y - size / 2 - t.recoil * 2, size, size, 9);
    ctx.fill();
    if (t.weakened) {
      ctx.fillStyle = 'rgba(160,30,60,0.35)';
      roundRect(ctx, x - size / 2, y - size / 2, size, size, 9);
      ctx.fill();
    }

    ctx.fillStyle = '#1e140e';
    ctx.font = 'bold 22px "Songti SC","STSong","Noto Serif SC",serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.def.glyph, x, y - t.recoil * 2 + 1);

    ctx.strokeStyle = '#1e140e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(t.aim) * 12, y + Math.sin(t.aim) * 12);
    ctx.lineTo(x + Math.cos(t.aim) * (size / 2 + 4), y + Math.sin(t.aim) * (size / 2 + 4));
    ctx.stroke();

    for (let i = 0; i < t.level; i++) {
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.arc(x - 8 + i * 8, y - size / 2 - 7, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    const max = b.maxMana(t);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(x - 20, y + size / 2 + 3, 40, 4);
    ctx.fillStyle = '#5fb4ff';
    ctx.fillRect(x - 20, y + size / 2 + 3, 40 * (t.mana / max), 4);

    if (t.auto[0] || t.auto[1]) {
      ctx.strokeStyle = 'rgba(255,215,106,0.8)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 6]);
      ctx.lineDashOffset = -b.time * 30;
      ctx.beginPath();
      ctx.arc(x, y, size / 2 + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
    }
    if (selected) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      roundRect(ctx, x - size / 2 - 4, y - size / 2 - 4, size + 8, size + 8, 12);
      ctx.stroke();
    }
    if (b.isTowerSilenced(t)) drawEmoji(ctx, '🔇', x + 16, y - 18, 16);
    if (stunned) drawEmoji(ctx, '💫', x, y - 26 + Math.sin(b.time * 8) * 2, 18);
    if (t.immuneUntil > b.time) {
      ctx.strokeStyle = 'rgba(143,240,200,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, size / 2 + 10, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  private drawMonster(b: Battle, m: Monster) {
    const ctx = this.ctx;
    const stealthy = m.def.skills.some((s) => s.id === 'stealth') && !m.revealed;
    const flying = m.def.move === 'flying';
    const bob = flying ? Math.sin(m.bob) * 4 - 10 : Math.abs(Math.sin(m.bob)) * -2;
    const size = m.def.size;
    const ahead = m.path.at(m.dist + 4);
    const flip = ahead.x > m.x;

    ctx.globalAlpha = stealthy ? 0.3 : 1;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(m.x, m.y + size * 0.7, size * 0.8, size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    const aura = ctx.createRadialGradient(m.x, m.y + bob, size * 0.3, m.x, m.y + bob, size * 1.3);
    aura.addColorStop(0, 'rgba(40,10,50,0.0)');
    aura.addColorStop(0.7, 'rgba(60,20,80,0.35)');
    aura.addColorStop(1, 'rgba(60,20,80,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(m.x, m.y + bob, size * 1.3, 0, Math.PI * 2);
    ctx.fill();

    if (m.def.rank !== 'minion') {
      ctx.strokeStyle = m.def.rank === 'boss' ? '#ff6a4a' : '#ffd76a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(m.x, m.y + bob, size + 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawEmoji(ctx, m.def.emoji, m.x, m.y + bob, size * 2, flip);
    if (m.hitFlash > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(m.x, m.y + bob, size, 0, Math.PI * 2);
      ctx.fill();
    }
    if (m.slowUntil > b.time) {
      ctx.strokeStyle = 'rgba(150,220,255,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(m.x, m.y + bob, size * 0.9, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (m.stunUntil > b.time) drawEmoji(ctx, '💫', m.x, m.y + bob - size - 6, 14);
    if (m.silenceUntil > b.time) drawEmoji(ctx, '📜', m.x + size, m.y + bob - size, 12);
    if (m.shield > 0) {
      ctx.strokeStyle = 'rgba(143,211,255,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(m.x, m.y + bob, size + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (m.def.rank === 'boss') drawEmoji(ctx, '👑', m.x, m.y + bob - size - 12, 16);
    if (m.heads > 0) {
      for (let i = 0; i < m.heads; i++) {
        const a = -Math.PI / 2 + ((i - (m.heads - 1) / 2) * Math.PI) / 10;
        ctx.fillStyle = '#ff8f6a';
        ctx.beginPath();
        ctx.arc(m.x + Math.cos(a) * (size + 14), m.y + bob + Math.sin(a) * (size + 14), 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const w = Math.max(28, size * 2);
    const hy = m.y + bob - size - (m.def.rank === 'boss' ? 26 : 10);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(m.x - w / 2, hy, w, 5);
    ctx.fillStyle = m.def.rank === 'boss' ? '#ff5a3a' : '#6ad06a';
    ctx.fillRect(m.x - w / 2, hy, w * Math.max(0, m.hp / m.maxHp), 5);
    if (m.shield > 0) {
      ctx.fillStyle = '#8fd3ff';
      ctx.fillRect(m.x - w / 2, hy - 3, w * Math.min(1, m.shield / m.maxHp), 2);
    }
    ctx.globalAlpha = 1;
  }

  private drawProjectiles(b: Battle) {
    const ctx = this.ctx;
    for (const p of b.projectiles) {
      switch (p.kind) {
        case 'arrow': {
          const a = Math.atan2(p.ty - p.y, p.tx - p.x);
          ctx.strokeStyle = p.crit ? '#ffb36a' : '#f3e2c0';
          ctx.lineWidth = p.crit ? 3 : 2;
          ctx.beginPath();
          ctx.moveTo(p.x - Math.cos(a) * 10, p.y - Math.sin(a) * 10);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          break;
        }
        case 'bolt': {
          ctx.strokeStyle = '#e0a070';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(p.x - p.dirX * 14, p.y - p.dirY * 14);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          break;
        }
        case 'rock':
        case 'boulder': {
          const left = Math.hypot(p.tx - p.x, p.ty - p.y);
          const prog = p.arcTotal ? 1 - left / p.arcTotal : 1;
          const h = Math.sin(prog * Math.PI) * (p.kind === 'boulder' ? 60 : 40);
          ctx.fillStyle = 'rgba(0,0,0,0.25)';
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, 6, 3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#9a8a74';
          ctx.beginPath();
          ctx.arc(p.x, p.y - h, p.kind === 'boulder' ? 11 : 6, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'orb':
        case 'ice': {
          const color = p.kind === 'ice' ? '#bfe9ff' : p.tower.def.id === 'bell' ? '#8ff0c8' : '#ffe07a';
          ctx.fillStyle = color;
          ctx.shadowColor = color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          break;
        }
      }
    }
  }

  private drawEffects(b: Battle) {
    const ctx = this.ctx;
    for (const e of b.effects) {
      const k = e.t / e.dur;
      switch (e.kind) {
        case 'text':
          ctx.globalAlpha = 1 - k;
          ctx.fillStyle = e.color;
          ctx.font = 'bold 14px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = 'rgba(0,0,0,0.6)';
          ctx.lineWidth = 3;
          ctx.strokeText(e.text!, e.x, e.y - k * 24);
          ctx.fillText(e.text!, e.x, e.y - k * 24);
          break;
        case 'ring':
          ctx.globalAlpha = 1 - k;
          ctx.strokeStyle = e.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.r * (0.6 + 0.4 * k), 0, Math.PI * 2);
          ctx.stroke();
          break;
        case 'bolt':
          ctx.globalAlpha = 1 - k;
          ctx.strokeStyle = e.color;
          ctx.lineWidth = 3;
          ctx.shadowColor = e.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          e.points!.forEach((p, i) => {
            const jx = i && i < e.points!.length ? (Math.random() - 0.5) * 6 : 0;
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x + jx, p.y + jx);
          });
          ctx.stroke();
          ctx.shadowBlur = 0;
          break;
        case 'rain':
          ctx.globalAlpha = 1 - k;
          ctx.strokeStyle = e.color;
          ctx.lineWidth = 2;
          for (let i = 0; i < 14; i++) {
            const ax = e.x + Math.cos(i * 2.4) * e.r * ((i % 5) / 5);
            const ay = e.y + Math.sin(i * 2.4) * e.r * ((i % 5) / 5);
            const fall = (1 - k) * 40;
            ctx.beginPath();
            ctx.moveTo(ax - 4, ay - fall - 14);
            ctx.lineTo(ax, ay - fall);
            ctx.stroke();
          }
          break;
        case 'purify':
          ctx.globalAlpha = 1 - k;
          drawEmoji(ctx, e.text!, e.x, e.y - k * 20, e.r * 2 * (1 - k * 0.3));
          drawEmoji(ctx, '✨', e.x + 10, e.y - 14 - k * 30, 16);
          break;
        case 'crane': {
          const pts = e.points!;
          const idx = Math.min(pts.length - 1, Math.floor(k * (pts.length - 1)));
          const p = pts[idx];
          const next = pts[Math.min(pts.length - 1, idx + 1)];
          const sub = k * (pts.length - 1) - idx;
          const x = p.x + (next.x - p.x) * sub;
          const y = p.y + (next.y - p.y) * sub - 40;
          ctx.globalAlpha = Math.min(1, (1 - k) * 4);
          drawEmoji(ctx, '🕊️', x, y, 48, next.x > p.x);
          ctx.fillStyle = 'rgba(255,243,196,0.25)';
          ctx.beginPath();
          ctx.arc(x, y + 40, 50, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'flood': {
          ctx.globalAlpha = 0.6 * (1 - k);
          ctx.strokeStyle = e.color;
          ctx.lineWidth = 30;
          ctx.lineCap = 'round';
          ctx.beginPath();
          e.points!.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
          ctx.stroke();
          ctx.lineCap = 'butt';
          break;
        }
        case 'wind': {
          ctx.globalAlpha = 0.7 * (1 - k);
          ctx.strokeStyle = e.color;
          ctx.lineWidth = 2;
          for (let i = 0; i < 20; i++) {
            const y = (i * 53) % HEIGHT;
            const x = WIDTH - ((k * WIDTH * 1.5 + i * 97) % (WIDTH + 200));
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 80, y - 6);
            ctx.stroke();
          }
          break;
        }
        default:
          break;
      }
      ctx.globalAlpha = 1;
    }
  }

  private drawOverlays(b: Battle) {
    const ctx = this.ctx;
    if (b.heatUntil > b.time) {
      ctx.fillStyle = 'rgba(255,120,40,0.12)';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
    if (b.hasteAllUntil > b.time) {
      ctx.fillStyle = 'rgba(255,215,106,0.07)';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
    if (b.night) {
      ctx.fillStyle = 'rgba(10,20,60,0.28)';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      for (const f of this.fireflies) {
        const a = 0.4 + 0.6 * Math.abs(Math.sin(b.time * 1.5 + f.p));
        ctx.fillStyle = `rgba(220,255,140,${a})`;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(b.time + f.p) * 12, f.y + Math.cos(b.time * 0.7 + f.p) * 10, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
