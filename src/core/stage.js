import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { disposeObject } from './sketch.js';

/**
 * 三维舞台：渲染器 / 相机 / 轨道控制 / CSS2D 标签层 / 统一帧循环。
 */
export function createStage(container) {
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  camera.position.set(0, 3.6, 9.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  container.prepend(renderer.domElement);

  const labelRenderer = new CSS2DRenderer();
  labelRenderer.domElement.style.position = 'absolute';
  labelRenderer.domElement.style.inset = '0';
  labelRenderer.domElement.style.pointerEvents = 'none';
  labelRenderer.domElement.style.overflow = 'hidden';
  container.appendChild(labelRenderer.domElement);

  scene.add(new THREE.AmbientLight(0xfffdf6, 1.15));
  const key = new THREE.DirectionalLight(0xfff3d6, 1.9);
  key.position.set(4, 8, 6);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe6f2, 0.75);
  fill.position.set(-6, 3, -4);
  scene.add(fill);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.enablePan = false;
  controls.minDistance = 3.2;
  controls.maxDistance = 22;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.target.set(0, 0.85, 0);
  controls.autoRotateSpeed = 0.35;

  const root = new THREE.Group();
  scene.add(root);

  const frameFns = new Set();
  const pointer = new THREE.Vector2(-10, -10);
  const raycaster = new THREE.Raycaster();
  let hovered = null;

  const home = { pos: camera.position.clone(), target: controls.target.clone() };

  function resize() {
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 600;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    labelRenderer.setSize(w, h);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const clock = new THREE.Clock();
  let elapsed = 0;

  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;
    frameFns.forEach((fn) => fn(dt, elapsed));
    controls.update();
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
  });

  function onPointerMove(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
  }
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerleave', () => {
    pointer.set(-10, -10);
  });

  return {
    scene,
    camera,
    controls,
    renderer,
    labelRenderer,
    root,
    pointer,
    raycaster,

    onFrame(fn) {
      frameFns.add(fn);
      return () => frameFns.delete(fn);
    },

    /** 把指针位置换成射线，返回第一个命中的对象（会检查 userData.pickable）
     *  触屏没有 pointermove，可传 clientX/clientY 现算 NDC，否则用最后一次鼠标位置。 */
    pick(objects, clientX, clientY) {
      if (Number.isFinite(clientX) && Number.isFinite(clientY)) {
        const r = renderer.domElement.getBoundingClientRect();
        if (r.width && r.height) {
          pointer.x = ((clientX - r.left) / r.width) * 2 - 1;
          pointer.y = -((clientY - r.top) / r.height) * 2 + 1;
        }
      }
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(objects, true);
      if (!hits.length) return null;
      let o = hits[0].object;
      while (o && !o.userData.pickId) o = o.parent;
      return o ? { object: o, point: hits[0].point, id: o.userData.pickId } : null;
    },

    setCamera(position, target, { instant = true } = {}) {
      if (instant) {
        camera.position.copy(position);
        controls.target.copy(target);
        controls.update();
      }
    },

    home() {
      camera.position.copy(home.pos);
      controls.target.copy(home.target);
      controls.update();
    },

    setAutoRotate(speed = 0.35) {
      const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      controls.autoRotate = speed > 0 && !calm;
      controls.autoRotateSpeed = speed;
    },

    clear() {
      while (root.children.length) {
        const child = root.children[0];
        root.remove(child);
        disposeObject(child);
      }
      hovered = null;
    },

    /** 让某个物体悬停时高亮，返回当前 id */
    hover(objects, onChange) {
      const hit = this.pick(objects);
      const id = hit ? hit.id : null;
      if (id !== hovered) {
        hovered = id;
        onChange?.(id);
      }
      return id;
    },
  };
}
