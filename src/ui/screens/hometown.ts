import { persist, save } from '../../core/save';
import { PROVINCE_MAP, SOUTHERN_AREAS } from '../../data/regions';
import { go, topBar, type Screen } from '../app';
import { h } from '../dom';
import { toast, unlock } from '../toast';
import { chinaScreen, nationalMap } from './china';

function greet(id: string) {
  const p = PROVINCE_MAP[id];
  if (id === 'hubei') {
    toast('老乡，过早了冇？湖北就是你的主场！', 'egg');
    unlock('laoxiang');
  } else if (SOUTHERN_AREAS.has(p.area)) {
    toast(`欢迎来自${p.name}的守卫者！湖北的热干面管够`, 'egg');
  } else {
    toast(`欢迎来自${p.name}的守卫者！${p.short}地的山河也在等你`, 'egg');
  }
}

export function hometownScreen(): Screen {
  const pick = (id: string) => {
    save.hometown = id;
    persist();
    greet(id);
    go(chinaScreen);
  };
  const el = h(
    'div',
    { class: 'screen map-screen' },
    topBar('选择家乡', () => go(chinaScreen)),
    nationalMap(pick),
    h('footer', { class: 'map-foot' }, '点击地图标记家乡，解锁专属问候和彩蛋。'),
  );
  return { el };
}
