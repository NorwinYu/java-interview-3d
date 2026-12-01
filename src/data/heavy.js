/**
 * 题库大块（补充问答卡 / 代码片段）：首屏先渲染骨架，这块加载完再回填。
 * 内容与静态 import 时完全一致，只是把下载时机推迟到首屏之后。
 */

import { QA_ALL } from './qa-all.js';

let cache = null;
let promise = null;

export function heavy() {
  return cache;
}

export function heavyReady() {
  return !!cache;
}

export function ensureHeavy() {
  if (promise) return promise;
  promise = Promise.all([import('./qa-all.js'), import('./snippets.js')]).then(([qa, snip]) => {
    cache = { extras: qa.QA_ALL, snippets: snip.SNIPPETS };
    document.dispatchEvent(new Event('heavy:ready'));
    return cache;
  });
  return promise;
}

/** 某章的全部问答卡（章节自带 + 补充卡，顺序与 audit 一致） */
export function qaOf(chapter) {
  const extras = cache ? cache.extras : [];
  return [...(chapter.qa || []), ...extras.flatMap((m) => m[chapter.id] || [])];
}
