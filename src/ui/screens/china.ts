import { art } from '../../art';
import { isCleared, save } from '../../core/save';
import { HUBEI_DISTRICTS, PROVINCES, PROVINCE_MAP } from '../../data/regions';
import { go, topBar, type Screen } from '../app';
import { atlas } from '../atlas';
import { h } from '../dom';
import { toast } from '../toast';
import { hometownScreen } from './hometown';
import { provinceScreen } from './province';
import { titleScreen } from './title';

export function nationalMap(pickHome?: (id: string) => void) {
  return atlas('china', (name) => {
    const p = PROVINCES.find((p) => p.name === name)!;
    const active = pickHome ? save.hometown === p.id : p.available;
    return {
      label: name.replace(/(壮族自治区|回族自治区|维吾尔自治区|特别行政区|自治区|省|市)$/, ''),
      short: p.short,
      active,
      icon: active ? (pickHome ? 'home' : 'flag') : undefined,
      click: () => {
        if (pickHome) pickHome(p.id);
        else if (p.available) go(provinceScreen);
        else toast(`${name}尚未开放，请点击金色的湖北。`);
      },
    };
  });
}

export function chinaScreen(): Screen {
  const cleared = HUBEI_DISTRICTS.filter((d) => isCleared(d.id)).length;
  const home = save.hometown && PROVINCE_MAP[save.hometown];
  return { el: h('div', { class: 'screen map-screen' },
    topBar('神州山河', () => go(titleScreen)),
    nationalMap(),
    h('footer', { class: 'map-foot' },
      h('span', null, art('flag', 27), `第一章 · 湖北　${cleared}/${HUBEI_DISTRICTS.length}`),
      h('button', { class: 'btn', onclick: () => go(hometownScreen) }, art('home'), home ? `家乡 · ${home.short}` : '选择家乡'),
    ),
  ) };
}
