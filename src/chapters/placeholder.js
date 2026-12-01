import * as THREE from 'three';
import { C, makeLabel, paperCard, ringGeometryLine } from '../core/sketch.js';
import { renderLegend } from '../core/ui.js';

/* 未施工章节的占位图纸：保持手绘风格，不假装有交互 */
export function mount({ stage, legend, chapter }) {
  stage.setCamera(new THREE.Vector3(0, 2.4, 8.6), new THREE.Vector3(0, 0.6, 0));
  stage.setAutoRotate(0.25);

  const root = stage.root;

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.95, 0),
    new THREE.MeshBasicMaterial({ color: C.ink, wireframe: true, transparent: true, opacity: 0.12 }),
  );
  wire.position.set(0, 0.9, -2.6);
  root.add(wire);

  root.add(ringGeometryLine(2.15, { color: C.ink, opacity: 0.12, radiusTube: 0.005 }));

  const card = new THREE.Group();
  card.position.set(0, 0.85, 0.3);
  card.rotation.z = -0.015;
  card.add(paperCard(3.4, 1.7, { color: C.paper }));
  root.add(card);

  const title = makeLabel(chapter.title, { position: new THREE.Vector3(0, 0.44, 0.05) });
  title.userData.el.style.fontSize = '19px';
  card.add(title);

  const num = makeLabel(chapter.num, { position: new THREE.Vector3(-1.42, 0.44, 0.05) });
  num.userData.el.style.fontSize = '11px';
  num.userData.el.style.color = 'var(--red)';
  card.add(num);

  const sub = makeLabel('这一章的 3D 图纸还在施工', { position: new THREE.Vector3(0, 0.06, 0.05) });
  sub.userData.el.style.fontSize = '12px';
  sub.userData.el.style.color = 'var(--ink-soft)';
  card.add(sub);

  const hint = makeLabel('右侧：机制拆解 · 问答卡 · 自测 已就绪', {
    className: 'note',
    position: new THREE.Vector3(0, -0.3, 0.05),
  });
  card.add(hint);

  const nums = (chapter.numbers || []).slice(0, 4);
  nums.forEach((n, i) => {
    const x = -1.25 + i * 0.85;
    const chip = makeLabel(`${n.v}`, { position: new THREE.Vector3(x, -0.62, 0.05) });
    chip.userData.el.style.fontSize = '12px';
    chip.userData.el.style.color = 'var(--ink)';
    card.add(chip);
  });

  root.add(
    makeLabel('占位 · 施工中', {
      className: 'note',
      position: new THREE.Vector3(2.1, -0.55, 0.4),
    }),
  );

  renderLegend(legend, [
    { color: '#bf4327', dot: true, label: '必考' },
    { color: '#2f5b8f', dot: true, label: '高频' },
    { color: '#8a7f6c', dot: true, label: '进阶' },
  ]);

  return () => {};
}

export const meta = { id: 'placeholder', label: 'WIP' };
