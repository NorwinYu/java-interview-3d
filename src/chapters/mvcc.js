import * as THREE from 'three';
import { C, makeLabel, paperCard, sketchCurve } from '../core/sketch.js';
import { renderLegend } from '../core/ui.js';

/**
 * C2 MVCC：undo 版本链 + ReadView
 * 三个事务：T1(101) 提交、T2(102) 未提交、T3(103) 读取。
 */

const CARD_X = [-2.05, 0.2, 2.45]; // 最旧 → 最新
const CARD_Y = 1.05;

const STEPS = [
  {
    t: '初始状态',
    d: '表里只有一行：name = A，最后修改它的事务是 100（已提交）。此时没有 undo 版本。',
  },
  {
    t: 'T1 BEGIN → UPDATE',
    d: 'T1(101) 把 name 改成 B。旧值 A 被写进 undo log，roll_ptr 从新版本指向旧版本——注意是「追加版本」，不是覆盖。',
  },
  {
    t: 'T1 COMMIT',
    d: 'T1 提交。当前行 = B(trx 101)，undo 链：B → A。',
  },
  {
    t: 'T2 BEGIN → UPDATE',
    d: 'T2(102) 把 name 改成 C，尚未提交。链变成 C(102) → B(101) → A(100)。',
  },
  {
    t: 'T3 BEGIN → SELECT #1',
    d: 'T3(103) 第一次快照读，创建 ReadView：m_ids = [102, 103]（含创建者自己），min = 102，max = 104。沿链从新到旧找第一个可见版本。',
    read: 1,
  },
  {
    t: 'T2 COMMIT',
    d: 'T2 提交了。但 T3 的 ReadView 已经冻结，m_ids 里仍然有 102——这就是「可重复读」的来源。',
  },
  {
    t: 'T3 SELECT #2',
    d: 'RR 复用旧视图，仍然返回 B；RC 每条语句新建视图（m_ids 为空），于是看到 C。',
    read: 2,
  },
];

export function mount({ stage, controls, legend, hoverEl }) {
  const mvTar = new THREE.Vector3(0, 1.45, 0);
  const mvPos = new THREE.Vector3(0, 4.7, 8.8);
  if (window.matchMedia?.('(max-width: 700px)').matches) mvPos.sub(mvTar).multiplyScalar(1.2).add(mvTar);
  stage.setCamera(mvPos, mvTar);
  stage.setAutoRotate(0);

  const root = stage.root;
  const S = { step: 0, mode: 'rr', playing: false, playAcc: 0, readAnim: null };

  /* ---------------- 静态：标题与说明 ---------------- */
  const head = makeLabel('t_user  ·  id = 1', { position: new THREE.Vector3(0, 2.55, 0.1) });
  head.userData.el.style.fontSize = '14px';
  head.userData.el.style.color = 'var(--ink-soft)';
  root.add(head);

  /* roll_ptr 连线（随卡片出现） */
  const rollArcs = [];
  for (let i = 0; i < 2; i++) {
    const a = new THREE.Vector3(CARD_X[i + 1] - 0.88, CARD_Y - 0.02, 0);
    const b = new THREE.Vector3(CARD_X[i] + 0.88, CARD_Y - 0.02, 0);
    const arc = sketchCurve([
      a,
      new THREE.Vector3((a.x + b.x) / 2, CARD_Y + 0.34, 0),
      b,
    ], { color: C.red, opacity: 0.55, radius: 0.014, amp: 0.004, dashed: true, dashScale: 1.1, segments: 30 });
    root.add(arc);
    rollArcs.push(arc);
  }
  const rollLabel = makeLabel('roll_ptr', { position: new THREE.Vector3(0.05, CARD_Y + 0.45, 0) });
  rollLabel.userData.el.style.fontSize = '10px';
  rollLabel.userData.el.style.color = 'var(--red)';
  root.add(rollLabel);

  /* 当前行指示 */
  const tableFrame = new THREE.Group();
  const frameEdge = sketchCurve([
    new THREE.Vector3(CARD_X[0] - 1.02, CARD_Y + 0.78, 0.02),
    new THREE.Vector3(CARD_X[0] + 1.02, CARD_Y + 0.78, 0.02),
    new THREE.Vector3(CARD_X[0] + 1.02, CARD_Y - 0.78, 0.02),
    new THREE.Vector3(CARD_X[0] - 1.02, CARD_Y - 0.78, 0.02),
  ], { color: C.blue, opacity: 0.8, radius: 0.01, closed: true, amp: 0.002, segments: 50 });
  tableFrame.add(frameEdge);
  const cur = makeLabel('当前行', { position: new THREE.Vector3(CARD_X[0], CARD_Y - 0.98, 0.05) });
  cur.userData.el.style.fontSize = '10.5px';
  cur.userData.el.style.color = 'var(--blue)';
  tableFrame.add(cur);
  root.add(tableFrame);

  /* ---------------- 版本卡 ---------------- */
  const versions = [
    { v: 'A', trx: 100, committed: true },
    { v: 'B', trx: 101, committed: true },
    { v: 'C', trx: 102, committed: false },
  ];

  const cards = versions.map((info, i) => {
    const g = new THREE.Group();
    g.position.set(CARD_X[i], CARD_Y, 0);
    g.add(paperCard(1.78, 1.2, { color: 0xfbf7ec }));

    const val = makeLabel(info.v, { position: new THREE.Vector3(0, 0.2, 0.03) });
    val.userData.el.style.fontSize = '32px';
    val.userData.el.style.color = 'var(--ink)';
    g.add(val);

    const trx = makeLabel(`trx_id = ${info.trx}`, { position: new THREE.Vector3(0, -0.2, 0.03) });
    trx.userData.el.style.fontSize = '11px';
    trx.userData.el.style.color = 'var(--ink-soft)';
    g.add(trx);

    const tag = makeLabel('', { position: new THREE.Vector3(0, -0.42, 0.03) });
    tag.userData.el.style.fontSize = '9.5px';
    g.add(tag);

    const mark = makeLabel('', { position: new THREE.Vector3(0, 0.68, 0.05) });
    mark.userData.el.style.fontSize = '12px';
    g.add(mark);

    root.add(g);
    return { g, val, trx, tag, mark, info, visible: false };
  });

  /* 读取游标 */
  const cursor = new THREE.Group();
  const curBody = new THREE.Mesh(
    new THREE.ConeGeometry(0.1, 0.26, 4),
    new THREE.MeshLambertMaterial({ color: 0x2f5b8f }),
  );
  curBody.rotation.x = Math.PI;
  cursor.add(curBody);
  cursor.position.set(CARD_X[0], CARD_Y - 0.72, 0.55);
  cursor.visible = false;
  root.add(cursor);

  /* ---------------- ReadView 面板 ---------------- */
  const viewPanel = makeLabel('', { position: new THREE.Vector3(0, 3.52, -1.0) });
  viewPanel.userData.el.className = 'label-3d rv-panel';
  viewPanel.visible = false;
  root.add(viewPanel);

  /* ---------------- 底部字幕 ---------------- */
  const caption = makeLabel('', { position: new THREE.Vector3(0, -0.62, 1.4) });
  caption.userData.el.className = 'label-3d step-caption';
  root.add(caption);

  /* ---------------- 逻辑 ---------------- */
  const activeIds = (step, mode) => {
    // 每一步现场活跃的事务
    if (step >= 1 && step < 2) return [101];
    if (step >= 3 && step < 5) return [102];
    return [];
  };

  function makeView(step) {
    if (step < 4) return null;
    if (step === 6 && S.mode === 'rc') {
      return { creator: 103, min: 104, max: 104, ids: [], label: '视图 #2（新建）' };
    }
    return { creator: 103, min: 102, max: 104, ids: [102], label: step === 6 ? '视图 #1（复用）' : '视图 #1' };
  }

  function visibleOf(trx, view) {
    if (!view) return null;
    if (trx === view.creator) return { ok: true, why: 'trx = creator' };
    if (trx < view.min) return { ok: true, why: `${trx} < min ${view.min}` };
    if (trx >= view.max) return { ok: false, why: `${trx} ≥ max ${view.max}` };
    if (view.ids.includes(trx)) return { ok: false, why: `${trx} ∈ m_ids` };
    return { ok: true, why: `${trx} ∉ m_ids` };
  }

  function render(step) {
    S.step = step;
    const st = STEPS[step];

    /* 卡片显隐 */
    const visibleCount = step === 0 ? 1 : step <= 2 ? 2 : 3;
    cards.forEach((c, i) => {
      const on = i < visibleCount;
      c.visible = on;
      c.g.visible = on;
      if (!on) return;
      const committed = step === 0 ? i === 0
        : step === 1 ? i === 0
        : step === 2 ? i <= 1
        : i < 2 ? true : step >= 5;
      const tag = committed ? '已提交' : '未提交';
      c.tag.userData.el.innerHTML = `<i class="dot ${committed ? 'ok' : 'no'}"></i>${tag}`;
      c.tag.userData.el.style.color = committed ? 'var(--green)' : 'var(--red)';
      c.mark.userData.el.innerHTML = '';
      c.g.position.y = CARD_Y;
    });

    /* roll_ptr 只在两端卡片都出现后显示 */
    rollArcs.forEach((arc, i) => { arc.visible = visibleCount >= i + 2; });
    rollLabel.visible = visibleCount >= 2;

    /* 当前行框跟随最新可见卡片 */
    tableFrame.position.x = CARD_X[visibleCount - 1] - CARD_X[0];
    cur.userData.el.textContent = visibleCount === 1 ? '当前行（V0）' : '当前行';

    /* ReadView */
    const view = makeView(step);
    viewPanel.visible = !!view;
    if (view) {
      viewPanel.userData.el.innerHTML = `
        <div class="rv-head">ReadView <span>${view.label}</span></div>
        <div class="rv-grid">
          <span>creator_trx_id</span><b>${view.creator}</b>
          <span>min_trx_id</span><b>${view.min}</b>
          <span>max_trx_id</span><b>${view.max}</b>
          <span>m_ids</span><b>[${view.ids.join(', ')}]</b>
        </div>`;
    }

    /* 读取动画 */
    S.readAnim = null;
    cursor.visible = false;
    if (st.read) {
      const order = [];
      for (let i = visibleCount - 1; i >= 0; i--) order.push(i);
      S.readAnim = { order, i: 0, t: 0, done: false };
      cursor.visible = true;
      cursor.position.set(CARD_X[order[0]], CARD_Y - 0.72, 0.55);
    }

    /* 字幕 */
    caption.userData.el.innerHTML = `
      <div class="sc-head"><span class="sc-idx">${step + 1}/${STEPS.length}</span>${st.t}</div>
      <div class="sc-body">${st.d}</div>
      <div class="sc-meta">T1 101 ${step >= 2 ? '已提交' : step >= 1 ? '进行中' : '未开始'}
        · T2 102 ${step >= 5 ? '已提交' : step >= 3 ? '进行中' : '未开始'}
        · T3 103 ${step >= 4 ? '进行中' : '未开始'}</div>`;
  }

  /* 读取过程中逐张判定 */
  function stepRead(dt) {
    const anim = S.readAnim;
    if (!anim || anim.done) return;
    anim.t += dt;
    const cardIdx = anim.order[anim.i];
    const target = new THREE.Vector3(CARD_X[cardIdx], CARD_Y - 0.72, 0.55);
    cursor.position.lerp(target, Math.min(1, dt * 8));

    if (anim.t > 0.55) {
      const view = makeView(S.step);
      const card = cards[cardIdx];
      const res = visibleOf(card.info.trx, view);
      if (res) {
        if (res.ok) {
          card.mark.userData.el.innerHTML = `<span class="mk ok">→ 返回 ${card.info.v}</span>`;
          card.g.position.y = CARD_Y + 0.08;
          anim.done = true;
          return;
        }
        card.mark.userData.el.innerHTML = `<span class="mk no">✗ ${res.why}</span>`;
      }
      anim.i += 1;
      anim.t = 0;
      if (anim.i >= anim.order.length) anim.done = true;
    }
  }

  /* ---------------- 控制 ---------------- */
  function go(step) {
    render(Math.max(0, Math.min(STEPS.length - 1, step)));
  }

  let autoBtn = null;
  const setPlaying = (v) => {
    S.playing = v;
    if (autoBtn) {
      autoBtn.textContent = v ? '⏸ 暂停' : '▶ 自动';
      autoBtn.classList.toggle('on', v);
    }
  };
  controls.button({ label: '← 上一步', onClick: () => { setPlaying(false); go(S.step - 1); } });
  controls.button({ label: '下一步 →', solid: true, onClick: () => { setPlaying(false); go(S.step + 1); } });
  autoBtn = controls.button({ label: '▶ 自动', onClick: () => {
    if (S.playing) { setPlaying(false); return; }
    if (S.step >= STEPS.length - 1) go(0);
    S.playAcc = 1.2;
    setPlaying(true);
  } });
  controls.button({ label: '重置', onClick: () => { setPlaying(false); go(0); } });
  controls.spacer();
  controls.seg('mode', {
    label: '隔离级别',
    options: [{ v: 'rr', label: 'RR 可重复读' }, { v: 'rc', label: 'RC 读已提交' }],
    value: 'rr',
    onChange: (v) => { S.mode = v; render(S.step); },
  });

  const onFrame = stage.onFrame((dt) => {
    if (S.playing) {
      S.playAcc += dt;
      if (S.playAcc > 2.0) {
        S.playAcc = 0;
        if (S.step < STEPS.length - 1) go(S.step + 1);
        else setPlaying(false);
      }
    }
    stepRead(dt);
    if (cursor.visible) cursor.rotation.y += dt * 2;
  });

  renderLegend(legend, [
    { color: '#2f5b8f', dot: true, label: '当前行（表数据）' },
    { color: '#bf4327', dash: true, label: 'roll_ptr → undo 旧版本' },
    { color: '#3d7a52', dot: true, label: '对本视图可见' },
    { color: '#8a7f6c', dot: true, label: '不可见，继续向前找' },
  ]);

  render(0);

  return () => {
    onFrame();
    hoverEl.classList.remove('show');
  };
}
