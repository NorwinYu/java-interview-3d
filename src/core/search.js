/* 全局搜索：⌘K / Ctrl+K，搜知识点与问答卡 */
import { CHAPTERS } from '../data/tracks.js';
import { POINTS } from '../data/points.js';
import { nav } from './nav.js';
import { aliasOf } from '../data/aliases.js';
import { heavy, ensureHeavy } from '../data/heavy.js';

const ALL_POINTS = [];
let ALL_QA = null;

/** 题库是懒加载的，第一次搜索时再建索引（内容与原先 QA_INDEX 完全一致） */
function ensureQaIndex() {
  if (ALL_QA) return;
  const extras = heavy()?.extras || [];
  ALL_QA = [];
  for (const ch of CHAPTERS) {
    if (ch.id === 'map') continue;
    const list = [...(ch.qa || []), ...extras.flatMap((m) => m[ch.id] || [])];
    list.forEach((q, i) => ALL_QA.push({
      ch: ch.id, num: ch.num, title: ch.title, i,
      q: q.q, tag: q.tag || '', a: q.a || '', kind: 'qa',
    }));
  }
}
CHAPTERS.forEach((ch) => {
  if (ch.id === 'map') return;
  (POINTS[ch.id] || []).forEach((p, i) => {
    ALL_POINTS.push({ k: `${ch.id}#${i}`, ch: ch.id, num: ch.num, title: ch.title, i, name: p.n, f: p.f });
  });
});

const norm = (s) => s.toLowerCase();
const RECENT_KEY = 'bagu-search-recent';
const readRecent = () => {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch { return []; }
};
const pushRecent = (q) => {
  const t = q.trim();
  if (!t) return;
  const list = [t, ...readRecent().filter((x) => x !== t)].slice(0, 8);
  localStorage.setItem(RECENT_KEY, JSON.stringify(list));
};

export function mountSearch() {
  const overlay = document.createElement('div');
  overlay.className = 'search-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', '搜索知识点与问答卡');
  const coarse = window.matchMedia?.('(pointer: coarse)').matches;
  const ph = coarse ? '搜索知识点 / 问答卡 / 章节' : '搜索知识点 / 问答卡 / 章节（⌘K）';
  const foot = coarse ? '点按结果跳转 · 关闭返回' : '↑↓ 选择 · Enter 跳转 · Esc 关闭';
  overlay.innerHTML = `
    <div class="search-box">
      <div class="search-bar">
        <input class="search-input" type="search" aria-label="搜索知识点、问答卡或章节" placeholder="${ph}" />
        <button class="search-close" type="button" aria-label="关闭搜索">关闭</button>
      </div>
      <div class="search-results"></div>
      <div class="search-foot">${foot}</div>
    </div>`;
  document.body.append(overlay);
  const input = overlay.querySelector('.search-input');
  const list = overlay.querySelector('.search-results');
  overlay.querySelector('.search-close').addEventListener('click', () => close());

  let results = [];
  let active = 0;

  let opener = null;
  function close() {
    overlay.classList.remove('show');
    input.value = '';
    if (opener && document.contains(opener)) opener.focus();
    opener = null;
  }
  function open() {
    opener = document.activeElement;
    overlay.classList.add('show');
    input.value = '';
    input.focus();
    renderRecent();
    ensureHeavy().then(() => { ensureQaIndex(); if (input.value.trim()) search(input.value); });
  }

  function search(q) {
    ensureQaIndex();
    if (!ALL_QA) {
      ensureHeavy().then(() => {
        ensureQaIndex();
        if (input.value.trim() === q.trim()) search(q);
      });
      if (list) list.innerHTML = '<div class="search-empty">题库加载中…</div>';
      return;
    }
    const terms = norm(q).split(/\s+/).filter(Boolean);
    if (!q.trim()) { renderRecent(); return; }
    const scored = [];
    for (const p of ALL_POINTS) {
      const hay = norm(`${p.num} ${p.title} ${p.name} ${p.f} ${aliasOf(p.name)}`);
      let score = 0;
      let ok = true;
      for (const t of terms) {
        const i = hay.indexOf(t);
        if (i < 0) { ok = false; break; }
        score += i === 0 ? 3 : 1;
      }
      if (!ok) continue;
      if (!terms.length) score = 0;
      if (norm(p.name).startsWith(terms[0] || '')) score += 2;
      scored.push({ p, score });
    }
    for (const qa of ALL_QA) {
      const hay = norm(`${qa.num} ${qa.title} ${qa.q} ${qa.tag} ${qa.a}`);
      let score = 0, ok = true;
      for (const t of terms) {
        const i = hay.indexOf(t);
        if (i < 0) { ok = false; break; }
        score += i === 0 ? 3 : 1;
      }
      if (!ok) continue;
      if (!terms.length) score = 0;
      if (norm(qa.q).startsWith(terms[0] || '')) score += 2;
      scored.push({ p: { ...qa, name: qa.q, f: qa.tag }, score: score - 1 });
    }
    scored.sort((a, b) => b.score - a.score || a.p.name.length - b.p.name.length);
    results = scored.slice(0, 14).map((x) => x.p);
    active = 0;
    render();
  }

  function renderRecent() {
    const recent = readRecent();
    const rows = recent.length
      ? recent
      : ALL_POINTS.filter((p) => p.f === '必考').slice(0, 8).map((p) => p.name);
    const title = recent.length ? '最近搜索' : '常考知识点';
    list.innerHTML = '';
    const head = document.createElement('div');
    head.className = 'search-sec';
    head.textContent = title;
    list.append(head);
    rows.forEach((q) => {
      const row = document.createElement('button');
      row.className = 'search-row';
      row.innerHTML = `<span class="s-num">${recent.length ? '↺' : '★'}</span><span class="s-name">${q}</span>`;
      row.addEventListener('click', () => { input.value = q; search(q); input.focus(); });
      list.append(row);
    });
    results = [];
    active = -1;
  }

  function render() {
    list.innerHTML = '';
    if (!results.length) {
      list.innerHTML = '<div class="search-empty">没有匹配的知识点</div>';
      return;
    }
    results.forEach((p, i) => {
      const row = document.createElement('button');
      row.className = `search-row ${i === active ? 'on' : ''}`;
      row.innerHTML = `<span class="s-num">${p.num}${p.kind === 'qa' ? ' 问答' : ''}</span>
        <span class="s-name">${p.name}</span>
        <span class="s-ch">${p.title}</span>
        <span class="s-f ${p.f === '必考' ? 'must' : p.f === '高频' ? 'hot' : ''}">${p.f || ''}</span>`;
      row.addEventListener('click', () => choose(i));
      list.append(row);
    });
  }

  function choose(i) {
    const p = results[i];
    if (!p) return;
    pushRecent(input.value || p.name);
    close();
    if (p.kind === 'qa') nav.qa?.(p.ch, p.i);
    else nav.go(p.ch, p.i);
  }

  input.addEventListener('input', (e) => search(e.target.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(active + 1, results.length - 1); render(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(active - 1, 0); render(); }
    if (e.key === 'Enter') { e.preventDefault(); choose(active); }
  });
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      overlay.classList.contains('show') ? close() : open();
    }
    if (e.key === 'Escape' && overlay.classList.contains('show')) close();
  });

  document.getElementById('search-btn')?.addEventListener('click', open);

  return { open, close };
}
