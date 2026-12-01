import { build, N, E } from '../core/diagram.js';

/* ---------------- A0 Java 基础：equals / hashCode 契约 ---------------- */
const basic = {
  title: '两个「相等」的 key，为什么进了两个桶',
  nodes: [
    N('u1', 'u1', -4.3, 1.7, 'name="Tom" age=18'),
    N('u2', 'u2', -4.3, -0.1, 'name="Tom" age=18'),
    N('h1', 'hashCode()', -1.9, 1.7, '0x2A（不同）', { w: 1.7 }),
    N('h2', 'hashCode()', -1.9, -0.1, '0x7F（不同）', { w: 1.7 }),
    N('b1', '桶 10', 0.9, 1.7, 'bucket[10]', { w: 1.3, kind: 'box', d: 0.6 }),
    N('b2', '桶 31', 0.9, -0.1, 'bucket[31]', { w: 1.3, kind: 'box', d: 0.6 }),
    N('map', 'HashMap', 3.4, 0.8, 'size = 2（本应 1）', { w: 1.7, h: 1.0 }),
  ],
  edges: [
    E('u1', 'h1'), E('u2', 'h2'),
    E('h1', 'b1', { label: 'index' }), E('h2', 'b2', { label: 'index' }),
    E('b1', 'map'), E('b2', 'map'),
  ],
  steps: [
    { title: '两个对象，字段完全一样', text: 'u1 和 u2 的 name、age 都相同，按字段重写的 equals 返回 true。', focus: ['u1', 'u2'] },
    { title: '但 hashCode 不一致', text: '只重写 equals、没重写 hashCode，两个对象算出的哈希值可以不同（默认是身份哈希，与字段无关）。', focus: ['h1', 'h2'] },
    { title: '于是落进两个桶', text: 'HashMap 先按 hash 定位桶，再用 equals 比较；桶都不同，equals 根本没机会执行。', focus: ['b1', 'b2'] },
    { title: '结果：去重失效', text: '一个「相等」的对象被存了两份，map.get(u2) 也可能返回 null；HashSet 同理。', focus: ['map'], states: { map: { fill: 'red', sub: 'size = 2（本应 1）' } } },
    { title: '契约', text: 'equals 相等 ⇒ hashCode 必须相等；反之不成立（哈希冲突是正常的）。', focus: ['h1', 'h2'] },
    { title: '怎么修', text: '用同一组字段生成 hash（Objects.hash），参与计算的字段不要可变；改字段后再当 key 会「找不到」。', focus: ['map'] },
  ],
  legend: [{ color: '#bf4327', dot: true, label: '出错点' }, { color: '#2f5b8f', dot: true, label: '对象 / 计算' }],
};

/* ---------------- A2 JVM 内存 ---------------- */
const heapKids = (fill = 'paper') => ['eden', 's0', 's1', 'old'].map((id) => N(id, id, 0, 0, '', { w: 1, h: 0.5, fill }));
const jvm = {
  title: '运行时数据区：谁线程私有，谁被 GC 管',
  legend: [
    { color: '#2f5b8f', dot: true, label: '线程私有', ids: ['pc', 'stack', 'native'] },
    { color: '#bf4327', dot: true, label: '堆（分代）', ids: ['eden', 's0', 's1', 'old'] },
    { color: '#3d7a52', dot: true, label: '本地内存', ids: ['meta', 'direct'] },
  ],
  nodes: [
    N('pc', '程序计数器', -5.2, 2.4, '线程私有 · 唯一不 OOM', { w: 1.9, h: 0.66 }),
    N('stack', '虚拟机栈', -5.2, 1.4, '栈帧：局部变量 / 操作数栈', { w: 1.9, h: 0.66 }),
    N('native', '本地方法栈', -5.2, 0.4, 'native 方法', { w: 1.9, h: 0.66 }),
    N('eden', 'Eden', -3.0, 2.3, '新对象', { w: 1.15, h: 0.58 }),
    N('s0', 'S0', -1.75, 2.3, '', { w: 0.7, h: 0.58 }),
    N('s1', 'S1', -0.95, 2.3, '', { w: 0.7, h: 0.58 }),
    N('old', 'Old', -1.9, 1.55, '晋升 · 老年代', { w: 2.9, h: 0.56 }),
    N('meta', '元空间', 2.5, 2.2, '类元信息 · 本地内存', { w: 1.8, h: 0.9 }),
    N('direct', '直接内存', 2.5, 0.8, 'DirectByteBuffer', { w: 1.8, h: 0.8 }),
  ],
  edges: [
    E('pc', 'stack', { dashed: true, color: 'faint' }),
    E('stack', 'native', { dashed: true, color: 'faint' }),
    E('eden', 's0', { label: 'Minor GC', bow: 0.1 }),
    E('s0', 's1', { bow: 0.1 }), E('s1', 'old', { bow: 0.1, label: '15 岁' }),
  ],
  steps: [
    { title: '线程私有：随线程生灭', text: '程序计数器、虚拟机栈、本地方法栈。PC 记录字节码行号，是唯一不会 OOM 的区域。', focus: ['pc', 'stack', 'native'] },
    { title: '堆：Eden + 两块 Survivor', text: '默认 8:1:1。对象优先在 Eden 分配，Minor GC 后存活进 Survivor，年龄 +1。', focus: ['eden', 's0', 's1'], states: { eden: { fill: 'blue', textColor: '#fff' } } },
    { title: '晋升老年代', text: '年龄到 15（或动态年龄判定命中、Survivor 放不下）就进 Old；Old 满了触发 Full GC。', focus: ['old'], states: { old: { fill: 'violet', textColor: '#fff' } } },
    { title: '元空间与直接内存', text: 'JDK 8 起方法区用元空间实现，在本地内存；直接内存不受堆限制，但受 MaxDirectMemorySize 约束。', focus: ['meta', 'direct'] },
    { title: 'OOM 的四种典型', text: 'heap space / Metaspace / Direct buffer memory / unable to create new native thread——名字就是排查方向。', focus: ['eden', 'meta', 'direct'] },
  ],
};

/* ---------------- A3 GC 三色标记 ---------------- */
const gc = {
  title: '三色标记：黑不扫、灰会扫、白未访问',
  legend: [
    { color: '#ffffff', dot: true, label: '白 = 未访问', ids: ['a', 'b', 'c'] },
    { color: '#8a7f6c', dot: true, label: '灰 = 待扫', ids: ['b'] },
    { color: '#2b2723', dot: true, label: '黑 = 已扫', ids: ['a'] },
  ],
  nodes: [
    N('root', 'GC Root', -5.4, 2.6, '栈 / 静态 / JNI', { w: 1.8, h: 0.8, fill: 'yellow' }),
    N('a', 'A', -3.4, 3.4, '', { w: 1.1, h: 0.7, fill: 'white' }),
    N('b', 'B', -1.2, 3.4, '', { w: 1.1, h: 0.7, fill: 'white' }),
    N('c', 'C', 1.0, 3.4, '', { w: 1.1, h: 0.7, fill: 'white' }),
    N('mut', '用户线程改引用', 1.0, 1.6, '', { w: 3.0, h: 0.8, fill: 'red' }),
    N('cms', 'CMS 增量更新', 4.0, 2.6, '', { w: 2.8, h: 0.8, fill: 'blue' }),
    N('satb', 'G1 SATB', 4.0, 1.0, '', { w: 2.8, h: 0.8, fill: 'green' }),
    N('pick', 'CMS vs G1', 1.0, -0.6, '碎片 / Region · 记新增 / 记旧值', { w: 3.6, h: 0.8 }),
  ],
  edges: [E('root', 'a'), E('a', 'b'), E('b', 'c'), E('a', 'c', { dashed: true, color: 'red' }), E('b', 'c', { dashed: true, color: 'faint' }), E('cms', 'c', { dashed: true }), E('satb', 'c', { dashed: true })],
  steps: [
    { title: '三种颜色', text: '白 = 未访问；灰 = 自己访问了、但成员还没扫完；黑 = 自己和所有成员都扫完。三色标记就是灰浪推进。', focus: ['root', 'a', 'b', 'c'] },
    { title: 'Root 入灰', text: 'GC Roots 先标灰，放进灰队列；灰对象出队扫描后变黑，它引用的白对象变灰。', focus: ['root'], states: { root: { fill: 'gray', textColor: '#fff', sub: '' } } },
    { title: '扫 A：A 黑，B 灰', text: 'A 扫完变黑，B 入灰；C 仍是白，因为 B 还没被扫描。', focus: ['a', 'b', 'c'], states: { root: { fill: 'ink', textColor: '#fff', sub: '' }, a: { fill: 'ink', textColor: '#fff', label: 'A · 黑' }, b: { fill: 'gray', textColor: '#fff', label: 'B · 灰' }, c: { label: 'C · 白' } } },
    { title: '并发改写：漏标条件成立', text: '用户线程删掉 B→C，又加上 A→C。C 只被黑对象 A 引用，灰对象 B 到 C 的路被断开——①黑新增白、②灰到白的路断开，两个条件同时成立。', focus: ['a', 'b', 'c', 'mut'], states: { a: { fill: 'ink', textColor: '#fff', label: 'A · 黑' }, b: { fill: 'gray', textColor: '#fff', label: 'B · 灰' }, c: { fill: 'white', label: 'C · 白', sub: '漏标' }, mut: { fill: 'red', textColor: '#fff' } } },
    { title: 'CMS：增量更新', text: '写后屏障记录新增的 A→C，remark 从黑对象和脏卡重扫，C 被补标黑；补救正确，但 remark 要 STW。', focus: ['cms', 'c'], states: { cms: { fill: 'blue', textColor: '#fff' }, c: { fill: 'ink', textColor: '#fff', label: 'C · 黑', sub: '' } } },
    { title: 'G1：SATB', text: '写前屏障在删除前记录旧引用 B→C，按标记开始时的快照保活 C；C 被补标黑，标记期间新产生的垃圾留到下一轮（浮动垃圾）。', focus: ['satb', 'c'], states: { satb: { fill: 'green', textColor: '#fff' }, c: { fill: 'ink', textColor: '#fff', label: 'C · 黑', sub: '' } } },
    { title: 'CMS vs G1', text: 'CMS 是标记-清除、不移动、有碎片和 CMF；G1 是 Region、复制/整理、可预测停顿。一个记新增，一个记旧值，目的都是不漏标。', focus: ['cms', 'satb', 'pick'] },
  ],
};

/* ---------------- B1 JMM ---------------- */
const jmm = {
  title: '主内存与工作内存：可见性是「副本」问题',
  nodes: [
    N('mem', '主内存 x = 0', 0, 2.5, '所有线程共享', { w: 2.4, h: 0.9, fill: 'yellow' }),
    N('t1', '线程 1', -3.6, 1.6, '工作内存', { w: 1.9, h: 1.1, kind: 'box', d: 0.5 }),
    N('t2', '线程 2', 3.6, 1.6, '工作内存', { w: 1.9, h: 1.1, kind: 'box', d: 0.5 }),
    N('v1', 'x = 0', -3.6, 0.2, '副本', { w: 1.3, h: 0.7 }),
    N('v2', 'x = 0', 3.6, 0.2, '副本', { w: 1.3, h: 0.7 }),
    N('dcl', 'DCL 单例', 0, -0.9, 'instance = new Singleton()', { w: 2.8, h: 0.9 }),
  ],
  edges: [
    E('t1', 'mem', { label: 'read / write', bow: 0.25 }), E('t2', 'mem', { label: 'read / write', bow: -0.25 }),
    E('v1', 't1', { dashed: true }), E('v2', 't2', { dashed: true }),
    E('t1', 'dcl', { dashed: true, color: 'faint' }), E('t2', 'dcl', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '线程 1 读 x', text: '线程把主内存的 x 读进自己的工作内存，之后所有操作都在副本上。', focus: ['t1', 'v1'], states: { v1: { fill: 'blue', textColor: '#fff', sub: '副本 0' } } },
    { title: '线程 1 改副本', text: 'x = 1 改的是工作内存的副本，主内存仍是 0。', focus: ['v1'], states: { v1: { fill: 'red', textColor: '#fff', sub: 'x = 1' } } },
    { title: '线程 2 读不到', text: '没有 volatile 时，线程 2 可能一直读自己的旧副本 —— 这就是可见性问题。', focus: ['t2', 'v2'], states: { v2: { fill: 'gray', textColor: '#fff', sub: '仍是 0' } } },
    { title: 'volatile 写：屏障 + 刷主存', text: 'volatile 写前插 StoreStore 屏障，写完强制刷回主存，并让其他核心的缓存行失效。', focus: ['mem', 'v1'], states: { mem: { fill: 'green', textColor: '#fff', label: '主内存 x = 1' } } },
    { title: 'volatile 读：屏障 + 重读', text: 'volatile 读后插 LoadLoad + LoadStore 屏障，强制从主存重新加载，于是线程 2 看到 1。', focus: ['v2'], states: { v2: { fill: 'green', textColor: '#fff', sub: 'x = 1' } } },
    { title: 'DCL 为什么要 volatile', text: '对象创建是「分配 → 初始化 → 赋值」，2/3 可能重排；volatile 禁止这个重排，避免拿到半初始化对象。', focus: ['dcl'], states: { dcl: { fill: 'red', textColor: '#fff' } } },
  ],
};

/* ---------------- B2 锁升级 ---------------- */
const lock = {
  title: '对象头 Mark Word 的四种形态',
  legend: [
    { color: '#f0cf68', dot: true, label: '无锁 / 偏向', ids: ['s1', 's2'] },
    { color: '#2f5b8f', dot: true, label: '轻量级', ids: ['s3', 'rec'] },
    { color: '#bf4327', dot: true, label: '重量级', ids: ['s4', 'mon'] },
  ],
  nodes: [
    N('s1', '无锁', -4.4, 1.9, 'lock=01 · biased=0', { w: 1.9, h: 1.0, fill: 'paper' }),
    N('s2', '偏向锁', -1.5, 1.9, 'lock=01 · biased=1 · ThreadID', { w: 2.1, h: 1.0, fill: 'paper' }),
    N('s3', '轻量级锁', 1.5, 1.9, 'lock=00 · 栈上 LockRecord', { w: 2.1, h: 1.0, fill: 'paper' }),
    N('s4', '重量级锁', 4.4, 1.9, 'lock=10 · ObjectMonitor', { w: 2.1, h: 1.0, fill: 'paper' }),
    N('mon', 'ObjectMonitor', 3.4, 0.1, '_owner · _recursions · EntryList · WaitSet', { w: 3.0, h: 1.0 }),
    N('rec', 'Lock Record', 0.6, 0.1, '栈帧里的锁记录（JDK 23 起默认改用 lock stack）', { w: 3.0, h: 0.9 }),
  ],
  edges: [
    E('s1', 's2', { label: '第一个线程 CAS', dashed: false }),
    E('s2', 's3', { label: '第二个线程竞争' }),
    E('s3', 's4', { label: 'CAS 失败' }),
    E('s3', 'rec', { dashed: true, color: 'faint' }),
    E('s4', 'mon', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '无锁：01', text: 'Mark Word 里放 hashCode、分代年龄、锁标志。', focus: ['s1'] },
    { title: '偏向锁：第一个线程', text: 'CAS 把 ThreadID 写进 Mark Word；之后同一线程进入只比对 ID，零 CAS。撤销需要 safepoint。', focus: ['s2'], states: { s2: { fill: 'yellow' } } },
    { title: '轻量级锁：出现竞争', text: '撤销偏向，线程在栈上建 Lock Record，CAS 让 Mark Word 指向它；失败即膨胀为重量级锁。', focus: ['s3', 'rec'], states: { s3: { fill: 'blue', textColor: '#fff' } } },
    { title: '重量级锁：CAS 失败', text: '膨胀为 ObjectMonitor，竞争线程先自适应自旋，抢不到再进 EntryList 阻塞，涉及用户态 ↔ 内核态切换。', focus: ['s4', 'mon'], states: { s4: { fill: 'red', textColor: '#fff' } } },
    { title: 'JDK 15 起默认关闭偏向锁', text: '撤销成本高、线程池复用让命中率低，JEP 374 默认禁用，JDK 18 移除。', focus: ['s2'], states: { s2: { fill: 'gray', textColor: '#fff', sub: '已废弃' } } },
  ],
};

export const SCENES = {
  basic: (c) => build(c, basic),
  jvm: (c) => build(c, jvm),
  gc: (c) => build(c, gc),
  jmm: (c) => build(c, jmm),
  lock: (c) => build(c, lock),
};
