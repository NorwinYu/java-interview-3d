/**
 * 全景页的「清单视图」：窄屏下三维墙的标签会叠字，用 HTML 列表替代；
 * 桌面端也可以手动切过去，适合快速跳章。
 */
import { CHAPTERS, TRACKS } from '../data/tracks.js';
import { nav } from './nav.js';

const KEY = 'bagu-map-view';

export const mapView = {
  get() {
    try { return localStorage.getItem(KEY) || ''; } catch { return ''; }
  },
  set(v) {
    try { localStorage.setItem(KEY, v); } catch { /* 隐私模式下忽略 */ }
  },
  narrow() {
    return window.matchMedia('(max-width: 760px), (max-height: 520px)').matches;
  },
  /** 没手动选过时，窄屏默认清单 */
  initial() {
    const saved = this.get();
    if (saved === 'list' || saved === '3d') return saved;
    return this.narrow() ? 'list' : '3d';
  },
};

export function mountMapList(stageEl, { onBack } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'map-list';

  const bar = document.createElement('div');
  bar.className = 'map-list-bar';
  const hint = document.createElement('span');
  hint.className = 'map-list-hint';
  hint.textContent = `${CHAPTERS.length - 1} 章 · 点条目进入`;
  const back = document.createElement('button');
  back.className = 'map-list-btn';
  back.type = 'button';
  back.textContent = '切回三维墙';
  back.onclick = () => onBack?.();
  bar.append(hint, back);

  const scroll = document.createElement('div');
  scroll.className = 'map-list-scroll';
  TRACKS.forEach((t) => {
    const chs = CHAPTERS.filter((c) => c.track === t.id && c.id !== 'map');
    if (!chs.length) return;
    const sec = document.createElement('section');
    sec.className = 'map-list-sec';
    const h = document.createElement('h4');
    h.textContent = t.name;
    const em = document.createElement('em');
    em.textContent = t.hint;
    h.append(em);
    sec.append(h);
    chs.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'map-list-item';
      const num = document.createElement('span');
      num.className = 'ml-num';
      num.textContent = c.num;
      const ti = document.createElement('span');
      ti.className = 'ml-title';
      ti.textContent = c.title;
      const fq = document.createElement('span');
      const FK = { 必考: 'must', 高频: 'hot', 进阶: 'plus' };
      fq.className = `ml-freq fq-${FK[c.freq] || 'x'}`;
      fq.textContent = c.freq || '';
      b.append(num, ti, fq);
      b.onclick = () => nav.go(c.id);
      sec.append(b);
    });
    scroll.append(sec);
  });

  wrap.append(bar, scroll);
  stageEl.append(wrap);
  return {
    el: wrap,
    destroy() { wrap.remove(); },
  };
}
