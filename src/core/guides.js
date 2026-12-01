/* 专项引导：左侧选题，右侧阅读路线；点击知识点跳章节并高亮。 */
import { GUIDES } from '../data/guides.js';
import { POINTS } from '../data/points.js';
import { chapterById } from '../data/tracks.js';

export function mountGuide({ go }) {
  const overlay = document.createElement('div');
  overlay.className = 'guide-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'guide-title');
  overlay.innerHTML = `
    <div class="guide-panel">
      <aside class="guide-rail" aria-label="专项路线">
        <div class="guide-rail-head">专项引导</div>
        <div class="guide-tabs"></div>
        <p class="guide-rail-note">按路线读，点知识点直接跳到对应章节并高亮；不复制正文。</p>
      </aside>
      <section class="guide-body">
        <div class="guide-head">
          <div>
            <span class="guide-eyebrow">GUIDE · 专项</span>
            <h2 id="guide-title"></h2>
            <p class="guide-sub"></p>
          </div>
          <button class="guide-close" type="button" aria-label="关闭专项引导">关闭</button>
        </div>
        <p class="guide-intro"></p>
        <div class="guide-steps"></div>
        <div class="guide-traps">
          <h3>易错点</h3>
          <ul></ul>
        </div>
        <div class="guide-foot">点知识点会跳到对应章节并高亮；用 ← → 可继续翻章。</div>
      </section>
    </div>`;
  document.body.append(overlay);

  const tabs = overlay.querySelector('.guide-tabs');
  const body = overlay.querySelector('.guide-body');
  const title = overlay.querySelector('#guide-title');
  const sub = overlay.querySelector('.guide-sub');
  const intro = overlay.querySelector('.guide-intro');
  const steps = overlay.querySelector('.guide-steps');
  const traps = overlay.querySelector('.guide-traps ul');
  let active = GUIDES[0].id;
  let lastFocus = null;

  tabs.innerHTML = GUIDES.map(
    (g) => `<button class="guide-tab" type="button" data-id="${g.id}">${g.title}<span>${g.steps.length} 步</span></button>`,
  ).join('');

  function render(id) {
    const g = GUIDES.find((x) => x.id === id) || GUIDES[0];
    active = g.id;
    tabs.querySelectorAll('.guide-tab').forEach((b) => b.classList.toggle('on', b.dataset.id === g.id));
    title.textContent = g.title;
    sub.textContent = g.sub;
    intro.textContent = g.intro;
    steps.innerHTML = g.steps.map((s, i) => {
      const chips = s.items.map((it) => {
        const ch = chapterById(it.chapter);
        return `<button class="guide-chip" type="button" data-ch="${it.chapter}" data-pt="${it.point}">
          <span>${it.point}</span><em>${ch ? ch.num : it.chapter}</em></button>`;
      }).join('');
      return `<section class="guide-step">
        <div class="guide-step-no">${String(i + 1).padStart(2, '0')}</div>
        <div class="guide-step-main">
          <h3>${s.title}</h3>
          <p>${s.desc}</p>
          <div class="guide-chips">${chips}</div>
        </div>
      </section>`;
    }).join('');
    traps.innerHTML = g.traps.map((t) => `<li>${t}</li>`).join('');
    body.scrollTop = 0;
  }

  function open(id = active) {
    lastFocus = document.activeElement;
    render(id);
    overlay.classList.add('show');
    overlay.querySelector('.guide-close').focus();
  }
  function close() {
    overlay.classList.remove('show');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) return close();
    const tab = e.target.closest('.guide-tab');
    if (tab) return render(tab.dataset.id);
    const chip = e.target.closest('.guide-chip');
    if (chip) {
      const ch = chip.dataset.ch;
      const idx = (POINTS[ch] || []).findIndex((p) => p.n === chip.dataset.pt);
      close();
      go(ch, idx >= 0 ? idx : undefined);
      return;
    }
    if (e.target.closest('.guide-close')) close();
  });

  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('show')) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const panel = overlay.querySelector('.guide-panel');
    const focusables = [...panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0], last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  return { open, close };
}
