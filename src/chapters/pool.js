import * as THREE from 'three';
import { C, makeLabel, paperCard, sketchCurve, disposeObject } from '../core/sketch.js';
import { renderLegend } from '../core/ui.js';
import { createCaption } from '../core/caption.js';

/**
 * B3 线程池：四级瀑布
 * 任务从左侧进入 → core 池 → 队列 → 非核心池 → 拒绝区
 */

const MAX_CORE = 6;
const MAX_TOTAL = 8;
const SPAWN = new THREE.Vector3(-5.15, 0.75, 0);
const CORE_X = -3.9;
const QUEUE_X = -0.5;
const EXTRA_X = 2.5;
const REJECT_X = 4.7;

const COLORS = {
  wait: 0xf0cf68,
  run: 0x2f5b8f,
  done: 0x3d7a52,
  reject: 0xbf4327,
};

export function mount({ stage, controls, legend, hoverEl }) {
  const caption = createCaption(stage.renderer.domElement.parentElement);
  const poolTar = new THREE.Vector3(0, 0.55, 0.2);
  const poolPos = new THREE.Vector3(0.2, 8.4, 8.2);
  if (window.matchMedia?.('(max-width: 700px)').matches) poolPos.sub(poolTar).multiplyScalar(1.5).add(poolTar);
  stage.setCamera(poolPos, poolTar);
  stage.setAutoRotate(0);

  const root = stage.root;

  /* ---------------- 参数与状态 ---------------- */
  const S = {
    running: true,
    core: 3,
    max: 6,
    qcap: 8,
    rate: 2.4,
    cost: 1.2,
    keepAlive: 5,
    simTime: 0,
    acc: 0,
    seq: 0,
    completed: 0,
    rejected: 0,
    queue: [],
    workers: [],
    tasks: [],
  };

  const dynamic = new THREE.Group();
  root.add(dynamic);
  const taskGeo = new THREE.BoxGeometry(0.3, 0.3, 0.3);

  const fmt = (n) => String(n).padStart(2, '0');

  /* ---------------- 静态：四个工位 ---------------- */
  function zonePlate(x, w, d, label, color) {
    const g = new THREE.Group();
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.06, d),
      new THREE.MeshLambertMaterial({ color: 0xf6efdd }),
    );
    plate.position.set(x, 0.03, 0);
    g.add(plate);

    const edge = sketchCurve([
      new THREE.Vector3(x - w / 2, 0.07, -d / 2),
      new THREE.Vector3(x + w / 2, 0.07, -d / 2),
      new THREE.Vector3(x + w / 2, 0.07, d / 2),
      new THREE.Vector3(x - w / 2, 0.07, d / 2),
    ], { color: C.ink, opacity: 0.22, radius: 0.006, closed: true, amp: 0.003, segments: 40 });
    g.add(edge);

    const lb = makeLabel(label, { position: new THREE.Vector3(x, -0.02, d / 2 + 0.32) });
    lb.userData.el.style.fontSize = '12px';
    lb.userData.el.style.color = color || 'var(--ink-soft)';
    g.add(lb);
    return g;
  }

  root.add(zonePlate(CORE_X, 2.3, 4.6, 'corePoolSize', '#bf4327'));
  root.add(zonePlate(QUEUE_X, 2.6, 4.2, 'workQueue', '#2f5b8f'));
  root.add(zonePlate(EXTRA_X, 1.9, 3.4, 'max - core', '#6b4a8f'));
  root.add(zonePlate(REJECT_X, 1.5, 1.6, '拒绝策略', '#bf4327'));

  /* 拒绝桶 */
  const bin = new THREE.Group();
  const binMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.36, 0.55, 16, 1, true),
    new THREE.MeshLambertMaterial({ color: 0xbf4327, side: THREE.DoubleSide, transparent: true, opacity: 0.55 }),
  );
  binMesh.position.set(REJECT_X, 0.33, 0);
  bin.add(binMesh);
  const binBottom = new THREE.Mesh(
    new THREE.CircleGeometry(0.36, 16),
    new THREE.MeshLambertMaterial({ color: 0xbf4327, transparent: true, opacity: 0.35 }),
  );
  binBottom.rotation.x = -Math.PI / 2;
  binBottom.position.set(REJECT_X, 0.08, 0);
  bin.add(binBottom);
  root.add(bin);

  /* 通路箭头：core → queue → extra */
  const flowPts = [
    new THREE.Vector3(CORE_X + 1.2, 0.12, 0),
    new THREE.Vector3(QUEUE_X, 0.12, 0),
    new THREE.Vector3(EXTRA_X, 0.12, 0),
    new THREE.Vector3(REJECT_X, 0.12, 0),
  ];
  root.add(sketchCurve(flowPts, { color: C.ink, opacity: 0.28, radius: 0.012, amp: 0.004, dashed: true, dashScale: 1.4, segments: 60 }));

  /* 入口 */
  const door = makeLabel('submit()', { position: new THREE.Vector3(SPAWN.x + 0.25, 1.45, 0) });
  door.userData.el.style.fontSize = '13px';
  door.userData.el.style.color = 'var(--ink)';
  door.userData.el.style.borderBottom = '1.5px solid var(--ink)';
  root.add(door);

  /* ---------------- 队列槽位 ---------------- */
  const SLOTS = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const x = QUEUE_X - 0.72 + c * 0.72;
      const z = -1.35 + r * 0.9;
      SLOTS.push(new THREE.Vector3(x, 0.72, z));
    }
  }
  const slotFrames = SLOTS.map((p) => {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.16, 0.2, 18),
      new THREE.MeshBasicMaterial({ color: C.blue, transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(p).setY(0.13);
    g.add(ring);
    return g;
  });
  slotFrames.forEach((g) => root.add(g));

  /* ---------------- 线程工位 ---------------- */
  function buildWorkers() {
    S.workers.forEach((w) => {
      dynamic.remove(w.group);
      disposeObject(w.group);
    });
    S.workers = [];

    for (let i = 0; i < S.max; i++) {
      const isCore = i < S.core;
      const z = isCore
        ? (i - (S.core - 1) / 2) * 0.78
        : (i - S.core - (S.max - S.core - 1) / 2) * 0.72;
      const x = isCore ? CORE_X : EXTRA_X;

      const group = new THREE.Group();
      group.position.set(x, 0, z);

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.28, 0.12, 14),
        new THREE.MeshLambertMaterial({ color: isCore ? 0xdfdfd2 : 0xe6dcea }),
      );
      base.position.y = 0.06;
      group.add(base);

      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.72, 8),
        new THREE.MeshLambertMaterial({ color: 0x8a7f6c }),
      );
      pole.position.y = 0.42;
      group.add(pole);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.17, 0.028, 8, 22),
        new THREE.MeshLambertMaterial({ color: C.faint }),
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.86;
      group.add(ring);

      const lbl = makeLabel(isCore ? `C${i + 1}` : `E${i - S.core + 1}`, {
        position: new THREE.Vector3(0, -0.02, 0.02),
      });
      lbl.userData.el.style.fontSize = '10px';
      lbl.userData.el.style.color = isCore ? 'var(--red)' : 'var(--violet)';
      group.add(lbl);

      const w = { id: i, core: isCore, x, z, group, ring, active: false, busy: false, task: null, until: 0, idleAt: 0 };
      S.workers.push(w);
      dynamic.add(group);
      setWorkerActive(w, false);
    }
  }

  function setWorkerActive(w, active) {
    w.active = active;
    w.group.traverse((o) => {
      if (o.isMesh) {
        o.material.transparent = !active;
        o.material.opacity = active ? 1 : 0.18;
      }
    });
    w.group.children.forEach((c) => {
      if (c.isCSS2DObject) c.userData.el.style.opacity = active ? '1' : '0.25';
    });
  }

  /* ---------------- 任务 ---------------- */
  function makeTask() {
    const mesh = new THREE.Mesh(
      taskGeo,
      new THREE.MeshLambertMaterial({ color: COLORS.wait }),
    );
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(taskGeo),
      new THREE.LineBasicMaterial({ color: C.ink, transparent: true, opacity: 0.55 }),
    );
    mesh.add(edges);
    mesh.position.copy(SPAWN);
    mesh.userData.pickId = `task-${++S.seq}`;
    dynamic.add(mesh);
    return { id: S.seq, state: 'wait', mesh, target: SPAWN.clone(), worker: null, slot: -1 };
  }

  function setTaskState(t, state, target) {
    t.state = state;
    t.mesh.material.color.setHex(COLORS[state] || COLORS.wait);
    if (target) t.target.copy(target);
  }

  function removeTask(t) {
    dynamic.remove(t.mesh);
    t.mesh.material.dispose();
    t.mesh.children.forEach((c) => c.geometry?.dispose?.());
    t.mesh = null;
    S.tasks = S.tasks.filter((x) => x !== t);
  }

  function poolSize() {
    return S.workers.filter((w) => w.active).length;
  }

  function freeWorker() {
    return S.workers.find((w) => !w.active)
      || S.workers.find((w) => w.active && !w.busy && !w.core && w.idleAt && S.simTime - w.idleAt > 1)
      || S.workers.find((w) => w.active && !w.busy);
  }

  function assign(t, w) {
    w.active || setWorkerActive(w, true);
    w.busy = true;
    w.task = t;
    w.until = S.simTime + S.cost;
    setTaskState(t, 'run', new THREE.Vector3(w.x, 1.22, w.z));
    t.worker = w;
  }

  function dispatch(t) {
    if (poolSize() < S.core) {
      const w = S.workers.find((x) => x.core && !x.active);
      if (w) return assign(t, w);
    }
    if (S.queue.length < S.qcap) {
      S.queue.push(t);
      t.slot = S.queue.length - 1;
      setTaskState(t, 'wait', SLOTS[t.slot] || new THREE.Vector3(QUEUE_X, 0.9, 0));
      return;
    }
    if (poolSize() < S.max) {
      const w = S.workers.find((x) => !x.core && !x.active);
      if (w) {
        setWorkerActive(w, true);
        w.idleAt = 0;
        return assign(t, w);
      }
    }
    S.rejected++;
    setTaskState(t, 'reject', new THREE.Vector3(REJECT_X, 0.5, 0));
  }

  function complete(w) {
    const t = w.task;
    w.busy = false;
    w.task = null;
    w.idleAt = S.simTime;
    S.completed++;
    if (t) {
      setTaskState(t, 'done', new THREE.Vector3(t.mesh.position.x, t.mesh.position.y + 0.32, t.mesh.position.z));
      t.target = new THREE.Vector3(t.mesh.position.x, t.mesh.position.y + 0.32, t.mesh.position.z);
      t.dieAt = S.simTime + 0.55;
    }

    // 队列里的下一个任务顶上
    if (S.queue.length) {
      const next = S.queue.shift();
      S.queue.forEach((q, i) => {
        q.slot = i;
        q.target.copy(SLOTS[i] || new THREE.Vector3(QUEUE_X, 0.9, 0));
      });
      assign(next, w);
    } else if (!w.core) {
      // 非核心线程空闲，稍后回收
      w.idleAt = S.simTime;
    }
  }

  function resetSim() {
    S.tasks.slice().forEach(removeTask);
    S.tasks = [];
    S.queue = [];
    S.simTime = 0;
    S.acc = 0;
    S.completed = 0;
    S.rejected = 0;
    buildWorkers();
  }

  buildWorkers();

  /* ---------------- ctl 位条 ---------------- */
  const ctlGroup = new THREE.Group();
  ctlGroup.position.set(0, -0.62, 2.6);
  root.add(ctlGroup);

  const bitMeshes = [];
  const bitGeo = new THREE.PlaneGeometry(0.15, 0.3);
  for (let i = 0; i < 32; i++) {
    const m = new THREE.Mesh(bitGeo, new THREE.MeshBasicMaterial({ color: 0xd9cfb8 }));
    m.position.x = (i - 15.5) * 0.185;
    ctlGroup.add(m);
    bitMeshes.push(m);
  }
  const ctlLabel = makeLabel('ctl：高 3 位 runState · 低 29 位 workerCount', {
    position: new THREE.Vector3(0, 0.34, 0),
  });
  ctlLabel.userData.el.style.fontSize = '10.5px';
  ctlLabel.userData.el.style.color = 'var(--ink-soft)';
  ctlGroup.add(ctlLabel);

  const sepLeft = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-2.78, -0.22, 0.01), new THREE.Vector3(-2.78, 0.22, 0.01),
    ]),
    new THREE.LineBasicMaterial({ color: C.red, transparent: true, opacity: 0.7 }),
  );
  ctlGroup.add(sepLeft);

  function paintCtl() {
    const wc = poolSize();
    for (let i = 0; i < 32; i++) {
      const bit = 31 - i;
      const on = ((0b111 << 29) | wc) & (1 << bit);
      const isState = bit >= 29;
      bitMeshes[i].material.color.setHex(on ? (isState ? 0xbf4327 : 0x2f5b8f) : 0xd9cfb8);
      bitMeshes[i].material.opacity = on ? 1 : 0.55;
      bitMeshes[i].material.transparent = true;
    }
  }
  paintCtl();

  /* ---------------- 控制条 ---------------- */
  const readings = {};
  controls.button({ label: '⏸ 暂停', key: 'play', solid: true, onClick: () => togglePlay() });
  controls.button({ label: '单步', onClick: () => stepOnce() });
  controls.button({ label: '重置', onClick: () => resetSim() });
  controls.spacer();
  readings.pool = controls.readout('pool', { label: 'pool', value: '0' });
  readings.active = controls.readout('active', { label: 'active', value: '0' });
  readings.queue = controls.readout('queue', { label: 'queue', value: '0' });
  readings.rej = controls.readout('rej', { label: 'rejected', value: '0' });
  readings.done = controls.readout('done', { label: 'done', value: '0' });

  function togglePlay() {
    S.running = !S.running;
    const btn = document.querySelector('#controls .btn.solid');
    if (btn) btn.textContent = S.running ? '⏸ 暂停' : '▶ 继续';
  }

  controls.range('core', {
    label: 'core', min: 1, max: MAX_CORE, step: 1, value: S.core, fmt: (v) => String(v),
    onInput: (v) => { S.core = v; if (S.max < v) S.max = v; resetSim(); paintCtl(); },
  });
  controls.range('max', {
    label: 'max', min: 2, max: MAX_TOTAL, step: 1, value: S.max, fmt: (v) => String(v),
    onInput: (v) => { S.max = Math.max(v, S.core); resetSim(); paintCtl(); },
  });
  controls.range('qcap', {
    label: 'queue', min: 1, max: 12, step: 1, value: S.qcap, fmt: (v) => String(v),
    onInput: (v) => { S.qcap = v; },
  });
  controls.range('rate', {
    label: '到达 /s', min: 0.3, max: 5, step: 0.1, value: S.rate, fmt: (v) => v.toFixed(1),
    onInput: (v) => { S.rate = v; },
  });
  controls.range('cost', {
    label: '耗时 s', min: 0.3, max: 3, step: 0.1, value: S.cost, fmt: (v) => v.toFixed(1),
    onInput: (v) => { S.cost = v; },
  });

  function stepOnce() {
    S.running = false;
    simulate(0.5);
    const btn = document.querySelector('#controls .btn.solid');
    if (btn) btn.textContent = '▶ 继续';
  }

  /* ---------------- 模拟 ---------------- */
  function simulate(dt) {
    S.simTime += dt;

    // 到达
    S.acc += dt * S.rate;
    while (S.acc >= 1) {
      S.acc -= 1;
      const t = makeTask();
      S.tasks.push(t);
      dispatch(t);
    }

    // 线程完成
    S.workers.forEach((w) => {
      if (w.active && w.busy && S.simTime >= w.until) complete(w);
    });

    // 非核心线程空闲回收
    S.workers.forEach((w) => {
      if (w.active && !w.core && !w.busy && w.idleAt && S.simTime - w.idleAt > S.keepAlive) {
        setWorkerActive(w, false);
        w.idleAt = 0;
      }
    });

    // 任务动画
    S.tasks.slice().forEach((t) => {
      const m = t.mesh;
      if (!m) return;
      const k = 1 - Math.exp(-dt * 9);
      m.position.lerp(t.target, k);
      if (t.state === 'run') {
        m.rotation.y += dt * 2.2;
      }
      if (t.state === 'done') {
        m.rotation.y += dt * 5;
        m.scale.multiplyScalar(1 - dt * 1.6);
        if (S.simTime > (t.dieAt || 0)) removeTask(t);
      }
      if (t.state === 'reject') {
        m.scale.multiplyScalar(1 - dt * 2.2);
        m.position.y += dt * 0.4;
        if (m.scale.x < 0.05) removeTask(t);
      }
    });
  }

  /* ---------------- 悬停 ---------------- */
  let hoverId = null;
  const onFrame = stage.onFrame((dt) => {
    if (S.running) simulate(dt);
    else simulate(0);

    if (readings.pool) {
      readings.pool.setText(String(poolSize()));
      readings.active.setText(String(S.workers.filter((w) => w.busy).length));
      readings.queue.setText(`${S.queue.length}/${S.qcap}`);
      readings.rej.setText(String(S.rejected));
      readings.done.setText(String(S.completed));
    }
    paintCtl();
    {
      const pool = poolSize();
      const q = S.queue.length;
      const active = S.workers.filter((w) => w.busy).length;
      if (pool < S.core) {
        caption.set(`<b>建核心线程</b>pool ${pool}/${S.core}，还没到 core，新任务直接新建 Worker，不进队列（活跃 ${active}）。`);
      } else if (q >= S.qcap && pool < S.max) {
        caption.set(`<b>扩到 max</b>队列 ${q}/${S.qcap} 已满 → 新建线程，上限 max=${S.max}（现在 pool ${pool}）。`);
      } else if (q >= S.qcap && pool >= S.max) {
        caption.set(`<b>拒绝策略</b>core ${S.core} 满、队列 ${S.qcap} 满、pool 到 ${pool}/${S.max}；新任务交给拒绝策略（默认 AbortPolicy 抛异常）。`);
      } else if (q > 0) {
        caption.set(`<b>先入队</b>core 已占满 → 任务进队列排队 ${q}/${S.qcap}；队列满了才扩到 max=${S.max}（pool ${pool}）。`);
      } else {
        caption.set(`<b>队列空闲</b>pool ${pool}（core ${S.core} / max ${S.max}），下一个任务先进队列，队列满了才会扩线程。`);
      }    }

    const meshes = S.tasks.map((t) => t.mesh).filter(Boolean);
    const hit = stage.pick(meshes);
    const id = hit?.id || null;
    if (id !== hoverId) {
      hoverId = id;
      if (id) {
        const t = S.tasks.find((x) => x.mesh?.userData.pickId === id);
        const stateText = { wait: '在队列里排队', run: '正在被线程执行', done: '执行完成', reject: '被拒绝策略处理' }[t?.state] || '';
        hoverEl.innerHTML = `<div class="h-title">任务 ${t?.id ?? ''}</div><div class="h-note">${stateText}</div>`;
        hoverEl.classList.add('show');
      } else {
        hoverEl.classList.remove('show');
      }
    }
  });

  renderLegend(legend, [
    { color: '#f0cf68', dot: true, label: '排队' },
    { color: '#2f5b8f', dot: true, label: '执行中' },
    { color: '#3d7a52', dot: true, label: '完成' },
    { color: '#bf4327', dot: true, label: '拒绝' },
  ]);

  return () => {
    onFrame();
    caption.dispose();
    S.tasks.forEach((t) => t.mesh && disposeObject(t.mesh));
    disposeObject(dynamic);
    hoverEl.classList.remove('show');
    stage.renderer.domElement.style.cursor = 'default';
  };
}
