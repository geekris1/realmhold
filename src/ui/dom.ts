type Child = Node | string | number | null | undefined | false;
type Props = Record<string, unknown> & { class?: string; style?: string };

/** 极简 DOM 构造器：h('div', { class: 'x', onclick }, child...) */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props | null = null, ...children: (Child | Child[])[]) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') {
        el.addEventListener(k.slice(2), v as EventListener);
      } else if (k === 'class') {
        el.className = String(v);
      } else if (k === 'style') {
        el.setAttribute('style', String(v));
      } else if (k in el && typeof v !== 'string') {
        (el as unknown as Record<string, unknown>)[k] = v;
      } else {
        el.setAttribute(k, v === true ? '' : String(v));
      }
    }
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : String(c));
  }
  return el;
}

export function clear(el: HTMLElement) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

/** 右键（桌面）或长按（触屏）都会触发 onAlt */
export function bindAltPress(el: HTMLElement, onAlt: () => void, onPrimary: () => void) {
  let timer = 0;
  let longFired = false;
  el.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    onAlt();
  });
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    longFired = false;
    timer = window.setTimeout(() => {
      longFired = true;
      onAlt();
      navigator.vibrate?.(20);
    }, 450);
  });
  const cancel = () => window.clearTimeout(timer);
  el.addEventListener('pointerup', cancel);
  el.addEventListener('pointerleave', cancel);
  el.addEventListener('click', (e) => {
    if (longFired) {
      e.preventDefault();
      longFired = false;
      return;
    }
    onPrimary();
  });
}
