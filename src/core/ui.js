/* 轻量 UI：讲解栏（直觉 / 机制 / 面试问答卡 / 代码 / 易错点 / 自测）、控制条、图例 */
import { POINTS } from '../data/points.js';
import { NOTES } from '../data/notes.js';
import { REFS } from '../data/refs.js';
import { CHAINS } from '../data/chains.js';
import { aliasOf } from '../data/aliases.js';
import { POINT_GROUPS } from '../data/groups.js';
import { fillFollow } from '../data/qa-follow-fill.js';
import { heavy, heavyReady, qaOf } from '../data/heavy.js';

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return el;
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const JAVA_KW = new Set(
  ('abstract assert boolean break byte case catch char class const continue default do double else enum ' +
    'extends final finally float for goto if implements import instanceof int interface long native new ' +
    'package private protected public return short static strictfp super switch synchronized this throw ' +
    'throws transient try void volatile while var record sealed permits yield true false null')
    .split(' '),
);

function highlight(code) {
  const src = escapeHtml(code);
  const parts = [];
  // 注释 / 字符串 / 数字 / 标识符
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d[\d_]*(?:\.\d+)?[LlFfDd]?\b)|([A-Za-z_$][\w$]*)/g;
  let last = 0;
  let m;
  while ((m = re.exec(src))) {
    if (m.index > last) parts.push(src.slice(last, m.index));
    if (m[1]) parts.push(`<span class="tk-cm">${m[1]}</span>`);
    else if (m[2]) parts.push(`<span class="tk-str">${m[2]}</span>`);
    else if (m[3]) parts.push(`<span class="tk-num">${m[3]}</span>`);
    else if (m[4] && JAVA_KW.has(m[4])) parts.push(`<span class="tk-kw">${m[4]}</span>`);
    else parts.push(m[4]);
    last = re.lastIndex;
  }
  parts.push(src.slice(last));
  return parts.join('');
}




/* 长答案加换行：超过 110 字时在分号/序号处断行，提升扫读 */
function richAnswer(html) {
  const plain = String(html || '').replace(/<[^>]+>/g, '');
  if (plain.length <= 110) return html;
  let out = String(html)
    .replace(/；\s*/g, '；<br>')
    .replace(/(\d+)[.、]\s*(?=[^\d])/g, '<br>$1. ')
    .replace(/^<br>/, '');
  if (!out.includes('<br>') && plain.length > 140) {
    out = out.replace(/。\s*/g, '。<br>').replace(/<br>$/, '');
  }
  if (!out.includes('<br>') && plain.length > 140) {
    let n = 0;
    out = out.replace(/，/g, (m) => (++n % 2 === 0 ? '，<br>' : m));
  }
  return out;
}
/* 把问答卡转成可粘贴的 Markdown */
function qaMarkdown(card) {
  const lines = [`### ${card.q.replace(/<[^>]+>/g, '')}`, '', card.a.replace(/<[^>]+>/g, '')];
  (card.follow || []).forEach((f) => {
    lines.push('', `- **${f.q.replace(/<[^>]+>/g, '')}**`, `  ${f.a.replace(/<[^>]+>/g, '')}`);
  });
  return lines.join('\n');
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    ta.remove();
    return ok;
  }
}
/* 知识点跳转：滚动并高亮章节内的对应段落 */
function jumpTo(chapterId, idx) {
  const ref = REFS[`${chapterId}#${idx}`];
  if (!ref) return;
  const el = document.getElementById(`sec-${ref.k}-${ref.i}`);
  if (!el) return;
  el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  el.classList.add('ref-flash');
  setTimeout(() => el.classList.remove('ref-flash'), 2400);
}

const tokenSet = (s) => {
  const t = String(s).toLowerCase();
  const out = new Set();
  for (const w of t.match(/[a-z][a-z0-9+#.]*/g) || []) if (w.length > 1) out.add(w);
  const cjk = t.replace(/[^\u4e00-\u9fa5]/g, ' ');
  for (const seg of cjk.split(/\s+/)) {
    for (let i = 0; i < seg.length - 1; i++) out.add(seg.slice(i, i + 2));
  }
  return out;
};

/* 给题解找最相关的知识点 */
function bestPoint(chapterId, question) {
  const pts = POINTS[chapterId] || [];
  const q = tokenSet(`${question.q} ${question.options.join(' ')}`);
  let best = null;
  let bestScore = 0;
  pts.forEach((p, i) => {
    const t = tokenSet(p.n);
    if (!t.size) return;
    let hit = 0;
    t.forEach((x) => { if (q.has(x)) hit++; });
    const score = hit / t.size;
    if (score > bestScore) { bestScore = score; best = { p, i }; }
  });
  return bestScore >= 0.34 ? best : null;
}

/* ------------------------------------------------------------------ 讲解栏 */
export function renderPanel(root, chapter) {
  root.innerHTML = '';

  if (!heavyReady()) {
    root.append(
      h('div', { class: 'sec' },
        h('div', { class: 'sec-title' }, '一句话直觉'),
        h('p', { class: 'intuition', html: chapter.intuition }),
      ),
      h('div', { class: 'panel-skeleton', 'aria-busy': 'true', 'aria-label': '题库加载中' },
        h('span', {}, '题库加载中…'),
        h('i', {}), h('i', {}), h('i', {}), h('i', {}),
      ),
    );
    return;
  }

  /* 一句话直觉 */
  root.append(
    h('div', { class: 'sec' },
      h('div', { class: 'sec-title' }, '一句话直觉'),
      h('p', { class: 'intuition', html: chapter.intuition }),
    ),
  );

  /* 关键数字 */
  if (chapter.numbers?.length) {
    root.append(
      h('div', { class: 'sec' },
        h('div', { class: 'sec-title' }, '关键数字'),
        h('div', { class: 'numbers' }, ...chapter.numbers.map((n) =>
          h('span', { class: 'chip' }, h('b', {}, n.v), ` ${n.l}`))),
      ),
    );
  }

  /* 机制拆解 */
  if (chapter.mechanism?.length) {
    root.append(
      h('div', { class: 'sec' },
        h('div', { class: 'sec-title' }, '机制拆解'),
        h('ol', { class: 'mech' }, ...chapter.mechanism.map((m, i) => h('li', { id: `sec-mech-${i}`, html: m }))),
      ),
    );
  }

  /* 本章知识点（可点击跳到对应段落） */
  const pts = POINTS[chapter.id] || [];
  if (pts.length) {
    const groups = POINT_GROUPS[chapter.id] || [];
    const groupOf = (name) => groups.find((g) => g.test.test(name))?.title || '';
    const seenGroups = new Set();
    const items = [];
    pts.forEach((p, i) => {
      const g = groupOf(p.n);
      if (g && !seenGroups.has(g)) { seenGroups.add(g); items.push(h('div', { class: 'kp-group' }, g)); }
      items.push(renderKp(p, i));
    });
    const list = h('div', { class: 'kp-list' }, ...items);
    function renderKp(p, i) {
        const sn = (heavy()?.snippets || {})[`${chapter.id}#${i}`] || '';
        const cls = p.f === '必考' ? 'must' : p.f === '高频' ? 'hot' : 'plus';
        return h('button', { class: 'kp-item', onclick: () => jumpTo(chapter.id, i) },
          h('span', { class: `kp-f ${cls}` }, p.f),
          h('span', { class: 'kp-n' }, p.n, (() => { const a = aliasOf(p.n); return a ? h('span', { class: 'kp-alias' }, ` ${a.split(' ')[0]}`) : null; })()),
          sn ? h('span', { class: 'kp-s' }, sn.slice(0, 120)) : null,
        );
    }
    root.append(h('div', { class: 'sec' },
      h('div', { class: 'sec-title' }, '本章知识点 ', h('b', {}, `(${pts.length})`)), list));
  }

  /* 面试问答卡（章节自带 + 补充） */
  const qas = qaOf(chapter);
  if (qas.length) {
    const wrap = h('div', { class: 'sec' },
      h('div', { class: 'sec-title' }, '面试问答卡 ', h('b', {}, `(${qas.length})`)),
    );
    qas.forEach((rawCard, i) => {
      const card = fillFollow(rawCard, chapter.id);
      const follow = card.follow?.length
        ? h('details', { class: 'qa-follow' },
            h('summary', {}, `三层追问 ×${card.follow.length}${card.follow.some((f) => f.generated && !f.manual) ? ' · 含补充' : ''}`),
            ...card.follow.map((f) =>
              h('div', { class: 'follow-item' },
                h('div', { class: 'fq' }, '↳ ', f.q),
                h('div', { class: 'fa', html: f.a }),
              )),
          )
        : null;

      wrap.append(
        h('div', { class: 'qa-card', id: `sec-qa-${i}` },
          h('div', { class: 'qa-head' },
            h('span', { class: 'qa-idx' }, `Q${i + 1}`),
            card.tag ? h('span', { class: 'qa-tag' }, card.tag) : null,
            h('button', {
              class: 'qa-copy',
              title: '复制为 Markdown',
              'aria-label': '复制这张问答卡为 Markdown',
              onclick: async (e) => {
                e.stopPropagation();
                const ok = await copyText(qaMarkdown(card));
                toast(ok ? '已复制为 Markdown' : '复制失败，请手动选择');
              },
            }, '复制'),
          ),
          h('div', { class: 'qa-q', html: card.q }),
          h('div', { class: 'qa-a' },
            h('span', { class: 'qa-label' }, '30 秒'),
            h('div', { html: richAnswer(card.a) }),
          ),
          follow,
        ),
      );
    });
    root.append(wrap);
  }

  /* 补记：审计发现正文未覆盖的知识点，一句话补齐 */
  const notes = (POINTS[chapter.id] || [])
    .map((p, i) => ({ p, i, note: NOTES[`${chapter.id}#${i}`] }))
    .filter((x) => x.note);
  if (notes.length) {
    root.append(
      h('div', { class: 'sec' },
        h('div', { class: 'sec-title' }, '补记 ', h('b', {}, `(${notes.length})`)),
        h('ul', { class: 'notes' }, ...notes.map((x) =>
          h('li', { id: `sec-note-${x.i}` },
            h('span', { class: 'note-name' }, x.p.n),
            h('span', { class: 'note-text' }, x.note),
          ))),
      ),
    );
  }

  /* 连环追问 */
  const chains = CHAINS[chapter.id] || [];
  if (chains.length) {
    const wrap = h('div', { class: 'sec' },
      h('div', { class: 'sec-title' }, '连环追问 ', h('b', {}, `(${chains.length})`)),
    );
    chains.forEach((chain) => {
      const det = h('details', { class: 'chain' },
        h('summary', { class: 'chain-h' },
          h('span', { class: 'chain-t' }, chain.title),
          h('span', { class: 'chain-n' }, `${chain.levels.length} 层`),
        ),
      );
      chain.levels.forEach((lv, i) => {
        det.append(h('div', { class: 'chain-lv' },
          h('div', { class: 'chain-q' }, h('span', { class: 'chain-i' }, `L${i + 1}`), lv.q),
          h('div', { class: 'chain-a' }, lv.a),
        ));
      });
      wrap.append(det);
    });
    root.append(wrap);
  }

  /* 代码 */
  if (chapter.code) {
    root.append(
      h('div', { class: 'sec' },
        h('div', { class: 'sec-title' }, '动手看一眼'),
        h('details', { class: 'code-block', id: 'sec-code-0', open: '' },
          h('summary', {}, chapter.code.label || '代码'),
          h('pre', { tabindex: '0', 'aria-label': '代码片段，可滚动' }, h('code', { html: highlight(chapter.code.src) })),
        ),
      ),
    );
  }

  /* 更多实现（例如同一章的多语言代码） */
  if (chapter.moreCode?.length) {
    root.append(
      h('div', { class: 'sec' },
        h('div', { class: 'sec-title' }, '更多实现'),
        ...chapter.moreCode.map((c, i) =>
          h('details', { class: 'code-block', id: `sec-code-more-${i}` },
            h('summary', {}, c.label || '代码'),
            h('pre', { tabindex: '0', 'aria-label': '代码片段，可滚动' }, h('code', { html: highlight(c.src) })),
          ),
        ),
      ),
    );
  }

  /* 易错点 */
  if (chapter.traps?.length) {
    root.append(
      h('div', { class: 'sec' },
        h('div', { class: 'sec-title' }, '易错点'),
        h('ul', { class: 'traps' }, ...chapter.traps.map((t, i) => h('li', { id: `sec-trap-${i}`, html: t }))),
      ),
    );
  }

  /* 自测 */
  if (chapter.quiz?.length) {
    const wrap = h('div', { class: 'sec' },
      h('div', { class: 'sec-title' }, '自测 ', h('b', {}, `(${chapter.quiz.length})`)));
    chapter.quiz.forEach((q, qi) => {
      const why = h('div', { class: 'quiz-why', html: q.why });
      const opts = h('div', { class: 'quiz-opts' },
        ...q.options.map((o, oi) =>
          h('button', {
            class: 'quiz-opt',
            onclick: (ev) => {
              const btn = ev.currentTarget;
              const parent = btn.parentElement;
              [...parent.children].forEach((c) => c.classList.remove('correct', 'wrong'));
              if (oi === q.answer) btn.classList.add('correct');
              else {
                btn.classList.add('wrong');
                parent.children[q.answer]?.classList.add('correct');
              }
              why.classList.add('show');
            },
          }, o),
        ),
      );
      wrap.append(h('div', { class: 'quiz-item' },
        h('div', { class: 'quiz-q' }, h('span', { class: 'qn' }, `Q${qi + 1}`), q.q),
        opts, why,
        (() => {
          const bp = bestPoint(chapter.id, q);
          return bp
            ? h('button', { class: 'quiz-kp', onclick: () => jumpTo(chapter.id, bp.i) },
                '考点：', bp.p.n)
            : null;
        })(),
      ));
    });
    root.append(wrap);
  }

  /* 延伸阅读 */
  if (chapter.links?.length) {
    root.append(
      h('div', { class: 'sec' },
        h('div', { class: 'sec-title' }, '一手资料'),
        h('div', { class: 'papers' }, ...chapter.links.map((p) =>
          h('a', { class: 'paper-link', href: p.url, target: '_blank', rel: 'noreferrer' },
            h('span', { class: 'yr' }, p.y), h('span', {}, p.t))),
        ),
      ),
    );
  }
}

/* ------------------------------------------------------------------ 图例 */
export function renderLegend(root, items = []) {
  root.innerHTML = '';
  return items.map((it) => {
    const sw = h('span', { class: `sw ${it.dash ? 'dash' : ''} ${it.dot ? 'dot' : ''}` });
    if (it.dot) sw.style.background = it.color;
    else if (it.dash) sw.style.backgroundImage = `repeating-linear-gradient(90deg, ${it.color} 0 3px, transparent 3px 6px)`;
    else sw.style.background = it.color;
    const el = h('span', { class: 'lg' }, sw, it.label);
    if (it.ids) el.classList.add('clickable');
    root.append(el);
    return { el, item: it };
  });
}

/* ------------------------------------------------------------------ 控制条 */
export function makeControls(root) {
  const refs = new Map();
  root.innerHTML = '';

  const register = (key, node, extra) => {
    refs.set(key, { node, ...extra });
    return node;
  };

  const api = {
    group(label, ...nodes) {
      const g = h('div', { class: 'ctl-group' });
      if (label) g.append(h('span', { class: 'ctl-label' }, label));
      nodes.forEach((n) => n && g.append(n));
      root.append(g);
      return g;
    },

    range(key, { label, min, max, step = 0.01, value, fmt = (v) => v.toFixed(2), onInput }) {
      const input = h('input', {
        type: 'range', min, max, step, value,
        'aria-label': label || '参数滑块',
        oninput: (e) => {
          const v = parseFloat(e.target.value);
          val.textContent = fmt(v);
          onInput?.(v);
        },
      });
      const val = h('span', { class: 'ctl-val' }, fmt(value));
      register(key, input, { set: (v) => { input.value = v; val.textContent = fmt(v); } });
      api.group(label, input, val);
      return input;
    },

    seg(key, { label, options, value, onChange }) {
      const wrap = h('div', { class: 'ctl-group' });
      if (label) wrap.append(h('span', { class: 'ctl-label' }, label));
      const btns = options.map((o) =>
        h('button', {
          class: `pill ${o.v === value ? 'on' : ''}`,
          onclick: () => {
            btns.forEach((b) => b.classList.remove('on'));
            btns[options.indexOf(o)].classList.add('on');
            onChange?.(o.v);
          },
        }, o.label),
      );
      btns.forEach((b) => wrap.append(b));
      root.append(wrap);
      register(key, wrap, {
        set: (v) => btns.forEach((b, i) => b.classList.toggle('on', options[i].v === v)),
      });
      return wrap;
    },

    toggle(key, { label, value, onChange }) {
      const btn = h('button', { class: `pill ${value ? 'on' : ''}` }, label);
      btn.addEventListener('click', () => {
        const next = !btn.classList.contains('on');
        btn.classList.toggle('on', next);
        onChange?.(next);
      });
      api.group(null, btn);
      register(key, btn, { set: (v) => btn.classList.toggle('on', !!v) });
      return btn;
    },

    button({ label, onClick, solid = false, key }) {
      const btn = h('button', { class: `btn ${solid ? 'solid' : ''}`, onclick: onClick }, label);
      api.group(null, btn);
      if (key) register(key, btn, {});
      return btn;
    },

    readout(key, { label, value = '—' }) {
      const val = h('span', { class: 'ctl-val wide' }, value);
      const setText = (t) => { val.textContent = t; };
      refs.set(key, { node: val, setText });
      api.group(label, val);
      return { node: val, setText };
    },

    spacer() {
      root.append(h('div', { style: 'flex:1 1 auto' }));
    },

    set(key, v) {
      refs.get(key)?.set?.(v);
    },
    text(key, t) {
      refs.get(key)?.setText?.(t);
    },
  };

  return api;
}

/* ------------------------------------------------------------------ 小提示 */
let toastTimer = null;
export function toast(msg) {
  let node = document.querySelector('.toast');
  if (!node) {
    node = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });
    document.body.append(node);
  }
  node.textContent = msg;
  node.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), 2600);
}
