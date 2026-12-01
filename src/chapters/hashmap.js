import * as THREE from 'three';
import { C, makeLabel, sketchCurve, paperCard, disposeObject } from '../core/sketch.js';
import { renderLegend } from '../core/ui.js';
import { createCaption } from '../core/caption.js';

/**
 * A1 HashMap：数组 + 链表 + 扩容
 * 地面是桶数组（8 列 × N 行），冲突的 key 从桶里向上叠成链。
 */

const COLS = 8;
const TILE = 1.0;
const GAP = 1.22;
const SPAWN = new THREE.Vector3(0, 3.4, 3.2);

function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function mount({ stage, controls, legend, hoverEl }) {
  const caption = createCaption(stage.renderer.domElement.parentElement);
  const hmTar = new THREE.Vector3(0, 1.0, 0.1);
  const hmPos = new THREE.Vector3(0, 9.8, 7.6);
  if (window.matchMedia?.('(max-width: 700px)').matches) hmPos.sub(hmTar).multiplyScalar(1.25).add(hmTar);
  stage.setCamera(hmPos, hmTar);
  stage.setAutoRotate(0);

  const root = stage.root;
  const S = { cap: 16, entries: [], seq: 0, treeMode: false };

  /* ---------------- 桶阵列 ---------------- */
  const tiles = [];
  const tileGroup = new THREE.Group();
  root.add(tileGroup);

  for (let i = 0; i < 32; i++) {
    const tile = new THREE.Mesh(
      new THREE.BoxGeometry(TILE, 0.07, TILE),
      new THREE.MeshLambertMaterial({ color: 0xefe6d2 }),
    );
    tileGroup.add(tile);

    const edge = sketchCurve([
      new THREE.Vector3(-TILE / 2, 0.05, -TILE / 2),
      new THREE.Vector3(TILE / 2, 0.05, -TILE / 2),
      new THREE.Vector3(TILE / 2, 0.05, TILE / 2),
      new THREE.Vector3(-TILE / 2, 0.05, TILE / 2),
    ], { color: C.ink, opacity: 0.16, radius: 0.005, closed: true, amp: 0.002, segments: 30 });
    tileGroup.add(edge);

    const lb = makeLabel(String(i), { position: new THREE.Vector3(-0.33, 0.1, 0.33) });
    lb.userData.el.style.fontSize = '9px';
    lb.userData.el.style.color = 'var(--ink-faint)';
    tileGroup.add(lb);

    tiles.push({ mesh: tile, edge, label: lb, index: i });
  }

  const rowCount = () => S.cap / COLS;
  const tilePos = (idx) => {
    const rows = rowCount();
    const col = idx % COLS;
    const row = Math.floor(idx / COLS);
    return new THREE.Vector3(
      (col - (COLS - 1) / 2) * GAP,
      0,
      (row - (rows - 1) / 2) * GAP,
    );
  };

  function layoutTiles(instant = true) {
    const rows = rowCount();
    tiles.forEach((t, i) => {
      const on = i < S.cap;
      t.mesh.visible = on;
      t.edge.visible = on;
      t.label.visible = on;
      if (!on) return;
      const p = tilePos(i);
      t.mesh.position.set(p.x, 0.035, p.z);
      t.edge.position.set(p.x, 0, p.z);
      t.label.position.set(p.x - 0.33, 0.1, p.z + 0.33);
      t.mesh.material.color.setHex(i < 16 ? 0xefe6d2 : 0xe7edf5);
    });
    // 行数变化时调整相机注视点
    if (!instant) return;
    stage.controls.target.set(0, 1.15, 0);
  }

  layoutTiles();

  /* 容量标签 */
  const capLabel = makeLabel('', { position: new THREE.Vector3(0, 0.1, 0) });
  capLabel.userData.el.style.fontSize = '12px';
  capLabel.userData.el.style.color = 'var(--ink-soft)';
  root.add(capLabel);

  /* ---------------- 节点 ---------------- */
  const nodeGeo = new THREE.BoxGeometry(0.64, 0.14, 0.46);

  function hashOf(key) {
    return fnv1a(key);
  }

  function createNode(key, hash, idx) {
    const g = new THREE.Group();
    const box = new THREE.Mesh(nodeGeo, new THREE.MeshLambertMaterial({ color: 0x2f5b8f }));
    g.add(box);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(nodeGeo),
      new THREE.LineBasicMaterial({ color: C.ink, transparent: true, opacity: 0.45 }),
    );
    g.add(edges);

    const lb = makeLabel(key, { position: new THREE.Vector3(0, 0.13, 0) });
    lb.userData.el.style.fontSize = '10px';
    lb.userData.el.style.color = 'var(--ink)';
    g.add(lb);

    g.position.copy(SPAWN);
    g.scale.setScalar(0.2);
    g.userData.pickId = `node-${++S.seq}`;
    root.add(g);

    const entry = { key, hash, idx, group: g, box, label: lb, target: SPAWN.clone(), born: performance.now(), moved: false };
    S.entries.push(entry);
    return entry;
  }

  /* 树形连线层 */
  const treeEdges = new THREE.Group();
  root.add(treeEdges);

  /* ---------------- 排布 ---------------- */
  function relayout() {
    treeEdges.children.slice().forEach((c) => { treeEdges.remove(c); disposeObject(c); });
    // 每个桶内的第几个
    const perBin = new Map();
    S.entries.forEach((e) => {
      const n = perBin.get(e.idx) || 0;
      perBin.set(e.idx, n + 1);

      const base = tilePos(e.idx);
      const inTree = S.treeMode && isCollisionBin(e.idx);
      if (inTree) {
        const p = treeOffset(n);
        e.target.set(base.x + p.x, 0.55 + p.y, base.z + p.z);
        e.scaleTarget = 0.72;
      } else {
        e.target.set(base.x, 0.28 + n * 0.34, base.z);
        e.scaleTarget = 1;
      }
      if (inTree) {
        const depth = [0, 1, 1, 2, 2, 2, 2, 3][Math.min(n, 7)];
        e.box.material.color.setHex(depth % 2 === 0 ? 0x2b2723 : 0xbf4327);
      } else {
        e.box.material.color.setHex(e.moved ? 0xbf4327 : 0x2f5b8f);
      }
    });
    // 树形父子连线
    if (S.treeMode) {
      const bin = S.entries.filter((e) => isCollisionBin(e.idx));
      bin.forEach((e, n) => {
        if (n === 0) return;
        const parent = bin[Math.floor((n - 1) / 2)];
        if (!parent) return;
        const line = sketchCurve([e.target.clone(), parent.target.clone()], {
          color: C.ink, opacity: 0.55, radius: 0.016, amp: 0.002, segments: 8,
        });
        treeEdges.add(line);
      });
    }

    capLabel.userData.el.textContent = `table.length = ${S.cap}   阈值 = ${Math.floor(S.cap * 0.75)}   size = ${S.entries.length}`;
    capLabel.position.set(0, 0.1, rowCount() * GAP / 2 + 0.95);
  }

  /* 树形布局：8 个节点的一棵小树 */
  function treeOffset(n) {
    const layout = [
      { x: 0, y: 2.2, z: 0 },
      { x: -0.75, y: 1.55, z: 0 },
      { x: 0.75, y: 1.55, z: 0 },
      { x: -1.05, y: 0.9, z: 0 },
      { x: -0.35, y: 0.9, z: 0 },
      { x: 0.35, y: 0.9, z: 0 },
      { x: 1.05, y: 0.9, z: 0 },
      { x: 0, y: 0.25, z: 0 },
    ];
    return layout[n % layout.length];
  }

  const isCollisionBin = (idx) => idx === S.demoBin;

  /* ---------------- 插入 ---------------- */
  function chainLength(idx) {
    return S.entries.filter((e) => e.idx === idx).length;
  }

  function put(key, { hash = null } = {}) {
    const h = hash == null ? hashOf(key) : hash;
    const idx = h & (S.cap - 1);
    createNode(key, h, idx);
    relayout();

    // 扩容：size > threshold
    if (S.entries.length > S.cap * 0.75 && S.cap < 32) {
      resize();
    }
    // 树化：链长 >= 8（真实规则还要求 cap >= 64）
    const n = chainLength(idx);
    if (n >= 8 && S.cap >= 64 && !S.treeMode) {
      S.treeMode = true;
      S.demoBin = idx;
      relayout();
    }
    updateHud();
  }

  function resize() {
    const oldCap = S.cap;
    S.cap = Math.min(32, S.cap * 2);
    S.entries.forEach((e) => {
      const oldIdx = e.hash & (oldCap - 1);
      const newIdx = e.hash & (S.cap - 1);
      e.idx = newIdx;
      e.moved = newIdx !== oldIdx;
    });
    layoutTiles(false);
    relayout();
    flash('扩容：容量 ' + oldCap + ' → ' + S.cap + '，按 hash & oldCap 拆成 lo / hi 两条链');
  }

  /* ---------------- 视觉反馈 ---------------- */
  const flashLabel = makeLabel('', { position: new THREE.Vector3(0, 3.9, 1.2) });
  flashLabel.userData.el.className = 'label-3d flash-note';
  root.add(flashLabel);
  let flashUntil = 0;
  function flash(text) {
    flashLabel.userData.el.textContent = text;
    flashLabel.userData.el.style.opacity = '1';
    flashUntil = performance.now() + 3200;
  }

  /* ---------------- HUD ---------------- */
  const hud = {};
  hud.size = controls.readout('size', { label: 'size', value: '0' });
  hud.cap = controls.readout('cap', { label: 'cap', value: '16' });
  hud.load = controls.readout('load', { label: 'loadFactor', value: '0.00' });

  function updateHud() {
    hud.size.setText(String(S.entries.length));
    hud.cap.setText(String(S.cap));
    hud.load.setText((S.entries.length / S.cap).toFixed(2));
    const threshold = Math.floor(S.cap * 0.75);
    if (S.treeMode) {
      caption.set('<b>树化演示</b>链长 ≥ 8 且 <code>table.length ≥ 64</code> 才树化；树化后退化阈值是 6，用来防抖动。');
    } else {
      const left = Math.max(0, threshold - S.entries.length);
      caption.set(`<b>size ${S.entries.length}/${S.cap}</b>阈值 ${threshold}，再放 ${left} 个到阈值、超过才扩容：cap ${S.cap} → ${S.cap * 2}，旧节点按 <code>hash &amp; oldCap</code> 拆成 lo / hi 两条链。`);
    }
  }

  /* ---------------- 交互 ---------------- */
  const KEYS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n'];

  controls.button({
    label: '+ put',
    solid: true,
    onClick: () => {
      const k = KEYS[S.entries.length % KEYS.length];
      put(k + Math.floor(S.entries.length / KEYS.length || 1));
    },
  });
  controls.button({ label: '+ 8 个', onClick: () => { for (let i = 0; i < 8; i++) setTimeout(() => controlsStep(), i * 120); } });
  controls.button({
    label: '碰撞 ×8',
    onClick: () => {
      reset();
      const idx = 5;
      for (let k = 0; k < 8; k++) put(`K${k}`, { hash: idx + S.cap * k });
      S.treeMode = true;
      S.demoBin = idx;
      relayout();
      flash('8 个 key 落进同一个桶：真实规则是链长 ≥ 8 且 table.length ≥ 64 才树化');
    },
  });
  controls.button({ label: '树化 / 还原', onClick: () => { S.treeMode = !S.treeMode; relayout(); } });
  controls.button({ label: '重置', onClick: () => reset() });
  controls.spacer();

  function controlsStep() {
    const k = KEYS[S.entries.length % KEYS.length];
    put(k + Math.floor(S.entries.length / KEYS.length || 1));
  }

  function reset() {
    S.entries.slice().forEach((e) => {
      root.remove(e.group);
      disposeObject(e.group);
    });
    S.entries = [];
    S.cap = 16;
    S.treeMode = false;
    S.moved = false;
    layoutTiles(false);
    relayout();
    updateHud();
    flash('已重置：容量 16，负载因子 0.75，阈值 12');
  }

  /* ---------------- 帧循环 ---------------- */
  let hoverId = null;
  const onFrame = stage.onFrame((dt) => {
    const k = 1 - Math.exp(-dt * 8);
    S.entries.forEach((e) => {
      e.group.position.lerp(e.target, k);
      const ts = e.scaleTarget || 1;
      e.group.scale.lerp(new THREE.Vector3(ts, ts, ts), k);
    });

    if (flashLabel.userData.el.style.opacity === '1' && performance.now() > flashUntil) {
      flashLabel.userData.el.style.opacity = '0';
    }

    const meshes = S.entries.map((e) => e.group);
    const hit = stage.pick(meshes);
    const id = hit?.id || null;
    if (id !== hoverId) {
      hoverId = id;
      if (id) {
        const e = S.entries.find((x) => x.group.userData.pickId === id);
        const n = S.entries.filter((x) => x.idx === e.idx).findIndex((x) => x === e) + 1;
        const isHi = (e.hash & (S.cap / 2)) !== 0;
        hoverEl.innerHTML = `<div class="h-title">${e.key}</div>
          <div class="h-note">hash = 0x${e.hash.toString(16)} · index = ${e.idx}</div>
          <div class="h-note">桶内第 ${n} 个 · ${isHi ? 'hash & oldCap ≠ 0（hi）' : 'hash & oldCap = 0（lo）'}</div>`;
        hoverEl.classList.add('show');
      } else {
        hoverEl.classList.remove('show');
      }
    }
  });

  /* 初始内容：先放 6 个，展示链表与负载 */
  ['a', 'b', 'c', 'd', 'e', 'f'].forEach((k, i) => {
    const h = hashOf(k + 1);
    const idx = h & 15;
    createNode(k + 1, h, idx);
  });
  relayout();
  updateHud();

  renderLegend(legend, [
    { color: '#2f5b8f', dot: true, label: '节点（lo，扩容后留在原位）' },
    { color: '#bf4327', dot: true, label: 'hi（扩容后挪到 j + oldCap）' },
    { color: '#efe6d2', dot: true, label: '空桶' },
    { color: '#e7edf5', dot: true, label: '扩容新增的桶' },
  ]);

  flash('put(key) → hash 扰动 → (n-1) & hash → 挂链或树化');

  return () => {
    onFrame();
    caption.dispose();
    hoverEl.classList.remove('show');
    S.entries.forEach((e) => {
      e.box.material.dispose();
    });
    stage.renderer.domElement.style.cursor = 'default';
  };
}
