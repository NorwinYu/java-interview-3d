/**
 * 场景旁白：给交互式手写场景（HashMap / 线程池）加一条状态驱动的讲解，
 * 说明「现在发生了什么 / 下一步会怎样」，补上标准图解里的步骤 caption。
 */
export function createCaption(stageEl) {
  const el = document.createElement('div');
  el.className = 'scene-caption';
  el.setAttribute('aria-live', 'polite');
  stageEl.append(el);
  let last = '';
  return {
    el,
    set(html) {
      if (html === last) return;
      last = html;
      el.innerHTML = html;
    },
    dispose() {
      el.remove();
    },
  };
}
