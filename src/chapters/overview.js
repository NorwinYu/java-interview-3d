import * as THREE from 'three';
import { C, makeLabel, paperCard, disposeObject } from '../core/sketch.js';
import { renderLegend } from '../core/ui.js';
import { CHAPTERS, TRACKS } from '../data/tracks.js';
import { POINTS, POINT_STATS } from '../data/points.js';
import { heavy } from '../data/heavy.js';
import { nav } from '../core/nav.js';
import { mountMapList, mapView } from '../core/map-list.js';

const FREQ_HEX = { 必考: 0xbf4327, 高频: 0x2f5b8f, 进阶: 0x8a7f6c };
const TRACK_HEX = {
  A: 0xbf4327, B: 0x2f5b8f, C: 0x3d7a52, D: 0x6b4a8f, E: 0xc98a2b, F: 0x4a4a4a,
  G: 0x8a7f6c, H: 0x2f7f7a, J: 0x8a5a2b, K: 0x33506b, L: 0x7a3b5c, M: 0x9b4f7a,
};

const COLS = 5;
const CARD_W = 2.4;
const CARD_H = 0.86;
const GAP_X = 2.56;
const GAP_Y = 1.02;
const TAN = Math.tan(THREE.MathUtils.degToRad(19));

/**
 * 00 入口：50 章的「八股墙」。
 * 每张卡是一个章节，卡上有知识点数量与频率热力条。
 */
export function mount({ stage, legend, hoverEl }) {
  const root = stage.root;
  const list = CHAPTERS.filter((c) => c.id !== 'map');
  const rows = Math.ceil(list.length / COLS);

  const topY = 3.15;
  const bottomY = topY - (rows - 1) * GAP_Y;
  const cy = (topY + bottomY) / 2;
  const halfW = (COLS * GAP_X) / 2 + 0.8;
  const halfH = ((rows - 1) * GAP_Y) / 2 + CARD_H / 2 + 1.55;
  const dist = Math.max(halfH / TAN, halfW / (TAN * 1.55)) * 1.08;

  stage.setCamera(new THREE.Vector3(0, cy + dist * 0.06, dist), new THREE.Vector3(0, cy, 0));
  stage.setAutoRotate(0);

  const headerY = cy + halfH - 0.42;
  const head = makeLabel(
    `${POINT_STATS.total} 个知识点 · 必考 ${POINT_STATS.must} · 高频 ${POINT_STATS.hot} · 进阶 ${POINT_STATS.plus}`,
    { position: new THREE.Vector3(0, headerY, 0.1) },
  );
  head.userData.el.style.fontSize = '15px';
  head.userData.el.style.color = 'var(--ink-soft)';
  root.add(head);

  const sub = makeLabel(`${list.length} 章 · 12 条轨道 · 点任意卡片进入`, {
    position: new THREE.Vector3(0, headerY - 0.34, 0.1),
  });
  sub.userData.el.style.fontSize = '10.5px';
  sub.userData.el.style.color = 'var(--ink-faint)';
  root.add(sub);

  const cards = [];
  const cells = [];
  list.forEach((ch, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const x = (col - (COLS - 1) / 2) * GAP_X;
    const y = topY - row * GAP_Y;
    const pts = POINTS[ch.id] || [];

    const g = new THREE.Group();
    g.position.set(x, y, 0);
    g.userData.pickId = ch.id;

    g.add(paperCard(CARD_W, CARD_H, { color: 0xfbf7ec }));

    const bar = new THREE.Mesh(
      new THREE.PlaneGeometry(0.07, CARD_H - 0.14),
      new THREE.MeshBasicMaterial({ color: TRACK_HEX[ch.track] || C.faint, transparent: true, opacity: 0.9 }),
    );
    bar.position.set(-CARD_W / 2 + 0.08, 0, 0.004);
    g.add(bar);

    const title = makeLabel(`${ch.num}  ${ch.title}`, { position: new THREE.Vector3(0.03, 0.17, 0.05) });
    title.userData.el.style.display = 'block';
    title.userData.el.style.width = '138px';
    title.userData.el.style.fontSize = '8.6px';
    title.userData.el.style.whiteSpace = 'nowrap';
    title.userData.el.style.overflow = 'hidden';
    title.userData.el.style.textOverflow = 'ellipsis';
    title.userData.el.style.textAlign = 'center';
    title.userData.el.style.color = 'var(--ink)';
    g.add(title);

    const counts = makeLabel(`${pts.length} 点 · 必考 ${pts.filter((p) => p.f === '必考').length}`, {
      position: new THREE.Vector3(0.03, -0.03, 0.05),
    });
    counts.userData.el.style.fontSize = '7.6px';
    counts.userData.el.style.color = 'var(--ink-faint)';
    g.add(counts);

    pts.slice(0, 8).forEach((p, k) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(0.155, 0.11),
        new THREE.MeshBasicMaterial({ color: FREQ_HEX[p.f], transparent: true, opacity: 0.92 }),
      );
      m.position.set(-0.61 + k * 0.185, -0.26, 0.02);
      m.userData.pickId = `${ch.id}|${k}`;
      g.add(m);
      cells.push(m);
    });

    root.add(g);
    cards.push(g);
  });

  let hoveredId = null;
  const cursor = stage.renderer.domElement.style;

  const onFrame = stage.onFrame(() => {
    const hit = stage.pick([...cards, ...cells]);
    const id = hit?.id || null;
    if (id !== hoveredId) {
      hoveredId = id;
      cursor.cursor = id ? 'pointer' : 'default';
      if (id && id.includes('|')) {
        const [cid, k] = id.split('|');
        const ch = CHAPTERS.find((c) => c.id === cid);
        const p = (POINTS[cid] || [])[Number(k)];
        const snip = (heavy()?.snippets || {})[`${cid}#${k}`] || '';
        hoverEl.innerHTML = `<div class="h-title">${p?.n || ''}</div>
          <div class="h-note" style="color:${p?.f === '必考' ? 'var(--red)' : p?.f === '高频' ? 'var(--blue)' : 'var(--ink-faint)'}">${p?.f || ''} · ${ch?.num} ${ch?.title || ''}</div>
          ${snip ? `<div class="h-snippet">${snip}</div>` : ''}
          <div class="h-note">点击跳到该知识点</div>`;
        hoverEl.classList.add('show');
      } else if (id) {
        const ch = CHAPTERS.find((c) => c.id === id);
        const pts = POINTS[id] || [];
        hoverEl.innerHTML = `<div class="h-title">${ch.num} ${ch.title}</div>
          <div class="h-note">${pts.length} 个知识点 · 必考 ${pts.filter((p) => p.f === '必考').length} · ${TRACKS.find((t) => t.id === ch.track)?.name || ''}</div>
          <div class="h-note">点击进入</div>`;
        hoverEl.classList.add('show');
      } else {
        hoverEl.classList.remove('show');
      }
    }
    cards.forEach((c) => {
      const active = c.userData.pickId === hoveredId?.split('|')[0];
      c.scale.lerp(new THREE.Vector3(active ? 1.04 : 1, active ? 1.04 : 1, 1), 0.18);
    });
  });

  const onClick = () => {
    const hit = stage.pick([...cards, ...cells]);
    if (!hit?.id) return;
    if (hit.id.includes('|')) {
      const [cid, k] = hit.id.split('|');
      nav.go(cid, Number(k));
    } else {
      nav.go(hit.id);
    }
  };
  stage.renderer.domElement.addEventListener('click', onClick);

  renderLegend(legend, [
    { color: '#bf4327', dot: true, label: '必考' },
    { color: '#2f5b8f', dot: true, label: '高频' },
    { color: '#8a7f6c', dot: true, label: '进阶' },
    { color: '#3d7a52', dot: true, label: '色条 = 轨道' },
  ]);

  /* ---------------- 清单视图：窄屏默认用列表，避免三维墙标签叠字 ---------------- */
  const stageEl = stage.renderer.domElement.parentElement;
  const listView = mountMapList(stageEl, { onBack: () => setView('3d') });

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'map-view-toggle';
  toggle.onclick = () => setView(stageEl.classList.contains('map-list-mode') ? '3d' : 'list');
  stageEl.append(toggle);

  function setView(view) {
    const onList = view === 'list';
    stageEl.classList.toggle('map-list-mode', onList);
    document.body.classList.toggle('map-list-on', onList);
    toggle.textContent = onList ? '三维墙' : '清单';
    toggle.title = onList ? '切回三维墙' : '切换成清单视图';
    mapView.set(view);
    stage.setAutoRotate(onList ? 0 : 0);
  }
  setView(mapView.initial());

  return () => {
    onFrame();
    stage.renderer.domElement.removeEventListener('click', onClick);
    cursor.cursor = 'default';
    hoverEl.classList.remove('show');
    cards.forEach((c) => disposeObject(c));
    listView.destroy();
    toggle.remove();
    stageEl.classList.remove('map-list-mode');
    document.body.classList.remove('map-list-on');
  };
}
