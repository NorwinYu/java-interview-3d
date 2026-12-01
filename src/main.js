import './styles.css';
import { CHAPTERS, TRACKS, chapterById, chapterIndex } from './data/tracks.js';
import { createStage } from './core/stage.js';
import { renderPanel, makeControls, renderLegend, h, toast } from './core/ui.js';
import { nav } from './core/nav.js';
import { REFS } from './data/refs.js';

import * as placeholder from './chapters/placeholder.js';
import { loadMounter } from './chapters/registry.js';
import { mountSearch } from './core/search.js';
import { mountGuide } from './core/guides.js';
import { ensureHeavy } from './data/heavy.js';

const el = (id) => document.getElementById(id);
const stageEl = el('stage');
const hoverEl = el('stage-hover');
const controlsEl = el('controls');
const legendEl = el('legend');
const panelEl = el('panel');
const treeEl = el('chapter-tree');
const wipBadge = el('wip-badge');
const progressEl = el('progress');
const visitedEl = el('visited');
const crumbTrack = el('crumb-track');
const crumbTitle = el('crumb-title');
const kickerEl = el('scene-kicker');
const titleEl = el('scene-title');
const subEl = el('scene-sub');

const stage = createStage(stageEl);

/* 悬停提示跟随鼠标（之前只有 absolute 没有 left/top，导致提示框不显示） */
stageEl.addEventListener('pointermove', (e) => {
  const r = stageEl.getBoundingClientRect();
  const w = hoverEl.offsetWidth || 220;
  const h = hoverEl.offsetHeight || 90;
  const x = Math.max(8, Math.min(e.clientX - r.left + 16, r.width - w - 10));
  const y = Math.max(8, Math.min(e.clientY - r.top + 16, r.height - h - 10));
  hoverEl.style.left = `${x}px`;
  hoverEl.style.top = `${y}px`;
});

const STORE_KEY = 'bagu-map-visited';
const visited = new Set(JSON.parse(localStorage.getItem(STORE_KEY) || '[]'));
const saveVisited = () => localStorage.setItem(STORE_KEY, JSON.stringify([...visited]));

let current = null;
let disposeScene = null;
let controls = null;

/* ------------------------------------------------------------------ 侧栏 */
const trackName = Object.fromEntries(TRACKS.map((t) => [t.id, t.name]));

function badgeClass(freq) {
  return freq === '必考' ? 'must' : freq === '高频' ? 'hot' : 'plus';
}

const BACKEND_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);
let treeFilter = localStorage.getItem('bagu-tree-filter') || 'backend';
function buildTree() {
  treeEl.innerHTML = '';
  const bar = h('div', { class: 'tree-filter' },
    h('button', { class: treeFilter === 'all' ? 'on' : '', onclick: () => { treeFilter = 'all'; localStorage.setItem('bagu-tree-filter', 'all'); buildTree(); syncTree(); } }, '全部'),
    h('button', { class: treeFilter === 'backend' ? 'on' : '', onclick: () => { treeFilter = 'backend'; localStorage.setItem('bagu-tree-filter', 'backend'); buildTree(); syncTree(); } }, 'Java 后端主线'),
  );
  // 键盘：↑↓ / Home / End 在章节树里移动焦点，Enter 打开
  treeEl.addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const items = [...treeEl.querySelectorAll('.chapter-item')].filter((n) => n.offsetParent !== null);
    if (!items.length) return;
    const i = items.indexOf(document.activeElement);
    let next = i;
    if (e.key === 'ArrowDown') next = i < 0 ? 0 : Math.min(items.length - 1, i + 1);
    if (e.key === 'ArrowUp') next = i < 0 ? items.length - 1 : Math.max(0, i - 1);
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = items.length - 1;
    e.preventDefault();
    items[next].focus();
    items[next].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });

  treeEl.append(bar);
  TRACKS.forEach((track) => {
    if (treeFilter === 'backend' && !BACKEND_TRACKS.has(track.id)) return;
    const list = CHAPTERS.filter((c) => c.track === track.id);
    if (!list.length) return;
    const group = h('div', { class: 'track-group' });
    group.append(h('div', { class: 'track-label' }, track.name));
    list.forEach((c) => {
      const item = h('button', {
        class: 'chapter-item',
        'data-id': c.id,
        'data-freq': c.freq,
        onclick: () => select(c.id),
      },
        h('span', { class: 'num' }, c.num),
        h('span', { class: 'ttl' }, c.title,
          h('i', { class: `freq ${badgeClass(c.freq)}` }, c.freq)),
      );
      if (c.status === 'wip') item.classList.add('wip');
      group.append(item);
    });
    treeEl.append(group);
  });
}

function syncTree() {
  [...treeEl.querySelectorAll('.chapter-item')].forEach((node) => {
    const on = node.dataset.id === current;
    node.classList.toggle('active', on);
    if (on) node.setAttribute('aria-current', 'true');
    else node.removeAttribute('aria-current');
    const seen = visited.has(node.dataset.id);
    let dot = node.querySelector('.seen');
    if (seen && !dot) {
      dot = h('span', { class: 'seen', title: '已看过' }, '·');
      node.append(dot);
    }
  });
  visitedEl.textContent = `${visited.size} / ${CHAPTERS.length} 已看`;
}

/* ------------------------------------------------------------------ 章节切换 */
const tabsEl = document.createElement('div');
tabsEl.id = 'scene-tabs';
stageEl.append(tabsEl);

/* 窄屏把页签移到画布上方：9 个页签换行时会盖住 3D 内容 */
const compactMq = window.matchMedia('(pointer: coarse) and (max-width: 1020px)');
function placeTabs() {
  const many = tabsEl.children.length > 6;
  if (compactMq.matches || many) {
    stageEl.parentElement.insertBefore(tabsEl, stageEl);
    tabsEl.classList.add('tabs-above');
  } else {
    stageEl.append(tabsEl);
    tabsEl.classList.remove('tabs-above');
  }
}
placeTabs();
compactMq.addEventListener?.('change', placeTabs);

let mountSeq = 0;

async function mountScene(chapter, sceneId) {
  const seq = ++mountSeq;
  disposeScene?.();
  disposeScene = null;
  stage.clear();
  stage.home();
  stage.setAutoRotate(0.35);
  hoverEl.classList.remove('show');
  controls = makeControls(controlsEl);
  stageEl.classList.add('stage-loading');
  let mount = null;
  try {
    mount = await loadMounter(sceneId || chapter.scene);
  } catch (err) {
    console.error('[scene] 加载失败', sceneId, err);
  }
  if (seq !== mountSeq) return;           // 期间又切了场景，丢弃这次结果
  stageEl.classList.remove('stage-loading');
  disposeScene = mount
    ? mount({ stage, controls, legend: legendEl, hoverEl, chapter }) || null
    : placeholder.mount({ stage, controls, legend: legendEl, hoverEl, chapter }) || null;
}

function renderSceneTabs(chapter) {
  tabsEl.innerHTML = '';
  const alts = chapter.altScenes || [];
  if (!alts.length) { tabsEl.style.display = 'none'; return; }
  tabsEl.style.display = 'flex';
  const items = [{ id: chapter.scene, label: '主图' }, ...alts];
  items.forEach((it) => {
    const b = document.createElement('button');
    b.className = 'scene-tab' + (it.id === chapter.scene ? ' on' : '');
    b.textContent = it.label;
    b.onclick = () => {
      tabsEl.querySelectorAll('.scene-tab').forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      mountScene(chapter, it.id);
    };
    tabsEl.append(b);
  });
  placeTabs();
}

function select(id, { replace = false, point = null, qa = null } = {}) {
  const chapter = chapterById(id);
  if (!chapter) return;
  if (chapter.id === current) {
    if (point != null) focusRef(point);
    if (qa != null) focusQa(qa);
    return;
  }

  current = chapter.id;
  visited.add(chapter.id);
  saveVisited();

  if (replace) history.replaceState(null, '', `#/${chapter.id}`);
  else history.pushState(null, '', `#/${chapter.id}`);

  crumbTrack.textContent = trackName[chapter.track] || '';
  crumbTitle.textContent = chapter.title;
  kickerEl.textContent = `${chapter.num} · ${chapter.kicker}`;
  titleEl.textContent = chapter.title;
  subEl.textContent = chapter.sub;
  document.title = `${chapter.title} · 八股图谱`;
  stageEl.setAttribute('aria-label', `三维图解：${chapter.title}。可用鼠标拖拽旋转、滚轮缩放。`);
  progressEl.textContent = `${String(chapterIndex(chapter.id) + 1).padStart(2, '0')} / ${CHAPTERS.length}`;
  wipBadge.hidden = chapter.status !== 'wip';

  mountScene(chapter, chapter.scene);
  renderSceneTabs(chapter);

  renderPanel(panelEl, chapter);
  panelEl.scrollTop = 0;
  // 题库是懒加载：加载完成后若还停在同一章，回填完整内容（含追问与代码片段）
  ensureHeavy().then(() => {
    if (current !== chapter.id) return;
    const keep = panelEl.scrollTop;
    renderPanel(panelEl, chapterById(current));
    panelEl.scrollTop = keep;
    // 二次渲染会替换节点，深链/专项跳转的高亮要在渲染后补一次
    if (point != null) focusRef(point);
    if (qa != null) focusQa(qa);
  });
  if (point != null) focusRef(point);
  if (qa != null) focusQa(qa);
  syncTree();
}

/* ------------------------------------------------------------------ 知识点 ref */
function focusRef(idx) {
  const ref = REFS[`${current}#${idx}`];
  if (!ref) return;
  const el = document.getElementById(`sec-${ref.k}-${ref.i}`);
  if (!el) return;
  requestAnimationFrame(() => {
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.add('ref-flash');
    setTimeout(() => el.classList.remove('ref-flash'), 2400);
  });
}

function focusQa(i) {
  const el = document.getElementById(`sec-qa-${i}`);
  if (!el) return;
  requestAnimationFrame(() => {
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.add('ref-flash');
    setTimeout(() => el.classList.remove('ref-flash'), 2400);
  });
}

/* ------------------------------------------------------------------ 顶栏翻页 */
function step(delta) {
  const i = chapterIndex(current) + delta;
  if (i < 0 || i >= CHAPTERS.length) return;
  select(CHAPTERS[i].id);
}

el('prev').addEventListener('click', () => step(-1));
el('next').addEventListener('click', () => step(1));
el('reset-view').addEventListener('click', () => {
  stage.home();
  toast('视角已重置');
});

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});

window.addEventListener('popstate', () => {
  const id = location.hash.replace(/^#\/?/, '') || CHAPTERS[0].id;
  select(id, { replace: true });
});

/* ------------------------------------------------------------------ 启动 */
buildTree();
mountSearch();
nav.go = (id, point) => select(id, { point });
nav.qa = (id, i) => select(id, { qa: i });

const guide = mountGuide({ go: (id, point) => nav.go(id, point) });
el('guide-btn')?.addEventListener('click', () => guide.open('lock'));

const initial = location.hash.replace(/^#\/?/, '');
select(chapterById(initial) ? initial : CHAPTERS[0].id, { replace: true });

/* 触屏：文案换成手势说法，别显示 ⌘K */
const coarse = window.matchMedia?.('(pointer: coarse)').matches;
if (coarse) {
  const sb = document.getElementById('search-btn');
  if (sb) { sb.textContent = '搜索'; sb.title = '搜索知识点'; }
  const hint = document.querySelector('.sidebar-foot > span');
  if (hint) hint.textContent = '左右拖旋转 · 上下滑翻页 · 点节点跳步骤';
  const st = document.getElementById('stage');
  if (st) st.setAttribute('aria-label', '三维图解，可左右拖拽旋转、上下滑动翻页，点节点跳步骤');
}

/* 首屏提示：键盘可翻页；触屏的操作提示常驻在侧栏，不再弹 toast 挡字幕 */
if (!coarse) {
  setTimeout(() => {
    if (document.body.classList.contains('map-list-on')) return;
    toast('← → 切换章节，鼠标拖拽旋转场景');
  }, 900);
}
