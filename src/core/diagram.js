import * as THREE from 'three';
import { C, makeLabel, paperCard, sketchCurve, arrowLine, disposeObject } from './sketch.js';
import { renderLegend } from './ui.js';

const PALETTE = {
  red: C.red, blue: C.blue, green: C.green, ink: C.ink, paper: C.paper,
  violet: C.violet, yellow: C.yellow, faint: C.faint, white: 0xffffff, gray: 0x8a7f6c,
};

const col = (v, fb = 'ink') => (typeof v === 'number' ? v : (PALETTE[v] ?? PALETTE[fb]));
const stripTags = (s) => String(s).replace(/<[^>]+>/g, '');

/** 节点简写 */
export const N = (id, label, x, y, sub = '', extra = {}) => ({
  id, label, sub, at: [x, y, extra.z ?? 0], ...extra,
});

/** 连线简写 */
export const E = (from, to, extra = {}) => ({ from, to, ...extra });

function anchorOf(a, b, na, nb) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    const s = Math.sign(dx) || 1;
    return new THREE.Vector3(a.x + s * (na.w / 2 + 0.06), a.y, a.z);
  }
  const s = Math.sign(dy) || 1;
  return new THREE.Vector3(a.x, a.y + s * (na.h / 2 + 0.06), a.z);
}

export function makeNodeMesh(n) {
  const g = new THREE.Group();
  const w = n.w ?? 1.62;
  const h = n.h ?? 0.72;
  const kind = n.kind || 'card';
  const fill = col(n.fill, 'paper');

  if (kind === 'box') {
    const geo = new THREE.BoxGeometry(w, h, n.d ?? 0.5);
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: fill }));
    g.add(mesh);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color: C.ink, transparent: true, opacity: 0.35 }),
    );
    g.add(edges);
  } else if (kind === 'cyl') {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(w / 2, w / 2, h, 20),
      new THREE.MeshLambertMaterial({ color: fill }),
    );
    g.add(mesh);
  } else if (kind === 'sphere') {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(Math.min(w, h) / 2, 20, 14),
      new THREE.MeshLambertMaterial({ color: fill }),
    );
    g.add(mesh);
  } else if (kind === 'ring') {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(w / 2, 0.06, 8, 40),
      new THREE.MeshLambertMaterial({ color: fill }),
    );
    g.add(mesh);
  } else {
    g.add(paperCard(w, h, { color: fill }));
  }

  const title = makeLabel(n.label, { position: new THREE.Vector3(0, n.sub ? 0.11 : 0, 0.03) });
  title.userData.el.style.fontSize = `${n.fs ?? 13}px`;
  title.userData.el.style.color = n.textColor ?? 'var(--ink)';
  title.userData.el.style.maxWidth = `${Math.round(w * 78)}px`;
  title.userData.el.style.whiteSpace = 'normal';
  title.userData.el.style.lineHeight = '1.2';
  g.add(title);

  if (n.sub) {
    const sub = makeLabel(n.sub, { position: new THREE.Vector3(0, -0.16, 0.03) });
    sub.userData.el.classList.add('node-sub');
    sub.userData.el.style.fontSize = `${n.subFs ?? 10}px`;
    sub.userData.el.style.color = 'var(--ink-soft)';
    sub.userData.el.style.maxWidth = `${Math.round(w * 82)}px`;
    sub.userData.el.style.whiteSpace = 'normal';
    sub.userData.el.style.lineHeight = '1.2';
    g.add(sub);
  }

  g.userData.pickId = n.id;
  g.userData.titleEl = title.userData.el;
  g.userData.subEl = null;
  g.userData.base = { fill, label: n.label, sub: n.sub };
  return g;
}

function fitCamera(stage, spec) {
  const halfW = (n) => (n.w ?? 1.62) / 2;
  const halfH = (n) => (n.h ?? 0.72) / 2;
  const narrow = typeof window !== 'undefined' && window.matchMedia?.('(max-width: 700px)').matches;
  const padX = narrow ? 1.45 : 1.3;
  const padY = narrow ? 0.95 : 0.85;
  // 窄屏舞台接近正方形，必须用真实宽高比算距离；桌面维持原来的 1.55 观感
  const aspect = narrow ? (stage?.camera?.aspect || 1.55) : 1.55;
  const minX = Math.min(...spec.nodes.map((n) => n.at[0] - halfW(n))) - padX;
  const maxX = Math.max(...spec.nodes.map((n) => n.at[0] + halfW(n))) + padX;
  const minY = Math.min(...spec.nodes.map((n) => n.at[1] - halfH(n))) - padY;
  const maxY = Math.max(...spec.nodes.map((n) => n.at[1] + halfH(n))) + 1.15;
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const tan = Math.tan(THREE.MathUtils.degToRad(19));
  const dist = Math.max((maxY - minY) / 2 / tan, (maxX - minX) / 2 / (tan * aspect)) * 1.12;
  return { pos: [cx, cy + dist * 0.16, dist], target: [cx, cy, 0] };
}

export function build(ctx, spec) {
  const { stage, controls, legend, hoverEl } = ctx;
  const root = stage.root;
  const cam = spec.camera || fitCamera(stage, spec);
  const camPos = new THREE.Vector3(...cam.pos);
  const camTar = new THREE.Vector3(...cam.target);
  stage.setCamera(camPos, camTar);
  stage.setAutoRotate(0);
  const halfV = camPos.distanceTo(camTar) * Math.tan(THREE.MathUtils.degToRad(19));

  const nodes = new Map();
  const groups = [];
  const W = {};

  spec.nodes.forEach((n) => {
    const g = makeNodeMesh(n);
    g.position.set(...n.at);
    root.add(g);
    nodes.set(n.id, { spec: n, g, w: n.w ?? 1.62, h: n.h ?? 0.72 });
    groups.push(g);
    W[n.id] = { w: n.w ?? 1.62, h: n.h ?? 0.72, pos: new THREE.Vector3(...n.at) };
  });

  const edgeObjs = [];
  (spec.edges || []).forEach((e) => {
    const a = nodes.get(e.from);
    const b = nodes.get(e.to);
    if (!a || !b) return;
    const pa = a.g.position;
    const pb = b.g.position;
    const p1 = anchorOf(pa, pb, a, b);
    const p2 = anchorOf(pb, pa, b, a);
    const line = arrowLine(p1, p2, {
      color: col(e.color, 'faint'),
      radius: e.width ?? 0.011,
      dashed: !!e.dashed,
      bow: e.bow ?? 0,
      opacity: e.opacity ?? 0.75,
    });
    root.add(line);
    edgeObjs.push({ e, obj: line });
    if (e.label) {
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      mid.y += 0.16;
      const lb = makeLabel(e.label, { position: mid });
      lb.userData.el.classList.add('edge-label');
      lb.userData.el.style.fontSize = '9.5px';
      lb.userData.el.style.color = 'var(--ink-soft)';
      lb.userData.el.style.background = 'rgba(251,247,236,.85)';
      lb.userData.el.style.padding = '0 3px';
      lb.userData.el.style.borderRadius = '2px';
      root.add(lb);
    }
  });

  /* 标题 */
  if (spec.title) {
    const t = makeLabel(spec.title, { position: new THREE.Vector3(...(spec.titleAt || [camTar.x, camTar.y + halfV * 0.84, camTar.z])) });
    t.userData.el.classList.add('scene-title');
    t.userData.el.style.fontSize = '14px';
    t.userData.el.style.color = 'var(--ink-soft)';
    root.add(t);
  }

  /* 字幕 */
  const caption = makeLabel('', { position: new THREE.Vector3(...(spec.captionAt || [camTar.x, camTar.y - halfV * 0.78, camTar.z])) });
  caption.userData.el.className = 'label-3d step-caption';
  root.add(caption);

  /* 分步 */
  const S = { step: -1, playing: false, acc: 0, tween: null, auto: spec.autoSec ?? 2.8 };

  function applyStep(i) {
    S.step = i;
    const st = spec.steps?.[i];

    spec.nodes.forEach((n) => {
      const node = nodes.get(n.id);
      const base = node.g.userData.base;
      node.g.userData.titleEl.innerHTML = base.label;
      node.g.userData.titleEl.style.color = node.spec.textColor ?? 'var(--ink)';
      if (node.g.userData.subEl) node.g.userData.subEl.innerHTML = base.sub || '';
      const mesh = node.g.children.find((c) => c.isMesh);
      if (mesh?.material?.color) mesh.material.color.setHex(col(base.fill, 'paper'));
      node.g.traverse((o) => {
        if (o.isMesh) {
          o.material.transparent = true;
          o.material.opacity = 1;
        }
        if (o.isCSS2DObject) o.userData.el.style.opacity = '1';
      });
      node.g.scale.setScalar(1);
    });

    if (!st) {
      caption.userData.el.style.display = 'none';
      return;
    }
    caption.userData.el.style.display = '';
    caption.userData.el.innerHTML = `
      <div class="sc-head"><span class="sc-idx">${i + 1}/${spec.steps.length}</span>${st.title || ''}</div>
      <div class="sc-body">${st.text || ''}</div>`;
    // 长文案可能超出舞台边界：按舞台矩形把 caption 夹回可视范围
    requestAnimationFrame(() => {
      const el = caption.userData.el;
      el.style.marginLeft = '0px';
      const stageEl = el.closest('.stage');
      if (!stageEl) return;
      const r = el.getBoundingClientRect();
      const sr = stageEl.getBoundingClientRect();
      const pad = 10;
      let dx = 0;
      if (r.left < sr.left + pad) dx = sr.left + pad - r.left;
      else if (r.right > sr.right - pad) dx = sr.right - pad - r.right;
      let dy = 0;
      if (r.bottom > sr.bottom - pad) dy = sr.bottom - pad - r.bottom;
      if (dx) el.style.marginLeft = `${dx}px`;
      if (dy) el.style.marginTop = `${dy}px`;
    });

    // 三维画布对读屏是图片，步骤变化另外播报到隐藏的 live 区域
    const live = document.getElementById('scene-live');
    if (live) live.textContent = `第 ${i + 1} 步，共 ${spec.steps.length} 步：${stripTags(st.title || '')}。${stripTags(st.text || '')}`;

    const focus = st.focus || [];
    if (focus.length && st.dim !== false) {
      spec.nodes.forEach((n) => {
        if (focus.includes(n.id)) return;
        const node = nodes.get(n.id);
        node.g.traverse((o) => {
          if (o.isMesh) o.material.opacity = 0.26;
          if (o.isCSS2DObject) o.userData.el.style.opacity = '0.34';
        });
      });
    }

    Object.entries(st.states || {}).forEach(([id, s]) => {
      const node = nodes.get(id);
      if (!node) return;
      if (s.fill) {
        node.g.traverse((o) => {
          if (o.isMesh && o.material?.color) o.material.color.setHex(col(s.fill));
        });
      }
      if (s.label != null) node.g.userData.titleEl.innerHTML = s.label;
      if (s.textColor) node.g.userData.titleEl.style.color = s.textColor;
      if (s.sub != null) {
        const subEl = node.g.children.find((c) => c.isCSS2DObject && c.position.y < 0);
        if (subEl) {
          subEl.userData.el.innerHTML = s.sub;
          subEl.userData.el.style.opacity = '1';
        }
      }
    });

    if (st.camera) {
      const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (calm) {
        stage.camera.position.set(...st.camera.pos);
        stage.controls.target.set(...st.camera.target);
        stage.controls.update();
        S.tween = null;
      } else S.tween = {
        t: 0,
        fromPos: stage.camera.position.clone(),
        toPos: new THREE.Vector3(...st.camera.pos),
        fromTar: stage.controls.target.clone(),
        toTar: new THREE.Vector3(...st.camera.target),
      };
    }
  }

  /* 控件 */
  function go(i) {
    const idx = Math.max(-1, Math.min((spec.steps?.length || 0) - 1, i));
    applyStep(idx);
  }

  let autoBtn = null;
  const setPlaying = (v) => {
    S.playing = v;
    if (autoBtn) {
      autoBtn.textContent = v ? '⏸ 暂停' : '▶ 自动';
      autoBtn.classList.toggle('on', v);
      autoBtn.setAttribute('aria-pressed', v ? 'true' : 'false');
      autoBtn.setAttribute('aria-label', v ? '暂停自动播放步骤' : '自动播放步骤');
    }
  };

  if (spec.steps?.length) {
    go(0);
    controls.button({ label: '← 上一步', onClick: () => { setPlaying(false); go(S.step - 1); } });
    controls.button({ label: '下一步 →', solid: true, onClick: () => { setPlaying(false); go(S.step + 1); } });
    autoBtn = controls.button({ label: '▶ 自动', onClick: () => {
      if (S.playing) { setPlaying(false); return; }        // 再点一次 = 暂停
      if (S.step >= spec.steps.length - 1) go(0);          // 已播完：从头播
      S.acc = S.auto * 0.6;                                 // 先推进一小步，避免“点了没反应”
      setPlaying(true);
    } });
    autoBtn.setAttribute('aria-pressed', 'false');
    autoBtn.setAttribute('aria-label', '自动播放步骤');
    controls.button({ label: '重置', onClick: () => { setPlaying(false); go(0); } });
  }

  spec.controls?.(controls, { stage, nodes, applyStep, go, S });

  /* 悬停 */
  let hoverId = null;
  const onFrame = stage.onFrame((dt) => {
    if (S.tween) {
      S.tween.t = Math.min(1, S.tween.t + dt * 1.8);
      const k = 1 - Math.pow(1 - S.tween.t, 3);
      stage.camera.position.lerpVectors(S.tween.fromPos, S.tween.toPos, k);
      stage.controls.target.lerpVectors(S.tween.fromTar, S.tween.toTar, k);
      if (S.tween.t >= 1) S.tween = null;
    }

    if (S.playing) {
      S.acc += dt;
      if (S.acc > S.auto) {
        S.acc = 0;
        if (S.step < (spec.steps?.length || 0) - 1) go(S.step + 1);
        else setPlaying(false);
      }
    }

    if (spec.steps?.length) {
      const focus = spec.steps[S.step]?.focus || [];
      focus.forEach((id) => {
        const node = nodes.get(id);
        if (node) node.g.scale.setScalar(1 + Math.sin(performance.now() / 260) * 0.015);
      });
    }

    const hit = stage.pick(groups);
    const id = hit?.id || null;
    if (id !== hoverId) {
      hoverId = id;
      if (id) {
        const n = nodes.get(id).spec;
        hoverEl.innerHTML = `<div class="h-title">${n.label}</div>${n.sub ? `<div class="h-note">${n.sub}</div>` : ''}`;
        hoverEl.classList.add('show');
        stage.renderer.domElement.style.cursor = 'pointer';
      } else {
        hoverEl.classList.remove('show');
        stage.renderer.domElement.style.cursor = 'default';
      }
    }
  });

  const STEP_COLORS = ['#bf4327', '#2f5b8f', '#3d7a52', '#6b4a8f', '#c98a2b'];
  const fallback = (spec.steps || []).slice(0, 5).map((s, i) => ({
    color: STEP_COLORS[i % STEP_COLORS.length],
    dot: true,
    label: `${i + 1}. ${s.title.length > 10 ? s.title.slice(0, 10) + '…' : s.title}`,
    ids: s.focus || [],
    step: i,
  }));
  const legendEls = renderLegend(legend, spec.legend || fallback);

  function highlight(ids) {
    if (!ids) { applyStep(S.step); return; }
    nodes.forEach((node, id) => {
      const on = ids.includes(id);
      node.g.traverse((o) => {
        if (o.isMesh) { o.material.transparent = true; o.material.opacity = on ? 1 : 0.12; }
        if (o.isCSS2DObject) o.userData.el.style.opacity = on ? '1' : '0.18';
      });
    });
  }

  legendEls.forEach(({ el, item }) => {
    if (!item.ids && item.step == null) return;
    el.style.cursor = 'pointer';
    el.addEventListener('mouseenter', () => highlight(item.ids));
    el.addEventListener('mouseleave', () => highlight(null));
    el.addEventListener('click', () => {
      if (item.step != null) go(item.step);
      else highlight(item.ids);
    });
  });

  /* 点节点：跳到包含它的那一步，让「点图」有反馈 */
  const canvasEl = stage.renderer.domElement;
  let downPt = null;
  const onCanvasDown = (e) => {
    if (e.button === 0) downPt = { x: e.clientX, y: e.clientY, t: performance.now() };
  };
  const onCanvasUp = (e) => {
    if (!downPt) return;
    const moved = Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y);
    const held = performance.now() - downPt.t;
    downPt = null;
    if (moved > 6 || held > 700) return;            // 拖动 / 长按留给 OrbitControls
    const hit = stage.pick(groups, e.clientX, e.clientY);
    if (!hit) return;
    const idx = (spec.steps || []).findIndex((st) => (st.focus || []).includes(hit.id));
    if (idx >= 0) { setPlaying(false); go(idx); }
  };
  canvasEl.addEventListener('pointerdown', onCanvasDown);
  canvasEl.addEventListener('pointerup', onCanvasUp);

  /* ---------------- 标签避让：重叠的低优先级标签先隐藏 ---------------- */
  const layer = stage.labelRenderer.domElement;
  const elsHidden = [];
  function declutter() {
    const els = [...layer.querySelectorAll('.label-3d')];
    const rank = (el) =>
      el.classList.contains('step-caption') ? 9
        : el.classList.contains('note') || el.classList.contains('year') ? 1
          : el.classList.contains('card-label') ? 2 : 3;
    const items = els.map((el) => {
      el.style.visibility = '';
      const r = el.getBoundingClientRect();
      return { el, r, rank: rank(el), area: r.width * r.height };
    }).sort((a, b) => b.rank - a.rank || b.area - a.area);
    const kept = [];
    for (const it of items) {
      if (!it.r.width || !it.r.height) continue;
      if (it.rank === 9) { kept.push(it.r); continue; }
      const clash = kept.some((k) => {
        const w = Math.min(it.r.right, k.right) - Math.max(it.r.left, k.left);
        const h = Math.min(it.r.bottom, k.bottom) - Math.max(it.r.top, k.top);
        if (w <= 0 || h <= 0) return false;
        return (w * h) / Math.max(1, Math.min(it.area, k.width * k.height)) > 0.35;
      });
      if (clash) { it.el.style.visibility = 'hidden'; elsHidden.push(it.el); }
      else kept.push(it.r);
    }
  }
  let acc = 0;
  let lastCam = '';
  const offDeclutter = stage.onFrame((dt) => {
    acc += dt;
    if (acc < 0.2) return;
    acc = 0;
    const key = `${stage.camera.position.x.toFixed(2)},${stage.camera.position.y.toFixed(2)},${stage.camera.position.z.toFixed(2)}`;
    if (key === lastCam) return;
    lastCam = key;
    declutter();
  });
  setTimeout(declutter, 60);

  return () => {
    onFrame();
    offDeclutter();
    elsHidden.forEach((el) => { el.style.visibility = ''; });
    canvasEl.removeEventListener('pointerdown', onCanvasDown);
    canvasEl.removeEventListener('pointerup', onCanvasUp);
    groups.forEach((g) => disposeObject(g));
    edgeObjs.forEach((o) => disposeObject(o.obj));
    hoverEl.classList.remove('show');
    stage.renderer.domElement.style.cursor = 'default';
  };
}
