import { art } from '../art';
import china from '../data/chinaMap.json';
import hubei from '../data/hubeiMap.json';
import { h } from './dom';
import './map.css';

export function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  return el;
}

// Offset labels for small administrative areas so they have an independent tap target.
const callouts: Record<string, number[]> = {
  北京市: [685, 223], 天津市: [761, 294], 上海市: [834, 436],
  香港特别行政区: [719, 620], 澳门特别行政区: [664, 657],
  鄂州市: [971, 480], 孝感市: [737, 276], 潜江市: [503, 405],
};
const labels: Record<string, number[]> = {
  内蒙古自治区: [608, 216], 河北省: [676, 311], 山西省: [626, 313],
  甘肃省: [439, 257], 宁夏回族自治区: [533, 304], 安徽省: [706, 433],
  广东省: [648, 569], 湖北省: [626, 438], 河南省: [653, 368],
  江苏省: [751, 390], 江西省: [676, 515], 台湾省: [781, 568],
  荆州市: [529, 532], 神农架林区: [264, 267], 宜昌市: [355, 405],
  武汉市: [762, 405], 黄冈市: [903, 365], 仙桃市: [647, 465],
};
const colors = ['#a2ce83', '#89c58b', '#c5dc87', '#97ce9c', '#b8d691', '#84c3a0'];
type Region = { label: string; short?: string; icon?: string; active?: boolean; detail?: string; click: () => void };

function relief(national: boolean) {
  const layer = svg('g', { 'pointer-events': 'none', 'aria-hidden': 'true', opacity: .74 });
  const details: [string, number, number, number][] = national ? [
    ['peak', 158, 174, 51], ['peak', 196, 165, 69], ['peak', 234, 192, 39],
    ['peak', 140, 369, 70], ['peak', 194, 388, 47], ['peak', 265, 451, 55],
    ['peak', 322, 305, 56], ['peak', 362, 314, 38],
    ['fir', 803, 106, 40], ['fir', 817, 116, 35], ['fir', 843, 143, 32],
    ['fir', 436, 463, 38], ['fir', 455, 477, 31], ['bamboo', 418, 541, 36],
  ] : [
    ['peak', 181, 172, 70], ['peak', 227, 187, 53], ['peak', 350, 99, 54],
    ['peak', 128, 391, 77], ['peak', 173, 409, 58], ['fir', 219, 493, 48],
    ['fir', 241, 501, 36], ['fir', 580, 259, 45], ['fir', 603, 271, 36],
    ['bloom', 676, 550, 42], ['fir', 904, 316, 45],
  ];
  for (const [id, x, y, size] of details) {
    layer.append(svg('image', { x: x - size / 2, y: y - size / 2, width: size, height: size, href: art(`field-${id}`).src }));
  }
  return layer;
}

export function atlas(scope: 'china' | 'hubei', describe: (name: string) => Region) {
  const national = scope === 'china';
  const data = national ? china : hubei;
  const map = svg('svg', { viewBox: '-20 -12 1040 730', class: `atlas ${scope}`, 'aria-label': national ? '中国地图' : '湖北省地图' });
  const land = svg('g', { class: 'land' });
  const names = svg('g', { class: 'place-names' });
  const pins = svg('g', { class: 'pins' });
  map.append(land, relief(national), names, pins);
  if (national) {
    map.prepend(svg('rect', { x: 831, y: 458, width: 146, height: 236, rx: 10, class: 'inset' }));
    const caption = svg('text', { x: 904, y: 678, class: 'inset-caption' });
    caption.textContent = '南海诸岛';
    map.append(caption);
  }
  data.regions.forEach(({ name, point, path }, i) => {
    const outline = svg('path', { d: path, 'fill-rule': 'evenodd' });
    if (!name) {
      outline.classList.add('sea-border');
      land.append(outline);
      return;
    }
    const place = describe(name);
    const [x, y] = callouts[name] ?? labels[name] ?? point;
    const group = svg('g', { class: 'place' });
    outline.setAttribute('fill', place.active ? '#ffca4c' : colors[i % colors.length]);
    if (place.active) group.classList.add('active');
    group.append(outline);
    land.append(group);
    const status = place.detail ? (place.active ? '可挑战' : '未解锁') : '';
    const tag = svg('g', {
      class: place.icon ? 'pin' : 'label', role: 'button', tabindex: 0,
      'aria-label': [name, place.detail, status].filter(Boolean).join(' '),
    });
    const text = svg('text', { x, y: y + 1 });
    text.textContent = place.label;
    if (place.icon) {
      const w = national ? Math.max(76, place.label.length * 28 + 14) : 124;
      const size = national ? 51 : 84;
      tag.append(
        svg('image', { x: x - size / 2, y: y - size - 10, width: size, height: size, href: art(place.icon).src }),
        svg('rect', { x: x - w / 2, y: y - 21, width: w, height: 42, rx: 12, class: place.active ? 'live' : 'dormant' }),
        text,
      );
      if (!national) {
        const detail = svg('text', { x, y: y + 39, class: 'pin-detail' });
        detail.textContent = place.detail ?? '';
        tag.append(detail);
      }
      pins.append(tag);
    } else {
      if (callouts[name]) {
        tag.append(svg('line', { x1: point[0], y1: point[1], x2: x, y2: y }), svg('circle', { cx: point[0], cy: point[1], r: 4 }));
      }
      tag.append(svg('rect', { x: x - 23, y: y - 22, width: 46, height: 44, fill: 'transparent' }), text);
      if (place.short) {
        text.classList.add('full-name');
        const short = svg('text', { x, y, class: 'short-name' });
        short.textContent = place.short;
        tag.append(short);
      }
      names.append(tag);
    }
    for (const target of [group, tag]) {
      target.addEventListener('click', place.click);
      target.addEventListener('pointerenter', () => group.classList.add('hover'));
      target.addEventListener('pointerleave', () => group.classList.remove('hover'));
    }
    tag.addEventListener('focus', () => group.classList.add('hover'));
    tag.addEventListener('blur', () => group.classList.remove('hover'));
    tag.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        place.click();
      }
    });
  });
  const viewport = h('div', { class: 'atlas-viewport' }, map);
  const zoom = h('button', { class: 'btn zoom', 'aria-pressed': 'false', onclick: () => {
    const expanded = viewport.classList.toggle('expanded');
    zoom.textContent = expanded ? '缩小' : '放大';
    zoom.setAttribute('aria-pressed', String(expanded));
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) * .65;
    viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) * .55;
  } }, '放大');
  return h('div', { class: 'atlas-frame' }, viewport, zoom);
}
