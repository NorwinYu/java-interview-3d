import { build, N, E } from '../core/diagram.js';

/* 红黑树：插入调整与旋转 */
const rb = {
  title: '插入染红，叔叔红就变色，叔叔黑就旋转',
  nodes: [
    N('g', '祖父（黑）', 0, 2.4, 'G', { w: 2.2, h: 0.8 }),
    N('p', '父（红）', -2.2, 1.0, 'P', { w: 1.8, h: 0.8, fill: 'red' }),
    N('u', '叔叔（红）', 2.2, 1.0, 'U', { w: 1.8, h: 0.8, fill: 'red' }),
    N('x', '新节点（红）', -3.4, -0.4, 'X', { w: 2.0, h: 0.8, fill: 'red' }),
    N('ll', 'LL 型', -1.2, -1.8, '右旋 G', { w: 1.8, h: 0.75 }),
    N('rr', 'RR 型', 1.2, -1.8, '左旋 G', { w: 1.8, h: 0.75 }),
    N('lr', 'LR / RL 型', 3.6, -1.8, '先旋 P 再旋 G', { w: 2.2, h: 0.75 }),
  ],
  edges: [E('g', 'p'), E('g', 'u'), E('p', 'x'), E('p', 'll', { dashed: true }), E('g', 'rr', { dashed: true }), E('u', 'lr', { dashed: true })],
  steps: [
    { title: '新节点染红', text: '插入节点先染红，若父节点是黑，红黑性质不破坏，直接结束。', focus: ['x', 'p'] },
    { title: '叔叔是红：变色上移', text: '父、叔染黑，祖父染红，把祖父当新节点继续向上检查；可能一路上移到根。', focus: ['p', 'u', 'g'], states: { g: { fill: 'red', textColor: '#fff' } } },
    { title: '叔叔是黑：旋转', text: 'LL 右旋祖父、RR 左旋祖父；LR/RL 先旋父再旋祖父，最后把新根染黑。', focus: ['ll'] },
    { title: '根必黑', text: '每次调整完把根染黑；根变红会破坏「根是黑」的性质。', focus: ['root'] },
    { title: '性质与复杂度', text: '黑高平衡保证最长路径 ≤ 2×最短，查找/插入/删除都是 O(log n)。', focus: ['x'] },
    { title: '与 AVL 对比', text: '红黑树插删旋转少、写多场景更稳；AVL 更严格平衡、查询略快。', focus: ['p'] },
  ],
  legend: [
    { color: '#bf4327', dot: true, label: '红节点', ids: ['p', 'u', 'x'] },
    { color: '#2b2723', dot: true, label: '黑节点', ids: ['g'] },
    { color: '#3d7a52', dot: true, label: '旋转', ids: ['ll', 'rr', 'lr'] },
  ],
};

/* TCP 三次握手 / 四次挥手 */
const tcp = {
  title: '三次握手建立，四次挥手断开',
  nodes: [
    N('c', '客户端', -4.8, 2.0, 'CLOSED', { w: 1.8, h: 0.8 }),
    N('s', '服务端', 4.8, 2.0, 'LISTEN', { w: 1.8, h: 0.8 }),
    N('s1', 'SYN', 0, 2.0, 'seq=x', { w: 1.6, h: 0.7 }),
    N('s2', 'SYN+ACK', 0, 0.8, 'seq=y, ack=x+1', { w: 2.2, h: 0.7 }),
    N('s3', 'ACK', 0, -0.4, 'ack=y+1', { w: 1.6, h: 0.7 }),
    N('f1', 'FIN', 0, -1.6, '主动关闭', { w: 1.6, h: 0.7 }),
    N('f2', 'FIN+ACK', 0, -2.8, '被动关闭', { w: 2.0, h: 0.7 }),
  ],
  edges: [E('c', 's1'), E('s1', 's'), E('s', 's2'), E('s2', 'c'), E('c', 's3'), E('s3', 's'), E('c', 'f1', { dashed: true }), E('f1', 's'), E('s', 'f2', { dashed: true }), E('f2', 'c')],
  steps: [
    { title: 'SYN', text: '客户端发 SYN，进入 SYN_SENT。', focus: ['c', 's1'] },
    { title: 'SYN+ACK', text: '服务端回 SYN+ACK，进入 SYN_RCVD。', focus: ['s', 's2'] },
    { title: 'ACK', text: '客户端回 ACK，双方 ESTABLISHED。', focus: ['s3', 'c', 's'] },
    { title: 'FIN', text: '主动方发 FIN，进入 FIN_WAIT_1。', focus: ['f1'] },
    { title: 'FIN+ACK', text: '被动方回 ACK，再发 FIN，主动方 TIME_WAIT。', focus: ['f2'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '建立连接', ids: ['s1', 's2', 's3'] },
    { color: '#bf4327', dot: true, label: '断开连接', ids: ['f1', 'f2'] },
  ],
};

/* 对象内存布局 */
const objlayout = {
  title: '对象头 + 实例数据 + 对齐填充',
  nodes: [
    N('h', '对象头', -4.2, 1.6, 'Mark Word 8B', { w: 2.6, h: 0.9, fill: 'yellow' }),
    N('k', '类型指针', -1.4, 1.6, 'Klass 4/8B', { w: 2.2, h: 0.9 }),
    N('d', '实例数据', 1.8, 1.6, '字段按对齐排列', { w: 2.8, h: 0.9 }),
    N('p', '对齐填充', 4.8, 1.6, '补齐 8 字节', { w: 2.0, h: 0.9 }),
    N('lock', 'Mark Word', -4.2, -0.2, 'hash / 年龄 / 锁', { w: 2.6, h: 0.8 }),
    N('arr', '数组长度', -4.2, -1.6, '4B（仅数组）', { w: 2.6, h: 0.8 }),
    N('jol', 'JOL 测量', 1.8, 0.0, 'ClassLayout 打印', { w: 3.0, h: 0.75, fill: 'blue' }),
  ],
  edges: [E('h', 'k'), E('k', 'd'), E('d', 'p'), E('h', 'lock', { dashed: true }), E('h', 'arr', { dashed: true }), E('d', 'jol', { dashed: true })],
  steps: [
    { title: '对象头', text: 'Mark Word 存 hash、GC 年龄、锁状态；类型指针指向 Klass。32 位 8B、64 位 16B（开压缩指针 12B）。', focus: ['h', 'k'] },
    { title: '实例数据', text: '按字段类型与对齐排列，父类字段在前；long/double 会尽量放在一起减少 padding。', focus: ['d'] },
    { title: '对齐填充', text: '对象总大小补齐 8 字节，便于 CPU 访问；HotSpot 会自动重排字段来减少填充，声明顺序一般不影响大小。', focus: ['p'] },
    { title: '数组多 4B', text: '数组对象头额外存长度（4B），但 int[0] 和 new Object() 对齐后同为 16 字节。', focus: ['arr'] },
    { title: '压缩指针', text: '-XX:+UseCompressedOops 默认开，引用 4B、对象头 12B；堆超过 32GB 会失效，反而更占内存。', focus: ['k'] },
    { title: '实测', text: 'JOL ClassLayout 打印 header、字段偏移与对齐，别靠心算；估算缓存占用时也用它。', focus: ['jol'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '对象头', ids: ['h', 'k'] },
    { color: '#2f5b8f', dot: true, label: '数据/填充', ids: ['d', 'p'] },
    { color: '#8a7f6c', dot: true, label: '特殊字段', ids: ['lock', 'arr'] },
  ],
};


/* 线程状态机 */
const thread = {
  title: '六种状态，和它们之间的转换',
  nodes: [
    N('new', 'NEW', -5.0, 2.2, '刚创建', { w: 1.3, h: 0.7 }),
    N('run', 'RUNNABLE', -2.4, 2.2, '运行/就绪', { w: 1.8, h: 0.75, fill: 'green' }),
    N('blocked', 'BLOCKED', 0.6, 2.9, '等锁', { w: 1.5, h: 0.7, fill: 'red' }),
    N('waiting', 'WAITING', 0.6, 1.7, 'wait/join/park', { w: 2.0, h: 0.7, fill: 'yellow' }),
    N('timed', 'TIMED_WAITING', 0.6, 0.5, '带超时', { w: 2.0, h: 0.7, fill: 'yellow' }),
    N('term', 'TERMINATED', 3.4, 2.2, '结束', { w: 1.6, h: 0.7 }),
  ],
  edges: [E('new', 'run'), E('run', 'blocked'), E('run', 'waiting'), E('run', 'timed'), E('blocked', 'run', { dashed: true }), E('waiting', 'run', { dashed: true }), E('timed', 'run', { dashed: true }), E('run', 'term')],
  steps: [
    { title: 'NEW → RUNNABLE', text: 'start() 后才进入就绪/运行并参与调度；直接调 run() 只是普通方法调用，仍在当前线程执行。', focus: ['new', 'run'] },
    { title: '等锁 → BLOCKED', text: 'synchronized 竞争失败进入 BLOCKED，只针对 monitor；ReentrantLock 抢不到是 WAITING/TIMED_WAITING（park），别混。', focus: ['blocked'] },
    { title: 'wait/join/park → WAITING', text: '无超时等待，必须 notify/notifyAll/unpark 才能醒；wait 会释放 monitor，sleep 不会。', focus: ['waiting'] },
    { title: '带超时 → TIMED_WAITING', text: 'sleep/wait(t)/parkNanos 到点自动回 RUNNABLE，但如果是 wait 还要重新竞争锁。', focus: ['timed'] },
    { title: '中断语义', text: 'interrupt 只是置标志：WAITING 会抛 InterruptedException，BLOCKED 不响应中断，RUNNABLE 要靠代码自己检查标志。', focus: ['waiting', 'timed'] },
    { title: 'TERMINATED', text: 'run 返回或异常退出，线程不可复用；线程池能复用是因为 Worker 在循环取任务，不是线程重生。', focus: ['term'] },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: '可运行', ids: ['run'] },
    { color: '#bf4327', dot: true, label: '等锁', ids: ['blocked'] },
    { color: '#f0cf68', dot: true, label: '等待', ids: ['waiting', 'timed'] },
  ],
};

/* B+ 树分裂 */
const btree = {
  title: '页写满就分裂，中间键上移',
  nodes: [
    N('root', '根页', 0, 2.4, '[10 | 20]', { w: 2.4, h: 0.8 }),
    N('l1', '叶子 1', -3.4, 0.8, '[1..9]', { w: 2.0, h: 0.7 }),
    N('l2', '叶子 2', -0.8, 0.8, '[10..19]', { w: 2.2, h: 0.7 }),
    N('l3', '叶子 3', 2.2, 0.8, '[20..29]', { w: 2.2, h: 0.7 }),
    N('full', '插入 15 → 满', 0, -0.8, '分裂成两页', { w: 2.6, h: 0.75, fill: 'yellow' }),
    N('up', '中间键上移', 0, -2.0, '根页多一个键', { w: 2.6, h: 0.75, fill: 'green' }),
  ],
  edges: [E('root', 'l1'), E('root', 'l2'), E('root', 'l3'), E('l2', 'full', { dashed: true }), E('full', 'up', { dashed: true, color: 'green' })],
  steps: [
    { title: '定位叶子页', text: '根页 [10|20] 二分：15 落在中间页。B+ 树 3 层（根 + 中间 + 叶）大约装 2000 万行，一次等值查询通常 3 次页 IO；根和中间层常驻 Buffer Pool，实际只剩 1 次。', focus: ['root', 'l2'] },
    { title: '叶子页写满', text: 'InnoDB 一页 16KB，叶子一页存多少行取决于行宽，常见只有几十行；页内有序数组没有空位时触发分裂。插入 15 落在 [10..19] 这页，先尝试页内重组仍放不下。', focus: ['l2', 'full'], states: { full: { fill: 'yellow' } } },
    { title: '页分裂', text: '把满页的一半键复制到新页（不是原地挪动，属于写放大），中间键 15 上移到父页；页内 fill factor 决定留多少余量，默认留 1/16 给后续插入。', focus: ['full'], states: { full: { fill: 'yellow', sub: '一半键 → 新页' } } },
    { title: '中间键上移', text: '父页多出一个键，路由范围变成 [10 | 15 | 20]；父页也满就继续向上分裂，根分裂时树高 +1——这是 B+ 树唯一长高的方式。', focus: ['up', 'root'], states: { up: { fill: 'green', textColor: '#fff' }, root: { sub: '[10 | 15 | 20]' } } },
    { title: '叶子链表', text: '叶子页之间是双向链表，范围查询（between、order by）沿链表顺序扫，不用每次回根；这也是 B+ 树比 B 树更适合范围查询的原因。', focus: ['l1', 'l2', 'l3'] },
    { title: '什么时候合并', text: '删除后页利用率过低（约低于 50%）会触发合并或向兄弟页借键，页分裂/合并交替出现会造成抖动；所以主键尽量顺序插入，避免随机写导致频繁分裂。', focus: ['l1', 'l2', 'l3'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '满页', ids: ['full'] },
    { color: '#3d7a52', dot: true, label: '上移', ids: ['up'] },
    { color: '#2f5b8f', dot: true, label: '叶子页', ids: ['l1', 'l2', 'l3'] },
  ],
};

/* epoll 流程 */
const epoll = {
  title: 'create → ctl → wait，就绪链表直接返回',
  nodes: [
    N('create', 'epoll_create', -5.2, 1.6, '建实例', { w: 2.4, h: 0.8 }),
    N('ctl', 'epoll_ctl', -2.4, 1.6, '注册 fd（红黑树）', { w: 2.6, h: 0.8 }),
    N('wait', 'epoll_wait', 0.6, 1.6, '阻塞等就绪', { w: 2.4, h: 0.8, fill: 'yellow' }),
    N('ready', '就绪链表', 3.4, 1.6, 'copy 到用户态', { w: 2.4, h: 0.8, fill: 'green' }),
    N('fd1', 'fd 1', -2.4, 0.2, 'socket', { w: 1.4, h: 0.65 }),
    N('fd2', 'fd 2', -0.6, 0.2, 'socket', { w: 1.4, h: 0.65 }),
    N('fd3', 'fd 3', 1.2, 0.2, 'socket', { w: 1.4, h: 0.65 }),
  ],
  edges: [E('create', 'ctl'), E('ctl', 'wait'), E('wait', 'ready'), E('ctl', 'fd1', { dashed: true }), E('ctl', 'fd2', { dashed: true }), E('ctl', 'fd3', { dashed: true })],
  steps: [
    { title: 'create', text: 'epoll_create 在内核建实例：一棵红黑树存注册的 fd，一条就绪链表存已就绪的 fd。', focus: ['create'] },
    { title: 'ctl 注册', text: 'epoll_ctl ADD/MOD/DEL 把 fd 挂到红黑树，只注册一次；之后每次 wait 不用重复传 fd 集合。', focus: ['ctl', 'fd1', 'fd2'] },
    { title: '回调就绪', text: '事件到来时由内核回调把 fd 挂到就绪链表，不需要遍历所有 fd，这是比 select/poll 快的关键。', focus: ['ctl'] },
    { title: 'wait 等待', text: 'epoll_wait 阻塞直到就绪链表非空，返回就绪个数；LT 会一直通知，ET 只通知一次（必须一次读完）。', focus: ['wait'], states: { wait: { fill: 'yellow' } } },
    { title: '返回用户态', text: '内核把就绪 fd 拷到用户态数组，O(1) 取；epoll_wait 的 timeout 决定阻塞时长。', focus: ['ready'] },
    { title: '对比 select/poll', text: 'select 有 1024 fd 上限、每次全量拷贝与遍历；epoll 无上限、只返回就绪项。ET + 非阻塞 + 一次读到 EAGAIN 是标准写法。', focus: ['wait', 'ready'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '注册', ids: ['create', 'ctl'] },
    { color: '#f0cf68', dot: true, label: '等待', ids: ['wait'] },
    { color: '#3d7a52', dot: true, label: '就绪', ids: ['ready'] },
  ],
};

/* Bean 生命周期 */
const beanlife = {
  title: '实例化 → 填充 → 增强 → 初始化 → 使用 → 销毁',
  nodes: [
    N('inst', '实例化', -5.2, 1.6, '构造器', { w: 1.8, h: 0.75 }),
    N('pop', '填充属性', -3.2, 1.6, '依赖注入', { w: 2.0, h: 0.75 }),
    N('aware', 'Aware 回调', -1.0, 1.6, 'BeanName 等', { w: 2.2, h: 0.75 }),
    N('bpp1', 'BPP before', 1.4, 1.6, '前置处理', { w: 2.0, h: 0.75 }),
    N('init', '初始化', 3.6, 1.6, 'afterPropertiesSet', { w: 2.2, h: 0.75, fill: 'yellow' }),
    N('bpp2', 'BPP after', 5.8, 1.6, 'AOP 代理', { w: 2.0, h: 0.75, fill: 'green' }),
    N('use', '使用', 3.6, 0.2, '业务调用', { w: 1.6, h: 0.7 }),
    N('destroy', '销毁', 5.8, 0.2, 'destroy()', { w: 1.8, h: 0.7 }),
  ],
  edges: [E('inst', 'pop'), E('pop', 'aware'), E('aware', 'bpp1'), E('bpp1', 'init'), E('init', 'bpp2'), E('bpp2', 'use'), E('use', 'destroy')],
  steps: [
    { title: '实例化 + 填充', text: '反射创建对象，注入依赖。', focus: ['inst', 'pop'] },
    { title: 'Aware 回调', text: '注入容器能力（BeanName、ApplicationContext）。', focus: ['aware'] },
    { title: 'BPP 前置', text: 'postProcessBeforeInitialization。', focus: ['bpp1'] },
    { title: '初始化', text: '@PostConstruct / afterPropertiesSet / init-method。', focus: ['init'], states: { init: { fill: 'yellow' } } },
    { title: 'BPP 后置', text: 'postProcessAfterInitialization，AOP 代理在这里生成。', focus: ['bpp2'], states: { bpp2: { fill: 'green', textColor: '#fff' } } },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '创建阶段', ids: ['inst', 'pop', 'aware'] },
    { color: '#f0cf68', dot: true, label: '初始化', ids: ['bpp1', 'init'] },
    { color: '#3d7a52', dot: true, label: '代理/销毁', ids: ['bpp2', 'destroy'] },
  ],
};


/* HashMap 扩容拆分 */
const resize = {
  title: '扩容翻倍：要么原位，要么 +oldCap',
  nodes: [
    N('old', '旧表 16', -4.6, 1.8, 'index & 15', { w: 2.4, h: 0.85, fill: 'yellow' }),
    N('new', '新表 32', 3.6, 1.8, 'index & 31', { w: 2.4, h: 0.85, fill: 'green' }),
    N('lo', 'lo 链', -1.2, 2.6, 'hash & 16 == 0', { w: 2.4, h: 0.8 }),
    N('hi', 'hi 链', -1.2, 1.0, 'hash & 16 != 0', { w: 2.4, h: 0.8 }),
    N('loNew', '原位 i', 1.2, 2.6, 'i', { w: 1.8, h: 0.75 }),
    N('hiNew', 'i + 16', 1.2, 1.0, 'i + oldCap', { w: 2.2, h: 0.75 }),
  ],
  edges: [E('old', 'lo'), E('old', 'hi'), E('lo', 'loNew'), E('hi', 'hiNew'), E('loNew', 'new', { dashed: true }), E('hiNew', 'new', { dashed: true })],
  steps: [
    { title: '触发扩容', text: 'size 超过 threshold（容量 × 负载因子 0.75，默认 16 → 12）就翻倍到 32；JDK 8 是先插入、再判断 size > 阈值，第 13 个放入后才扩容。', focus: ['old'], states: { old: { fill: 'yellow' } } },
    { title: '单线程还是协同', text: 'HashMap 由当前线程独吞 O(n) 迁移；ConcurrentHashMap 允许多线程协助 transfer，用 ForwardingNode 标记已迁完的桶，其他线程看到就跳过。', focus: ['old', 'new'] },
    { title: '拆成 lo / hi', text: '逐个节点看 hash & oldCap（16）：等于 0 留在原位 i，非 0 挪到 i + oldCap；因为容量是 2 的幂，这一步等价于「看新多出来的那一位」。', focus: ['lo', 'hi'] },
    { title: '不用重算 hash', text: '容量翻倍只多一位参与索引，原 hash 不变，所以只需一次位与判断；这也是容量必须取 2 的幂的原因。', focus: ['loNew', 'hiNew'] },
    { title: '链的顺序', text: 'JDK 7 头插会反转链表顺序、并发下还可能成环；JDK 8 改尾插并保持相对顺序，扩容后遍历顺序更可预测。', focus: ['lo', 'hi'] },
    { title: '扩容的代价', text: '一次扩容 O(n) 复制 + 重新分配，最坏会卡住写入；能预估大小时用 new HashMap<>(expected/0.75+1) 直接给够容量，避免多次扩容。', focus: ['new'], states: { new: { fill: 'green', textColor: '#fff' } } },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '旧表', ids: ['old'] },
    { color: '#3d7a52', dot: true, label: '新表', ids: ['new'] },
    { color: '#2f5b8f', dot: true, label: '拆分链', ids: ['lo', 'hi'] },
  ],
};

/* Spring 循环依赖三级缓存 */
const circular = {
  title: 'A、B 互相依赖，三级缓存怎么救',
  nodes: [
    N('a', 'A 实例化', -4.6, 1.6, 'addSingletonFactory', { w: 2.8, h: 0.85, fill: 'yellow' }),
    N('l3', '三级', -1.8, 2.8, 'ObjectFactory', { w: 2.0, h: 0.8 }),
    N('l2', '二级', -1.8, 1.6, 'earlySingleton', { w: 2.2, h: 0.8 }),
    N('l1', '一级', -1.8, 0.4, 'singletonObjects', { w: 2.4, h: 0.8, fill: 'green' }),
    N('b', 'B 实例化', 1.4, 1.6, '依赖 A', { w: 2.2, h: 0.85 }),
    N('proxy', 'getEarlyBeanReference', 4.0, 1.6, '必要时生成代理', { w: 3.0, h: 0.8 }),
  ],
  edges: [E('a', 'l3'), E('l3', 'l2', { dashed: true }), E('l2', 'l1', { dashed: true }), E('b', 'l3', { label: '取 A' }), E('l3', 'proxy', { dashed: true })],
  steps: [
    { title: 'A 实例化后放三级', text: 'A 实例化完、填充属性前，把 ObjectFactory 放进三级缓存；工厂可延迟决定返回原对象还是代理。', focus: ['a', 'l3'] },
    { title: 'B 依赖 A，从三级取', text: '创建 B 时发现依赖 A，从三级拿到工厂，调用 getEarlyBeanReference（必要时提前生成 AOP 代理），结果放二级。', focus: ['b', 'l3', 'l2'] },
    { title: 'B 完成，A 继续填充', text: 'B 初始化完成后进一级缓存；A 拿到 B，继续填充并初始化，最后也进一级。', focus: ['l1'] },
    { title: '为什么必须三级', text: '只用两级就得在实例化后给每个 Bean 提前生成代理，破坏「初始化后再代理」的时机；三级让工厂只在真被循环引用时才调用。', focus: ['proxy'] },
    { title: '只对单例有效', text: '构造器注入、prototype 作用域无法解决循环依赖；构造器注入会直接报 BeanCurrentlyInCreationException。', focus: ['a'] },
    { title: '该不该允许', text: '能重构掉就重构（循环依赖通常是设计问题）；Boot 2.6 起默认已禁止，确需放行才设 spring.main.allow-circular-references=true。', focus: ['proxy'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '三级缓存', ids: ['l3'] },
    { color: '#2f5b8f', dot: true, label: '二级/一级', ids: ['l2', 'l1'] },
    { color: '#3d7a52', dot: true, label: '代理时机', ids: ['proxy'] },
  ],
};

/* G1 Region */
const g1 = {
  title: '堆切成 Region，按垃圾量挑 CSet',
  nodes: [
    N('e1', 'Eden', -4.6, 2.2, '新对象', { w: 1.6, h: 0.75, fill: 'green' }),
    N('e2', 'Eden', -2.8, 2.2, '新对象', { w: 1.6, h: 0.75, fill: 'green' }),
    N('s1', 'Survivor', -1.0, 2.2, '存活', { w: 1.8, h: 0.75, fill: 'yellow' }),
    N('o1', 'Old', 1.2, 2.2, '老年代', { w: 1.6, h: 0.75 }),
    N('o2', 'Old', 3.0, 2.2, '老年代', { w: 1.6, h: 0.75 }),
    N('h1', 'Humongous', 1.2, 0.8, '大对象', { w: 2.2, h: 0.75, fill: 'red' }),
    N('cset', 'CSet', 3.4, 0.8, '本次回收集合', { w: 2.4, h: 0.8, fill: 'blue' }),
  ],
  edges: [E('e1', 's1'), E('e2', 's1'), E('s1', 'o1'), E('o1', 'cset', { dashed: true }), E('h1', 'cset', { dashed: true })],
  steps: [
    { title: '堆切成 Region', text: '堆分成 1–32MB 的等大 Region（-XX:G1HeapRegionSize），逻辑分代、物理不连续；每个 Region 动态扮演 Eden / Survivor / Old / Humongous。', focus: ['e1', 'e2', 'o1'] },
    { title: '年轻代回收', text: 'YGC 每次都做：回收全部 Eden，存活对象复制到 Survivor 或晋升 Old；整块 Region 回收后立刻可用，没有 CMS 的碎片问题。', focus: ['e1', 'e2', 's1'] },
    { title: '并发标记', text: '老年代占用超过 IHOP（默认 45%）启动并发标记，用 SATB + 写屏障记录快照；标记期间应用不停，只短暂 STW。', focus: ['o1', 'cset'] },
    { title: 'Mixed GC', text: '按「回收价值 = 垃圾量 / 耗时」挑 Old Region 进 CSet，混合回收年轻代与部分老年代；用 MaxGCPauseMillis 控制这次收多少，收不完下次继续。', focus: ['cset'], states: { cset: { fill: 'blue', textColor: '#fff' } } },
    { title: '大对象', text: '超过 Region 一半的对象进 Humongous 区，要连续 Region 才放得下，容易产生碎片；所以别频繁分配大数组，必要时直接调大 Region 或堆。', focus: ['h1'] },
    { title: '什么时候退化', text: '回收速度赶不上分配（晋升太快、并发标记来不及）就会退化成 Full GC；先看 GC 日志的 to-space exhausted，再调 IHOP、堆大小或晋升阈值。', focus: ['o1', 's1'] },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: 'Eden', ids: ['e1', 'e2'] },
    { color: '#f0cf68', dot: true, label: 'Survivor', ids: ['s1'] },
    { color: '#2f5b8f', dot: true, label: 'CSet', ids: ['cset'] },
    { color: '#bf4327', dot: true, label: '大对象', ids: ['h1'] },
  ],
};

/* CMS vs G1 */
const cmg1 = {
  title: 'CMS：标记-清除不移动；G1：Region + 复制整理',
  nodes: [
    N('cms','CMS',-5.2,2.8,'标记-清除 · 分代',{w:2.8,h:0.8,fill:'yellow'}),
    N('g1','G1',0.8,2.8,'',{w:2.8,h:0.8,fill:'blue',textColor:'#fff'}),
    N('frag','碎片 / CMF',-5.2,1.4,'',{w:2.8,h:0.8,fill:'red',textColor:'#fff'}),
    N('region','CSet / 复制',0.8,1.4,'',{w:3.0,h:0.8,fill:'green',textColor:'#fff'}),
    N('inc','增量更新',-5.2,0.0,'',{w:2.8,h:0.8,fill:'blue',textColor:'#fff'}),
    N('satb','SATB',0.8,0.0,'',{w:2.8,h:0.8,fill:'green',textColor:'#fff'}),
    N('stw','initial / remark STW',-5.2,-1.4,'并发标记 + 两次短停',{w:3.4,h:0.8}),
    N('pause','MaxGCPause 预测',0.8,-1.4,'预算内挑 Region',{w:3.0,h:0.8}),
    N('pick','选型',4.2,2.8,'',{w:3.2,h:0.8,fill:'violet',textColor:'#fff'}),
  ],
  edges:[E('cms','frag'),E('cms','inc'),E('cms','stw'),E('g1','region'),E('g1','satb'),E('g1','pause'),E('g1','pick',{dashed:true})],
  steps:[
    {title:'布局与算法', text:'CMS 是连续分代 + 老年代标记-清除，不移动对象；G1 把堆切成等大 Region，逻辑分代、物理不连续，回收时复制/整理。', focus:['cms','g1']},
    {title:'CMS 四阶段', text:'初始标记（STW）→ 并发标记（增量更新）→ 重新标记（STW，重扫黑对象/脏卡）→ 并发清除；不压缩，所以有碎片，可能 Concurrent Mode Failure。', focus:['frag','inc','stw']},
    {title:'G1 回收周期', text:'Young GC 收 Eden/Survivor；老年代占用到 IHOP 启动并发标记（SATB）；Mixed GC 按「垃圾量/耗时」挑 CSet，复制存活对象，用 MaxGCPauseMillis 控制预算。', focus:['region','satb','pause']},
    {title:'写屏障为什么不同', text:'CMS 写后屏障记录新增引用（黑→白），remark 重扫；G1 写前屏障记录被删的旧引用，按标记开始快照保活。两者都是为不漏标，SATB 的代价是浮动垃圾。', focus:['inc','satb']},
    {title:'失败与碎片', text:'CMS 碎片严重时退化成 Serial Old 做 Full GC；G1 回收失败 / Humongous 分配不到连续 Region 时退化成 Full GC（JDK 10+ 并行，但仍慢）。', focus:['frag','stw','pause']},
    {title:'怎么选', text:'JDK 9 起 G1 默认，JDK 14 移除 CMS；大堆低延迟看 ZGC/Shenandoah。G1 是「可预测停顿」，CMS 是「并发但碎片」。', focus:['pick','g1']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'CMS',ids:['cms','frag','inc','stw']},{color:'#2f5b8f',dot:true,label:'G1',ids:['g1','region','satb','pause']},{color:'#6b4a8f',dot:true,label:'选型',ids:['pick']}],
};

/* TCP 拥塞窗口 */
const cwnd = {
  title: '慢启动指数涨，拥塞避免线性涨，丢包减半',
  nodes: [
    N('start', '慢启动', -4.8, 1.6, 'cwnd 翻倍', { w: 2.0, h: 0.8, fill: 'green' }),
    N('avoid', '拥塞避免', -2.0, 1.6, '每 RTT +1', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('fast', '快重传', 0.8, 1.6, '3 个重复 ACK', { w: 2.4, h: 0.8 }),
    N('recover', '快恢复', 3.6, 1.6, 'cwnd 减半', { w: 2.0, h: 0.8, fill: 'red' }),
    N('ssthresh', 'ssthresh', 0.8, 0.2, '慢启动阈值', { w: 2.4, h: 0.75 }),
  ],
  edges: [E('start', 'avoid', { label: '到阈值' }), E('avoid', 'fast', { label: '丢包' }), E('fast', 'recover'), E('recover', 'avoid', { dashed: true }), E('avoid', 'ssthresh', { dashed: true })],
  steps: [
    { title: '慢启动', text: 'cwnd 从初始窗口开始（教材讲 1 个 MSS，现代 Linux 默认 initcwnd 为 10），每个 RTT 翻倍（指数），快速探到链路容量附近。', focus: ['start'] },
    { title: '拥塞避免', text: '到达 ssthresh 后改为每 RTT 加 1（线性），避免过快撞墙。', focus: ['avoid', 'ssthresh'] },
    { title: '快重传', text: '收到 3 个重复 ACK 就立即重传丢失段，不等 RTO 超时，减少停顿。', focus: ['fast'] },
    { title: '快恢复', text: 'ssthresh 与 cwnd 减半（不是回到 1），然后继续拥塞避免；比超时恢复温和。', focus: ['recover'], states: { recover: { fill: 'red', textColor: '#fff' } } },
    { title: '超时重传', text: 'RTO 超时说明丢包严重：cwnd 回到 1、重新慢启动；这是最伤吞吐的路径。', focus: ['start'] },
    { title: '现代算法', text: 'Linux 默认 CUBIC（丢包驱动），BBR 用带宽与 RTT 建模、丢包不必然减速；弱网/跨洋差异明显。', focus: ['avoid'] },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: '慢启动', ids: ['start'] },
    { color: '#f0cf68', dot: true, label: '拥塞避免', ids: ['avoid'] },
    { color: '#bf4327', dot: true, label: '丢包处理', ids: ['fast', 'recover'] },
  ],
};

/* 锁升级 */
const lockup = {
  title: 'Mark Word 里，锁随竞争逐级升级',
  nodes: [
    N('free', '无锁 (01)', -4.8, 1.6, '普通对象', { w: 2.2, h: 0.8 }),
    N('bias', '偏向 (01)', -2.2, 1.6, 'CAS 写线程 ID', { w: 2.4, h: 0.8, fill: 'yellow' }),
    N('light', '轻量 (00)', 0.4, 1.6, '栈上 Lock Record + CAS', { w: 3.0, h: 0.8, fill: 'blue' }),
    N('heavy', '重量 (10)', 3.6, 1.6, 'ObjectMonitor 阻塞', { w: 2.6, h: 0.8, fill: 'red' }),
    N('revoke', '撤销偏向', -2.2, 0.2, '需要 safepoint', { w: 2.4, h: 0.75 }),
  ],
  edges: [E('free', 'bias'), E('bias', 'light', { label: '竞争' }), E('light', 'heavy', { label: 'CAS 失败' }), E('bias', 'revoke', { dashed: true })],
  steps: [
    { title: '无锁 → 偏向', text: '第一个线程 CAS 把 ThreadID 写进对象头，之后同线程进入零 CAS；批量重偏向/撤销机制处理中等竞争。', focus: ['free', 'bias'] },
    { title: '偏向 → 轻量', text: '出现第二个线程就撤销偏向（要等 safepoint），改用栈上 Lock Record + CAS 加锁。', focus: ['light', 'revoke'] },
    { title: '轻量 → 重量', text: '轻量锁 CAS 失败即膨胀成 ObjectMonitor，自旋仍抢不到的线程进 EntryList 阻塞，靠操作系统唤醒。', focus: ['heavy'], states: { heavy: { fill: 'red', textColor: '#fff' } } },
    { title: '升级方向', text: '竞争中只升不降（空闲 Monitor 可被回收）；JDK 15 起偏向锁默认关闭、18 起失效（JEP 374），撤销成本高、维护复杂，高竞争下收益本来就小。', focus: ['heavy'] },
    { title: '自旋策略', text: '重量级锁的自旋次数由 JVM 自适应调整（历史成功率），不是固定 -XX:PreBlockSpin；自旋适合短临界区。', focus: ['light'] },
    { title: '怎么选', text: '临界区短、竞争低用 synchronized（JIT 还能锁消除/锁粗化）；需要超时/中断/公平才用 ReentrantLock。', focus: ['heavy', 'light'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '偏向', ids: ['bias'] },
    { color: '#2f5b8f', dot: true, label: '轻量', ids: ['light'] },
    { color: '#bf4327', dot: true, label: '重量', ids: ['heavy'] },
  ],
};


/* Redis 渐进式 rehash */
const rehash = {
  title: '两张表并存，一次搬一个桶',
  nodes: [
    N('ht0', 'ht[0] 4 桶', -4.4, 2.2, '旧表', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('ht1', 'ht[1] 8 桶', 3.4, 2.2, '新表', { w: 2.2, h: 0.8, fill: 'green' }),
    N('b0', '桶 0', -3.0, 0.9, '已迁移', { w: 1.6, h: 0.7 }),
    N('b1', '桶 1', -1.2, 0.9, '已迁移', { w: 1.6, h: 0.7 }),
    N('b2', '桶 2', 0.6, 0.9, '迁移中', { w: 1.6, h: 0.7, fill: 'red' }),
    N('idx', 'rehashidx = 2', 3.2, 0.9, '迁移进度', { w: 2.6, h: 0.75, fill: 'blue' }),
  ],
  edges: [E('ht0', 'b0'), E('ht0', 'b1'), E('ht0', 'b2'), E('b0', 'ht1', { dashed: true }), E('b1', 'ht1', { dashed: true }), E('b2', 'idx', { dashed: true })],
  steps: [
    { title: '扩容触发', text: '负载因子 ≥1（或 <0.1 收缩）时分配 ht[1]，rehashidx=0；容量取第一个 ≥ used×2 的 2 的幂。', focus: ['ht0', 'ht1'] },
    { title: '双表查询', text: '迁移期间读/写都先查 ht[0] 再查 ht[1]；新增只写 ht[1]，保证不漏也不重复。', focus: ['b0', 'b1'] },
    { title: '渐进迁移', text: '每次命令顺带搬一个桶（rehashidx 递增），把 O(n) 摊到 O(1)；单次阻塞只有一次桶迁移的开销。', focus: ['b2', 'idx'] },
    { title: '定时迁移', text: '没有命令时 serverCron 每 100ms 抽 1ms 继续搬，保证空闲实例也能迁完，不会永远卡在两表状态。', focus: ['idx'] },
    { title: '迁移完成', text: 'ht[1] 变 ht[0]、释放旧表、rehashidx=-1；此后所有操作只查一张表。', focus: ['ht1'] },
    { title: '代价与坑', text: '迁移期间内存接近翻倍；百万级大 hash 即使渐进也会持续占内存与 CPU，大 key 要提前拆。', focus: ['ht0', 'ht1'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '旧表', ids: ['ht0', 'b0', 'b1'] },
    { color: '#3d7a52', dot: true, label: '新表', ids: ['ht1'] },
    { color: '#bf4327', dot: true, label: '迁移中', ids: ['b2'] },
  ],
};

/* MySQL 锁等待 */
const lockwait = {
  title: '等锁、超时与死锁',
  nodes: [
    N('a', '事务 A', -4.6, 1.6, '持有行 1', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('b', '事务 B', 0.2, 1.6, '等待行 1', { w: 2.0, h: 0.8, fill: 'red' }),
    N('row', '行 1', -2.2, 0.2, 'X 锁', { w: 1.8, h: 0.75 }),
    N('wait', '锁等待', 2.8, 1.6, 'innodb_lock_wait_timeout', { w: 3.0, h: 0.8 }),
    N('dead', '死锁检测', 2.8, 0.2, '回滚代价小的事务', { w: 2.8, h: 0.8, fill: 'blue' }),
  ],
  edges: [E('a', 'row', { label: '锁住' }), E('b', 'row', { dashed: true, label: '请求' }), E('b', 'wait'), E('a', 'dead', { dashed: true }), E('b', 'dead', { dashed: true })],
  steps: [
    { title: 'A 拿到行锁', text: 'A 的 update 走索引命中行 1，加 X 记录锁并持有到事务结束；注意是「到事务结束」，不是语句结束。', focus: ['a', 'row'] },
    { title: 'B 等待', text: 'B 更新同一行进入锁等待，状态是 statistics/updating；此时 B 的线程与连接都被占住。', focus: ['b', 'wait'] },
    { title: '超时', text: 'innodb_lock_wait_timeout 默认 50s，线上常调到 5–10s 快速失败，避免请求线程长时间挂起。', focus: ['wait'] },
    { title: '死锁', text: '互相等待时 InnoDB 主动检测，选代价小的事务回滚并报 1213；应用要能识别并重试。', focus: ['dead'], states: { dead: { fill: 'blue', textColor: '#fff' } } },
    { title: '怎么减少', text: '走索引、缩短事务、固定加锁顺序、热点行拆分/排队，读多写少可考虑降 RC 减少间隙锁。', focus: ['a', 'b'] },
    { title: '怎么观测', text: 'show engine innodb status 的 LATEST DETECTED DEADLOCK、data_locks/innodb_trx 联查，配合慢日志看长事务。', focus: ['dead'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '持锁', ids: ['a'] },
    { color: '#bf4327', dot: true, label: '等待', ids: ['b'] },
    { color: '#2f5b8f', dot: true, label: '死锁处理', ids: ['dead'] },
  ],
};

/* Kafka ISR */
const isr = {
  title: 'Leader 写，Follower 追，HW 之前才可见',
  nodes: [
    N('p', 'Producer', -5.0, 1.6, 'acks=all', { w: 1.8, h: 0.75 }),
    N('l', 'Leader', -2.4, 1.6, 'LEO=12', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('f1', 'Follower 1', 0.6, 2.6, 'LEO=12', { w: 2.0, h: 0.75, fill: 'green' }),
    N('f2', 'Follower 2', 0.6, 1.6, 'LEO=10', { w: 2.0, h: 0.75 }),
    N('f3', 'Follower 3', 0.6, 0.6, '落后 → 踢出 ISR', { w: 2.2, h: 0.75, fill: 'red' }),
    N('hw', 'HW=10', 3.2, 1.6, '消费者可见', { w: 2.0, h: 0.8, fill: 'blue' }),
  ],
  edges: [E('p', 'l'), E('l', 'f1', { label: '拉取' }), E('l', 'f2'), E('l', 'f3'), E('l', 'hw', { dashed: true })],
  steps: [
    { title: '写 Leader', text: '生产者按 key 路由到分区，只写 Leader；Follower 不接收客户端写。', focus: ['p', 'l'] },
    { title: 'Follower 拉取', text: 'Follower 主动 fetch，LEO 推进；拉取模式让 Follower 不会被写压垮。', focus: ['f1', 'f2'] },
    { title: 'ISR 维护', text: '落后超过 replica.lag.time.max.ms 就被踢出 ISR；ISR 变小意味着可用副本变少。', focus: ['f3'], states: { f3: { fill: 'red', textColor: '#fff' } } },
    { title: 'HW 推进', text: 'HW = ISR 中最小 LEO，消费者只能读到 HW；这也是「副本数够才不丢」的来源。', focus: ['l', 'f1'] },
    { title: 'acks 选择', text: 'acks=0 最快可能丢、1 等 Leader、all 等 ISR；配 min.insync.replicas=2 才有意义。', focus: ['p'] },
    { title: '选举风险', text: 'unclean.leader.election=true 允许非 ISR 副本当选，可用性换数据一致性，交易场景要关。', focus: ['f3'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: 'Leader', ids: ['l'] },
    { color: '#3d7a52', dot: true, label: 'ISR', ids: ['f1', 'f2'] },
    { color: '#bf4327', dot: true, label: '落后副本', ids: ['f3'] },
    { color: '#2f5b8f', dot: true, label: 'HW', ids: ['hw'] },
  ],
};

/* Spring AOP 代理 */
const aop = {
  title: '调用进代理，拦截器链决定增强',
  nodes: [
    N('caller', '调用方', -5.0, 1.6, 'userService.save()', { w: 2.4, h: 0.8 }),
    N('proxy', '代理对象', -2.4, 1.6, 'JDK / CGLIB', { w: 2.2, h: 0.85, fill: 'yellow' }),
    N('chain', '拦截器链', 0.4, 1.6, 'MethodInterceptor', { w: 2.6, h: 0.8, fill: 'blue' }),
    N('tx', '事务拦截器', 3.2, 2.3, '开启/提交/回滚', { w: 2.4, h: 0.75 }),
    N('log', '日志切面', 3.2, 1.3, 'before/after', { w: 2.2, h: 0.75 }),
    N('target', '目标方法', 3.2, 0.3, '业务代码', { w: 2.0, h: 0.75, fill: 'green' }),
  ],
  edges: [E('caller', 'proxy'), E('proxy', 'chain'), E('chain', 'tx'), E('chain', 'log'), E('tx', 'target'), E('log', 'target', { dashed: true })],
  steps: [
    { title: '调用进代理', text: '只有从容器拿到的代理对象才有增强：new 出来的实例、或同类内部 this 调用，都直接走原方法，事务/日志不生效。', focus: ['caller', 'proxy'] },
    { title: '匹配 Advisor', text: '启动时按 pointcut 匹配方法，生成 MethodInterceptor 链并按 @Order 排序；链在调用时组装，不在每次请求时重新解析。', focus: ['chain'], states: { chain: { fill: 'blue', textColor: '#fff' } } },
    { title: '链式执行', text: 'ExposeInvocationInterceptor → 事务 → 日志 → 目标方法，异常沿链回传；事务拦截器根据异常类型决定回滚，这就是 rollbackFor 生效的位置。', focus: ['tx', 'log', 'target'] },
    { title: '自调用失效', text: '同类 this 调用不进代理，解决方式：AopContext.currentProxy()、拆到另一个 Bean、或注入自身代理，别靠「加重试注解」硬扛。', focus: ['proxy'] },
    { title: '传播行为落在代理上', text: 'REQUIRES_NEW 会挂起当前事务、走新连接；NESTED 用 savepoint 不换连接，所以内层回滚不影响外层——都发生在事务拦截器进出目标方法时。', focus: ['tx'] },
    { title: '代理怎么选', text: 'JDK 动态代理要求接口，CGLIB 通过继承生成子类（final 类/方法不行）；Spring Boot 默认 CGLIB，类内部 private 方法无法被增强。', focus: ['proxy', 'chain'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '代理', ids: ['proxy'] },
    { color: '#2f5b8f', dot: true, label: '拦截器', ids: ['chain', 'tx', 'log'] },
    { color: '#3d7a52', dot: true, label: '目标', ids: ['target'] },
  ],
};


/* 索引下推 */
const icp = {
  title: '先在索引里过滤，再回表',
  nodes: [
    N('scan', '二级索引扫描', -4.8, 1.6, '(name, age)', { w: 2.8, h: 0.85, fill: 'yellow' }),
    N('filter', '索引层过滤', -1.8, 1.6, 'age > 20', { w: 2.4, h: 0.8, fill: 'blue' }),
    N('heap', '回表', 1.2, 1.6, '聚簇索引取整行', { w: 2.6, h: 0.8 }),
    N('ok', '命中结果', 3.8, 1.6, '返回', { w: 1.8, h: 0.75, fill: 'green' }),
    N('no', '无 ICP', -1.8, 0.2, '每行都回表再过滤', { w: 2.8, h: 0.75, fill: 'red' }),
  ],
  edges: [E('scan', 'filter'), E('filter', 'heap'), E('heap', 'ok'), E('scan', 'no', { dashed: true, color: 'red' })],
  steps: [
    { title: '扫描联合索引', text: '联合索引 (name, age) 按最左列 name 定位，age 也参与顺序，但范围条件（age > 20）只能定位、不能继续用后续列。', focus: ['scan'] },
    { title: '没有 ICP 的老路', text: '存储引擎按 name 扫出所有行、逐行回表，再把整行交给 Server 层判断 age——回表次数 = 扫描行数，代价很高。', focus: ['no'] },
    { title: '索引层先过滤', text: 'ICP（5.6+）把能下推的条件交给存储引擎：age 在索引里，先在索引上判 age > 20，不满足的直接跳过。', focus: ['filter'], states: { filter: { fill: 'blue', textColor: '#fff' } } },
    { title: '只回表命中行', text: '只有通过索引层过滤的行才回表，回表次数大幅下降；Extra 显示 Using index condition 就是 ICP 生效。', focus: ['heap'] },
    { title: '和覆盖索引的区别', text: '覆盖索引（Using index）根本不用回表；ICP 是「必须回表时少回几次」。两者同时存在时 Extra 可能只显示 Using index。', focus: ['filter', 'heap'] },
    { title: '生效条件', text: '联合索引 + 过滤列在索引中 + 不是覆盖索引查询 + 5.6 以上；聚簇索引不存在 ICP（叶子就是整行）。', focus: ['scan'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '索引扫描', ids: ['scan'] },
    { color: '#2f5b8f', dot: true, label: '索引过滤', ids: ['filter'] },
    { color: '#bf4327', dot: true, label: '无 ICP', ids: ['no'] },
  ],
};

/* 事务传播 */
const propagation = {
  title: 'REQUIRED 加入，REQUIRES_NEW 挂起新开',
  nodes: [
    N('a', 'A 事务', -4.6, 1.6, 'outer', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('req', 'REQUIRED', -1.8, 2.6, '同一事务', { w: 2.2, h: 0.8, fill: 'green' }),
    N('new', 'REQUIRES_NEW', -1.8, 1.6, '挂起 A，新开 B', { w: 2.6, h: 0.8, fill: 'blue' }),
    N('nest', 'NESTED', -1.8, 0.6, '保存点', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('b', 'B 方法', 1.8, 1.6, 'inner', { w: 1.8, h: 0.8 }),
    N('roll', '回滚范围', 4.2, 1.6, 'A 回滚 → B 也回滚？', { w: 3.0, h: 0.8 }),
  ],
  edges: [E('a', 'req'), E('a', 'new'), E('a', 'nest'), E('req', 'b'), E('new', 'b'), E('nest', 'b'), E('b', 'roll', { dashed: true })],
  steps: [
    { title: 'REQUIRED', text: '默认行为：B 加入 A 的事务，共用一个连接，一起提交或回滚。', focus: ['a', 'req', 'b'] },
    { title: 'REQUIRES_NEW', text: '挂起 A、B 用新连接独立事务；B 回滚不影响 A，A 回滚也不回滚 B——适合日志、审计。', focus: ['new', 'b'], states: { new: { fill: 'blue', textColor: '#fff' } } },
    { title: 'NESTED', text: 'B 用 savepoint：B 回滚只到保存点，A 可继续；A 回滚会把 B 一起回滚。依赖数据库 savepoint 支持。', focus: ['nest', 'b'] },
    { title: '另外四种', text: 'SUPPORTS（有就加入、没有就非事务）、NOT_SUPPORTED（挂起事务）、MANDATORY（必须已有事务）、NEVER（必须无事务）。', focus: ['a'] },
    { title: '怎么选', text: '日志/审计用 REQUIRES_NEW，可补偿子步骤用 NESTED；不要为了「保险」全用 REQUIRES_NEW，会多占连接。', focus: ['new', 'nest'] },
    { title: '常见坑', text: '自调用失效、异常被吞导致不回滚、内层 try-catch 不影响外层回滚判断、NESTED 在部分数据源退化成 REQUIRED。', focus: ['b'] },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: '加入', ids: ['req'] },
    { color: '#2f5b8f', dot: true, label: '独立', ids: ['new'] },
    { color: '#f0cf68', dot: true, label: '保存点', ids: ['nest'] },
  ],
};

/* Redis 持久化 */
const persist = {
  title: 'RDB 快照 + AOF 日志，混合持久化',
  nodes: [
    N('w', '写命令', -5.0, 1.6, 'SET', { w: 1.8, h: 0.75 }),
    N('aof', 'AOF 缓冲', -2.6, 2.4, 'appendfsync', { w: 2.2, h: 0.8, fill: 'blue' }),
    N('rdb', 'RDB 快照', -2.6, 0.8, 'bgsave fork', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('cow', '写时复制', 0.2, 0.8, '父进程改页复制', { w: 2.6, h: 0.8 }),
    N('mix', '混合持久化', 2.8, 1.6, 'RDB 头 + AOF 尾', { w: 2.6, h: 0.8, fill: 'green' }),
    N('disk', '磁盘', 5.0, 1.6, '持久化文件', { w: 1.8, h: 0.75 }),
  ],
  edges: [E('w', 'aof'), E('w', 'rdb'), E('rdb', 'cow'), E('aof', 'mix'), E('cow', 'mix'), E('mix', 'disk')],
  steps: [
    { title: 'AOF 追加', text: '写命令先入 aof_buf，按 appendfsync always/everysec/no 刷盘；everysec 最多丢 1 秒，性价比最高。', focus: ['w', 'aof'] },
    { title: 'AOF 重写', text: '命令越积越多，用 BGREWRITEAOF 去冗余；fork 子进程 + 双缓冲，主进程继续写不丢。', focus: ['aof'] },
    { title: 'RDB 快照', text: 'bgsave fork 子进程写快照，父进程写时复制；fork 会短暂阻塞，实例越大越明显。', focus: ['rdb', 'cow'] },
    { title: '混合持久化', text: 'RDB 头 + 增量 AOF 尾（4.0+）：恢复先加载快照再重放少量命令，兼顾速度与丢数据少。', focus: ['mix'], states: { mix: { fill: 'green', textColor: '#fff' } } },
    { title: '怎么选', text: '能丢一点用 RDB/混合；不能丢用 AOF everysec；always 太慢，no 等于交给操作系统。', focus: ['disk'] },
    { title: '恢复与坑', text: 'RDB 加载快、AOF 重放慢；AOF 损坏用 redis-check-aof 修复；磁盘与内存都要留出 fork 余量。', focus: ['disk', 'rdb'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: 'AOF', ids: ['aof'] },
    { color: '#f0cf68', dot: true, label: 'RDB', ids: ['rdb'] },
    { color: '#3d7a52', dot: true, label: '混合', ids: ['mix'] },
  ],
};

/* ES 段合并 */
const merge = {
  title: '小段合并成大段，删除才真正消失',
  nodes: [
    N('s1', '段 1', -4.6, 2.2, '小', { w: 1.6, h: 0.7 }),
    N('s2', '段 2', -2.8, 2.2, '小', { w: 1.6, h: 0.7 }),
    N('s3', '段 3', -1.0, 2.2, '小', { w: 1.6, h: 0.7 }),
    N('m', 'merge', 1.6, 2.2, 'tiered 策略', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('big', '大段', 4.0, 2.2, '查询更快', { w: 1.8, h: 0.75, fill: 'green' }),
    N('del', '删除标记', 1.6, 0.8, '.del 物理清理', { w: 2.4, h: 0.8, fill: 'red' }),
  ],
  edges: [E('s1', 'm'), E('s2', 'm'), E('s3', 'm'), E('m', 'big'), E('m', 'del', { dashed: true, color: 'red' })],
  steps: [
    { title: '小段太多', text: '每次 refresh 产生新段，段越多查询要扫的段越多，文件句柄也涨。', focus: ['s1', 's2', 's3'] },
    { title: '合并', text: '按大小选相近的段合并写新段，合并后段数下降、查询更快。', focus: ['m'], states: { m: { fill: 'yellow' } } },
    { title: '删除清理', text: '合并时把 .del 标记的文档真正丢弃，释放空间。', focus: ['del'] },
    { title: '控制代价', text: '合并是 IO 密集操作，会抢写入带宽；放低峰、限速、只读索引用 force merge。', focus: ['m'] },
    { title: '和写入的关系', text: '合并跟不上写入会出现段堆积、查询变慢；调 refresh_interval 与 merge 限流。', focus: ['s1', 'm'] },
    { title: '怎么观测', text: '看 segments 数量、merge 耗时与磁盘 IO；频繁 force merge 反而伤集群。', focus: ['m'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '小段', ids: ['s1', 's2', 's3'] },
    { color: '#f0cf68', dot: true, label: '合并', ids: ['m'] },
    { color: '#bf4327', dot: true, label: '删除清理', ids: ['del'] },
  ],
};


/* Spring 依赖注入 */
const di = {
  title: '先注册定义，再实例化，最后按类型注入',
  nodes: [
    N('def', 'BeanDefinition', -5.0, 1.6, '扫描/配置类', { w: 2.8, h: 0.85, fill: 'yellow' }),
    N('inst', '实例化', -2.2, 1.6, '反射 newInstance', { w: 2.2, h: 0.8 }),
    N('resolve', '依赖解析', 0.6, 2.3, '按类型/名称找 Bean', { w: 2.6, h: 0.8 }),
    N('inject', '注入', 0.6, 0.9, '构造器 / setter / 字段', { w: 2.8, h: 0.8, fill: 'blue' }),
    N('init', '初始化', 3.4, 1.6, 'afterPropertiesSet', { w: 2.2, h: 0.8, fill: 'green' }),
  ],
  edges: [E('def', 'inst'), E('inst', 'resolve'), E('resolve', 'inject'), E('inject', 'init')],
  steps: [
    { title: '注册 BeanDefinition', text: '扫描 @Component/@Bean，解析成定义。', focus: ['def'] },
    { title: '实例化', text: '反射创建对象，此时属性还是 null。', focus: ['inst'] },
    { title: '依赖解析', text: '按类型找候选，多个时按名称/@Qualifier。', focus: ['resolve'], states: { resolve: { fill: 'yellow' } } },
    { title: '注入', text: '构造器、setter 或字段反射赋值。', focus: ['inject'], states: { inject: { fill: 'blue', textColor: '#fff' } } },
    { title: '初始化', text: '回调与 BPP 后置处理。', focus: ['init'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '定义/解析', ids: ['def', 'resolve'] },
    { color: '#2f5b8f', dot: true, label: '注入', ids: ['inject'] },
    { color: '#3d7a52', dot: true, label: '初始化', ids: ['init'] },
  ],
};

/* MySQL 两阶段提交 */
const twopc = {
  title: 'redo prepare → binlog → redo commit',
  nodes: [
    N('sql', 'update', -5.0, 1.6, '执行 SQL', { w: 1.8, h: 0.75 }),
    N('p', 'prepare', -2.6, 1.6, 'redo 写盘', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('b', 'binlog', 0.2, 1.6, '写 binlog 并 fsync', { w: 2.6, h: 0.8, fill: 'blue' }),
    N('c', 'commit', 3.2, 1.6, 'redo commit 标记', { w: 2.4, h: 0.8, fill: 'green' }),
    N('crash', '崩溃点', 0.2, 0.2, 'prepare 后 / binlog 后', { w: 2.8, h: 0.8, fill: 'red' }),
  ],
  edges: [E('sql', 'p'), E('p', 'b'), E('b', 'c'), E('p', 'crash', { dashed: true }), E('b', 'crash', { dashed: true })],
  steps: [
    { title: 'prepare', text: '执行 SQL 后把 redo 写成 prepare 状态并刷盘（innodb_flush_log_at_trx_commit=1）；此时事务还没「完成」，崩溃会被回滚。', focus: ['p'], states: { p: { fill: 'yellow' } } },
    { title: '写 binlog', text: '把变更写进 binlog 并 fsync（sync_binlog=1）；binlog 是主从复制与恢复的依据，必须先于 commit 落盘。', focus: ['b'], states: { b: { fill: 'blue', textColor: '#fff' } } },
    { title: 'commit', text: 'redo 写 commit 标记，事务真正提交；这两步的顺序保证「binlog 与 redo 要么都成功、要么都失败」。', focus: ['c'], states: { c: { fill: 'green', textColor: '#fff' } } },
    { title: '崩在 binlog 之前', text: 'redo 还是 prepare、binlog 没写：恢复时回滚事务，主从都不会有这条变更——一致。', focus: ['crash'], states: { crash: { fill: 'red', textColor: '#fff' } } },
    { title: '崩在 binlog 之后', text: 'redo 是 prepare 但 binlog 完整：恢复时提交事务，因为 binlog 可能已经发给从库，回滚了就会主从不一致。', focus: ['crash'] },
    { title: '它解决的不是分布式事务', text: '两阶段提交在这里只保证「redo 与 binlog 一致」，是单机崩溃恢复；跨库分布式事务是 XA/Seata 的另一套话题，别混。', focus: ['p', 'c'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: 'prepare', ids: ['p'] },
    { color: '#2f5b8f', dot: true, label: 'binlog', ids: ['b'] },
    { color: '#3d7a52', dot: true, label: 'commit', ids: ['c'] },
  ],
};

/* 缓存三兄弟 */
const breakdown = {
  title: '穿透、击穿、雪崩，三种不同的打穿',
  nodes: [
    N('req', '请求', -5.0, 1.6, '查缓存', { w: 1.8, h: 0.75 }),
    N('pen', '穿透', -2.6, 2.6, '缓存+DB 都没有', { w: 2.4, h: 0.8, fill: 'red' }),
    N('brk', '击穿', -2.6, 1.6, '热点 key 失效', { w: 2.4, h: 0.8, fill: 'yellow' }),
    N('ava', '雪崩', -2.6, 0.6, '大量 key 同时失效', { w: 2.6, h: 0.8, fill: 'blue' }),
    N('db', 'DB', 1.0, 1.6, '被打穿', { w: 1.6, h: 0.75 }),
    N('fix', '对策', 3.4, 1.6, '布隆/空值、互斥、随机 TTL', { w: 3.0, h: 0.8, fill: 'green' }),
  ],
  edges: [E('req', 'pen'), E('req', 'brk'), E('req', 'ava'), E('pen', 'db'), E('brk', 'db'), E('ava', 'db'), E('db', 'fix', { dashed: true })],
  steps: [
    { title: '穿透', text: '查的是根本不存在的数据，缓存和 DB 都没有，每次都打到 DB。对策：布隆过滤器前置拦截 + 缓存空值（短 TTL）。', focus: ['pen'], states: { pen: { fill: 'red', textColor: '#fff' } } },
    { title: '击穿', text: '单个热点 key 过期瞬间，大量请求同时回源。对策：互斥锁重建（只放一个请求查 DB）或逻辑过期（先返回旧值、异步刷新）。', focus: ['brk'], states: { brk: { fill: 'yellow' } } },
    { title: '雪崩', text: '大批 key 同时失效，或缓存集群整体不可用。对策：TTL 加随机抖动、多级缓存、限流 + 降级兜底。', focus: ['ava'], states: { ava: { fill: 'blue', textColor: '#fff' } } },
    { title: '一句话区分', text: '穿透是「数据不存在」，击穿是「一个热点失效」，雪崩是「一片同时失效」；面试先报这三句再展开。', focus: ['pen', 'brk', 'ava'] },
    { title: '兜底与降级', text: '再好的缓存也会有故障：入口限流、降级返回旧值、DB 连接池隔离，并提前预热热点，别让冷启动直接打穿。', focus: ['db', 'fix'] },
    { title: '怎么观测', text: '盯缓存命中率、回源 QPS、DB 连接数与慢查询、以及 evicted/expired 速率；命中率突然掉通常就是失效或穿透。', focus: ['db'] },
  ],
  legend: [
    { color: '#bf4327', dot: true, label: '穿透', ids: ['pen'] },
    { color: '#f0cf68', dot: true, label: '击穿', ids: ['brk'] },
    { color: '#2f5b8f', dot: true, label: '雪崩', ids: ['ava'] },
    { color: '#3d7a52', dot: true, label: '对策', ids: ['fix'] },
  ],
};

/* 类加载 */
const classload = {
  title: '加载 → 验证 → 准备 → 解析 → 初始化',
  nodes: [
    N('load', '加载', -4.8, 1.6, '读字节码', { w: 1.8, h: 0.75 }),
    N('verify', '验证', -2.8, 1.6, '格式/语义', { w: 1.8, h: 0.75 }),
    N('prep', '准备', -0.8, 1.6, '静态变量零值', { w: 2.2, h: 0.75, fill: 'yellow' }),
    N('resolve', '解析', 1.6, 1.6, '符号→直接引用', { w: 2.4, h: 0.75 }),
    N('init', '初始化', 4.2, 1.6, '执行 clinit', { w: 2.2, h: 0.8, fill: 'green' }),
    N('when', '触发时机', 1.6, 0.2, 'new/反射/子类', { w: 2.6, h: 0.75 }),
  ],
  edges: [E('load', 'verify'), E('verify', 'prep'), E('prep', 'resolve'), E('resolve', 'init'), E('resolve', 'when', { dashed: true })],
  steps: [
    { title: '加载', text: '读 class 文件，生成 Class 对象。', focus: ['load'] },
    { title: '验证', text: '格式、元数据、字节码、符号引用检查。', focus: ['verify'] },
    { title: '准备', text: '静态变量分配零值（final 常量直接赋值）。', focus: ['prep'], states: { prep: { fill: 'yellow' } } },
    { title: '解析', text: '符号引用转直接引用，可延迟到首次使用。', focus: ['resolve'] },
    { title: '初始化', text: '执行 clinit，触发时机见右。', focus: ['init', 'when'], states: { init: { fill: 'green', textColor: '#fff' } } },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '准备', ids: ['prep'] },
    { color: '#3d7a52', dot: true, label: '初始化', ids: ['init'] },
    { color: '#2f5b8f', dot: true, label: '前置阶段', ids: ['load', 'verify', 'resolve'] },
  ],
};


/* Spring Cloud 网关 */
const gateway = {
  title: '路由 → 鉴权 → 限流 → 转发',
  nodes: [
    N('c', '客户端', -5.2, 1.6, 'HTTPS', { w: 1.6, h: 0.75 }),
    N('g', 'Gateway', -2.8, 1.6, 'WebFlux', { w: 2.2, h: 0.85, fill: 'yellow' }),
    N('route', '路由', 0.2, 2.6, 'Path/Host', { w: 1.8, h: 0.75 }),
    N('auth', '鉴权', 0.2, 1.6, 'JWT/签名', { w: 1.8, h: 0.75, fill: 'blue' }),
    N('limit', '限流', 0.2, 0.6, '令牌桶', { w: 1.8, h: 0.75, fill: 'red' }),
    N('svc', '业务服务', 3.4, 1.6, '细粒度鉴权', { w: 2.4, h: 0.85, fill: 'green' }),
  ],
  edges: [E('c', 'g'), E('g', 'route'), E('g', 'auth'), E('g', 'limit'), E('g', 'svc'), E('auth', 'svc', { dashed: true })],
  steps: [
    { title: '路由', text: '按 Path/Host/Header 匹配到后端服务；路由规则要能热更新，别重启网关。', focus: ['route'], states: { route: { fill: 'yellow' } } },
    { title: '鉴权', text: '校验 token/签名，把用户信息注入请求头传给下游；网关只做身份认证，不做业务权限。', focus: ['auth'], states: { auth: { fill: 'blue', textColor: '#fff' } } },
    { title: '限流', text: '按路由/IP/用户维度限流（令牌桶或滑动窗口），突发用 burst 吸收；超限返回 429。', focus: ['limit'], states: { limit: { fill: 'red', textColor: '#fff' } } },
    { title: '熔断降级', text: '下游错误率或 RT 超阈值就快速失败，别让线程堆在网关上；降级返回兜底数据。', focus: ['limit'] },
    { title: '转发细节', text: '负载均衡、超时（必须小于上游超时）、重试只对幂等请求；透传 TraceId 与 X-Forwarded-*。', focus: ['svc'] },
    { title: '边界', text: '数据级权限（能否看这条订单）必须由业务服务校验，网关拿不到数据归属，不能替代越权检查。', focus: ['svc'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '路由', ids: ['route'] },
    { color: '#2f5b8f', dot: true, label: '鉴权', ids: ['auth'] },
    { color: '#bf4327', dot: true, label: '限流', ids: ['limit'] },
    { color: '#3d7a52', dot: true, label: '服务', ids: ['svc'] },
  ],
};

/* K8s 调度 */
const k8s = {
  title: '过滤 → 打分 → 绑定 → kubelet 启动',
  nodes: [
    N('api', 'API Server', -5.0, 1.6, '创建 Pod', { w: 2.4, h: 0.8 }),
    N('sched', 'Scheduler', -2.2, 1.6, 'filter + score', { w: 2.4, h: 0.85, fill: 'yellow' }),
    N('filter', '过滤', 0.6, 2.6, '资源/亲和/污点', { w: 2.4, h: 0.75 }),
    N('score', '打分', 0.6, 1.6, '均衡/就近', { w: 1.8, h: 0.75, fill: 'blue' }),
    N('bind', '绑定', 0.6, 0.6, 'nodeName', { w: 1.8, h: 0.75 }),
    N('kube', 'kubelet', 3.2, 1.6, '拉镜像/启动', { w: 2.2, h: 0.8, fill: 'green' }),
  ],
  edges: [E('api', 'sched'), E('sched', 'filter'), E('sched', 'score'), E('sched', 'bind'), E('bind', 'kube')],
  steps: [
    { title: '过滤', text: '先按资源 requests、亲和/反亲和、污点与容忍、端口冲突过滤掉不合适的节点。', focus: ['filter'], states: { filter: { fill: 'yellow' } } },
    { title: '打分', text: '对候选节点按资源均衡、就近、镜像本地、拓扑分布等权重打分，选最高分。', focus: ['score'], states: { score: { fill: 'blue', textColor: '#fff' } } },
    { title: '绑定', text: '把 nodeName 写进 Pod，kubelet 监听到后开始创建容器。', focus: ['bind'] },
    { title: '启动', text: '拉镜像、挂卷、跑 startup/readiness/liveness 探针；readiness 通过才接流量。', focus: ['kube'] },
    { title: '常见失败', text: 'Pending（资源不足/污点/亲和不满足）、ImagePullBackOff、CrashLoopBackOff；按 Events 与 describe 定位。', focus: ['filter', 'kube'] },
    { title: '调度控制', text: 'requests/limits、nodeSelector/affinity、拓扑分布、HPA 扩容；别只靠调大 request 解决。', focus: ['score'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '过滤', ids: ['filter'] },
    { color: '#2f5b8f', dot: true, label: '打分', ids: ['score'] },
    { color: '#3d7a52', dot: true, label: '启动', ids: ['kube'] },
  ],
};

/* JVM 调优 */
const tuning = {
  title: '先度量，再分层，只改一处',
  nodes: [
    N('m', '度量', -5.0, 1.6, 'P99/GC/堆', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('f', '火焰图', -2.4, 1.6, '热点栈', { w: 2.0, h: 0.8 }),
    N('j', 'JVM', 0.4, 2.4, '堆/GC', { w: 1.8, h: 0.75 }),
    N('d', 'DB', 0.4, 1.6, '慢查询', { w: 1.8, h: 0.75 }),
    N('c', '缓存', 0.4, 0.8, '命中率', { w: 1.8, h: 0.75 }),
    N('fix', '改一处', 3.2, 1.6, '复测', { w: 1.8, h: 0.8, fill: 'green' }),
  ],
  edges: [E('m', 'f'), E('f', 'j'), E('f', 'd'), E('f', 'c'), E('j', 'fix'), E('d', 'fix'), E('c', 'fix')],
  steps:[
    {title:'度量', text:'先定指标：P99、GC 停顿、堆占用、链路耗时；没有基线就没有优化。', focus:['m'],states:{m:{fill:'yellow'}}},
    {title:'火焰图', text:'找 CPU/内存/锁热点，区分是计算、等待还是分配。', focus:['f']},
    {title:'分层定位', text:'JVM/DB/缓存逐层排除，先确认瓶颈在哪一层再动手。', focus:['j','d','c']},
    {title:'改一处复测', text:'只改一个变量，压测 30 分钟以上再对比，避免无法归因。', focus:['fix'],states:{fix:{fill:'green',textColor:'#fff'}}},
    {title:'确认没转移', text:'优化后看瓶颈是否转移到下一层（常见：缓存快了 DB 顶不住）。', focus:['d','c']},
    {title:'固化', text:'把结论写进容量模型与监控，防止下次发布又退回去。', focus:['m']},
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '度量', ids: ['m'] },
    { color: '#2f5b8f', dot: true, label: '分层', ids: ['j', 'd', 'c'] },
    { color: '#3d7a52', dot: true, label: '修复', ids: ['fix'] },
  ],
};

/* MySQL 索引选择 */
const optimizer = {
  title: '成本模型：扫描 + 回表 + 排序',
  nodes: [
    N('sql', 'SQL', -5.0, 1.6, 'where/order', { w: 2.0, h: 0.8 }),
    N('cost', '成本模型', -2.4, 1.6, 'rows/回表/排序', { w: 2.8, h: 0.85, fill: 'yellow' }),
    N('a', '索引 A', 0.6, 2.4, '区分度高', { w: 2.0, h: 0.75, fill: 'green' }),
    N('b', '索引 B', 0.6, 1.6, '区分度低', { w: 2.0, h: 0.75, fill: 'red' }),
    N('full', '全表扫描', 0.6, 0.8, '小表更快', { w: 2.0, h: 0.75 }),
    N('pick', '选计划', 3.4, 1.6, '最低成本', { w: 2.0, h: 0.8, fill: 'blue' }),
  ],
  edges: [E('sql', 'cost'), E('cost', 'a'), E('cost', 'b'), E('cost', 'full'), E('cost', 'pick')],
  steps: [
    { title: '估算行数', text: '用统计信息（基数、索引区分度、8.0 的直方图）估算每个条件命中行数与回表代价，代价模型决定走哪个索引。', focus: ['cost'], states: { cost: { fill: 'yellow' } } },
    { title: '比较候选', text: '区分度高、回表少、能避免排序的索引成本低；覆盖索引不用回表，通常最便宜。', focus: ['a', 'b'] },
    { title: '可能选全表', text: '小表、返回大部分行、区分度极低时，全表扫描顺序 IO 反而比「索引+大量回表」便宜。', focus: ['full'] },
    { title: '统计失真', text: '数据倾斜、未 analyze、大量增删后统计过期，都会让估算偏离真实行数，从而选错索引。', focus: ['cost'] },
    { title: '怎么干预', text: 'analyze table 更新统计、force index 临时验证、改写 SQL 减少回表、补更合适的联合/覆盖索引。', focus: ['pick'] },
    { title: '怎么验证', text: 'optimizer_trace 看代价与候选、explain analyze（8.0.18+）看真实行数与耗时，别只看估算。', focus: ['pick'] },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: '好索引', ids: ['a'] },
    { color: '#bf4327', dot: true, label: '差索引', ids: ['b'] },
    { color: '#2f5b8f', dot: true, label: '决策', ids: ['pick'] },
  ],
};


/* Redis 淘汰 */
const evict = {
  title: 'maxmemory 到了，按策略淘汰',
  nodes: [
    N('w', '写入', -5.0, 1.6, 'SET', { w: 1.8, h: 0.75 }),
    N('mem', 'maxmemory', -2.6, 1.6, '内存上限', { w: 2.4, h: 0.85, fill: 'yellow' }),
    N('lru', 'allkeys-lru', 0.4, 2.6, '近似 LRU', { w: 2.4, h: 0.75, fill: 'green' }),
    N('lfu', 'allkeys-lfu', 0.4, 1.6, '按频率', { w: 2.2, h: 0.75, fill: 'blue' }),
    N('vol', 'volatile-*', 0.4, 0.6, '只淘汰带 TTL', { w: 2.4, h: 0.75, fill: 'yellow' }),
    N('no', 'noeviction', 3.2, 1.6, '拒绝写', { w: 2.0, h: 0.8, fill: 'red' }),
  ],
  edges: [E('w', 'mem'), E('mem', 'lru'), E('mem', 'lfu'), E('mem', 'vol'), E('mem', 'no')],
  steps: [
    { title: '达到上限', text: 'used_memory 超过 maxmemory 就在命令执行路径里同步淘汰；所以 maxmemory 不能贴着物理内存设，要留 fork 与碎片余量。', focus: ['mem'], states: { mem: { fill: 'yellow' } } },
    { title: '近似 LRU', text: '不是全局精确 LRU：每次随机采样 maxmemory-samples（默认 5）个 key，挑最久未用的淘汰；采样越大越准、越慢。', focus: ['lru'] },
    { title: 'LFU', text: '8 位计数器（0–255，对数增长）+ 时间衰减（lfu-log-factor、lfu-decay-time），热点更稳，适合访问频率差异大的缓存。', focus: ['lfu'] },
    { title: 'volatile vs allkeys', text: 'volatile-* 只淘汰带 TTL 的 key，allkeys-* 淘汰所有 key；选错会把不该淘汰的数据淘汰掉，甚至 OOM。', focus: ['vol', 'lru'] },
    { title: 'noeviction', text: '不淘汰：写命令直接报 OOM，读仍可用；适合不能丢数据的场景，但要配内存水位告警。', focus: ['no'], states: { no: { fill: 'red', textColor: '#fff' } } },
    { title: '怎么选与监控', text: '纯缓存 allkeys-lru/lfu，混合数据 volatile-lru；盯 evicted_keys 速率、used_memory 水位与碎片率，持续淘汰就扩容或调 TTL。', focus: ['lru', 'mem'] },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: 'LRU', ids: ['lru'] },
    { color: '#2f5b8f', dot: true, label: 'LFU', ids: ['lfu'] },
    { color: '#f0cf68', dot: true, label: 'volatile', ids: ['vol'] },
    { color: '#bf4327', dot: true, label: '拒绝写', ids: ['no'] },
  ],
};

/* MySQL 行锁 */
const rowlocks = {
  title: '记录锁、间隙锁、Next-Key',
  nodes: [
    N('rec', '记录锁', -4.8, 1.6, '共享锁 S / 排他锁 X', { w: 2.4, h: 0.8, fill: 'yellow' }),
    N('tbl', '表级锁', -4.8, 2.8, '全局锁 / 表锁 / 元数据锁 MDL', { w: 2.6, h: 0.8, fill: 'blue' }),
    N('gap', '间隙锁', -1.8, 2.4, '锁开区间', { w: 2.2, h: 0.8, fill: 'blue' }),
    N('nk', 'Next-Key', -1.8, 0.8, '记录 + 间隙', { w: 2.2, h: 0.8, fill: 'green' }),
    N('ins', '插入意向', 1.4, 1.6, '插入前加', { w: 2.2, h: 0.8, fill: 'red' }),
    N('idx', '唯一索引等值', 3.8, 1.6, '退化为记录锁', { w: 2.6, h: 0.8 }),
  ],
  edges: [E('rec', 'nk'), E('tbl', 'rec', { dashed: true }), E('gap', 'nk'), E('nk', 'ins'), E('rec', 'idx', { dashed: true })],
  steps: [
    { title: '记录锁', text: '唯一索引等值命中时只锁这一行（X 记录锁），其他行不受影响；这是最理想的情况。', focus: ['rec'] },
    { title: '间隙锁', text: '范围查询会锁住记录之间的空隙，阻止别的事务插入；间隙锁之间不互斥，但和插入意向锁冲突。', focus: ['gap'] },
    { title: 'Next-Key', text: '记录锁 + 前面的间隙，RR 下当前读默认加，用来防幻读；锁的是「左开右闭」区间。', focus: ['nk'], states: { nk: { fill: 'green', textColor: '#fff' } } },
    { title: '插入意向锁', text: 'INSERT 前先加插入意向锁，不同位置的插入意向锁互不阻塞，但会被其他事务的间隙锁阻塞；这也是死锁的常见来源。', focus: ['ins'] },
    { title: '什么时候退化', text: '唯一索引等值命中退化为记录锁；没命中会加间隙锁；不走索引则退化为锁全表扫描到的记录。', focus: ['rec', 'gap'] },
    { title: '怎么排查', text: 'performance_schema.data_locks 看锁类型与区间、innodb_trx 看事务；线上避免无索引更新和长事务。', focus: ['nk'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '记录锁', ids: ['rec'] },
    { color: '#2f5b8f', dot: true, label: '间隙锁', ids: ['gap'] },
    { color: '#3d7a52', dot: true, label: 'Next-Key', ids: ['nk'] },
    { color: '#bf4327', dot: true, label: '插入意向', ids: ['ins'] },
  ],
};

/* JVM 内存区域 */
const jvmarea = {
  title: '线程私有、线程共享、本地内存',
  nodes: [
    N('pc', '程序计数器', -5.0, 2.4, '线程私有', { w: 2.4, h: 0.75, fill: 'blue' }),
    N('stack', '虚拟机栈', -5.0, 1.4, '栈帧', { w: 2.2, h: 0.75, fill: 'blue' }),
    N('native', '本地方法栈', -5.0, 0.4, 'native', { w: 2.2, h: 0.75, fill: 'blue' }),
    N('heap', '堆', -1.6, 1.4, 'Eden/S/O · 字符串常量池在堆', { w: 2.2, h: 0.85, fill: 'yellow' }),
    N('meta', '元空间', 1.4, 2.4, '类元数据 / 运行时常量池', { w: 2.0, h: 0.75, fill: 'green' }),
    N('direct', '直接内存', 1.4, 0.8, 'DirectByteBuffer', { w: 2.4, h: 0.75 }),
    N('oom', '唯一不 OOM', 3.8, 1.4, 'PC', { w: 2.0, h: 0.8 }),
  ],
  edges: [E('pc', 'stack'), E('stack', 'heap'), E('heap', 'meta'), E('heap', 'direct'), E('pc', 'oom', { dashed: true })],
  steps: [
    { title: '线程私有', text: 'PC、虚拟机栈、本地方法栈随线程生灭；栈帧里有局部变量表、操作数栈、动态链接、返回地址。', focus: ['pc', 'stack', 'native'], states: { stack: { fill: 'blue', textColor: '#fff' } } },
    { title: '线程共享', text: '堆分新生代/老年代；方法区（JDK8 起元空间）存类元数据；静态变量随 Class 对象在堆，JIT 代码在 CodeCache。', focus: ['heap', 'meta'] },
    { title: '运行时常量池', text: '字符串常量池在堆里（JDK7 起），类文件的符号引用在元空间；intern 影响的是堆里的池。', focus: ['heap', 'meta'] },
    { title: '本地内存', text: '直接内存（NIO DirectByteBuffer）不受 -Xmx 限制，靠 Cleaner 释放；分配过多会 OOM: Direct buffer memory。', focus: ['direct'] },
    { title: '谁不会 OOM', text: 'PC 只记录字节码行号，是唯一不会 OOM 的区域；栈会 StackOverflowError，堆/元空间/直接内存都会 OOM。', focus: ['oom'] },
    { title: '对应报错', text: '栈溢出 vs `Java heap space` / `Metaspace` / `Direct buffer memory`，看报错就能定位到区域，再决定查 dump 还是查泄漏。', focus: ['oom', 'direct'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '线程私有', ids: ['pc', 'stack', 'native'] },
    { color: '#f0cf68', dot: true, label: '堆', ids: ['heap'] },
    { color: '#3d7a52', dot: true, label: '本地内存', ids: ['meta', 'direct'] },
  ],
};

/* 线程池流程 */
const poolflow = {
  title: 'core → 队列 → max → 拒绝',
  nodes: [
    N('task', '提交任务', -5.2, 1.6, 'execute', { w: 2.2, h: 0.8 }),
    N('core', '核心线程', -2.8, 2.4, '未满就建', { w: 2.2, h: 0.8, fill: 'green' }),
    N('queue', '队列', -2.8, 1.2, '核心满入队', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('max', '扩到最大', -2.8, 0.0, '队列满扩容', { w: 2.2, h: 0.8, fill: 'blue' }),
    N('reject', '拒绝策略', 0.8, 1.2, 'Abort/CallerRuns', { w: 2.8, h: 0.8, fill: 'red' }),
    N('run', '执行', 3.4, 1.2, 'Worker', { w: 1.8, h: 0.8 }),
  ],
  edges: [E('task', 'core'), E('core', 'queue'), E('queue', 'max'), E('max', 'reject'), E('queue', 'run', { dashed: true })],
  steps: [
    { title: '核心未满', text: 'poolSize < corePoolSize 时直接 addWorker 建核心线程执行，任务不进队列——所以核心线程是「先建」的。', focus: ['core'], states: { core: { fill: 'green', textColor: '#fff' } } },
    { title: '核心满入队', text: '核心满了就 offer 到阻塞队列；队列容量决定了什么时候才会扩容，无界队列会让 maximumPoolSize 永远用不上。', focus: ['queue'], states: { queue: { fill: 'yellow' } } },
    { title: '队列满扩容', text: '队列满且 poolSize < max 时 addWorker 建非核心线程；addWorker 失败（已达 max 或池已关闭）就走拒绝策略。', focus: ['max'], states: { max: { fill: 'blue', textColor: '#fff' } } },
    { title: '都满拒绝', text: '按拒绝策略处理：AbortPolicy 抛异常、CallerRuns 调用方执行（天然背压）、Discard 静默丢、DiscardOldest 丢最老的。', focus: ['reject'], states: { reject: { fill: 'red', textColor: '#fff' } } },
    { title: '为什么不先扩容', text: '先入队是刻意的：避免流量尖峰瞬间建大量线程、闲时又回收，线程数稳定在 core 更省资源；代价是延迟换吞吐。', focus: ['queue', 'core'] },
    { title: '关闭与观测', text: 'shutdown 不接新任务、等存量跑完；指标看 activeCount、队列长度、completedTaskCount 与拒绝数，拒绝涨了先看下游。', focus: ['reject'] },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: '核心', ids: ['core'] },
    { color: '#f0cf68', dot: true, label: '队列', ids: ['queue'] },
    { color: '#2f5b8f', dot: true, label: '扩容', ids: ['max'] },
    { color: '#bf4327', dot: true, label: '拒绝', ids: ['reject'] },
  ],
};


/* 事务隔离级别 */
const isolation = {
  title: '四个级别，解决三类问题',
  nodes: [
    N('ru', 'READ UNCOMMITTED', -4.8, 2.4, '脏读', { w: 3.0, h: 0.75, fill: 'red' }),
    N('rc', 'READ COMMITTED', -4.8, 1.2, '不可重复读', { w: 2.8, h: 0.75, fill: 'yellow' }),
    N('rr', 'REPEATABLE READ', -4.8, 0.0, '幻读（间隙锁）', { w: 2.8, h: 0.75, fill: 'blue' }),
    N('se', 'SERIALIZABLE', -4.8, -1.2, '全串行', { w: 2.4, h: 0.75, fill: 'green' }),
    N('mvcc', 'MVCC 快照', 0.2, 1.2, 'RR 固定 ReadView', { w: 2.6, h: 0.8 }),
    N('gap', 'Next-Key', 0.2, 0.0, '当前读防幻读', { w: 2.4, h: 0.8 }),
  ],
  edges: [E('ru', 'rc'), E('rc', 'rr'), E('rr', 'se'), E('rr', 'mvcc', { dashed: true }), E('rr', 'gap', { dashed: true })],
  steps: [
    { title: 'RU', text: '能读到别的事务未提交的数据（脏读）；几乎不用，除非明确接受。', focus: ['ru'], states: { ru: { fill: 'red', textColor: '#fff' } } },
    { title: 'RC', text: '每条语句重建 ReadView，读已提交；同一事务两次读可能不同（不可重复读），但间隙锁少、并发更高。', focus: ['rc'] },
    { title: 'RR', text: '只在事务第一条快照读时建 ReadView，之后复用；幻读靠 Next-Key 锁 + 当前读缓解。', focus: ['rr', 'mvcc', 'gap'], states: { rr: { fill: 'blue', textColor: '#fff' } } },
    { title: 'Serializable', text: '读也加锁或全串行，杜绝幻读，但并发最差；一般只在强一致的小事务用。', focus: ['ser'] },
    { title: '怎么实现', text: 'MVCC 提供快照读（undo 版本链 + ReadView），锁定读（for update）走 Next-Key 锁；两者要分清。', focus: ['mvcc', 'gap'] },
    { title: '怎么选', text: '默认 RR 兼容性最好；高并发读写可降 RC 减少间隙锁，但要接受不可重复读；跨库一致性靠业务补偿。', focus: ['rc', 'rr'] },
  ],
  legend: [
    { color: '#bf4327', dot: true, label: '脏读', ids: ['ru'] },
    { color: '#f0cf68', dot: true, label: 'RC', ids: ['rc'] },
    { color: '#2f5b8f', dot: true, label: 'RR', ids: ['rr', 'mvcc', 'gap'] },
    { color: '#3d7a52', dot: true, label: '串行', ids: ['se'] },
  ],
};

/* Redis 集群 */
const cluster = {
  title: '16384 槽，MOVED / ASK 重定向',
  nodes: [
    N('c', '客户端', -5.0, 1.6, 'CRC16(key) % 16384', { w: 3.2, h: 0.85 }),
    N('n1', '节点 1', -1.6, 2.4, '槽 0-5460', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('n2', '节点 2', -1.6, 1.2, '槽 5461-10922', { w: 2.4, h: 0.8 }),
    N('n3', '节点 3', -1.6, 0.0, '槽 10923-16383', { w: 2.6, h: 0.8 }),
    N('moved', 'MOVED', 1.8, 2.4, '永久重定向', { w: 2.0, h: 0.75, fill: 'green' }),
    N('ask', 'ASK', 1.8, 0.6, '迁移中临时重定向', { w: 2.6, h: 0.75, fill: 'blue' }),
  ],
  edges: [E('c', 'n1'), E('c', 'n2'), E('c', 'n3'), E('n1', 'moved', { dashed: true }), E('n1', 'ask', { dashed: true })],
  steps: [
    { title: '算槽', text: 'CRC16(key) % 16384 定位槽；槽是数据归属单位，不是一致性哈希环，扩容时搬的是槽而不是重排所有 key。', focus: ['c'] },
    { title: '找节点', text: '客户端缓存「槽 → 主节点」映射，正常一次跳转；表过期就靠重定向纠正，所以客户端要能处理 MOVED/ASK。', focus: ['n1', 'n2', 'n3'] },
    { title: 'MOVED', text: '槽已永久迁到别的节点：客户端更新本地槽表再重试，之后这个槽都走新节点。', focus: ['moved'], states: { moved: { fill: 'green', textColor: '#fff' } } },
    { title: 'ASK', text: '槽正在迁移、这个 key 暂时不在目标节点：客户端只做一次临时跳转，重试前先发 ASKING，不能更新槽表。', focus: ['ask'] },
    { title: '迁移过程', text: '源节点标 MIGRATING、目标标 IMPORTING，靠 MIGRATE 逐 key 搬；批量操作（mget/事务）遇到跨槽会直接报 CROSSSLOT。', focus: ['moved', 'ask'] },
    { title: '为什么是 16384', text: '槽数固定：心跳包要带位图，16384 位 = 2KB 是可接受上限；节点数再多也只是多个槽落在同一节点。', focus: ['c'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '主节点', ids: ['n1', 'n2', 'n3'] },
    { color: '#3d7a52', dot: true, label: 'MOVED', ids: ['moved'] },
    { color: '#2f5b8f', dot: true, label: 'ASK', ids: ['ask'] },
  ],
};

/* MySQL 日志 */
const logs = {
  title: 'redo 保崩溃，undo 保回滚，binlog 保复制',
  nodes: [
    N('redo', 'redo log', -4.8, 2.2, '物理页修改', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('undo', 'undo log', -4.8, 1.0, '旧版本', { w: 2.0, h: 0.8, fill: 'blue' }),
    N('bin', 'binlog', -4.8, -0.2, '逻辑变更', { w: 2.0, h: 0.8, fill: 'green' }),
    N('buf', 'Buffer Pool', -1.6, 1.0, '脏页', { w: 2.4, h: 0.8 }),
    N('gc', '组提交', 1.6, 1.0, '合并 fsync', { w: 2.0, h: 0.8 }),
    N('rep', '主从复制', 4.0, 1.0, 'binlog → relay', { w: 2.0, h: 0.8, fill: 'green' }),
  ],
  edges: [E('redo', 'buf'), E('undo', 'buf'), E('buf', 'gc'), E('bin', 'gc'), E('bin', 'rep', { dashed: true })],
  steps: [
    { title: 'redo', text: '物理日志、循环写：记录「哪个页改了什么」，WAL 先写日志再刷脏页，崩溃恢复保证已提交不丢。', focus: ['redo'] },
    { title: 'undo', text: '逻辑日志：回滚事务 + MVCC 读旧版本；长事务会让 undo 无法 purge、历史链越来越长。', focus: ['undo'] },
    { title: 'binlog', text: 'Server 层逻辑日志，用于复制与归档；ROW 格式最安全，STATEMENT 依赖执行顺序、有不确定性。', focus: ['bin'] },
    { title: '两阶段提交', text: 'redo prepare → binlog fsync → redo commit：保证崩溃后 redo 与 binlog 要么都生效要么都回滚。', focus: ['redo', 'bin'] },
    { title: '组提交', text: '多个事务合并一次 fsync（binlog group commit），把「双一」的刷盘开销摊薄，是高并发写入的关键优化。', focus: ['gc'], states: { gc: { fill: 'yellow' } } },
    { title: '刷盘参数', text: 'innodb_flush_log_at_trx_commit=1 + sync_binlog=1 是「双一」，最安全；调松提升吞吐但崩溃可能丢事务。', focus: ['redo', 'bin'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: 'redo', ids: ['redo'] },
    { color: '#2f5b8f', dot: true, label: 'undo', ids: ['undo'] },
    { color: '#3d7a52', dot: true, label: 'binlog', ids: ['bin', 'rep'] },
  ],
};

/* JVM 字节码 */
const bytecode = {
  title: '魔数、常量池、方法表、Code 属性',
  nodes: [
    N('magic', '魔数 CAFEBABE', -4.8, 2.2, '4B', { w: 2.8, h: 0.75, fill: 'yellow' }),
    N('ver', '版本号', -4.8, 1.2, 'major/minor', { w: 2.2, h: 0.75 }),
    N('pool', '常量池', -4.8, 0.2, '字面量/符号引用', { w: 2.6, h: 0.75, fill: 'blue' }),
    N('field', '字段/方法表', -1.6, 1.2, '访问标志', { w: 2.6, h: 0.75 }),
    N('code', 'Code 属性', 1.6, 1.2, '指令/异常表/行号', { w: 2.8, h: 0.8, fill: 'green' }),
    N('attr', '附加属性', 4.2, 1.2, '注解/调试', { w: 2.2, h: 0.75 }),
    N('asm', 'ASM / ByteBuddy', 1.6, -0.2, '生成 / 改写字节码', { w: 3.4, h: 0.75, fill: 'red' }),
  ],
  edges: [E('magic', 'ver'), E('ver', 'pool'), E('pool', 'field'), E('field', 'code'), E('code', 'attr'), E('code', 'asm', { dashed: true })],
  steps: [
    { title: '魔数与版本', text: 'CAFEBABE 后是 minor/major：major 52 = JDK 8、61 = JDK 17。高版本 class 丢到低版本 JVM 上会直接报 UnsupportedClassVersionError。', focus: ['magic', 'ver'] },
    { title: '常量池', text: '存字面量与符号引用（类、字段、方法），解析阶段换成直接引用；字符串字面量在运行时常量池，JDK 7 起实际存放在堆里。', focus: ['pool'], states: { pool: { fill: 'blue', textColor: '#fff' } } },
    { title: '方法表与描述符', text: '方法表带访问标志与描述符，`(Ljava/lang/String;)V` 这种签名是 JVM 的编码方式；泛型信息在 Signature 属性里，不属于描述符。', focus: ['field'] },
    { title: 'Code 属性', text: '方法体在 Code 属性里：字节码指令 + 异常表 + LineNumberTable（调试行号）+ LocalVariableTable；jstack/javap 看到的都是这里。', focus: ['code'] },
    { title: '指令与调用方式', text: 'invokevirtual 虚方法、invokestatic 静态、invokespecial 构造/super（JDK 11 前含私有）、invokedynamic 用于 lambda 与字符串拼接——前面几步都在给这条指令铺路。', focus: ['code', 'attr'] },
    { title: '改写与增强', text: 'ASM 直接读写字节码（快但难写），ByteBuddy 链式 API 更安全；Arthas 的 watch/trace 与各类 Java Agent 都基于这套能力。', focus: ['asm'], states: { asm: { fill: 'red', textColor: '#fff' } } },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '头部', ids: ['magic', 'ver'] },
    { color: '#2f5b8f', dot: true, label: '常量池', ids: ['pool'] },
    { color: '#3d7a52', dot: true, label: '方法/代码', ids: ['code'] },
  ],
};


/* 索引合并 */
const mergeidx = {
  title: '两个单列索引，交集还是并集',
  nodes: [
    N('q', 'SQL', -5.0, 1.6, 'a=? and b=?', { w: 1.8, h: 0.75 }),
    N('ia', '索引 a', -2.6, 2.4, '结果集 A', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('ib', '索引 b', -2.6, 0.8, '结果集 B', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('inter', 'intersect', 0.4, 2.4, '交集', { w: 2.0, h: 0.8, fill: 'green' }),
    N('uni', 'union', 0.4, 0.8, '并集', { w: 1.8, h: 0.8, fill: 'blue' }),
    N('back', '回表', 3.0, 1.6, '合并后取行', { w: 2.0, h: 0.8 }),
  ],
  edges: [E('q', 'ia'), E('q', 'ib'), E('ia', 'inter'), E('ib', 'inter'), E('ia', 'uni', { dashed: true }), E('ib', 'uni', { dashed: true }), E('inter', 'back'), E('uni', 'back', { dashed: true })],
  steps: [
    { title: '两个单列索引', text: 'where 有多个条件、每个条件各有一个单列索引，优化器可能选择索引合并而不是只用一个。', focus: ['ia', 'ib'] },
    { title: 'intersect', text: '等值条件取交集：先各自扫索引，再按主键求交，通常能减少回表；Extra 显示 Using intersect。', focus: ['inter'], states: { inter: { fill: 'green', textColor: '#fff' } } },
    { title: 'union', text: 'or 条件取并集：两边分别扫再合并去重；可能不如全表扫描，Extra 显示 Using union。', focus: ['uni'], states: { uni: { fill: 'blue', textColor: '#fff' } } },
    { title: 'sort-union', text: '范围条件先按主键排序再合并，多一步排序开销；条件越分散越不划算。', focus: ['uni'] },
    { title: '代价', text: '合并要额外排序、回表次数叠加；优化器估算不准时会误选，表现为「明明有索引却更慢」。', focus: ['inter', 'uni'] },
    { title: '结论', text: '索引合并是兜底，不是目标：高频组合应建联合索引（按等值→范围→排序设计列顺序），可用 hint 验证差异。', focus: ['back'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '单列索引', ids: ['ia', 'ib'] },
    { color: '#3d7a52', dot: true, label: '交集', ids: ['inter'] },
    { color: '#2f5b8f', dot: true, label: '并集', ids: ['uni'] },
  ],
};

/* AOF 重写 */
const aofrewrite = {
  title: 'fork 快照写新 AOF，主线程双写旧 AOF + rewrite_buf',
  nodes: [
    N('parent','主线程',-5.6,2.6,'继续服务',{w:2.4,h:0.8}),
    N('child','子进程',-3.0,2.6,'遍历快照',{w:2.4,h:0.8,fill:'yellow'}),
    N('buf','rewrite_buf',-0.4,2.6,'fork 后增量',{w:2.6,h:0.8,fill:'blue',textColor:'#fff'}),
    N('temp','temp AOF',2.2,2.6,'子进程写',{w:2.2,h:0.8,fill:'violet',textColor:'#fff'}),
    N('swap','rename/切换',4.6,2.6,'主线程收尾',{w:2.4,h:0.8,fill:'red',textColor:'#fff'}),
    N('old','旧 AOF',-3.0,1.0,'权威文件',{w:2.4,h:0.8,fill:'green',textColor:'#fff'}),
    N('pause','停顿来源',0.2,0.8,'页表/COW/IO/buffer',{w:4.0,h:0.8}),
    N('v7','Redis 7 多段',3.8,0.8,'base + incr',{w:2.8,h:0.8,fill:'green',textColor:'#fff'}),
  ],
  edges:[E('parent','child',{label:'fork'}),E('parent','old'),E('parent','buf'),E('child','temp'),E('buf','temp',{dashed:true,label:'补增量'}),E('temp','swap'),E('swap','old',{dashed:true,label:'替换'})],
  steps:[
    {title:'fork 快照', text:'fork 只复制页表、共享物理页；子进程看到 fork 时刻的冻结快照，主线程后续写通过 COW 各持一份。', focus:['parent','child'], dim:false },
    {title:'子进程写新 AOF', text:'子进程遍历快照，生成最小命令集或 RDB 基线，写 temp AOF；主线程完全不等它。', focus:['child','temp'], dim:false },
    {title:'主线程双写', text:'写命令继续进旧 AOF（aof_buf），同时追加 rewrite_buf；旧 AOF 是权威，buffer 只是新文件的补丁。', focus:['parent','old','buf'], dim:false },
    {title:'收尾：补增量 + rename', text:'子进程完成后，主线程把 buffer 补进 temp，fsync、rename、开新 fd；这一步在主线程做，buffer 越大越久。', focus:['buf','temp','swap'], dim:false },
    {title:'为什么还会停顿', text:'fork 页表复制、COW 缺页、磁盘 fsync、CPU 竞争、THP 都会放大停顿；30GB 实例更明显，收尾时 buffer 可能几 GB。', focus:['pause','swap','old'], dim:false },
    {title:'Redis 7 多段 AOF', text:'manifest + base + incr：子进程写新 base，主线程写当前 incr；完成后新建 incr、补 buffer、原子更新 manifest，替换空窗更小。', focus:['v7'], dim:false },
    {title:'子进程被杀', text:'不 rename、不切换；buffer 丢弃，旧 AOF 继续写。所有命令仍在旧 AOF，用 INFO persistence、redis-check-aof、回放对账验证。', focus:['old','buf','swap'], dim:false },
    {title:'触发与调优', text:'auto-aof-rewrite-percentage + min-size 或 BGREWRITEAOF；低峰、关 THP、overcommit=1、SSD、incremental-fsync；no-appendfsync 减阻塞但可能丢 30s。', focus:['parent','pause','v7'], dim:false },
  ],
  legend:[{color:'#f0cf68',dot:true,label:'子进程',ids:['child']},{color:'#3d7a52',dot:true,label:'旧 AOF',ids:['old']},{color:'#2f5b8f',dot:true,label:'rewrite_buf',ids:['buf']},{color:'#bf4327',dot:true,label:'收尾',ids:['swap']}],
};

/* 卡表与写屏障 */
const card = {
  title: '跨代引用记在卡表，Minor GC 只扫脏卡',
  nodes: [
    N('old', '老年代', -4.8, 2.2, '对象 A', { w: 2.0, h: 0.8 }),
    N('young', '新生代', -4.8, 0.6, '对象 B', { w: 2.0, h: 0.8, fill: 'green' }),
    N('ref', 'A → B 引用', -1.8, 1.4, '跨代引用', { w: 2.2, h: 0.8 }),
    N('barrier', '写屏障', 0.8, 2.2, '赋值时标记', { w: 2.0, h: 0.8, fill: 'blue' }),
    N('card', '卡表', 0.8, 0.6, '脏卡标记', { w: 1.8, h: 0.8, fill: 'yellow' }),
    N('scan', '只扫脏卡', 3.4, 1.4, 'Minor GC 范围', { w: 2.4, h: 0.8, fill: 'green' }),
  ],
  edges: [E('old', 'ref'), E('ref', 'young'), E('ref', 'barrier'), E('barrier', 'card'), E('card', 'scan')],
  steps: [
    { title: '跨代引用问题', text: 'Minor GC 只扫年轻代，但老年代对象可能引用新生代对象；如果不管，就会把存活对象当垃圾回收掉。', focus: ['old', 'young', 'ref'] },
    { title: '卡页划分', text: '堆按 512B 分成卡页，卡表是字节数组、一卡一标记；扫一张卡等于扫 512B，比扫整个老年代便宜几个数量级。', focus: ['card'] },
    { title: '写屏障', text: '引用赋值时由写屏障把「被修改的引用字段所在的卡」标记为 dirty；G1 用 SATB 变体记录快照，CMS 用增量更新。', focus: ['barrier'], states: { barrier: { fill: 'blue', textColor: '#fff' } } },
    { title: '只扫脏卡', text: 'Minor GC 把脏卡里的对象加入 GC Roots 一起扫，只处理有跨代引用的区域，避免全堆扫描。', focus: ['scan'], states: { scan: { fill: 'green', textColor: '#fff' } } },
    { title: 'G1 的 RSet', text: 'G1 更进一步：每个 Region 维护 RSet 记录「谁引用我」，回收单个 Region 时只查它的 RSet，不用扫卡表。', focus: ['card'] },
    { title: '维护成本', text: '卡表约占堆的 1/512；dirty card 队列 + 并发 refine 线程处理，`-XX:+UseCondCardMark` 可减少伪共享写，代价是每次写多一次读和判断。', focus: ['barrier', 'card'] },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: '新生代', ids: ['young'] },
    { color: '#2f5b8f', dot: true, label: '写屏障', ids: ['barrier'] },
    { color: '#f0cf68', dot: true, label: '卡表', ids: ['card'] },
  ],
};

/* Worker 生命周期 */
const worker = {
  title: 'addWorker → runWorker → getTask → 退出',
  nodes: [
    N('add', 'addWorker', -5.0, 1.6, 'CAS workerCount', { w: 2.4, h: 0.8, fill: 'yellow' }),
    N('w', 'Worker', -2.4, 1.6, '封装 Thread + 首任务', { w: 2.8, h: 0.8 }),
    N('run', 'runWorker', 0.6, 1.6, '循环取任务', { w: 2.2, h: 0.8, fill: 'blue' }),
    N('get', 'getTask', 3.0, 2.4, 'poll(keepAlive)', { w: 2.4, h: 0.75 }),
    N('exec', '执行任务', 3.0, 0.8, 'before/after', { w: 2.2, h: 0.75, fill: 'green' }),
    N('exit', '退出', 5.2, 1.6, 'workerCount--', { w: 2.0, h: 0.75, fill: 'red' }),
  ],
  edges: [E('add', 'w'), E('w', 'run'), E('run', 'get'), E('run', 'exec'), E('get', 'exit', { label: '超时/null' }), E('exec', 'run', { dashed: true })],
  steps: [
    { title: 'addWorker', text: 'CAS 增加 workerCount，成功才真正建线程；失败说明并发满了或状态变了，回到主循环重试判断。', focus: ['add'], states: { add: { fill: 'yellow' } } },
    { title: 'runWorker', text: '先跑 firstTask（核心线程创建时直接带任务），然后 while 循环 getTask 复用线程。', focus: ['w', 'run'] },
    { title: 'getTask', text: 'poll(keepAlive) 超时返回 null；allowCoreThreadTimeOut 打开后核心线程也会超时退出，否则只有非核心会回收。', focus: ['get'] },
    { title: '退出', text: 'workerCount 减一、processWorkerExit；因异常退出时会按需补线程，避免池慢慢缩水。', focus: ['exit'], states: { exit: { fill: 'red', textColor: '#fff' } } },
    { title: '中断与关闭', text: 'shutdown 只设状态并中断空闲 worker；shutdownNow 还会中断正在跑的任务并返回队列里没执行的任务。', focus: ['exit', 'get'] },
    { title: '为什么继承 AQS', text: 'Worker 用不可重入锁标识「是否在跑任务」：tryLock 成功说明空闲，可以安全中断；跑任务时不中断，避免把业务打断。', focus: ['w'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '创建', ids: ['add'] },
    { color: '#2f5b8f', dot: true, label: '运行', ids: ['run', 'get'] },
    { color: '#bf4327', dot: true, label: '退出', ids: ['exit'] },
  ],
};


/* 数据库连接池 */
const connpool = {
  title: '借连接、等超时、归还与校验',
  nodes: [
    N('app', '应用', -5.0, 1.6, 'getConnection', { w: 2.0, h: 0.8 }),
    N('idle', '空闲连接', -2.4, 2.4, 'minIdle', { w: 2.0, h: 0.75, fill: 'green' }),
    N('active', '活跃连接', -2.4, 1.2, 'maxActive', { w: 2.0, h: 0.75, fill: 'yellow' }),
    N('wait', '等待队列', -2.4, 0.0, '超时抛异常', { w: 2.2, h: 0.75, fill: 'red' }),
    N('db', '数据库', 0.6, 1.2, '执行 SQL', { w: 1.8, h: 0.8 }),
    N('val', '校验/回收', 3.0, 1.2, 'isValid 探活', { w: 2.2, h: 0.8, fill: 'blue' }),
  ],
  edges: [E('app', 'idle'), E('app', 'active'), E('app', 'wait'), E('active', 'db'), E('db', 'val'), E('val', 'idle', { dashed: true })],
  steps: [
    { title: '借连接', text: '先从空闲队列拿，没有就新建到 maxActive（Hikari 的 maximumPoolSize）；新建连接要握手，比复用贵很多。', focus: ['app', 'idle', 'active'] },
    { title: '达到上限等待', text: '池满后进入等待队列，connectionTimeout 通常 1–3s；超时抛异常而不是无限等，避免线程全挂住。', focus: ['wait'], states: { wait: { fill: 'red', textColor: '#fff' } } },
    { title: '借出前校验', text: 'testOnBorrow/testWhileIdle 是 DBCP/Tomcat 池的参数，HikariCP 没有；HikariCP 借出时走 JDBC4 isValid，keepaliveTime 定期探活，避免拿到被防火墙或 wait_timeout 掐断的死连接。', focus: ['val'] },
    { title: '执行 SQL', text: '连接上执行 SQL，事务期间不归还；慢 SQL 会一直占着连接，池满往往不是池太小而是 SQL 太慢。', focus: ['db'] },
    { title: '归还', text: '归还池中，不是物理关闭；leakDetectionThreshold（如 5s）能打出未归还的调用栈，专治忘记 close。', focus: ['idle'] },
    { title: '容量怎么定', text: '池上限之和要小于 DB 的 max_connections×80%，经验值核数×2 加磁盘数；先优化 SQL 和索引，再考虑加连接。', focus: ['active', 'db'] },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: '空闲', ids: ['idle'] },
    { color: '#f0cf68', dot: true, label: '活跃', ids: ['active'] },
    { color: '#bf4327', dot: true, label: '等待', ids: ['wait'] },
  ],
};

/* Redis 哨兵 */
const sentinel = {
  title: '主观下线 → 客观下线 → 选主 → 通知',
  nodes: [
    N('m', 'Master', -4.8, 1.6, '主库', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('s1', 'Slave 1', -1.6, 2.4, '从库', { w: 1.8, h: 0.75 }),
    N('s2', 'Slave 2', -1.6, 0.8, '从库', { w: 1.8, h: 0.75 }),
    N('sen', 'Sentinel 集群', 1.0, 1.6, '监控/投票', { w: 2.4, h: 0.8, fill: 'blue' }),
    N('down', '客观下线', 3.8, 2.4, 'quorum', { w: 2.0, h: 0.75, fill: 'red' }),
    N('new', '新主', 3.8, 0.8, 'SLAVEOF', { w: 2.0, h: 0.75, fill: 'green' }),
  ],
  edges: [E('m', 'sen'), E('s1', 'sen', { dashed: true }), E('s2', 'sen', { dashed: true }), E('sen', 'down'), E('down', 'new')],
  steps: [
    { title: '主观下线', text: '单个哨兵 ping 超过 down-after-milliseconds 就标 sdown；只代表自己联系不上，可能是网络抖动。', focus: ['m', 'sen'] },
    { title: '客观下线', text: '向其他哨兵询问，达到 quorum 票数才标 odown；quorum 只用于判定，真正执行切换还需要多数派授权。', focus: ['down'], states: { down: { fill: 'red', textColor: '#fff' } } },
    { title: '选出 leader', text: '哨兵之间用 Raft 式投票选 leader，要多数派且 term 更大，避免脑裂时两个哨兵各自切换。', focus: ['new'] },
    { title: '挑新主', text: '在从库里按「优先级 > 复制偏移量（越新越优先）> runid 小」挑一个，保证数据最全。', focus: ['new'], states: { new: { fill: 'green', textColor: '#fff' } } },
    { title: '执行切换', text: '对新主发 SLAVEOF NO ONE 升主，其余从库 SLAVEOF 指向新主；旧主恢复后会被降级为从库。', focus: ['s1', 's2'] },
    { title: '通知客户端', text: '发布 +switch-master 事件，客户端订阅后重连；不订阅就得靠连接失败重试，切换期间会有短暂不可用。', focus: ['m', 'sen'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '主库', ids: ['m'] },
    { color: '#2f5b8f', dot: true, label: '哨兵', ids: ['sen'] },
    { color: '#3d7a52', dot: true, label: '新主', ids: ['new'] },
  ],
};

/* 直接内存 */
const directmem = {
  title: '堆外分配，靠 Cleaner 释放',
  nodes: [
    N('buf', 'DirectByteBuffer', -4.8, 1.6, '堆外内存', { w: 3.0, h: 0.85, fill: 'yellow' }),
    N('clean', 'Cleaner', -1.8, 1.6, '虚引用回调', { w: 2.0, h: 0.8 }),
    N('unsafe', 'Unsafe.freeMemory', 0.8, 1.6, '真正释放', { w: 2.4, h: 0.8 }),
    N('limit', 'MaxDirectMemorySize', -4.8, 0.2, '上限', { w: 3.0, h: 0.75, fill: 'blue' }),
    N('gc', 'GC', -1.8, 0.2, '发现不可达后清理', { w: 2.0, h: 0.75, fill: 'red' }),
    N('oom', 'OOM: Direct buffer', 0.8, 0.2, '堆没满也 OOM', { w: 3.0, h: 0.75, fill: 'red' }),
  ],
  edges: [E('buf', 'clean'), E('clean', 'unsafe'), E('buf', 'limit', { dashed: true }), E('gc', 'clean', { dashed: true }), E('unsafe', 'oom', { dashed: true, color: 'red' })],
  steps: [
    { title: '堆外分配', text: 'ByteBuffer.allocateDirect 在本地内存分配，不受 -Xmx 限制；好处是 IO 少一次拷贝。', focus: ['buf'], states: { buf: { fill: 'yellow' } } },
    { title: '释放靠 Cleaner', text: 'DirectByteBuffer 不可达后由 Cleaner 调 Unsafe.freeMemory；没有显式 close，只能等 GC。', focus: ['clean', 'unsafe'] },
    { title: '等 GC 才释放', text: '堆压力小时可能很久不 GC，堆外却一直涨，最后先报 Direct buffer memory OOM。', focus: ['gc'], states: { gc: { fill: 'red', textColor: '#fff' } } },
    { title: '限制上限', text: '-XX:MaxDirectMemorySize 控制上限（默认约等于 -Xmx）；超限时会先 System.gc() 并重试，仍不够才 OOM。', focus: ['limit', 'oom'] },
    { title: '怎么监控', text: 'NMT（-XX:NativeMemoryTracking）看 Internal/Other，或 BufferPoolMXBean 的 count/memoryUsed。', focus: ['limit'] },
    { title: '使用建议', text: 'Netty 用池化 ByteBuf 并显式 release；mmap 大文件要注意 unmap，否则同样堆外泄漏。', focus: ['buf', 'clean'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '堆外', ids: ['buf'] },
    { color: '#2f5b8f', dot: true, label: '上限', ids: ['limit'] },
    { color: '#bf4327', dot: true, label: 'GC/OOM', ids: ['gc', 'oom'] },
  ],
};

/* 事务失效 */
const txfail = {
  title: '自调用、private/final、异常被吞、rollbackFor',
  nodes: [
    N('call', '外部调用', -5.0, 1.6, '走代理', { w: 2.0, h: 0.8 }),
    N('proxy', '代理', -2.6, 1.6, '事务拦截器', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('self', '自调用', 0.2, 2.6, 'this 不走代理', { w: 2.4, h: 0.75, fill: 'red' }),
    N('priv', 'private/final', 0.2, 1.6, '代理覆写不了', { w: 2.2, h: 0.75, fill: 'red' }),
    N('swallow', '异常被吞', 0.2, 0.6, 'catch 不抛', { w: 2.2, h: 0.75, fill: 'red' }),
    N('rb', 'rollbackFor', 3.0, 1.6, '默认只回滚 RuntimeException/Error', { w: 3.2, h: 0.8, fill: 'blue' }),
  ],
  edges: [E('call', 'proxy'), E('proxy', 'self', { dashed: true }), E('proxy', 'priv', { dashed: true }), E('proxy', 'swallow', { dashed: true }), E('proxy', 'rb')],
  steps: [
    { title: '正常路径', text: '外部调用进代理，事务拦截器开启事务、提交/回滚；只有走代理才会生效。', focus: ['call', 'proxy'] },
    { title: '自调用', text: 'this.method() 不经过代理，事务注解等于没写；用 AopContext.currentProxy() 或拆 Bean。', focus: ['self'], states: { self: { fill: 'red', textColor: '#fff' } } },
    { title: '方法可见性', text: 'Spring 6 之前只有 public 方法生效；6.0 起类代理下 protected/包级方法也生效，private 始终不行；改成 public 或走 AOP 编程式事务。', focus: ['priv'] },
    { title: '异常被吞或类型不符', text: 'catch 住不抛、或抛受检异常而没配 rollbackFor，默认都不回滚；默认只回滚 RuntimeException 和 Error。', focus: ['swallow', 'rb'] },
    { title: '传播行为', text: 'REQUIRES_NEW 挂起外层走新连接，外层回滚不影响它；NESTED 用 savepoint，内层回滚不影响外层。', focus: ['swallow'] },
    { title: '其他失效点', text: '多数据源事务管理器不匹配、异步线程内没有事务上下文、只读事务里做写、类未被 Spring 管理。', focus: ['rb', 'proxy'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '代理', ids: ['proxy'] },
    { color: '#bf4327', dot: true, label: '失效', ids: ['self', 'priv', 'swallow'] },
    { color: '#2f5b8f', dot: true, label: '回滚规则', ids: ['rb'] },
  ],
};


/* MySQL 主从复制 */
const replication = {
  title: 'binlog → relay log → 回放',
  nodes: [
    N('m', 'Master', -5.0, 1.6, '写 binlog', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('dump', 'dump 线程', -2.4, 1.6, '推送 binlog', { w: 2.2, h: 0.75 }),
    N('io', 'IO 线程', 0.4, 2.4, '拉取写 relay', { w: 2.0, h: 0.75, fill: 'blue' }),
    N('relay', 'relay log', 0.4, 0.8, '中继日志', { w: 2.0, h: 0.75 }),
    N('sql', 'SQL 线程', 3.0, 1.6, '回放', { w: 1.8, h: 0.75, fill: 'green' }),
    N('s', 'Slave', 5.0, 1.6, '数据一致', { w: 1.8, h: 0.75 }),
  ],
  edges: [E('m', 'dump'), E('dump', 'io'), E('io', 'relay'), E('relay', 'sql'), E('sql', 's')],
  steps: [
    { title: '主库写 binlog', text: '事务提交时写 binlog（生产用 ROW），与 redo 两阶段提交保证一致。', focus: ['m'], states: { m: { fill: 'yellow' } } },
    { title: 'dump 推送', text: '从库 IO 线程连主库，主库 dump 线程推 binlog；半同步要等至少一个从库 ack 才返回。', focus: ['dump', 'io'] },
    { title: 'relay log', text: 'IO 线程把事件落到 relay log，记录位点（或 GTID 集合），断了能续传。', focus: ['relay'] },
    { title: 'SQL 线程回放', text: 'SQL 线程按顺序回放；并行复制（按库/按组提交）能提高吞吐，但仍有延迟。', focus: ['sql'], states: { sql: { fill: 'green', textColor: '#fff' } } },
    { title: '延迟从哪来', text: '大事务、无主键表（ROW 回放慢）、从库单线程回放、网络与磁盘；用 Seconds_Behind_Master（8.0.22 起改名 Seconds_Behind_Source）与 GTID 差监控。', focus: ['sql'] },
    { title: '一致性取舍', text: '异步最快但可能丢；半同步/组复制更稳但延迟高。读从库要接受延迟，强一致读走主库。', focus: ['m', 'sql'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '主库', ids: ['m'] },
    { color: '#2f5b8f', dot: true, label: '传输', ids: ['dump', 'io', 'relay'] },
    { color: '#3d7a52', dot: true, label: '回放', ids: ['sql'] },
  ],
};

/* 缓存一致性 */
const consistency = {
  title: '先更 DB 再删缓存，仍有一致性窗口',
  nodes: [
    N('db', '更新 DB', -5.0, 1.6, '事务提交', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('del', '删缓存', -2.4, 1.6, 'Cache-Aside', { w: 2.2, h: 0.8, fill: 'blue' }),
    N('race', '并发读写窗口', 0.4, 1.6, '旧值回填', { w: 2.8, h: 0.8, fill: 'red' }),
    N('delay', '延迟双删', 3.2, 2.4, '再删一次', { w: 2.0, h: 0.75 }),
    N('binlog', 'binlog 订阅', 3.2, 0.8, 'canal 异步删', { w: 2.4, h: 0.75, fill: 'green' }),
    N('ttl', '短 TTL 兜底', 5.4, 1.6, '最终一致', { w: 2.2, h: 0.75 }),
  ],
  edges: [E('db', 'del'), E('del', 'race'), E('race', 'delay'), E('race', 'binlog'), E('delay', 'ttl'), E('binlog', 'ttl')],
  steps: [
    { title: '先更 DB', text: 'Cache-Aside：先提交数据库事务，再处理缓存；顺序反了会写脏缓存（DB 回滚但缓存已更新）。', focus: ['db'], states: { db: { fill: 'yellow' } } },
    { title: '删缓存而不是更新', text: '更新缓存有两个问题：并发写互相覆盖、以及很多写根本不会被读（白算）；删除让下次读回源。', focus: ['del'], states: { del: { fill: 'blue', textColor: '#fff' } } },
    { title: '并发窗口', text: '读请求在「删缓存」之后、DB 提交前后回填了旧值，缓存就会长期不一致——这是延迟双删要解决的窗口。', focus: ['race'], states: { race: { fill: 'red', textColor: '#fff' } } },
    { title: '延迟双删', text: '更新 DB 后删一次，延迟几百毫秒再删一次，覆盖「读到旧值回填」的窗口；延迟要大于一次读+回填的耗时。', focus: ['delay'] },
    { title: 'binlog 订阅', text: 'canal 伪装从库订阅 binlog，异步删缓存：业务不用关心缓存，且能按顺序处理，最终一致更稳。', focus: ['binlog'] },
    { title: '兜底', text: '短 TTL + 互斥重建 + 监控不一致率；要强一致只能读写都走 DB，缓存只做加速。', focus: ['ttl', 'delay'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: 'DB', ids: ['db'] },
    { color: '#2f5b8f', dot: true, label: '删缓存', ids: ['del'] },
    { color: '#bf4327', dot: true, label: '不一致窗口', ids: ['race'] },
    { color: '#3d7a52', dot: true, label: '兜底', ids: ['binlog'] },
  ],
};

/* 逃逸分析 */
const escape = {
  title: '对象被谁捕获：方法、字段、线程还是 JNI？',
  nodes: [
    N('new', '方法内 new', -5.6, 1.8, '局部引用', { w: 2.4, h: 0.8 }),
    N('ea', '逃逸分析', -3.2, 1.8, 'C2 编译期', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('no', 'NoEscape', -0.6, 3.2, '', { w: 2.2, h: 0.7, fill: 'green', textColor: '#fff' }),
    N('param', '参数', -0.6, 2.2, '传给未内联方法', { w: 2.4, h: 0.7, fill: 'yellow' }),
    N('ret', '返回值', -0.6, 1.2, '逃出方法', { w: 2.0, h: 0.7, fill: 'yellow' }),
    N('field', '字段 / 静态', -0.6, 0.2, '', { w: 2.6, h: 0.7, fill: 'red', textColor: '#fff' }),
    N('thread', '线程 / JNI', -0.6, -0.8, '', { w: 2.8, h: 0.7, fill: 'red', textColor: '#fff' }),
    N('opt', '标量替换 + 锁消除', 2.8, 3.2, '', { w: 3.0, h: 0.8, fill: 'blue', textColor: '#fff' }),
    N('bad', '身份敏感 / 大对象', 2.8, 0.6, '', { w: 3.0, h: 0.8, fill: 'red', textColor: '#fff' }),
    N('verify', '验证', 2.8, -1.6, '', { w: 2.8, h: 0.8, fill: 'green', textColor: '#fff' }),
  ],
  edges: [E('new', 'ea'), E('ea', 'no'), E('ea', 'param'), E('ea', 'ret'), E('ea', 'field'), E('ea', 'thread'), E('no', 'opt'), E('field', 'bad', { dashed: true }), E('thread', 'bad', { dashed: true }), E('opt', 'verify', { dashed: true })],
  steps: [
    { title: '方法内创建', text: '方法内 new 一个对象，先问一句：它的引用会不会离开这个方法？', focus: ['new', 'ea'], dim: false },
    { title: 'NoEscape', text: '只被局部变量引用、只读自己的字段、调用的方法也内联且没让它逃逸——对象可以被拆掉，根本不创建。', focus: ['no'], dim: false, states: { no: { fill: 'green', textColor: '#fff' } } },
    { title: '参数捕获', text: '传给另一个方法：如果对方没内联，对象就逃出了方法，属于 ArgEscape；内联后分析会继续传播。', focus: ['param'], dim: false, states: { param: { fill: 'yellow' } } },
    { title: '返回值捕获', text: 'return 给调用方：逃出方法，但没有逃出线程，仍是 ArgEscape；调用方怎么用决定后续。', focus: ['ret'], dim: false, states: { ret: { fill: 'yellow' } } },
    { title: '字段 / 静态捕获', text: '存进 this.field 或 static 字段；this 逃逸或静态字段是全局可见的，直接 GlobalEscape，只能堆分配。', focus: ['field'], dim: false, states: { field: { fill: 'red', textColor: '#fff' } } },
    { title: '线程 / JNI 捕获', text: '放进 ThreadLocal、传给其他线程、JNI 持有：对象逃出线程，GlobalEscape，标量替换没戏。', focus: ['thread'], dim: false, states: { thread: { fill: 'red', textColor: '#fff' } } },
    { title: '身份敏感 / 大对象', text: 'identityHashCode、wait/notify、反射、锁、JNI 需要对象身份或 monitor；对象太大、字段太复杂，C2 也可能放弃拆解。', focus: ['bad'], dim: false, states: { bad: { fill: 'red', textColor: '#fff' } } },
    { title: '优化与验证', text: 'NoEscape 的收益是标量替换 + 锁消除；用 -XX:-DoEscapeAnalysis 对比、JMH -prof gc、JFR 分配事件、诊断版 PrintEliminateAllocations 验证。', focus: ['opt', 'verify'], dim: false, states: { opt: { fill: 'blue', textColor: '#fff' }, verify: { fill: 'green', textColor: '#fff' } } },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: 'NoEscape', ids: ['no'] },
    { color: '#f0cf68', dot: true, label: 'ArgEscape', ids: ['param', 'ret'] },
    { color: '#bf4327', dot: true, label: 'GlobalEscape', ids: ['field', 'thread'] },
    { color: '#2f5b8f', dot: true, label: '优化/验证', ids: ['opt', 'verify'] },
  ],
};

/* 幂等 */
const idempotent = {
  title: '唯一键、状态机、token，三选一',
  nodes: [
    N('req', '重复请求', -5.0, 1.6, '重试/重复点击', { w: 2.6, h: 0.8 }),
    N('uk', '唯一键', -2.4, 2.4, 'insert ignore', { w: 2.2, h: 0.75, fill: 'green' }),
    N('state', '状态机', -2.4, 1.2, 'CAS 更新', { w: 2.0, h: 0.75, fill: 'blue' }),
    N('token', 'token', -2.4, 0.0, '一次性凭证', { w: 2.0, h: 0.75, fill: 'yellow' }),
    N('ok', '只执行一次', 0.8, 1.2, '返回同一结果', { w: 2.4, h: 0.8, fill: 'green' }),
    N('store', '去重表', 3.4, 1.2, '记录已处理', { w: 2.2, h: 0.75 }),
  ],
  edges: [E('req', 'uk'), E('req', 'state'), E('req', 'token'), E('uk', 'ok'), E('state', 'ok'), E('token', 'ok'), E('ok', 'store', { dashed: true })],
  steps: [
    { title: '唯一键', text: '订单号/业务键做唯一索引，重复插入直接失败；最可靠、成本最低。', focus: ['uk'], states: { uk: { fill: 'green', textColor: '#fff' } } },
    { title: '状态机', text: '按状态 CAS 更新（where status = 待支付），已支付不能再支付；状态只能前进。', focus: ['state'] },
    { title: 'token', text: '一次性凭证（页面 token/防重 token），用过即失效；适合表单提交防重复。', focus: ['token'] },
    { title: '去重表', text: '记录请求 ID + 结果，处理前查/插入；注意表会膨胀，要定期清理或设 TTL。', focus: ['dedup'] },
    { title: '幂等键来源', text: '由客户端生成（业务号 + UUID），重试复用同一个键；服务端不要自己生成。', focus: ['uk', 'token'] },
    { title: '兜底', text: '最终一致性靠对账；消息消费、回调、退款都要幂等，别只做下单接口。', focus: ['dedup'] },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: '唯一键', ids: ['uk'] },
    { color: '#2f5b8f', dot: true, label: '状态机', ids: ['state'] },
    { color: '#f0cf68', dot: true, label: 'token', ids: ['token'] },
  ],
};


/* 内存屏障 */
const barrier = {
  title: 'volatile 写前 StoreStore，读后 LoadLoad',
  nodes: [
    N('w', 'volatile 写', -4.8, 1.6, 'store', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('ss', 'StoreStore', -2.2, 2.4, '禁止上方普通写重排', { w: 3.0, h: 0.8, fill: 'blue' }),
    N('sf', 'StoreLoad', -2.2, 0.8, '写后读屏障', { w: 2.4, h: 0.8, fill: 'red' }),
    N('r', 'volatile 读', 1.0, 1.6, 'load', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('ll', 'LoadLoad', 3.4, 2.4, '禁止下方读重排', { w: 2.8, h: 0.8, fill: 'green' }),
    N('ls', 'LoadStore', 3.4, 0.8, '读后写屏障', { w: 2.6, h: 0.8 }),
  ],
  edges: [E('w', 'ss'), E('w', 'sf'), E('r', 'll'), E('r', 'ls'), E('ss', 'r', { dashed: true })],
  steps: [
    { title: '为什么需要', text: 'CPU 与编译器都会重排、多核缓存各自可见；JMM 用 happens-before 定义可见性，屏障是它的落地手段。', focus: ['w', 'r'] },
    { title: 'StoreStore', text: '保证前面的普通写先刷出，再执行后面的写；volatile 写之前插入，x86 上通常是空操作（TSO 保证）。', focus: ['ss'], states: { ss: { fill: 'blue', textColor: '#fff' } } },
    { title: 'StoreLoad', text: '最重的屏障，兼顾可见性与有序；volatile 写之后插入，x86 上要用 lock 前缀 / mfence。', focus: ['sf'] },
    { title: 'LoadLoad', text: '保证后面的读不会被提到前面读之前；volatile 读之后插入。', focus: ['ll'], states: { ll: { fill: 'green', textColor: '#fff' } } },
    { title: 'LoadStore', text: '保证后面的写不会被提到前面读之前；它和 LoadLoad 一起构成 volatile 读的语义。', focus: ['ls'] },
    { title: '组合与 final', text: 'volatile 写 = StoreStore + StoreLoad，读 = LoadLoad + LoadStore；final 字段另有 StoreStore 保证构造安全发布。', focus: ['ss', 'll'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: 'volatile 操作', ids: ['w', 'r'] },
    { color: '#2f5b8f', dot: true, label: '屏障', ids: ['ss', 'sf', 'll', 'ls'] },
  ],
};

/* 过期删除 */
const expire = {
  title: '惰性删除 + 定期删除 + 淘汰兜底',
  nodes: [
    N('set', 'SETEX', -5.0, 1.6, '设置 TTL', { w: 2.0, h: 0.8 }),
    N('lazy', '惰性删除', -2.4, 2.4, '访问时检查', { w: 2.2, h: 0.75, fill: 'yellow' }),
    N('cron', '定期删除', -2.4, 1.2, '每 100ms 抽样', { w: 2.4, h: 0.75, fill: 'blue' }),
    N('evict', '淘汰兜底', -2.4, 0.0, 'maxmemory', { w: 2.2, h: 0.75, fill: 'red' }),
    N('key', '过期键', 0.8, 1.2, '删除', { w: 1.8, h: 0.75 }),
    N('mem', '内存回收', 3.2, 1.2, '可用', { w: 2.0, h: 0.8, fill: 'green' }),
  ],
  edges: [E('set', 'lazy'), E('set', 'cron'), E('set', 'evict'), E('lazy', 'key'), E('cron', 'key'), E('key', 'mem')],
  steps: [
    { title: '惰性删除', text: '访问 key 时才判断是否过期，过期就删并返回 nil；好处是省 CPU，坏处是不访问的 key 一直占内存。', focus: ['lazy'], states: { lazy: { fill: 'yellow' } } },
    { title: '定期删除', text: '每 100ms 随机抽 20 个带 TTL 的 key，过期比例超过 25% 就继续抽，单轮限时约 25% CPU，避免拖住主线程。', focus: ['cron'], states: { cron: { fill: 'blue', textColor: '#fff' } } },
    { title: '淘汰兜底', text: '内存满时按 maxmemory-policy 淘汰，即使没到 TTL；所以「过期」和「淘汰」是两套机制，别混为一谈。', focus: ['evict'] },
    { title: '主从', text: '从库不主动删过期 key，等主库 DEL 传播；从库读到过期 key 返回 nil 但不删，保证主从一致。', focus: ['key'] },
    { title: '和持久化', text: 'RDB 加载时会跳过已过期 key，AOF 重写也会剔除；所以重启不会把过期数据带回来。', focus: ['lazy', 'key'] },
    { title: '线上坑', text: '大量 key 同一秒过期会造成主线程抖动甚至雪崩：TTL 加 ±10%–20% 随机抖动，热点 key 用逻辑过期。', focus: ['cron'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '惰性', ids: ['lazy'] },
    { color: '#2f5b8f', dot: true, label: '定期', ids: ['cron'] },
    { color: '#bf4327', dot: true, label: '淘汰', ids: ['evict'] },
  ],
};

/* Kafka 精确一次 */
const eo = {
  title: 'PID + 序列号 + 事务，端到端只一次',
  nodes: [
    N('p', 'Producer', -5.0, 1.6, 'PID + seq', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('b', 'Broker', -2.2, 1.6, '去重缓存', { w: 2.0, h: 0.8, fill: 'blue' }),
    N('t', '事务', 0.6, 2.4, 'begin/commit', { w: 2.2, h: 0.75, fill: 'green' }),
    N('c', 'Consumer', 0.6, 0.8, 'read_committed', { w: 2.4, h: 0.75 }),
    N('off', '__consumer_offsets', 3.4, 1.6, '位移也在事务里', { w: 2.8, h: 0.8 }),
  ],
  edges: [E('p', 'b'), E('b', 't'), E('t', 'c'), E('c', 'off', { dashed: true })],
  steps: [
    { title: '幂等生产者', text: 'PID + 分区 + 序列号，Broker 按序列号去重；只解决单分区重试重复，不解决跨分区。', focus: ['p', 'b'], states: { p: { fill: 'yellow' } } },
    { title: '事务', text: 'begin → 发送 → commit/abort，跨分区原子；事务超时或 abort 的消息对 read_committed 不可见。', focus: ['t'], states: { t: { fill: 'green', textColor: '#fff' } } },
    { title: 'read_committed', text: '消费者设 isolation.level=read_committed，只读已提交消息；read_uncommitted 会看到未提交数据。', focus: ['c'] },
    { title: '端到端', text: 'source 可重放 + 状态一致 + sink 幂等/事务，三者缺一不可。', focus: ['t'] },
    { title: 'Flink 的做法', text: 'checkpoint 保存位点与状态，sink 两阶段提交：checkpoint 期间预提交，完成后真正 commit。', focus: ['c'] },
    { title: '边界', text: '外部系统不支持事务就只能靠幂等写；别对「绝对 exactly-once」打包票，说清前提。', focus: ['p', 'c'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '生产者', ids: ['p'] },
    { color: '#3d7a52', dot: true, label: '事务', ids: ['t'] },
    { color: '#2f5b8f', dot: true, label: '消费位点', ids: ['c', 'off'] },
  ],
};

/* 滑动窗口 */
const flow = {
  title: '接收窗口 vs 拥塞窗口，取小者',
  nodes: [
    N('s', '发送方', -5.0, 1.6, '已发未确认', { w: 2.2, h: 0.8 }),
    N('rwnd', 'rwnd', -2.4, 2.4, '接收方窗口', { w: 2.0, h: 0.75, fill: 'green' }),
    N('cwnd', 'cwnd', -2.4, 1.2, '拥塞窗口', { w: 2.0, h: 0.75, fill: 'red' }),
    N('min', '取小', -2.4, 0.0, '实际发送窗口', { w: 2.2, h: 0.75, fill: 'blue' }),
    N('zero', '零窗口', 0.8, 1.2, '接收方满', { w: 2.0, h: 0.75, fill: 'yellow' }),
    N('probe', '窗口探测', 3.2, 1.2, '定时询问', { w: 2.2, h: 0.8 }),
  ],
  edges: [E('s', 'rwnd'), E('s', 'cwnd'), E('rwnd', 'min'), E('cwnd', 'min'), E('min', 'zero', { dashed: true }), E('zero', 'probe', { dashed: true })],
  steps: [
    { title: '两个窗口', text: 'rwnd 是接收方通告的剩余缓冲，cwnd 是发送方根据拥塞控制估算的容量；实际能发多少取两者较小值。', focus: ['rwnd', 'cwnd'], states: { rwnd: { fill: 'green', textColor: '#fff' } } },
    { title: '滑动推进', text: '已发送未确认的字节形成窗口，收到 ACK 后窗口右移；窗口大小决定吞吐上限 = 窗口 / RTT。', focus: ['s', 'min'] },
    { title: '零窗口', text: '接收方缓冲满就通告 0，发送方停止发送并启动零窗口探测，避免死锁。', focus: ['zero'], states: { zero: { fill: 'yellow' } } },
    { title: '窗口更新与丢包', text: '窗口更新报文丢了会卡死，靠持续探测；窗口太小会限制吞吐，需要窗口缩放选项。', focus: ['zero', 'min'] },
    { title: '窗口缩放', text: 'TCP 头窗口只有 16 位（64KB），高带宽高延迟链路要用 wscale 放大到 1GB 级。', focus: ['min'] },
    { title: '调优与观测', text: '长肥管道（高 RTT）吞吐受窗口限制，可调大缓冲；ss -i 看 rwnd/cwnd 与窗口缩放是否生效。', focus: ['rwnd', 'cwnd'] },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: '流量控制', ids: ['rwnd'] },
    { color: '#bf4327', dot: true, label: '拥塞控制', ids: ['cwnd'] },
    { color: '#2f5b8f', dot: true, label: '实际窗口', ids: ['min'] },
  ],
};


/* Redis 主从同步 */
const replsync = {
  title: '全量 RDB + 增量 backlog',
  nodes: [
    N('m', 'Master', -5.0, 1.6, 'repl_backlog', { w: 2.4, h: 0.8, fill: 'yellow' }),
    N('r', 'Replica', -2.2, 1.6, 'psync', { w: 2.0, h: 0.8 }),
    N('full', '全量同步', 0.6, 2.4, 'bgsave + RDB', { w: 2.4, h: 0.75, fill: 'blue' }),
    N('incr', '增量同步', 0.6, 0.8, 'offset + backlog', { w: 2.6, h: 0.75, fill: 'green' }),
    N('load', '加载 RDB', 3.2, 2.4, '清空旧数据', { w: 2.2, h: 0.75 }),
    N('run', '继续复制', 3.2, 0.8, '命令传播', { w: 2.2, h: 0.75 }),
  ],
  edges: [E('m', 'r'), E('r', 'full'), E('r', 'incr'), E('full', 'load'), E('incr', 'run')],
  steps: [
    { title: 'psync', text: '从库带上 master runid 与 offset 请求同步；主库判断 offset 是否还在 repl_backlog 里，决定全量还是增量。', focus: ['r'] },
    { title: '全量同步', text: 'offset 已不在 backlog：主库 bgsave 生成 RDB 发给从库，期间的写命令先缓存在复制缓冲区，等 RDB 传完再补发。', focus: ['full', 'load'], states: { full: { fill: 'blue', textColor: '#fff' } } },
    { title: '增量同步', text: 'offset 还在 backlog：只把差异命令发过去，代价远小于全量，所以 repl-backlog-size 要按写入量与断连时长估。', focus: ['incr'], states: { incr: { fill: 'green', textColor: '#fff' } } },
    { title: '加载 RDB', text: '从库先清空旧数据再加载 RDB，期间对外默认返回旧数据或报错（replica-serve-stale-data），切换前要预热。', focus: ['load'] },
    { title: '命令传播', text: '之后主库持续把写命令异步发给从库，主从延迟就是这条链路 + 从库执行耗时；用 offset 差与 INFO replication 的 lag 监控。', focus: ['run'] },
    { title: '级联与延迟治理', text: '从库太多用级联复制分摊主库带宽；延迟大时检查大 key、慢命令与网络，读多写少场景可让从库分担读。', focus: ['m', 'r'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '主库', ids: ['m'] },
    { color: '#2f5b8f', dot: true, label: '全量', ids: ['full'] },
    { color: '#3d7a52', dot: true, label: '增量', ids: ['incr'] },
  ],
};

/* 双亲委派 */
const parentdelegate = {
  title: 'loadClass：先缓存，再向上委派，最后自己找',
  nodes: [
    N('app','AppClassLoader',-5.4,2.6,'classpath',{w:3.0,h:0.8}),
    N('platform','PlatformClassLoader',-5.4,1.2,'平台模块',{w:3.0,h:0.8}),
    N('boot','BootstrapClassLoader',-5.4,-0.2,'java.base',{w:3.2,h:0.8,fill:'yellow'}),
    N('cache','findLoadedClass',-1.6,2.6,'已加载缓存',{w:2.8,h:0.8,fill:'green'}),
    N('find','findClass',-1.6,1.2,'按名字找 .class',{w:2.4,h:0.8,fill:'blue'}),
    N('define','defineClass',-1.6,-0.2,'字节码 → Class',{w:2.4,h:0.8,fill:'blue'}),
    N('cls','java.lang.String',2.6,2.6,'只由 Bootstrap',{w:3.0,h:0.8,fill:'green'}),
    N('id','类身份',2.6,1.2,'加载器 + 全限定名',{w:2.8,h:0.8}),
    N('broke','打破委派',5.4,1.2,'Tomcat / TCCL / OSGi',{w:2.8,h:0.8,fill:'red'}),
  ],
  edges:[E('app','platform',{label:'委派'}),E('platform','boot',{label:'委派'}),E('app','cache',{label:'loadClass'}),E('cache','find',{dashed:true,label:'未命中'}),E('find','define'),E('boot','cls',{label:'找到'}),E('define','id',{dashed:true})],
  steps:[
    {title:'先纠正名字', text:'「双亲」是误译，实际是父委派：每个 ClassLoader 持有一个 parent 引用，是组合不是继承；parent 为 null 表示 Bootstrap。', focus:['app','platform','boot']},
    {title:'查缓存', text:'loadClass 第一步 findLoadedClass：这个加载器加载过就直接返回，避免重复加载和重复 define。', focus:['cache'],states:{cache:{fill:'green',textColor:'#fff'}}},
    {title:'向上委派', text:'缓存没有就 parent.loadClass，一路 App → Platform → Bootstrap；父加载器先试，自己不动手。', focus:['app','platform','boot']},
    {title:'顶层尝试', text:'Bootstrap 查 java.base/核心类库，找到就返回；找不到返回 null（不是抛异常），把机会交回子加载器。', focus:['boot','cls']},
    {title:'回退 findClass', text:'父加载失败才回退：Platform/App 调 findClass，在平台模块或 classpath 里按全限定名找 .class 文件。', focus:['find'],states:{find:{fill:'blue',textColor:'#fff'}}},
    {title:'defineClass', text:'读到字节码后 defineClass 生成 Class 对象放进元空间，再 resolveClass 链接；同一个类名只能 define 一次，重复会 LinkageError。', focus:['define']},
    {title:'核心类保护', text:'java.lang.String 只由 Bootstrap 加载；自定义加载器写同名类也轮不到，JVM 以「加载器 + 全限定名」判定类身份。', focus:['cls','id']},
    {title:'类身份', text:'同一个类被两个加载器加载就是两个 Class，instanceof 和强转都会失败；热部署泄漏常是旧加载器没释放。', focus:['id']},
    {title:'打破委派', text:'重写 loadClass（Tomcat 先本地后父）、SPI 用线程上下文加载器、OSGi 网状委派；findClass 只改查找位置，不改顺序。', focus:['broke']},
    {title:'排查', text:'-verbose:class 看类从哪来，jmap -clstats 看加载器数量；类冲突先怀疑两个加载器各加载了一份。', focus:['cache','broke']},
  ],
  legend:[
    { color: '#f0cf68', dot: true, label: 'Bootstrap', ids: ['boot'] },
    { color: '#2f5b8f', dot: true, label: '委派链', ids: ['app', 'platform'] },
    { color: '#3d7a52', dot: true, label: '缓存/核心类', ids: ['cache', 'cls'] },
    { color: '#bf4327', dot: true, label: '打破委派', ids: ['broke'] },
  ],
};

/* 覆盖索引 */
const coveridx = {
  title: '查询列都在索引里，就不回表',
  nodes: [
    N('q', 'SELECT a,b', -5.0, 1.6, 'WHERE a=?', { w: 2.4, h: 0.8 }),
    N('idx', '索引 (a,b)', -2.4, 1.6, '叶子含主键', { w: 2.4, h: 0.8, fill: 'yellow' }),
    N('hit', '命中', 0.4, 2.4, '直接返回', { w: 2.0, h: 0.75, fill: 'green' }),
    N('back', '回表', 0.4, 0.8, '取 c 列', { w: 1.8, h: 0.75, fill: 'red' }),
    N('heap', '聚簇索引', 3.2, 0.8, '随机 IO', { w: 2.2, h: 0.75 }),
    N('slow', '变慢', 5.2, 0.8, '行多时明显', { w: 1.8, h: 0.75 }),
  ],
  edges: [E('q', 'idx'), E('idx', 'hit'), E('idx', 'back'), E('back', 'heap'), E('heap', 'slow')],
  steps: [
    { title: '覆盖索引', text: '查询列全部在索引里（a、b），存储引擎直接返回，Extra 显示 Using index，不需要回表。', focus: ['idx', 'hit'], states: { hit: { fill: 'green', textColor: '#fff' } } },
    { title: '需要 c 列', text: 'select 或 where 出现索引外的 c，就要拿主键回聚簇索引再查一次，随机 IO 放大。', focus: ['back', 'heap'], states: { back: { fill: 'red', textColor: '#fff' } } },
    { title: '代价', text: '索引越宽，写入维护与内存占用越大；覆盖索引是拿写性能换读性能。', focus: ['slow'] },
    { title: '怎么设计', text: '把高频查询列加入联合索引，列顺序按「等值 → 范围 → 排序」；只查需要的列，别用 select *。', focus: ['idx'] },
    { title: '失效场景', text: 'select *、列上做函数或运算、隐式类型转换，都会让覆盖失效。', focus: ['back'] },
    { title: '怎么验证', text: 'explain 看 Extra 是否有 Using index，配合 handler_read_* 与慢日志确认 IO 是否真的下降。', focus: ['idx'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '索引', ids: ['idx'] },
    { color: '#3d7a52', dot: true, label: '覆盖', ids: ['hit'] },
    { color: '#bf4327', dot: true, label: '回表', ids: ['back', 'heap'] },
  ],
};

/* HTTPS 握手 */
const tls = {
  title: 'ClientHello → 证书 → 密钥 → Finished',
  nodes: [
    N('c', 'ClientHello', -5.0, 1.6, '随机数/套件', { w: 2.6, h: 0.8 }),
    N('s', 'ServerHello', -2.4, 1.6, '选定套件/证书', { w: 2.6, h: 0.8, fill: 'yellow' }),
    N('cert', '证书校验', 0.4, 1.6, 'CA 链/域名', { w: 2.2, h: 0.75, fill: 'blue' }),
    N('key', '密钥交换', 3.0, 1.6, 'ECDHE', { w: 2.0, h: 0.75, fill: 'green' }),
    N('fin', 'Finished', 5.2, 1.6, '对称加密通信', { w: 2.2, h: 0.75 }),
  ],
  edges: [E('c', 's'), E('s', 'cert'), E('cert', 'key'), E('key', 'fin')],
  steps: [
    { title: 'ClientHello', text: '客户端发支持的版本、密码套件、随机数、SNI（域名）与密钥共享；SNI 让一个 IP 托管多个 HTTPS 站点。', focus: ['c'] },
    { title: 'ServerHello + 证书', text: '服务端选套件、回随机数，并出示证书链；客户端校验证书链、有效期、域名与吊销状态。', focus: ['s', 'cert'], states: { cert: { fill: 'blue', textColor: '#fff' } } },
    { title: '密钥交换', text: 'TLS 1.3 用 ECDHE 一次往返完成密钥协商，具备前向安全：私钥泄露也解不开历史流量。', focus: ['key'], states: { key: { fill: 'green', textColor: '#fff' } } },
    { title: 'Finished', text: '双方用握手密钥校验握手完整性，之后切到会话密钥加密应用数据。', focus: ['fin'] },
    { title: 'TLS 1.3 vs 1.2', text: '1.3 把握手压到 1-RTT（会话复用可 0-RTT），砍掉 RSA 密钥交换与不安全套件；0-RTT 有重放风险，只适合幂等请求。', focus: ['c', 'key'] },
    { title: '线上问题', text: '证书过期/链不全导致握手失败，看 openssl s_client -connect；套件不匹配看两端支持的 cipher 列表。', focus: ['cert'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '协商', ids: ['s'] },
    { color: '#2f5b8f', dot: true, label: '证书', ids: ['cert'] },
    { color: '#3d7a52', dot: true, label: '密钥', ids: ['key'] },
  ],
};


/* Go GMP */
const gmp = {
  title: 'G 绑定 P，P 挂在 M 上跑',
  nodes: [
    N('g1','G1',-4.6,2.4,'协程',{w:1.4,h:0.7,fill:'yellow'}),
    N('g2','G2',-3.0,2.4,'协程',{w:1.4,h:0.7,fill:'yellow'}),
    N('gq','本地队列',-1.2,2.4,'runq',{w:2.0,h:0.75}),
    N('p','P',1.2,2.4,'GOMAXPROCS',{w:2.0,h:0.8,fill:'blue'}),
    N('m','M',3.6,2.4,'OS 线程',{w:1.8,h:0.8,fill:'green'}),
    N('sched','调度器',1.2,0.8,'work stealing',{w:2.6,h:0.8}),
  ],
  edges: [E('g1','gq'),E('g2','gq'),E('gq','p'),E('p','m'),E('p','sched',{dashed:true})],
  steps:[
    {title:'G 与 P', text:'每个 G 是协程，绑定到某个 P 的本地队列（容量 256）；P 是调度上下文，不直接执行代码。', focus:['g1','g2','p']},
    {title:'P 与 M', text:'M 是 OS 线程，必须绑定 P 才能执行 G；P 的数量由 GOMAXPROCS 决定，默认等于核数。', focus:['p','m']},
    {title:'work stealing', text:'P 的本地队列空了，先从全局队列拿，再随机偷别的 P 的一半，最后才 park。', focus:['sched']},
    {title:'全局队列', text:'本地/全局按 1/61 比例轮转，避免全局锁竞争，也防止本地队列饿死全局任务。', focus:['sched']},
    {title:'阻塞处理', text:'G 进入系统调用阻塞时，M 与 P 解绑，P 被其他 M 接管继续跑别的 G；网络 IO 由 netpoller 接管，不占线程。', focus:['m']},
    {title:'为什么需要 P', text:'P 持有运行上下文与本地队列，把全局锁拆成局部操作；M 可以远多于核数，但并行度受 P 限制。', focus:['p','m']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'协程',ids:['g1','g2']},{color:'#2f5b8f',dot:true,label:'P',ids:['p']},{color:'#3d7a52',dot:true,label:'M',ids:['m']}],
};
/* STAR */
const star = {
  title: 'Situation → Task → Action → Result',
  nodes: [
    N('s','S 背景',-4.8,2.2,'项目/规模',{w:2.0,h:0.75,fill:'yellow'}),
    N('t','T 目标',-2.6,2.2,'要解决什么',{w:2.0,h:0.75}),
    N('a','A 动作',-0.4,2.2,'你做了什么',{w:2.0,h:0.75,fill:'blue'}),
    N('r','R 结果',1.8,2.2,'量化结果',{w:2.0,h:0.75,fill:'green'}),
    N('re','复盘',4.0,2.2,'如果重来',{w:1.8,h:0.75}),
    N('q','追问',1.8,0.8,'为什么/困难/验证',{w:2.6,h:0.8}),
  ],
  edges:[E('s','t'),E('t','a'),E('a','r'),E('r','re'),E('a','q',{dashed:true})],
  steps:[
    {title:'背景与目标', text:'一句话说清业务与规模（用户量/数据量），让面试官知道难度在哪。', focus:['s','t']},
    {title:'你的动作', text:'讲你亲手做的决策与实现，不是团队流水账；说清为什么这么选。', focus:['a']},
    {title:'结果', text:'数字优先：QPS、P99、成本、故障率；没有数字就说验证方式。', focus:['r']},
    {title:'复盘与追问', text:'准备为什么/困难/验证；提前想好三层追问。', focus:['re','q']},
    {title:'量化口径', text:'前后对比要同口径、同压测条件；避免用「感觉快了」描述。', focus:['r']},
    {title:'常见扣分', text:'团队成果全揽、只讲成功、数字造假、讲不清自己的贡献。', focus:['a']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'背景',ids:['s']},{color:'#2f5b8f',dot:true,label:'动作',ids:['a']},{color:'#3d7a52',dot:true,label:'结果',ids:['r']}],
};
/* RAG */
const rag = {
  title: '切块 → 检索 → 重排 → 生成',
  nodes: [
    N('doc','文档',-5.0,1.6,'PDF/网页',{w:1.8,h:0.75}),
    N('chunk','切块',-2.8,1.6,'300-800 token',{w:2.2,h:0.75,fill:'yellow'}),
    N('emb','向量化',-0.4,1.6,'embedding',{w:2.0,h:0.75}),
    N('db','向量库',2.0,2.4,'HNSW',{w:1.8,h:0.75,fill:'blue'}),
    N('search','检索+重排',2.0,0.8,'top-k',{w:2.2,h:0.75,fill:'green'}),
    N('llm','生成',4.6,1.6,'带引用',{w:1.8,h:0.75}),
  ],
  edges:[E('doc','chunk'),E('chunk','emb'),E('emb','db'),E('db','search',{dashed:true}),E('search','llm')],
  steps:[
    {title:'切块', text:'按语义/标题切，块大小 300–800 token、重叠 10–20%；表格与代码单独处理，块太大噪声多、太小丢上下文。', focus:['chunk']},
    {title:'向量化入库', text:'embedding 模型把块转成向量并归一化，连元数据（来源/时间/权限）一起写入向量库；检索用余弦相似度，归一化后等价于点积。', focus:['emb','db']},
    {title:'检索', text:'向量 + BM25 混合召回 top-k；纯向量对专有名词、编号不敏感，混合更稳。', focus:['search']},
    {title:'重排', text:'cross-encoder rerank 精排，只留 3–5 条；这是性价比最高的一步。', focus:['search']},
    {title:'生成', text:'拼上下文并要求引用；检索不到就拒答，别让模型自由发挥。', focus:['llm']},
    {title:'评估与迭代', text:'先量 Recall@k（召回不到换生成模型没用），再看忠实度与引用准确率；用黄金集回归。', focus:['search','llm']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'切块',ids:['chunk']},{color:'#2f5b8f',dot:true,label:'向量库',ids:['db']},{color:'#3d7a52',dot:true,label:'检索',ids:['search']}],
};
/* MVC 请求链路 */
const reqflow = {
  title: 'Tomcat → DispatcherServlet → Handler',
  nodes: [
    N('tomcat','Tomcat',-5.0,1.6,'Connector',{w:2.0,h:0.8}),
    N('ds','DispatcherServlet',-2.4,1.6,'前端控制器',{w:2.8,h:0.8,fill:'yellow'}),
    N('hm','HandlerMapping',0.4,2.4,'找 handler',{w:2.4,h:0.75,fill:'blue'}),
    N('ha','HandlerAdapter',0.4,0.8,'执行+参数',{w:2.4,h:0.75,fill:'blue'}),
    N('ctrl','Controller',3.2,1.6,'业务',{w:1.8,h:0.75,fill:'green'}),
    N('conv','返回值处理',5.2,1.6,'JSON/视图',{w:2.4,h:0.75}),
  ],
  edges:[E('tomcat','ds'),E('ds','hm'),E('ds','ha'),E('ha','ctrl'),E('ctrl','conv')],
  steps:[
    {title:'容器接请求', text:'Connector 解析 HTTP 报文（NIO 线程模型），封装成 Request/Response 交给 DispatcherServlet。', focus:['tomcat']},
    {title:'找 handler', text:'HandlerMapping 按 URL 匹配出 HandlerExecutionChain，里面含 handler 与拦截器列表。', focus:['hm']},
    {title:'执行', text:'HandlerAdapter 解析参数（ArgumentResolver）、做校验，再反射调用 Controller 方法。', focus:['ha','ctrl']},
    {title:'返回', text:'返回值经 HandlerMethodReturnValueHandler 处理：@ResponseBody 走 HttpMessageConverter 写 JSON，否则交给 ViewResolver。', focus:['conv']},
    {title:'拦截器时机', text:'preHandle 在参数绑定前（能拿到 handler 但拿不到 @RequestBody），postHandle 在渲染前，afterCompletion 在 preHandle 放行后必执行。', focus:['hm','conv']},
    {title:'异常处理', text:'HandlerExceptionResolver 统一处理异常，@ControllerAdvice 就是它的实现；异常不会再去渲染正常视图。', focus:['conv']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'前端控制器',ids:['ds']},{color:'#2f5b8f',dot:true,label:'映射/适配',ids:['hm','ha']},{color:'#3d7a52',dot:true,label:'业务',ids:['ctrl']}],
};
/* RabbitMQ 路由 */
const routing = {
  title: 'Exchange 决定消息去哪',
  nodes: [
    N('p','Producer',-5.0,1.6,'routingKey',{w:2.0,h:0.8}),
    N('ex','Exchange',-2.4,1.6,'direct/topic/fanout',{w:3.0,h:0.85,fill:'yellow'}),
    N('q1','Queue 1',0.8,2.4,'order.*',{w:2.0,h:0.75,fill:'green'}),
    N('q2','Queue 2',0.8,0.8,'#.error',{w:2.0,h:0.75}),
    N('c1','Consumer 1',3.2,2.4,'',{w:2.0,h:0.75}),
    N('dlx','DLX',3.2,0.8,'死信',{w:1.8,h:0.75,fill:'red'}),
  ],
  edges:[E('p','ex'),E('ex','q1'),E('ex','q2'),E('q1','c1'),E('q2','dlx',{dashed:true})],
  steps:[
    {title:'发到 Exchange', text:'生产者把消息发到 Exchange 并带 routingKey，不直接发队列。', focus:['p','ex']},
    {title:'绑定匹配', text:'按 Exchange 类型与 binding 路由：direct 精确、topic 通配、fanout 广播、headers 按头。', focus:['q1','q2']},
    {title:'消费', text:'消费者从队列取消息并 ack；同一队列的消息是竞争消费。', focus:['c1']},
    {title:'死信', text:'拒绝/过期/超长进 DLX，用于重试与补偿。', focus:['dlx']},
    {title:'可靠投递', text:'publisher confirm + mandatory + 持久化 + 手动 ack，四件套才不丢。', focus:['ex','q1']},
    {title:'顺序', text:'单队列单消费者才有顺序；多消费者会竞争，需要按 key 路由到不同队列。', focus:['q1','c1']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'Exchange',ids:['ex']},{color:'#3d7a52',dot:true,label:'队列',ids:['q1','q2']},{color:'#bf4327',dot:true,label:'死信',ids:['dlx']}],
};
/* 双指针 */
const twoptr = {
  title: '左右指针 / 快慢指针',
  nodes: [
    N('arr','数组',-4.8,1.6,'有序',{w:2.0,h:0.8,fill:'yellow'}),
    N('l','left',-2.6,2.4,'',{w:1.4,h:0.7}),
    N('r','right',-2.6,0.8,'',{w:1.4,h:0.7}),
    N('sum','sum 判断',0.4,1.6,'大了右移/小了左移',{w:2.8,h:0.8,fill:'blue'}),
    N('fast','快慢指针',3.2,2.4,'环/中点',{w:2.0,h:0.75}),
    N('win','滑动窗口',3.2,0.8,'最长/最短',{w:2.0,h:0.75,fill:'green'}),
  ],
  edges:[E('arr','l'),E('arr','r'),E('l','sum'),E('r','sum'),E('arr','fast',{dashed:true}),E('arr','win',{dashed:true})],
  steps:[
    {title:'左右指针', text:'有序数组求和、二分边界：一个从头、一个从尾，向中间收敛。', focus:['l','r','sum']},
    {title:'移动规则', text:'sum 大于目标就右指针左移，小于就左指针右移；相等即答案，O(n) 一趟。', focus:['sum']},
    {title:'快慢指针', text:'判环（相遇）、找中点（快走两步）、找环入口（相遇后从头再走）。', focus:['fast']},
    {title:'滑动窗口', text:'维护区间与计数，右指针扩张、左指针收缩；适合「最长/最短满足条件的子数组」。', focus:['win']},
    {title:'三指针', text:'荷兰国旗三路划分、合并两个有序数组（从后往前填，避免覆盖）。', focus:['l','r']},
    {title:'边界', text:'空数组、单元素、全相同元素；先把循环条件与移动规则写对，再想优化。', focus:['l','r','fast']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'数组',ids:['arr']},{color:'#2f5b8f',dot:true,label:'双指针',ids:['l','r']},{color:'#3d7a52',dot:true,label:'窗口',ids:['win']}],
};

/* 大数据批流 */
const lake = {
  title: '批 + 流 + 湖，三条链路',
  nodes: [
    N('src','数据源',-5.0,1.6,'业务库/日志',{w:2.2,h:0.8}),
    N('batch','批处理',-2.6,2.4,'Spark/Hive',{w:2.2,h:0.8,fill:'yellow'}),
    N('stream','流处理',-2.6,0.8,'Flink',{w:2.0,h:0.8,fill:'blue'}),
    N('lake','数据湖',0.6,1.6,'原始/schema-on-read',{w:3.0,h:0.8,fill:'green'}),
    N('dw','数仓',3.4,1.6,'分层建模',{w:2.0,h:0.8}),
    N('bi','报表/特征',5.4,1.6,'下游',{w:2.0,h:0.8}),
  ],
  edges:[E('src','batch'),E('src','stream'),E('batch','lake'),E('stream','lake'),E('lake','dw'),E('dw','bi')],
  steps:[
    {title:'采集', text:'业务库 CDC（binlog）+ 日志/埋点；CDC 是准实时入湖的主要来源。', focus:['src']},
    {title:'批/流', text:'批处理补历史与重算，流处理做实时；Lambda 两套口径，Kappa 只留流。', focus:['batch','stream']},
    {title:'入湖', text:'原始数据先入湖（S3/HDFS），schema-on-read，保留原始格式便于回溯。', focus:['lake'],states:{lake:{fill:'green',textColor:'#fff'}}},
    {title:'建模出仓', text:'分层 ODS→DWD→DWS→ADS，维度建模；湖上做增量物化视图。', focus:['model']},
    {title:'一致性', text:'批流口径要统一（同一份 SQL/同一套指标定义），否则报表对不上。', focus:['batch','stream']},
    {title:'成本', text:'冷热分层、压缩与生命周期；小文件合并，避免对象存储请求费爆炸。', focus:['lake']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'批',ids:['batch']},{color:'#2f5b8f',dot:true,label:'流',ids:['stream']},{color:'#3d7a52',dot:true,label:'湖',ids:['lake']}],
};
/* ES 倒排 */
const invert = {
  title: '词 → 文档列表',
  nodes: [
    N('doc','文档',-5.0,1.6,'“Java 面试”',{w:2.2,h:0.8}),
    N('ana','分词',-2.6,1.6,'ik/standard',{w:2.2,h:0.8,fill:'yellow'}),
    N('dict','词典',0.2,2.4,'term',{w:2.0,h:0.75,fill:'blue'}),
    N('post','posting list',0.2,0.8,'docId 列表',{w:2.4,h:0.75,fill:'green'}),
    N('q','查询',3.0,1.6,'term 查找',{w:2.0,h:0.8}),
    N('rank','打分',5.2,1.6,'BM25',{w:1.8,h:0.8}),
  ],
  edges:[E('doc','ana'),E('ana','dict'),E('ana','post'),E('dict','q'),E('post','q'),E('q','rank')],
  steps:[
    {title:'分词', text:'文本经 analyzer 切成 term（分词、小写、去停用词），中文要选对分词器。', focus:['ana']},
    {title:'建倒排', text:'term → posting list（文档 ID + 词频 + 位置），字典用 FST 压缩。', focus:['dict','post']},
    {title:'查询', text:'按 term 找 posting list，做交/并/差；短语查询用位置信息。', focus:['q']},
    {title:'打分', text:'BM25 按词频、逆文档频率与字段长度打分排序；可加 boost。', focus:['rank']},
    {title:'更新与删除', text:'ES 是段式存储：删除是标记，合并时才物理清理；频繁更新会堆删除标记。', focus:['post']},
    {title:'与 B+ 树对比', text:'倒排适合全文检索，B+ 树适合范围与等值；ES 不擅长事务与 join。', focus:['q']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'分词',ids:['ana']},{color:'#2f5b8f',dot:true,label:'词典',ids:['dict']},{color:'#3d7a52',dot:true,label:'倒排表',ids:['post']}],
};

/* 二分边界 */
const binary = {
  title: '左闭右开，找第一个 >= target',
  nodes: [
    N('arr','有序数组',-5.0,1.6,'[1,3,5,7]',{w:2.4,h:0.8,fill:'yellow'}),
    N('l','left',-2.8,2.4,'',{w:1.4,h:0.7}),
    N('r','right',-2.8,0.8,'',{w:1.4,h:0.7}),
    N('mid','mid',0.2,1.6,'l+(r-l)/2',{w:2.0,h:0.75,fill:'blue'}),
    N('cmp','比较',2.6,2.4,'nums[mid] < target',{w:2.8,h:0.75}),
    N('move','移动',2.6,0.8,'l=mid+1 / r=mid',{w:2.6,h:0.75,fill:'green'}),
  ],
  edges:[E('arr','l'),E('arr','r'),E('l','mid'),E('r','mid'),E('mid','cmp'),E('cmp','move')],
  steps:[
    {title:'区间定义', text:'统一左闭右开 [l, r)，循环条件 l < r，r 的初值是 n（不是 n-1）；区间定义统一，边界才不会错。', focus:['l','r']},
    {title:'取中', text:'mid = l + (r - l) / 2 防溢出；向下取整保证 mid 落在 [l, r) 内、不会死循环。', focus:['mid']},
    {title:'收缩', text:'找第一个 ≥ target：mid 满足就 r = mid，否则 l = mid + 1；找最后一个 ≤ 则反过来。', focus:['cmp','move']},
    {title:'返回', text:'循环结束 l 就是第一个 ≥ target 的位置；l == n 说明全都小于 target，要单独判断。', focus:['l']},
    {title:'二分的两种写法', text:'「找边界」用上面的模板；「找存在」可以提前 return，但边界题不要混用两套写法。', focus:['l','r']},
    {title:'二分答案', text:'答案单调时对答案二分：check(mid) 为真就收缩一侧；注意 check 的复杂度会乘上 log。', focus:['mid']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'数组',ids:['arr']},{color:'#2f5b8f',dot:true,label:'mid',ids:['mid']},{color:'#3d7a52',dot:true,label:'收缩',ids:['move']}],
};
/* 回溯 */
const backtrack = {
  title: '选择 → 递归 → 撤销',
  nodes: [
    N('root','根',-5.0,1.6,'空集',{w:1.6,h:0.75}),
    N('a','选 1',-2.8,2.4,'',{w:1.6,h:0.7,fill:'yellow'}),
    N('b','选 2',-2.8,0.8,'',{w:1.6,h:0.7,fill:'yellow'}),
    N('aa','[1,2]',-0.4,2.4,'',{w:1.8,h:0.7,fill:'green'}),
    N('ab','[1,3]',-0.4,0.8,'',{w:1.8,h:0.7}),
    N('prune','剪枝',2.6,1.6,'排序去重/界限',{w:2.6,h:0.8,fill:'blue'}),
  ],
  edges:[E('root','a'),E('root','b'),E('a','aa'),E('a','ab'),E('a','prune',{dashed:true})],
  steps:[
    {title:'选择', text:'从候选里选一个加入路径，记录选择（used 数组/路径栈）。', focus:['a','b']},
    {title:'递归', text:'进入下一层继续选，直到满足终止条件收集答案。', focus:['aa','ab']},
    {title:'撤销', text:'返回后把选择移除，尝试别的分支；漏撤销是回溯最常见的 bug。', focus:['root']},
    {title:'剪枝', text:'排序后跳过同层重复、越界/超限提前返回，能显著减少搜索。', focus:['prune']},
    {title:'去重', text:'组合用 start 控制顺序，排列用 used；同层去重要先排序。', focus:['prune']},
    {title:'复杂度', text:'指数级 O(2^n)/O(n!)，先剪枝再谈优化；能 DP 就别回溯。', focus:['root']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'分支',ids:['a','b']},{color:'#3d7a52',dot:true,label:'结果',ids:['aa']},{color:'#2f5b8f',dot:true,label:'剪枝',ids:['prune']}],
};
/* 并查集 */
const unionfind = {
  title: '合并 + 路径压缩',
  nodes: [
    N('p1','1',-5.0,2.4,'parent[1]=2',{w:1.4,h:0.7}),
    N('p2','2',-3.4,2.4,'parent[2]=2',{w:1.4,h:0.7,fill:'yellow'}),
    N('p3','3',-5.0,0.8,'parent[3]=4',{w:1.4,h:0.7}),
    N('p4','4',-3.4,0.8,'parent[4]=4',{w:1.4,h:0.7,fill:'yellow'}),
    N('u','union(2,4)',-0.8,1.6,'合并根',{w:2.4,h:0.8,fill:'blue'}),
    N('c','find + 压缩',2.4,1.6,'路径变短',{w:2.6,h:0.8,fill:'green'}),
  ],
  edges:[E('p1','p2'),E('p3','p4'),E('p2','u'),E('p4','u'),E('u','c')],
  steps:[
    {title:'初始化', text:'每个元素自成一棵树，parent[i] = i；用一个数组就能表示整个森林。', focus:['p1','p3']},
    {title:'合并', text:'找到两个根，把其中一个挂到另一个下面；按秩（rank）或大小合并，避免树退化成链。', focus:['u']},
    {title:'查找', text:'沿 parent 一直走到根，顺手把路径上的节点直接挂到根上（路径压缩），下次更快。', focus:['c']},
    {title:'复杂度', text:'路径压缩 + 按秩合并后近似 O(α(n))，α 是反阿克曼函数，实际可视为常数。', focus:['c']},
    {title:'应用', text:'连通性判断、Kruskal 最小生成树、朋友圈/账户合并、冗余连接；本质是「动态维护集合」。', focus:['p2','p4']},
    {title:'维护计数', text:'union 成功时把连通分量计数减一，失败说明已连通（可用于判环）；别每次重新统计。', focus:['u','c']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'根',ids:['p2','p4']},{color:'#2f5b8f',dot:true,label:'合并',ids:['u']},{color:'#3d7a52',dot:true,label:'压缩',ids:['c']}],
};
/* 单调栈 */
const monostack = {
  title: '下一个更大元素：栈里存下标',
  nodes: [
    N('arr','[2,1,2,4,3]',-5.0,1.6,'',{w:2.8,h:0.8,fill:'yellow'}),
    N('st','栈',-2.4,1.6,'单调递减',{w:2.0,h:0.8,fill:'blue'}),
    N('cmp','比较',0.4,1.6,'当前 > 栈顶',{w:2.2,h:0.75}),
    N('pop','弹出',2.8,2.4,'记录答案',{w:2.0,h:0.75,fill:'green'}),
    N('push','入栈',2.8,0.8,'继续',{w:1.8,h:0.75}),
  ],
  edges:[E('arr','st'),E('st','cmp'),E('cmp','pop'),E('cmp','push')],
  steps:[
    {title:'入栈', text:'栈里存下标而不是值，保持栈内对应值单调；下标方便算宽度。', focus:['st','push']},
    {title:'比较', text:'找「下一个更大」时，当前元素 > 栈顶对应值就破坏单调，准备弹出。', focus:['cmp']},
    {title:'弹出', text:'弹出并结算答案：宽度 = 当前位置 - 新栈顶 - 1；每个元素只进出一次。', focus:['pop'],states:{pop:{fill:'green',textColor:'#fff'}}},
    {title:'应用', text:'下一个更大元素、柱状图最大矩形、接雨水、每日温度，都是同一个模板。', focus:['arr']},
    {title:'复杂度与细节', text:'整体 O(n)；数组末尾加哨兵（高度 0）可以省掉收尾的清栈逻辑。', focus:['st']},
    {title:'变体', text:'求窗口最大值用单调队列（双端），队头过期就出队；别把栈和队列混用。', focus:['cmp','pop']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'数组',ids:['arr']},{color:'#2f5b8f',dot:true,label:'栈',ids:['st']},{color:'#3d7a52',dot:true,label:'弹出',ids:['pop']}],
};
/* 秒杀漏斗 */
const seckill = {
  title: '页面 → 网关 → Redis → MQ → DB',
  nodes: [
    N('ui','前端',-5.0,1.6,'按钮置灰/答题',{w:2.4,h:0.8}),
    N('gw','网关',-2.4,1.6,'限流/黑名单',{w:2.2,h:0.8,fill:'yellow'}),
    N('redis','Redis',0.4,1.6,'预扣库存 Lua',{w:2.4,h:0.8,fill:'blue'}),
    N('mq','MQ',2.8,1.6,'异步下单',{w:1.8,h:0.8,fill:'green'}),
    N('db','DB',5.0,1.6,'扣减/订单',{w:1.8,h:0.8}),
    N('fail','失败',2.8,0.2,'售罄/限流',{w:1.8,h:0.75,fill:'red'}),
  ],
  edges:[E('ui','gw'),E('gw','redis'),E('redis','mq'),E('mq','db'),E('gw','fail',{dashed:true})],
  steps:[
    {title:'前端削峰', text:'按钮置灰、答题、限频，把无效流量挡在门外；前端只是辅助，不能当安全边界。', focus:['ui']},
    {title:'网关限流', text:'按用户/IP 限流与黑名单，挡住脚本与刷单；阈值按库存与下游能力设。', focus:['gw']},
    {title:'Redis 预扣', text:'Lua 脚本原子判断并扣减，防超卖；预扣成功才允许下单。', focus:['redis'],states:{redis:{fill:'blue',textColor:'#fff'}}},
    {title:'异步落库', text:'MQ 削峰，消费端按 DB 能力消费；失败补偿与死信处理要提前设计。', focus:['mq','db']},
    {title:'幂等与对账', text:'一人一单、订单号幂等、定时核对「可售+占用+已售」，防重复扣与漏回补。', focus:['db']},
    {title:'兜底', text:'DB 条件更新/唯一索引做最后一道闸；Redis 挂了也不能超卖。', focus:['redis','db']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'入口',ids:['gw']},{color:'#2f5b8f',dot:true,label:'Redis',ids:['redis']},{color:'#3d7a52',dot:true,label:'异步',ids:['mq']}],
};
/* Feed */
const feed = {
  title: '推模式 vs 拉模式',
  nodes: [
    N('u','用户发布',-5.0,1.6,'',{w:2.0,h:0.8}),
    N('push','推',-2.4,2.4,'写扩散',{w:1.8,h:0.75,fill:'yellow'}),
    N('pull','拉',-2.4,0.8,'读扩散',{w:1.8,h:0.75,fill:'blue'}),
    N('inbox','收件箱',0.6,2.4,'每人一份',{w:2.0,h:0.75}),
    N('outbox','发件箱',0.6,0.8,'关注者拉取',{w:2.0,h:0.75}),
    N('mix','推拉结合',3.4,1.6,'大 V 拉、普通推',{w:2.6,h:0.8,fill:'green'}),
  ],
  edges:[E('u','push'),E('u','pull'),E('push','inbox'),E('pull','outbox'),E('inbox','mix'),E('outbox','mix')],
  steps:[
    {title:'推', text:'发布时写所有粉丝收件箱，读快写慢；粉丝多时写放大严重。', focus:['push','inbox']},
    {title:'拉', text:'读时聚合关注列表，写快读慢；大 V 粉丝多时读放大。', focus:['pull','outbox']},
    {title:'推拉结合', text:'普通用户推模式，大 V 走拉模式，按粉丝数阈值切换。', focus:['mix'],states:{mix:{fill:'green',textColor:'#fff'}}},
    {title:'缓存', text:'收件箱用 Redis ZSet 按时间分页，只缓存最近 N 条。', focus:['inbox']},
    {title:'大 V 判定', text:'阈值 + 动态调整；大 V 发帖后粉丝读时合并，注意延迟与重复。', focus:['mix','pull']},
    {title:'删除与编辑', text:'墓碑/版本号处理删除与编辑，避免缓存回填旧内容。', focus:['inbox']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'推',ids:['push']},{color:'#2f5b8f',dot:true,label:'拉',ids:['pull']},{color:'#3d7a52',dot:true,label:'混合',ids:['mix']}],
};
/* IM */
const im = {
  title: '长连接 + 离线消息 + 多端同步',
  nodes: [
    N('a','用户 A',-5.0,1.6,'发送',{w:1.8,h:0.75}),
    N('gw','接入层',-2.4,1.6,'长连接网关',{w:2.4,h:0.8,fill:'yellow'}),
    N('msg','消息服务',0.4,1.6,'存储/路由',{w:2.4,h:0.8,fill:'blue'}),
    N('b','用户 B',2.8,1.6,'在线推送',{w:1.8,h:0.75}),
    N('off','离线',2.8,0.2,'拉取/推送',{w:1.8,h:0.75,fill:'red'}),
    N('sync','多端同步',0.4,0.2,'已读/漫游',{w:2.2,h:0.75,fill:'green'}),
  ],
  edges:[E('a','gw'),E('gw','msg'),E('msg','b'),E('msg','off'),E('msg','sync')],
  steps:[
    {title:'长连接', text:'网关维护连接与心跳，连接数按在线用户估；断线重连要幂等。', focus:['gw']},
    {title:'消息路由', text:'按接收者找在线连接，找不到就落离线消息。', focus:['msg']},
    {title:'在线推送', text:'在线直接推，离线存库；推失败要重试。', focus:['b','off']},
    {title:'多端同步', text:'已读位点、消息漫游、端间同步；按会话维度维护 seq。', focus:['sync']},
    {title:'可靠性', text:'ack + 重发 + 去重（msgId/seq），客户端按 seq 排序去重。', focus:['msg','sync']},
    {title:'顺序', text:'会话内 seq 递增；跨会话不保证顺序，别过度承诺。', focus:['sync']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'接入',ids:['gw']},{color:'#2f5b8f',dot:true,label:'消息',ids:['msg']},{color:'#3d7a52',dot:true,label:'同步',ids:['sync']}],
};

/* TopK */
const topk = {
  title: '小顶堆维护 K 个，或先分桶',
  nodes: [
    N('s','数据流',-5.0,1.6,'N 条',{w:2.0,h:0.8}),
    N('h','小顶堆',-2.4,2.4,'大小 K',{w:2.0,h:0.8,fill:'yellow'}),
    N('cmp','比较堆顶',-2.4,0.8,'比最小大就替换',{w:2.8,h:0.75}),
    N('out','TopK',0.8,1.6,'结果',{w:1.8,h:0.8,fill:'green'}),
    N('split','hash 分桶',3.2,2.4,'内存不够',{w:2.2,h:0.75,fill:'blue'}),
    N('merge','合并',3.2,0.8,'每桶 TopK',{w:1.8,h:0.75}),
  ],
  edges:[E('s','h'),E('s','cmp'),E('h','out'),E('s','split',{dashed:true}),E('split','merge'),E('merge','out',{dashed:true})],
  steps:[
    {title:'小顶堆', text:'维护 K 个元素的小顶堆，堆顶是当前第 K 大；O(n log k)，只占 K 空间。', focus:['h'],states:{h:{fill:'yellow'}}},
    {title:'替换', text:'新元素比堆顶大就替换并下沉，比堆顶小直接丢弃。', focus:['cmp']},
    {title:'分桶', text:'数据量超过内存时先按 hash 分到多个文件，保证同 key 进同一桶。', focus:['split']},
    {title:'各桶 TopK', text:'每个桶单独求 TopK，再合并求全局 TopK。', focus:['merge','out']},
    {title:'分布式', text:'每个节点算局部 TopK，汇总到协调节点再算一次；注意热点 key 的倾斜。', focus:['merge']},
    {title:'选择', text:'只求一次且能进内存可用快速选择 O(n)；流式/内存受限用堆。', focus:['h','split']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'堆',ids:['h']},{color:'#2f5b8f',dot:true,label:'分桶',ids:['split']},{color:'#3d7a52',dot:true,label:'结果',ids:['out']}],
};
/* 容量估算 */
const capacity = {
  title: 'QPS × 大小 × 保留 → 机器/存储',
  nodes: [
    N('qps','QPS',-5.0,1.6,'峰值',{w:1.8,h:0.8}),
    N('size','单条大小',-3.0,1.6,'KB',{w:2.0,h:0.8}),
    N('keep','保留天数',-1.0,1.6,'',{w:2.0,h:0.8}),
    N('storage','存储',1.4,2.4,'日增 × 副本 × 天数',{w:3.0,h:0.8,fill:'yellow'}),
    N('machine','机器',1.4,0.8,'QPS / 单机能力',{w:2.8,h:0.8,fill:'blue'}),
    N('buffer','余量',4.2,1.6,'30-50%',{w:2.0,h:0.8,fill:'green'}),
  ],
  edges:[E('qps','size'),E('size','keep'),E('qps','machine'),E('size','storage'),E('storage','buffer'),E('machine','buffer')],
  steps:[
    {title:'日增数据', text:'QPS × 单条大小 × 86400 得到日增；注意峰值 QPS 与均值差 2–3 倍。', focus:['qps','size']},
    {title:'存储', text:'日增 × 副本数 × 保留天数；索引、日志、备份另算，通常再加 20–30%。', focus:['storage'],states:{storage:{fill:'yellow'}}},
    {title:'机器', text:'峰值 QPS / 单机压测能力，再按实例冗余与故障域取整；别用理论 QPS 估单机。', focus:['machine']},
    {title:'带宽', text:'峰值 QPS × 平均响应大小 × 8，出口带宽常常先于 CPU 成为瓶颈。', focus:['machine']},
    {title:'留余量', text:'留 30–50% 应对峰值、发布与故障切换；余量太小一次扩容窗口就顶不住。', focus:['buffer']},
    {title:'校验', text:'用压测验证估算（梯度加压找拐点），再用监控看真实水位；估完不测等于没估。', focus:['buffer','machine']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'存储',ids:['storage']},{color:'#2f5b8f',dot:true,label:'机器',ids:['machine']},{color:'#3d7a52',dot:true,label:'余量',ids:['buffer']}],
};
/* Linux 排查 */
const troubleshoot = {
  title: 'CPU / 内存 / 磁盘 / 网络 四条线',
  nodes: [
    N('cpu','CPU',-5.0,2.4,'top -Hp',{w:2.0,h:0.75,fill:'red'}),
    N('mem','内存',-5.0,1.2,'free/jstat',{w:2.0,h:0.75,fill:'yellow'}),
    N('disk','磁盘',-5.0,0.0,'df/du/lsof',{w:2.2,h:0.75,fill:'blue'}),
    N('net','网络',-5.0,-1.2,'ss/tcpdump',{w:2.2,h:0.75,fill:'green'}),
    N('jstack','jstack/arthas',-1.6,1.2,'线程栈',{w:2.6,h:0.8}),
    N('fix','定位到代码',1.6,1.2,'复现/修复',{w:2.0,h:0.8}),
  ],
  edges:[E('cpu','jstack'),E('mem','jstack'),E('disk','fix',{dashed:true}),E('net','fix',{dashed:true}),E('jstack','fix')],
  steps:[
    {title:'先看资源', text:'CPU、内存、磁盘、网络四选一：top/free/df/iostat 快速判断是哪类。', focus:['cpu','mem','disk','net']},
    {title:'缩到进程', text:'top/ps 找出吃资源的 PID，确认是不是目标服务。', focus:['cpu']},
    {title:'缩到线程', text:'top -Hp 找线程 ID，再 jstack 找到对应栈；Java 线程 ID 在 JDK 17 及之前要转十六进制，新版直接用十进制。', focus:['jstack']},
    {title:'定位代码', text:'结合日志、链路与代码，复现问题；别只看监控就下结论。', focus:['fix']},
    {title:'时间点关联', text:'对齐发布、配置变更、流量变化与故障时间，多数故障都有人为变更。', focus:['fix']},
    {title:'复盘', text:'根因 + 监控缺口 + 预案；没有复盘的故障会再来一次。', focus:['fix']},
  ],
  legend:[{color:'#bf4327',dot:true,label:'CPU',ids:['cpu']},{color:'#f0cf68',dot:true,label:'内存',ids:['mem']},{color:'#2f5b8f',dot:true,label:'磁盘',ids:['disk']},{color:'#3d7a52',dot:true,label:'网络',ids:['net']}],
};
/* 认证授权 */
const auth = {
  title: '网关认证，服务鉴权，数据校验',
  nodes: [
    N('c','客户端',-5.0,1.6,'token',{w:1.8,h:0.75}),
    N('gw','网关',-2.6,1.6,'认证',{w:2.0,h:0.8,fill:'yellow'}),
    N('svc','服务',0.2,1.6,'鉴权',{w:2.0,h:0.8,fill:'blue'}),
    N('data','数据',2.8,1.6,'归属校验',{w:2.0,h:0.8,fill:'green'}),
    N('bad','越权',2.8,0.2,'水平/垂直',{w:2.0,h:0.75,fill:'red'}),
    N('log','审计',0.2,0.2,'记录',{w:1.8,h:0.75}),
  ],
  edges:[E('c','gw'),E('gw','svc'),E('svc','data'),E('svc','bad',{dashed:true}),E('svc','log',{dashed:true})],
  steps:[
    {title:'认证', text:'验 token/签名（JWT 验签、Session 查库），得到可信的用户身份；认证失败直接 401，不要继续往下传。', focus:['gw'],states:{gw:{fill:'yellow'}}},
    {title:'鉴权', text:'RBAC/ABAC 判断「这个用户能不能做这个操作」，接口级权限在服务层做，别只靠前端隐藏按钮。', focus:['svc'],states:{svc:{fill:'blue',textColor:'#fff'}}},
    {title:'数据归属', text:'每次查询/修改都带上 owner 条件，防水平越权；不信任前端传来的 userId/资源 ID。', focus:['data']},
    {title:'垂直越权', text:'低权限账号直接调管理接口是常见漏洞：网关/服务都要校验角色，内部接口也要鉴权。', focus:['svc','gw']},
    {title:'审计', text:'敏感操作记录 who/what/when/result/IP，日志不可篡改；出问题能追溯，也是合规要求。', focus:['log']},
    {title:'常见漏点', text:'批量接口只校验第一条、导出接口绕过、MQ 回调不验签、内部服务裸奔；上线前按这几个点自查。', focus:['data','log']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'认证',ids:['gw']},{color:'#2f5b8f',dot:true,label:'鉴权',ids:['svc']},{color:'#3d7a52',dot:true,label:'数据',ids:['data']},{color:'#bf4327',dot:true,label:'越权',ids:['bad']}],
};
/* 熔断 */
const circuit = {
  title: '关闭 → 打开 → 半开',
  nodes: [
    N('closed','关闭',-5.0,1.6,'正常放行',{w:2.0,h:0.8,fill:'green'}),
    N('open','打开',-2.6,1.6,'快速失败',{w:2.0,h:0.8,fill:'red'}),
    N('half','半开',0.0,1.6,'放探针',{w:1.8,h:0.8,fill:'yellow'}),
    N('fail','失败率阈值',-2.6,0.2,'窗口统计',{w:2.6,h:0.75}),
    N('succ','探针成功',0.0,0.2,'恢复',{w:2.0,h:0.75,fill:'blue'}),
    N('stay','继续打开',2.6,1.6,'探针失败',{w:2.0,h:0.75,fill:'red'}),
  ],
  edges:[E('closed','open',{label:'超阈值'}),E('open','half',{label:'等窗口'}),E('half','closed',{dashed:true}),E('half','stay',{dashed:true}),E('fail','open')],
  steps:[
    {title:'关闭', text:'正常放行，统计失败率与慢调用比例（滑动窗口，不是全量累计）。', focus:['closed']},
    {title:'打开', text:'失败率超阈值就快速失败，不再调用下游，避免线程被拖死。', focus:['open'],states:{open:{fill:'red',textColor:'#fff'}}},
    {title:'半开', text:'等冷却窗口后放少量探针请求，试探下游是否恢复。', focus:['half']},
    {title:'恢复或继续', text:'探针成功率达阈值就关闭；失败则继续保持打开并重新计时。', focus:['succ','stay']},
    {title:'阈值怎么定', text:'常见「10s 内失败率 ≥50% 且请求数 ≥20」；阈值太低会频繁误熔断，太高起不到保护作用。', focus:['closed']},
    {title:'配合限流与重试', text:'熔断防雪崩、限流保容量、重试只对幂等请求；三者叠加时注意放大效应（重试 × 并发）。', focus:['open','half']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'关闭',ids:['closed']},{color:'#bf4327',dot:true,label:'打开',ids:['open']},{color:'#f0cf68',dot:true,label:'半开',ids:['half']}],
};
/* 虚拟内存 */
const vmem = {
  title: '虚拟地址 → 页表 → 物理页',
  nodes: [
    N('va','虚拟地址',-5.0,1.6,'进程视角',{w:2.2,h:0.8}),
    N('pt','多级页表',-2.4,1.6,'页号→页框',{w:2.4,h:0.8,fill:'yellow'}),
    N('pa','物理内存',0.4,1.6,'页框',{w:2.2,h:0.8,fill:'green'}),
    N('tlb','TLB',-2.4,0.2,'缓存页表项',{w:2.0,h:0.75,fill:'blue'}),
    N('pf','缺页中断',0.4,0.2,'换入',{w:2.0,h:0.75,fill:'red'}),
    N('swap','Swap',2.8,0.2,'兜底',{w:1.8,h:0.75}),
  ],
  edges:[E('va','pt'),E('pt','pa'),E('pt','tlb',{dashed:true}),E('pa','pf',{dashed:true}),E('pf','swap',{dashed:true})],
  steps:[
    {title:'地址翻译', text:'虚拟地址拆成页号 + 偏移，查页表得物理页框；进程各有一份页表。', focus:['va','pt']},
    {title:'TLB', text:'页表项的缓存，命中就免一次访存；TLB 很小，切换进程要刷新（或加 ASID）。', focus:['tlb']},
    {title:'多级页表', text:'用多级页表省页表空间，代价是 TLB miss 时要多次访存走页表；大页可减少层级与 TLB 压力。', focus:['pt']},
    {title:'缺页', text:'页不在内存触发缺页中断：分配页框、从磁盘换入、更新页表。', focus:['pf'],states:{pf:{fill:'red',textColor:'#fff'}}},
    {title:'Swap', text:'内存不足把冷页换出到磁盘；swap 抖动会让延迟飙升，数据库类服务通常关闭 swap。', focus:['swap']},
    {title:'观测', text:'vmstat 的 si/so、/proc/meminfo 的 pgmajfault；大页用 HugePages 减少 TLB miss。', focus:['tlb','swap']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'页表',ids:['pt']},{color:'#2f5b8f',dot:true,label:'TLB',ids:['tlb']},{color:'#bf4327',dot:true,label:'缺页',ids:['pf']}],
};

/* 排行榜 */
const ranking = {
  title: 'ZSet 按 score 排序，分页用 rank',
  nodes: [
    N('u','用户行为',-5.0,1.6,'点赞/分数',{w:2.2,h:0.8}),
    N('z','ZSet',-2.4,1.6,'score + member',{w:2.4,h:0.8,fill:'yellow'}),
    N('top','TopN',0.4,2.4,'ZREVRANGE',{w:2.2,h:0.75,fill:'green'}),
    N('rank','我的排名',0.4,0.8,'ZREVRANK',{w:2.2,h:0.75,fill:'blue'}),
    N('seg','分段榜',3.0,1.6,'日/周/总',{w:2.0,h:0.75}),
    N('merge','合并',5.0,1.6,'加权',{w:1.8,h:0.75}),
  ],
  edges:[E('u','z'),E('z','top'),E('z','rank'),E('z','seg'),E('seg','merge')],
  steps:[
    {title:'写入', text:'ZADD 更新分数；分数相同时按成员字典序，必要时把时间戳拼进分数。', focus:['u','z']},
    {title:'TopN', text:'ZREVRANGE 取前 N，O(log n + N)；只取前 100 就够了，别全量返回。', focus:['top'],states:{top:{fill:'green',textColor:'#fff'}}},
    {title:'我的排名', text:'ZREVRANK 拿名次，O(log n)；注意排名从 0 开始。', focus:['rank']},
    {title:'多榜合并', text:'日/周/总榜按权重合并，离线算好再写回；实时合并成本高。', focus:['seg','merge']},
    {title:'大榜优化', text:'分桶/分页缓存/周期快照，只缓存 TopN；超大榜别每次都 ZREVRANGE 全量。', focus:['top']},
    {title:'一致性与成本', text:'榜单允许最终一致，定时重算 + 增量更新；注意 ZSet 内存与热点 key。', focus:['merge']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'ZSet',ids:['z']},{color:'#3d7a52',dot:true,label:'TopN',ids:['top']},{color:'#2f5b8f',dot:true,label:'排名',ids:['rank']}],
};
/* 设计模式地图 */
const patternmap = {
  title: '创建型 / 结构型 / 行为型',
  nodes: [
    N('c','创建型',-4.8,2.4,'单例/工厂/建造者',{w:3.0,h:0.8,fill:'yellow'}),
    N('st','结构型',-4.8,1.2,'代理/适配/装饰',{w:3.0,h:0.8,fill:'blue'}),
    N('b','行为型',-4.8,0.0,'策略/观察者/模板',{w:3.0,h:0.8,fill:'green'}),
    N('ioc','Spring IoC',0.2,2.4,'工厂+单例',{w:2.4,h:0.75}),
    N('aop','Spring AOP',0.2,1.2,'代理+责任链',{w:2.6,h:0.75}),
    N('jdk','JDK',0.2,0.0,'观察者/装饰',{w:2.0,h:0.75}),
  ],
  edges:[E('c','ioc'),E('st','aop'),E('b','jdk')],
  steps:[
    {title:'创建型', text:'关注「怎么创建」：单例、工厂、建造者、原型。', focus:['c'],states:{c:{fill:'yellow'}}},
    {title:'结构型', text:'关注「怎么组合」：代理、适配器、装饰器、外观、组合、享元、桥接。', focus:['st']},
    {title:'行为型', text:'关注「怎么交互」：策略、观察者、模板方法、责任链、状态、命令。', focus:['b']},
    {title:'框架里的模式', text:'IoC 是工厂 + 依赖倒置，AOP 是代理，事件是观察者，JdbcTemplate 是模板方法。', focus:['ioc','aop']},
    {title:'怎么答', text:'面试先说「解决什么问题」再举例，别背 23 个名字；挑 3 个讲透。', focus:['c','st','b']},
    {title:'别滥用', text:'模式是沟通语言，不是目标；简单 if-else 能解决就别上策略 + 工厂。', focus:['b']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'创建型',ids:['c']},{color:'#2f5b8f',dot:true,label:'结构型',ids:['st']},{color:'#3d7a52',dot:true,label:'行为型',ids:['b']}],
};
/* 支付链路 */
const pay = {
  title: '下单 → 支付 → 回调 → 对账',
  nodes: [
    N('order','下单',-5.0,1.6,'创建订单',{w:2.0,h:0.8}),
    N('pay','支付',-2.6,1.6,'调渠道',{w:2.0,h:0.8,fill:'yellow'}),
    N('cb','回调',0.2,2.4,'验签+幂等',{w:2.4,h:0.8,fill:'blue'}),
    N('notify','通知',0.2,0.8,'发消息',{w:2.0,h:0.75}),
    N('bill','对账',3.0,1.6,'T+1 核对',{w:2.0,h:0.8,fill:'green'}),
    N('fix','补偿',5.0,1.6,'差异处理',{w:1.8,h:0.75,fill:'red'}),
  ],
  edges:[E('order','pay'),E('pay','cb'),E('cb','notify'),E('notify','bill'),E('bill','fix')],
  steps:[
    {title:'下单', text:'订单状态机创建（待支付），写订单与流水，幂等键防重复下单。', focus:['order']},
    {title:'支付', text:'调渠道下单，超时要查单而不是直接失败；渠道订单号要落库。', focus:['pay']},
    {title:'回调', text:'验签 → 幂等 → 更新状态；回调乱序要按状态机丢弃旧事件。', focus:['cb'],states:{cb:{fill:'blue',textColor:'#fff'}}},
    {title:'对账', text:'T+1 拉渠道账单核对，差异分类补偿或转人工；对账是最后一道防线。', focus:['bill','fix']},
    {title:'退款与逆向', text:'退款同样要幂等与状态机，注意部分退款与重复退款的累计校验。', focus:['cb','bill']},
    {title:'风控', text:'限额、黑名单、重复支付检测；支付链路的异常路径比正常路径更值得设计。', focus:['pay']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'支付',ids:['pay']},{color:'#2f5b8f',dot:true,label:'回调',ids:['cb']},{color:'#3d7a52',dot:true,label:'对账',ids:['bill']}],
};
/* 反向代理 */
const proxy = {
  title: 'Nginx 反向代理与头部透传',
  nodes: [
    N('c','客户端',-5.0,1.6,'HTTPS',{w:1.8,h:0.75}),
    N('n','Nginx',-2.6,1.6,'proxy_pass',{w:2.2,h:0.8,fill:'yellow'}),
    N('h','头部',0.2,2.4,'Host/XFF',{w:2.4,h:0.75,fill:'blue'}),
    N('u','upstream',0.2,0.8,'keepalive',{w:2.2,h:0.75}),
    N('s','后端',2.8,1.6,'真实服务',{w:2.0,h:0.8,fill:'green'}),
    N('t','超时',5.0,1.6,'connect/read',{w:2.0,h:0.75,fill:'red'}),
  ],
  edges:[E('c','n'),E('n','h'),E('n','u'),E('u','s'),E('n','t')],
  steps:[
    {title:'接收', text:'Nginx 终结 TLS，校验域名与证书；HTTP/2 到 Nginx 再以 HTTP/1.1 回源是常见组合。', focus:['c','n']},
    {title:'透传头部', text:'透传 Host、X-Real-IP、X-Forwarded-For/Proto；后端用 real_ip 模块解析，否则日志里全是代理 IP。', focus:['h']},
    {title:'转发', text:'proxy_pass 到 upstream，开 keepalive 连接池复用长连接，减少三次握手与 TLS 开销。', focus:['u','s']},
    {title:'超时', text:'proxy_connect_timeout/read_timeout 必须小于上游超时，避免 Nginx 先断、业务还在跑造成重复。', focus:['t']},
    {title:'缓冲与压缩', text:'proxy_buffering 默认开，适合普通响应；SSE/流式必须关 buffering，否则前端收不到增量。', focus:['u']},
    {title:'失败处理', text:'max_fails/fail_timeout 自动摘节点，proxy_next_upstream 只对幂等请求重试，别把非幂等请求重放。', focus:['u','t']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'Nginx',ids:['n']},{color:'#2f5b8f',dot:true,label:'头部',ids:['h']},{color:'#3d7a52',dot:true,label:'后端',ids:['s']},{color:'#bf4327',dot:true,label:'超时',ids:['t']}],
};
/* 火焰图 */
const flame = {
  title: '宽度 = 占比，越宽越热',
  nodes: [
    N('root','main',-4.8,2.4,'根',{w:1.8,h:0.75}),
    N('a','parse',-3.4,1.6,'宽帧',{w:2.0,h:0.75,fill:'red'}),
    N('b','db',-3.4,0.8,'窄',{w:1.6,h:0.7}),
    N('c','json',-1.4,1.6,'宽',{w:1.8,h:0.7,fill:'yellow'}),
    N('d','gc',-1.4,0.8,'窄',{w:1.4,h:0.7}),
    N('fix','优化宽帧',2.0,1.6,'热点函数',{w:2.2,h:0.8,fill:'green'}),
  ],
  edges:[E('root','a'),E('root','b'),E('a','c'),E('a','d'),E('a','fix',{dashed:true})],
  steps:[
    {title:'采样', text:'perf / async-profiler 按固定频率（如 99Hz）采调用栈，开销低、能长时间跑。', focus:['root']},
    {title:'聚合', text:'相同栈帧合并成一帧，宽度 = 采样占比，所以「越宽越热」。', focus:['a','c']},
    {title:'找热点', text:'先看顶层最宽的帧，再看它下面调用谁；从根往下追到具体方法。', focus:['fix'],states:{fix:{fill:'green',textColor:'#fff'}}},
    {title:'区分类型', text:'on-CPU、off-CPU（IO/锁等待）、内存分配、wall-clock 是不同火焰图，别拿 CPU 图看 IO。', focus:['b','d']},
    {title:'读图误区', text:'高度只是调用深度，不代表热点；宽度才是耗时占比，别被深栈误导。', focus:['a']},
    {title:'验证优化', text:'同一压测流量前后对比火焰图与 P99，确认宽帧真的变窄，而不是换了采样点。', focus:['fix','root']},
  ],
  legend:[{color:'#bf4327',dot:true,label:'热点',ids:['a']},{color:'#f0cf68',dot:true,label:'次热',ids:['c']},{color:'#3d7a52',dot:true,label:'优化',ids:['fix']}],
};
/* 缓存行 */
const cacheline = {
  title: '伪共享：两个变量同一条缓存行',
  nodes: [
    N('core1','Core 1',-5.0,2.4,'写 x',{w:2.0,h:0.75}),
    N('core2','Core 2',-5.0,0.8,'写 y',{w:2.0,h:0.75}),
    N('line','缓存行 64B',-2.2,1.6,'x 和 y 同属一行',{w:3.0,h:0.8,fill:'red'}),
    N('inv','互相失效',0.8,2.4,'MESI Invalid',{w:2.4,h:0.75}),
    N('pad','填充',0.8,0.8,'@Contended',{w:2.2,h:0.75,fill:'green'}),
    N('perf','性能提升',3.4,1.6,'减少伪共享',{w:2.4,h:0.8,fill:'blue'}),
  ],
  edges:[E('core1','line'),E('core2','line'),E('line','inv'),E('line','pad'),E('pad','perf')],
  steps:[
    {title:'同缓存行', text:'两个被不同线程写的高频变量若落在同一 64B 缓存行，就会互相干扰。', focus:['line'],states:{line:{fill:'red',textColor:'#fff'}}},
    {title:'互相失效', text:'一个核写会让另一个核的缓存行失效，被迫从主存/其他核重新加载。', focus:['inv']},
    {title:'填充', text:'padding 或 @Contended 让变量独占缓存行；@Contended 需 -XX:-RestrictContended。', focus:['pad']},
    {title:'收益', text:'高并发计数器/队列 head-tail 场景，填充后吞吐可提升数倍。', focus:['perf']},
    {title:'验证', text:'JMH 对比填充前后吞吐，或用 perf c2c 看 cache line 争用。', focus:['perf']},
    {title:'代价', text:'内存占用增加，滥用会浪费缓存；只在确认有争用时才填。', focus:['pad']},
  ],
  legend:[{color:'#bf4327',dot:true,label:'缓存行',ids:['line']},{color:'#3d7a52',dot:true,label:'填充',ids:['pad']},{color:'#2f5b8f',dot:true,label:'收益',ids:['perf']}],
};

/* 对象存储 */
const object = {
  title: '元数据 + 数据节点 + EC',
  nodes: [
    N('c','客户端',-5.0,1.6,'PUT/GET',{w:1.8,h:0.75}),
    N('meta','元数据',-2.6,1.6,'bucket/key→位置',{w:2.8,h:0.8,fill:'yellow'}),
    N('d1','数据节点',0.4,2.4,'副本 A',{w:2.0,h:0.75}),
    N('d2','数据节点',0.4,1.6,'副本 B',{w:2.0,h:0.75}),
    N('d3','数据节点',0.4,0.8,'副本 C',{w:2.0,h:0.75}),
    N('ec','EC/归档',3.2,1.6,'10+4 冷数据',{w:2.4,h:0.8,fill:'green'}),
  ],
  edges:[E('c','meta'),E('meta','d1'),E('meta','d2'),E('meta','d3'),E('d2','ec',{dashed:true})],
  steps:[
    {title:'元数据', text:'先查/写 bucket+key 到对象位置的映射；元数据服务要独立扩展与备份。', focus:['meta'],states:{meta:{fill:'yellow'}}},
    {title:'写副本', text:'机架感知选 3 个节点，多数派成功才返回；大对象分片上传后合并。', focus:['d1','d2','d3']},
    {title:'冷数据', text:'转 EC（如 10+4）降成本，代价是重建与读放大。', focus:['ec'],states:{ec:{fill:'green',textColor:'#fff'}}},
    {title:'读路径', text:'按元数据取副本或 EC 重建；CDN 缓存热点对象。', focus:['read']},
    {title:'一致性', text:'主流对象存储已是读己之写甚至强一致（S3 自 2020 年底起）；覆盖写要版本号，删除用标记。', focus:['meta']},
    {title:'成本', text:'生命周期规则分层/降冷/删除，压缩与去重；请求费也常是大头。', focus:['ec']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'元数据',ids:['meta']},{color:'#2f5b8f',dot:true,label:'副本',ids:['d1','d2','d3']},{color:'#3d7a52',dot:true,label:'EC',ids:['ec']}],
};
/* DDD */
const ddd = {
  title: '领域 → 限界上下文 → 聚合 → 服务',
  nodes: [
    N('dom','业务领域',-5.0,1.6,'事件风暴',{w:2.2,h:0.8}),
    N('bc','限界上下文',-2.4,1.6,'订单/库存/支付',{w:2.6,h:0.85,fill:'yellow'}),
    N('agg','聚合根',0.4,2.4,'一致性边界',{w:2.2,h:0.75,fill:'blue'}),
    N('svc','微服务',0.4,0.8,'独立部署/数据',{w:2.4,h:0.75}),
    N('evt','领域事件',2.8,2.4,'解耦',{w:2.0,h:0.75,fill:'green'}),
    N('acl','防腐层',2.8,0.8,'隔离外部',{w:2.0,h:0.75}),
  ],
  edges:[E('dom','bc'),E('bc','agg'),E('agg','svc'),E('agg','evt'),E('svc','acl',{dashed:true})],
  steps:[
    {title:'划边界', text:'用事件风暴把领域事件与命令聚类，形成限界上下文；边界要跟业务能力与团队结构对齐。', focus:['dom','bc'],states:{bc:{fill:'yellow'}}},
    {title:'聚合', text:'聚合内强一致，聚合根是唯一入口；聚合别设计太大，否则并发冲突与加载成本都高。', focus:['agg'],states:{agg:{fill:'blue',textColor:'#fff'}}},
    {title:'服务', text:'上下文映射到服务与数据表，一个上下文一个数据库；跨上下文只能通过 API/事件。', focus:['svc']},
    {title:'解耦', text:'领域事件做最终一致，防腐层隔离外部模型；不要把外部 DTO 直接塞进领域模型。', focus:['evt','acl']},
    {title:'落地', text:'先挑一个核心域试点，跑通建模→代码→测试，再推广；别一上来全公司推 DDD。', focus:['svc']},
    {title:'常见坑', text:'只画图不落代码、聚合过大、领域模型被 CRUD 化、缺防腐层导致外部模型污染。', focus:['agg','acl']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'边界',ids:['bc']},{color:'#2f5b8f',dot:true,label:'聚合',ids:['agg']},{color:'#3d7a52',dot:true,label:'事件',ids:['evt']}],
};
/* Spark DAG */
const sparkdag = {
  title: 'Driver 切 stage，Executor 跑 task',
  nodes: [
    N('drv','Driver',-5.0,1.6,'DAG Scheduler',{w:2.6,h:0.8,fill:'yellow'}),
    N('dag','DAG',-2.6,1.6,'宽依赖切分',{w:2.4,h:0.8}),
    N('st','Stage',0.2,2.4,'一批 task',{w:2.0,h:0.75,fill:'blue'}),
    N('task','Task',0.2,0.8,'分区级',{w:1.8,h:0.75}),
    N('ex','Executor',2.8,1.6,'跑 task',{w:2.0,h:0.8,fill:'green'}),
    N('sh','Shuffle',5.0,1.6,'落盘/拉取',{w:2.0,h:0.8,fill:'red'}),
  ],
  edges:[E('drv','dag'),E('dag','st'),E('st','task'),E('task','ex'),E('ex','sh')],
  steps:[
    {title:'DAG', text:'action 触发后把 transformation 串成 DAG，driver 生成执行计划。', focus:['drv','dag']},
    {title:'切 stage', text:'在宽依赖（shuffle）处切分 stage，stage 内是窄依赖流水线，可以 pipeline 执行。', focus:['st'],states:{st:{fill:'blue',textColor:'#fff'}}},
    {title:'发 task', text:'每个 stage 按分区生成 task，task 数 = 分区数；分区太少并行度不够，太多调度开销大。', focus:['task']},
    {title:'shuffle', text:'map 端写索引+数据文件，reduce 端拉取；磁盘与网络是瓶颈，能预聚合就别 groupByKey。', focus:['sh']},
    {title:'调度', text:'FIFO/FAIR 调度，推测执行处理慢 task；数据倾斜会让个别 task 拖住整个 stage。', focus:['task','st']},
    {title:'调优', text:'调分区数、并行度、广播小表、避免 groupByKey；先看 Spark UI 的 stage 与 shuffle 读写量。', focus:['sh']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'Driver',ids:['drv']},{color:'#2f5b8f',dot:true,label:'Stage',ids:['st']},{color:'#bf4327',dot:true,label:'Shuffle',ids:['sh']}],
};
/* Flink Checkpoint */
const flinkck = {
  title: 'Barrier 对齐，快照状态',
  nodes: [
    N('jm','JobManager',-5.0,1.6,'触发 checkpoint',{w:2.6,h:0.8,fill:'yellow'}),
    N('bar','Barrier',-2.4,1.6,'注入数据流',{w:2.2,h:0.8,fill:'blue'}),
    N('op','算子',0.4,2.4,'对齐输入',{w:2.0,h:0.75}),
    N('snap','快照',0.4,0.8,'状态写 HDFS',{w:2.2,h:0.75,fill:'green'}),
    N('ack','完成',3.0,1.6,'通知 JM',{w:1.8,h:0.75}),
    N('restore','恢复',5.0,1.6,'从最近 CKPT',{w:2.2,h:0.8,fill:'red'}),
  ],
  edges:[E('jm','bar'),E('bar','op'),E('op','snap'),E('snap','ack'),E('ack','restore',{dashed:true})],
  steps:[
    {title:'触发', text:'JobManager 周期性注入 barrier（默认 CheckpointInterval），从 source 开始往下游流。', focus:['jm','bar']},
    {title:'对齐', text:'算子等所有输入的 barrier 到齐再快照；反压时对齐慢，可开非对齐 checkpoint 跳过。', focus:['op'],states:{op:{fill:'blue',textColor:'#fff'}}},
    {title:'快照', text:'状态异步写到 HDFS/S3，期间数据继续处理；大状态用 RocksDB + 增量 checkpoint。', focus:['snap'],states:{snap:{fill:'green',textColor:'#fff'}}},
    {title:'完成', text:'所有算子 ack 后 JM 标记本次 checkpoint 完成；超时会放弃，不会污染恢复点。', focus:['snap']},
    {title:'恢复', text:'失败后从最近成功 checkpoint 恢复状态，source 从对应位点重放，实现 exactly-once 的基础。', focus:['restore']},
    {title:'调优', text:'看 checkpoint 时长、大小与失败原因：状态太大就增量/加 TTL，反压就查下游最慢算子。', focus:['restore','snap']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'JM',ids:['jm']},{color:'#2f5b8f',dot:true,label:'barrier',ids:['bar']},{color:'#3d7a52',dot:true,label:'快照',ids:['snap']}],
};

/* Stream 流水线 */
const lambda = {
  title: 'Stream：中间操作惰性，终止操作触发',
  nodes: [
    N('src','集合',-5.0,1.6,'source',{w:1.8,h:0.75}),
    N('f','filter',-2.8,2.4,'惰性',{w:1.8,h:0.7,fill:'yellow'}),
    N('m','map',-2.8,0.8,'惰性',{w:1.6,h:0.7,fill:'yellow'}),
    N('c','collect',0.6,1.6,'终止',{w:2.0,h:0.8,fill:'green'}),
    N('p','parallel',2.8,2.4,'ForkJoin',{w:2.2,h:0.75,fill:'blue'}),
    N('box','装箱开销',2.8,0.8,'IntStream',{w:2.2,h:0.75,fill:'red'}),
  ],
  edges:[E('src','f'),E('src','m'),E('f','c'),E('m','c'),E('c','p',{dashed:true}),E('c','box',{dashed:true})],
  steps:[
    {title:'惰性求值', text:'filter/map 等中间操作只记录管道，collect/forEach 等终止操作才真正执行；没有终止操作什么也不做。', focus:['src','f','m']},
    {title:'无状态 vs 有状态', text:'filter/map 逐元素处理可并行；sorted/distinct/limit 是有状态操作，要缓冲全部或部分数据。', focus:['f','m']},
    {title:'短路操作', text:'findFirst/anyMatch/limit 能提前结束，大数据量优先用；findAny 在并行流里更高效。', focus:['c']},
    {title:'并行流', text:'parallel 默认用 ForkJoinPool.commonPool，IO 或阻塞任务会拖垮其他使用者；并行不一定比串行快，要看数据量与拆分成本。', focus:['p'],states:{p:{fill:'blue',textColor:'#fff'}}},
    {title:'装箱与复用', text:'IntStream/LongStream 避免装箱；流只能消费一次，复用会抛 IllegalStateException。', focus:['box','p']},
    {title:'常见坑', text:'在流里修改外部集合（并发问题）、forEach 里做重活（用 collect 更好）、toList() 返回不可变列表，需要可变要自己 new。', focus:['c']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'惰性',ids:['f','m']},{color:'#3d7a52',dot:true,label:'终止',ids:['c']},{color:'#2f5b8f',dot:true,label:'并行',ids:['p']}],
};
/* JUC 工具 */
const juc = {
  title: '按场景选工具',
  nodes: [
    N('latch','CountDownLatch',-5.0,2.4,'等 N 个完成',{w:3.0,h:0.8,fill:'yellow'}),
    N('barrier','CyclicBarrier',-5.0,1.2,'等 N 个到齐',{w:3.0,h:0.8,fill:'blue'}),
    N('sem','Semaphore',-5.0,0.0,'限并发',{w:2.4,h:0.8,fill:'green'}),
    N('cf','CompletableFuture',-1.2,1.2,'异步编排',{w:2.8,h:0.8,fill:'yellow'}),
    N('map','并发容器',1.8,1.2,'CHM/COW/队列',{w:2.6,h:0.8}),
    N('phaser','Phaser',-5.0,-0.8,'多阶段屏障'
    ),
    N('exchanger','Exchanger',-2.4,-0.8,'线程交换数据'
    ),
    N('atomic','原子类',4.2,1.2,'CAS',{w:1.8,h:0.8}),
  ],
  edges:[E('latch','cf'),E('barrier','cf'),E('sem','cf'),E('cf','map'),E('map','atomic')],
  steps:[
    {title:'等待型', text:'CountDownLatch 是「等 N 个完成」，countDown 到 0 后不能重置；CyclicBarrier 是「等 N 个到齐」且可循环复用，某一方被中断会 broken 并抛 BrokenBarrierException。', focus:['latch','barrier']},
    {title:'限流型', text:'Semaphore 靠许可证限并发，acquire 可带超时避免无限等；release 必须放 finally，否则许可证泄漏会让后续请求永久阻塞——线上表现为「线程全卡在 acquire」。', focus:['sem'],states:{sem:{fill:'green',textColor:'#fff'}}},
    {title:'阶段型 / 交换型', text:'Phaser 支持多阶段注册与注销，适合分阶段任务；Exchanger 让两个线程在同一屏障交换数据，常用于流水线与遗传算法。', focus:['phaser','exchanger']},
    {title:'编排型', text:'CompletableFuture 用 thenApply/thenCompose 串联异步；默认跑在 ForkJoinPool.commonPool，阻塞任务会拖垮全局，IO 任务要传自定义线程池。', focus:['cf']},
    {title:'容器型', text:'ConcurrentHashMap 是 CAS + 桶头 synchronized；CopyOnWriteArrayList 写时复制，只适合读多写极少；阻塞队列优先用有界，避免堆积到 OOM。', focus:['map'],states:{map:{fill:'blue',textColor:'#fff'}}},
    {title:'原子型', text:'AtomicInteger 靠 CAS 自旋，竞争激烈时失败率高；计数场景用 LongAdder 分片累加再汇总，吞吐更好但要接受 sum 不是强一致快照。', focus:['atomic']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'等待',ids:['latch','barrier']},{color:'#3d7a52',dot:true,label:'限流',ids:['sem']},{color:'#2f5b8f',dot:true,label:'编排',ids:['cf']}],
};
/* 锁机制全景 */
const lockmap = {
  title: '六层锁：JVM → JDK → 无锁 → 容器 → DB → 分布式',
  nodes: [
    N('ask','临界区在哪？',-5.6,3.4,'单机 / 跨事务 / 跨进程',{w:2.6,h:0.8}),
    N('jvm','synchronized',-5.4,2.2,'Mark Word 四态',{w:2.6,h:0.8,fill:'yellow'}),
    N('jdk','AQS 家族',-2.0,2.2,'ReentrantLock / RW / Stamped',{w:3.0,h:0.8,fill:'blue'}),
    N('cas','CAS + 原子类',1.6,2.2,'LongAdder / ABA',{w:2.6,h:0.8,fill:'green'}),
    N('cont','容器锁',-5.4,0.8,'CHM 桶锁 / COW / 队列',{w:2.6,h:0.8,fill:'faint'}),
    N('db','InnoDB 锁',-2.0,0.8,'行 / 间隙 / 临键 + MVCC',{w:2.8,h:0.8,fill:'red'}),
    N('dist','分布式锁',1.6,0.8,'Redis / ZK / etcd',{w:2.6,h:0.8,fill:'violet'}),
    N('fence','fencing token',4.6,0.8,'防旧持有者写入',{w:2.6,h:0.8}),
    N('pick','选型',-0.6,-0.5,'粒度 · 读写比 · 跨进程',{w:3.4,h:0.8}),
  ],
  edges:[E('ask','jvm'),E('jvm','jdk',{label:'功能不够'}),E('jdk','cas',{dashed:true,label:'无锁替代'}),E('cas','cont',{label:'容器'}),E('cont','db',{dashed:true,label:'跨事务'}),E('db','dist',{label:'跨进程'}),E('dist','fence',{dashed:true})],
  steps:[
    {title:'先分六层', text:'按保护范围分六层：JVM 内置、JDK 显式、无锁并发、容器里的锁、数据库锁、分布式锁；越往外越贵，也越难回滚。', focus:['ask','jvm','jdk','cas','cont','db','dist']},
    {title:'JVM 层', text:'synchronized 靠对象头 Mark Word：无锁 → 偏向 → 轻量（CAS + 自旋）→ 重量（ObjectMonitor）；类锁锁 Class，wait/notify 走 WaitSet。', focus:['jvm'],states:{jvm:{fill:'yellow',textColor:'#fff'}}},
    {title:'JDK 层', text:'AQS = volatile state + CLH 队列。ReentrantLock 补公平/中断/超时，RWLock 拆读写，StampedLock 乐观读，Condition 多条件队列。', focus:['jdk']},
    {title:'无锁层', text:'CAS + 原子类是乐观锁；LongAdder 分散热点；ABA 用版本号。无锁不等于更快，竞争激烈会一直自旋。', focus:['cas']},
    {title:'容器层', text:'CHM 从分段锁降到桶锁；COW 写时复制；BlockingQueue 一把锁两个 Condition，Linked 版用两把锁。', focus:['cont']},
    {title:'DB 层', text:'InnoDB 记录锁/间隙锁/临键锁防幻读；MVCC 让快照读不加锁。行锁基于索引，没走索引会锁更多行。', focus:['db']},
    {title:'分布式层', text:'Redis SET NX PX + Lua；ZK 临时顺序节点；etcd 租约 + revision；主从切换可能丢锁，用 fencing token 兜底。', focus:['dist','fence']},
    {title:'选型', text:'临界区短 → CAS；要条件/超时 → ReentrantLock；读多写少 → RW / Stamped；跨事务 → DB 锁；跨进程 → Redis/ZK/etcd + fencing。', focus:['pick']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'JVM',ids:['jvm']},{color:'#2f5b8f',dot:true,label:'JDK',ids:['jdk']},{color:'#3d7a52',dot:true,label:'无锁',ids:['cas']},{color:'#8a7f6c',dot:true,label:'容器',ids:['cont']},{color:'#bf4327',dot:true,label:'DB',ids:['db']},{color:'#6b4a8f',dot:true,label:'分布式',ids:['dist','fence']}],
};
/* CAS 与无锁算法 */
const lockfree = {
  title: 'CAS 循环 → ABA → 自旋锁 → 无锁栈/队列 → 分散热点',
  nodes: [
    N('cas','CAS 原语',-5.6,2.4,'compareAndSet',{w:3.0,h:0.8,fill:'yellow'}),
    N('loop','重试循环',-2.6,2.4,'读 → 算 → CAS',{w:2.8,h:0.8,fill:'blue'}),
    N('aba','ABA',0.4,2.4,'版本号 / 标记',{w:2.4,h:0.8,fill:'red'}),
    N('spin','自旋锁',-5.6,0.8,'TAS / TTAS',{w:2.6,h:0.8}),
    N('stack','Treiber 栈',-2.6,0.8,'top CAS',{w:2.6,h:0.8,fill:'green'}),
    N('queue','MS 队列',0.4,0.8,'head/tail CAS',{w:2.6,h:0.8,fill:'green'}),
    N('adder','LongAdder',3.4,2.4,'Cell 分散热点',{w:2.6,h:0.8,fill:'violet'}),
    N('seq','Seqlock',3.4,0.8,'奇偶版本重试',{w:2.4,h:0.8,fill:'faint'}),
    N('pick','选型',0.2,-0.8,'低竞争 CAS · 高竞争退避',{w:3.6,h:0.8}),
  ],
  edges:[E('cas','loop',{label:'失败重试'}),E('loop','aba',{label:'隐蔽坑'}),E('cas','spin',{label:'拼成锁'}),E('spin','stack',{label:'无锁栈'}),E('stack','queue',{label:'队列'}),E('cas','adder',{dashed:true,label:'分散热点'}),E('cas','seq',{dashed:true,label:'乐观读'})],
  steps:[
    {title:'CAS 原语', text:'compareAndSet(expected, update) 由 CPU 一条指令保证原子（x86 是 lock cmpxchg）；成功返回 true，失败重读、重算、再试，不阻塞。', focus:['cas','loop'],states:{cas:{fill:'yellow',textColor:'#fff'}}},
    {title:'ABA', text:'A → B → A 之后 CAS 仍然成功，但你以为没人动过；给引用加版本号（AtomicStampedReference）或布尔标记，CAS 同时比较值和标记。', focus:['aba','loop'],states:{aba:{fill:'red',textColor:'#fff'}}},
    {title:'自旋锁', text:'用 CAS 抢 owner，抢不到原地自旋；TAS 写风暴，TTAS 先读再 CAS；线程多时用 MCS/CLH 队列锁，各转各的本地标志。', focus:['spin','cas']},
    {title:'Treiber 栈', text:'push 让新节点指向当前 top 再 CAS 换 top；pop 读 top/next 再 CAS。出栈 ABA 会把已弹出的节点接回去，生产实现要版本号/回收机制。', focus:['stack'],states:{stack:{fill:'green',textColor:'#fff'}}},
    {title:'MS 队列', text:'入队 CAS tail.next 再帮助推进 tail；出队 CAS head。允许多个线程帮忙推进（slack），ConcurrentLinkedQueue 的 size 要遍历所以 O(n)。', focus:['queue'],states:{queue:{fill:'green',textColor:'#fff'}}},
    {title:'分散热点与选型', text:'LongAdder 把热点拆到 Cell，sum 不是快照；Seqlock 用奇偶版本让读无锁重试。低竞争 CAS 快，高竞争要退避/分段或直接换锁。', focus:['adder','seq','pick']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'原语',ids:['cas']},{color:'#2f5b8f',dot:true,label:'重试',ids:['loop']},{color:'#bf4327',dot:true,label:'ABA',ids:['aba']},{color:'#3d7a52',dot:true,label:'无锁结构',ids:['stack','queue']},{color:'#6b4a8f',dot:true,label:'分散',ids:['adder']}],
};

/* 线程池拒绝与订单兜底 */
const rejectflow = {
  title: '拒绝不是丢任务：落库 → 重试 → 对账',
  nodes: [
    N('submit','业务提交',-5.6,2.6,'订单校验',{w:2.4,h:0.8}),
    N('flow','core → 队列 → max',-2.8,2.6,'有界队列',{w:3.2,h:0.8,fill:'yellow'}),
    N('reject','Abort 拒绝',0.2,2.6,'抛出异常',{w:2.4,h:0.8,fill:'red',textColor:'#fff'}),
    N('outbox','落任务',3.0,2.6,'Outbox 唯一键',{w:2.4,h:0.8,fill:'blue',textColor:'#fff'}),
    N('retry','重试 / 死信',3.0,0.8,'指数退避',{w:2.4,h:0.8,fill:'green',textColor:'#fff'}),
    N('recon','对账',0.2,0.8,'订单/任务/流水',{w:2.8,h:0.8,fill:'violet',textColor:'#fff'}),
    N('alert','告警 / 限流',-2.8,0.8,'拒绝率/队列',{w:2.8,h:0.8,fill:'red',textColor:'#fff'}),
    N('policy','同步失败 / 异步',-2.8,-0.8,'硬门槛 vs 非关键',{w:3.4,h:0.8}),
  ],
  edges:[E('submit','flow'),E('flow','reject'),E('reject','outbox'),E('outbox','retry'),E('retry','recon'),E('recon','alert'),E('alert','policy',{dashed:true,label:'策略'})],
  steps:[
    {title:'提交', text:'任务进入线程池，顺序是 core → 队列 → max → reject；不是 core → max → 队列。', focus:['submit','flow']},
    {title:'入队 / 扩容', text:'有界队列满了才扩到 max；无界队列的 offer 永远成功，max 永远用不到——这就是线程数停在 8 的原因。', focus:['flow'],states:{flow:{fill:'yellow'}}},
    {title:'拒绝', text:'AbortPolicy 抛 RejectedExecutionException；调用方必须 catch，不能吞掉，也不能用 Discard 系列静默丢。', focus:['reject'],states:{reject:{fill:'red',textColor:'#fff'}}},
    {title:'落任务', text:'事务内写订单 + validation_task（唯一键 orderId+type），再提交线程池；拒绝后任务仍在 DB，由 relay 继续捞。', focus:['outbox'],states:{outbox:{fill:'blue',textColor:'#fff'}}},
    {title:'重试', text:'relay 用 CAS 抢占 PENDING，指数退避，超限进死信 + 告警；重试复用同一幂等键。', focus:['retry'],states:{retry:{fill:'green',textColor:'#fff'}}},
    {title:'对账', text:'订单↔任务↔流水三方核对：订单无任务、任务无结果、长时间 PENDING、同一订单多条扣减。', focus:['recon'],states:{recon:{fill:'violet',textColor:'#fff'}}},
    {title:'告警与策略', text:'拒绝率/队列长度/任务年龄告警；资金/库存/风控硬门槛直接 503，非关键校验转 202 异步。', focus:['alert','policy']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'线程池',ids:['flow']},{color:'#bf4327',dot:true,label:'拒绝/告警',ids:['reject','alert']},{color:'#2f5b8f',dot:true,label:'落任务',ids:['outbox']},{color:'#3d7a52',dot:true,label:'重试',ids:['retry']}],
};

/* MVCC 案例 */
const mvcccase = {
  title: '同一条 SQL，两种读：快照读 vs 当前读',
  nodes: [
    N('a','事务 A',-5.6,2.4,'RR',{w:2.2,h:0.8}),
    N('view','ReadView',-2.8,2.4,'m_ids/min/max',{w:2.8,h:0.8,fill:'yellow'}),
    N('row','当前行 50',0.2,2.4,'trx_id = B',{w:2.6,h:0.8,fill:'red',textColor:'#fff'}),
    N('undo','undo 100',3.0,2.4,'旧版本',{w:2.4,h:0.8,fill:'green',textColor:'#fff'}),
    N('cur','FOR UPDATE',0.2,0.8,'当前读',{w:2.8,h:0.8,fill:'blue',textColor:'#fff'}),
    N('lock','加 X 锁',3.0,0.8,'行 / 临键',{w:2.2,h:0.8,fill:'red',textColor:'#fff'}),
    N('again','再 SELECT 100',-2.8,0.8,'ReadView 不刷新',{w:3.2,h:0.8}),
  ],
  edges:[E('a','view'),E('view','row'),E('row','undo',{dashed:true}),E('row','cur'),E('cur','lock'),E('view','again',{dashed:true})],
  steps:[
    {title:'建视图', text:'事务 A 第一次普通 SELECT 时创建 ReadView，记录 m_ids/min_trx_id/max_trx_id；不是 BEGIN 时创建。', focus:['a','view'],states:{view:{fill:'yellow'}}},
    {title:'B 提交', text:'事务 B 把行改成 50 并提交：当前行 trx_id=B，DB_ROLL_PTR 指向 undo 里的 100。', focus:['row','undo'],states:{row:{fill:'red',textColor:'#fff'}}},
    {title:'快照读', text:'普通 SELECT 判 B 的 trx_id 不可见（在 m_ids 中或 ≥ max），沿 roll_ptr 找到 100 的旧版本，返回 100。', focus:['view','row','undo']},
    {title:'当前读', text:'FOR UPDATE 不走 ReadView，直接读最新已提交的 50，并加 X 锁（行锁/临键锁，取决于索引）。', focus:['cur','row','lock'],states:{cur:{fill:'blue',textColor:'#fff'}}},
    {title:'再快照读', text:'当前读不会刷新 ReadView；A 再普通 SELECT 仍是 100。RC 每条语句新建 ReadView 才会看到 50。', focus:['again','view']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'ReadView',ids:['view']},{color:'#2f5b8f',dot:true,label:'当前读',ids:['cur']},{color:'#bf4327',dot:true,label:'最新行',ids:['row']},{color:'#3d7a52',dot:true,label:'旧版本',ids:['undo']}],
};

/* LRU */
const lru = {
  title: '哈希 + 双向链表，O(1) 读写',
  nodes: [
    N('h','HashMap',-5.0,1.6,'key→Node',{w:2.4,h:0.8,fill:'yellow'}),
    N('head','head',-2.4,2.4,'最新',{w:1.6,h:0.7,fill:'green'}),
    N('n1','node',-2.4,1.6,'',{w:1.6,h:0.7}),
    N('n2','node',-2.4,0.8,'',{w:1.6,h:0.7}),
    N('tail','tail',-2.4,0.0,'最旧',{w:1.6,h:0.7,fill:'red'}),
    N('move','get 移头',1.2,1.6,'put 超容删尾',{w:3.0,h:0.8,fill:'blue'}),
  ],
  edges:[E('h','n1'),E('head','n1'),E('n1','n2'),E('n2','tail'),E('n1','move',{dashed:true})],
  steps:[
    {title:'结构', text:'HashMap 负责 O(1) 定位，双向链表维护顺序：head 最新、tail 最旧；两个结构要同步维护。', focus:['h','n1','n2']},
    {title:'get', text:'命中后把节点移到链表头部，返回 value；未命中返回 -1/None。', focus:['move'],states:{move:{fill:'blue',textColor:'#fff'}}},
    {title:'put', text:'已存在则更新并移到头部；不存在则新建插入头部，容量超了删尾部节点，同时从 map 里删掉。', focus:['tail']},
    {title:'别漏删', text:'淘汰时必须同时删链表节点和 map 条目，只删一个就是内存泄漏；节点里存 key 才能反查 map。', focus:['h','tail']},
    {title:'并发版', text:'直接加锁最简单；高并发用分段锁或 CHM + 近似 LRU（如 Caffeine 的 W-TinyLFU）。', focus:['h']},
    {title:'变体', text:'LRU-K 看第 K 次访问、2Q 冷热分离、W-TinyLFU 抗扫描；面试先说清「顺序 + 淘汰」两个核心。', focus:['move']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'最新',ids:['head']},{color:'#bf4327',dot:true,label:'最旧',ids:['tail']},{color:'#2f5b8f',dot:true,label:'操作',ids:['move']}],
};
/* 内存文件系统 */
const fs = {
  title: 'dentry 树 + inode，路径解析 O(L)',
  nodes: [
    N('path','/a/b/c',-5.6,2.5,'绝对路径',{w:2.2,h:0.75}),
    N('root','root /',-5.6,1.05,'children: TreeMap',{w:2.4,h:0.8,fill:'yellow'}),
    N('a','a/',-3.0,1.05,'dir',{w:1.5,h:0.7}),
    N('b','b/',-1.3,1.05,'dir',{w:1.5,h:0.7}),
    N('file','c.txt',0.6,1.05,'dentry',{w:1.8,h:0.7}),
    N('inode','inode',3.3,1.05,'data · refs · mode',{w:2.6,h:0.8,fill:'green'}),
    N('fd','fd 表',3.3,-0.85,'offset · flags',{w:2.4,h:0.8,fill:'blue'}),
    N('lock','per-node 锁',0.6,-0.9,'按路径序加锁',{w:2.6,h:0.8,fill:'red'}),
    N('sib','d/',-5.6,-0.6,'兄弟节点',{w:1.8,h:0.7}),
  ],
  edges:[E('path','root',{dashed:true,label:'归一化'}),E('root','a'),E('a','b'),E('b','file'),E('file','inode',{label:'dentry→inode'}),E('inode','fd',{label:'open'}),E('root','sib',{dashed:true})],
  steps:[
    {title:'先澄清', text:'路径都是绝对的吗？要支持 . / .. 和相对路径吗？要并发吗？三个答案决定后面写多少代码，先问再动手。', focus:['path']},
    {title:'归一化', text:'split("/") 去空段，"." 跳过，".." 弹栈；越界当根。解析 O(L)，L 是路径段数，每段哈希 O(1)。', focus:['path','root']},
    {title:'逐段查 dentry', text:'从 root 开始逐段查父目录的 children；用 TreeMap 存目录项，ls 天然有序，省一次排序。', focus:['root','a','b','file']},
    {title:'dentry → inode', text:'目录项只存「名字 → inode」；inode 才是文件本体：data、refs、mode、mtime。硬链接 = 多个 dentry 指向同一 inode。', focus:['file','inode'],states:{inode:{fill:'green',textColor:'#fff'}}},
    {title:'读写与句柄', text:'read/write 都带 offset；追加用 chunk list 摊还 O(1)，别每次拷整个 byte[]。句柄表存 offset 与 flags，多 fd 共享 inode 但 offset 独立。', focus:['inode','fd']},
    {title:'unlink 与回收', text:'rm 只摘 dentry、refs--；还有句柄就不释放，最后一个 close 才回收数据块——Unix 的「删了还能读」。', focus:['fd','inode'],states:{fd:{fill:'blue',textColor:'#fff'}}},
    {title:'并发与 rename', text:'per-node 读写锁，按路径字典序加锁防死锁；rename 同时锁两个父目录，并检查目标不是自己的子树，才是一次原子指针替换。', focus:['lock','file','root']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'路径/目录',ids:['path','root']},{color:'#3d7a52',dot:true,label:'inode',ids:['file','inode']},{color:'#2f5b8f',dot:true,label:'句柄/锁',ids:['fd','lock']}],
};
/* ZK */
const zk = {
  title: 'znode 树 + watch + 选主',
  nodes: [
    N('root','/',-5.0,1.6,'根',{w:1.6,h:0.7}),
    N('app','/app',-3.0,2.4,'持久',{w:1.8,h:0.7}),
    N('svc','/services',-3.0,0.8,'临时顺序',{w:2.4,h:0.7,fill:'yellow'}),
    N('w','watch',0.2,1.6,'监听变更',{w:2.0,h:0.8,fill:'blue'}),
    N('lead','Leader',0.2,0.2,'ZAB 选主',{w:2.2,h:0.75,fill:'green'}),
    N('dubbo','Dubbo',2.8,1.6,'注册/发现',{w:2.2,h:0.8}),
  ],
  edges:[E('root','app'),E('root','svc'),E('svc','w'),E('svc','lead'),E('svc','dubbo',{dashed:true})],
  steps:[
    {title:'znode 类型', text:'持久、临时、顺序三种：临时节点随会话结束自动删除（sessionTimeout 由客户端指定，服务端默认钳在 4s–40s），顺序节点由父节点自增序号——服务发现就靠「临时 + 顺序」。', focus:['app','svc']},
    {title:'会话与心跳', text:'客户端连任意节点都行，会话绑定在集群上；断连后在超时内重连到别的节点，会话和临时节点仍然有效。超时才会清理，所以网络抖动要留足 session timeout。', focus:['svc']},
    {title:'watch 是一次性的', text:'watch 触发一次就失效，要重新注册；集群规模大时用手工注册容易漏事件，一般用 Curator 的 Cache/Listener 封装。', focus:['w'], states:{w:{fill:'blue',textColor:'#fff'}}},
    {title:'选主（ZAB）', text:'多数派投票，优先选 ZXID 最大的节点；只有拿到 quorum 才能对外服务，这就是 ZK 防脑裂的方式——少数派分区直接不可用。', focus:['lead'],states:{lead:{fill:'green',textColor:'#fff'}}},
    {title:'注册中心', text:'Dubbo 2.x 在 /dubbo/接口/providers 下建接口级临时节点；Dubbo 3 的应用级服务发现注册到 /services 下。实例下线节点消失；消费者订阅并 watch，变更时推送。注册中心只存元数据，调用不经过 ZK。', focus:['dubbo']},
    {title:'别拿它存大数据', text:'ZK 的写是全局顺序、走事务日志，吞吐低（万级 QPS），只适合小元数据与协调；配置量大的场景用 Nacos/Apollo。', focus:['root','app']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'节点',ids:['svc']},{color:'#2f5b8f',dot:true,label:'watch',ids:['w']},{color:'#3d7a52',dot:true,label:'选主',ids:['lead']}],
};

/* 值传递 */
const valuepass = {
  title: '基本类型传值，对象传引用副本',
  nodes: [
    N('caller','调用方',-5.0,1.6,'u1',{w:1.8,h:0.75}),
    N('m','方法',-2.6,1.6,'u = new',{w:2.0,h:0.8,fill:'yellow'}),
    N('copy','副本',0.2,2.4,'不影响外部引用',{w:2.6,h:0.8,fill:'green'}),
    N('field','改字段',0.2,0.8,'影响外部对象',{w:2.4,h:0.8,fill:'red'}),
    N('basic','基本类型',2.8,2.4,'值拷贝',{w:2.0,h:0.75}),
    N('eq','equals/hashCode',2.8,0.8,'契约',{w:2.4,h:0.75,fill:'blue'}),
  ],
  edges:[E('caller','m'),E('m','copy'),E('m','field'),E('caller','basic',{dashed:true}),E('copy','eq',{dashed:true})],
  steps:[
    {title:'值传递', text:'Java 只有值传递：基本类型传值，引用类型传的是「引用的副本」，两个引用指向同一对象。', focus:['caller','m']},
    {title:'重新赋值', text:'方法内让参数指向新对象，只是改了副本，外部引用不受影响——swap 交换不了就是这个原因。', focus:['copy']},
    {title:'改字段', text:'通过副本修改对象内容，外部能看到，因为还是同一个对象；数组/集合同理。', focus:['field']},
    {title:'String 特例', text:'String 不可变，方法内做拼接会生成新对象，外部不变；可变对象才会被改。', focus:['field']},
    {title:'包装类与缓存', text:'Integer 传的是引用副本，但它不可变，方法内赋值只是让副本指向新对象，外部不变；-128~127 缓存只影响 == 比较。', focus:['copy','field']},
    {title:'怎么交换', text:'要交换要么返回新值、要么用数组/自定义容器类/AtomicReference 承载；面试常考「为什么 swap 无效」。', focus:['caller']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'副本',ids:['copy']},{color:'#bf4327',dot:true,label:'改字段',ids:['field']},{color:'#2f5b8f',dot:true,label:'契约',ids:['eq']}],
};
/* Boot 启动 */
const bootstart = {
  title: 'SpringApplication.run 的关键阶段',
  nodes: [
    N('run','run()',-5.0,1.6,'入口',{w:1.8,h:0.75}),
    N('env','准备环境',-2.8,2.4,'配置/Profile',{w:2.2,h:0.75,fill:'yellow'}),
    N('ctx','创建上下文',-2.8,0.8,'AnnotationConfig',{w:2.4,h:0.75,fill:'blue'}),
    N('ref','refresh',0.6,1.6,'核心',{w:2.0,h:0.8,fill:'green'}),
    N('srv','启动容器',3.0,2.4,'Tomcat',{w:1.8,h:0.75}),
    N('evt','就绪事件',3.0,0.8,'ApplicationReady',{w:2.4,h:0.75}),
  ],
  edges:[E('run','env'),E('run','ctx'),E('ctx','ref'),E('ref','srv'),E('ref','evt')],
  steps:[
    {title:'环境', text:'创建 Environment，加载 application.yml/properties 与 Profile，决定后面哪些条件装配生效。', focus:['env']},
    {title:'上下文', text:'创建并准备 BeanFactory，注册内置的后置处理器（ConfigurationClassPostProcessor 等）。', focus:['ctx']},
    {title:'refresh', text:'解析配置类、执行 BFPP、实例化单例、启动内嵌容器；自动配置的候选也是在这一步按条件过滤注册的。', focus:['ref'],states:{ref:{fill:'green',textColor:'#fff'}}},
    {title:'自动配置', text:'@EnableAutoConfiguration 读取 AutoConfiguration.imports，再用 @ConditionalOnClass/@ConditionalOnMissingBean 过滤。', focus:['ref','env']},
    {title:'就绪', text:'发布 ContextRefreshedEvent、执行 ApplicationRunner/CommandLineRunner；此时端口已监听。', focus:['evt']},
    {title:'失败', text:'refresh 抛异常会销毁已创建的单例并关闭上下文，进程直接退出；排查看第一个 caused by。', focus:['ctx','ref']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'环境',ids:['env']},{color:'#2f5b8f',dot:true,label:'上下文',ids:['ctx']},{color:'#3d7a52',dot:true,label:'refresh',ids:['ref']}],
};
/* CAP */
const cap = {
  title: 'P 必选，C 与 A 取舍',
  nodes: [
    N('p','P 分区容忍',-5.0,1.6,'必须',{w:2.4,h:0.8,fill:'yellow'}),
    N('c','C 一致性',-2.6,2.4,'强一致',{w:2.2,h:0.75,fill:'blue'}),
    N('a','A 可用性',-2.6,0.8,'可用优先',{w:2.2,h:0.75,fill:'green'}),
    N('cp','CP 系统',0.6,2.4,'ZK/etcd',{w:2.0,h:0.75}),
    N('ap','AP 系统',0.6,0.8,'Eureka/Nacos',{w:2.4,h:0.75}),
    N('base','BASE',3.2,1.6,'最终一致',{w:2.0,h:0.8,fill:'yellow'}),
  ],
  edges:[E('p','c'),E('p','a'),E('c','cp'),E('a','ap'),E('ap','base',{dashed:true})],
  steps:[
    {title:'P 必选', text:'网络分区无法避免，所以真实系统只在 C 和 A 之间取舍；「CA 系统」只在没有分区时成立。', focus:['p']},
    {title:'CP', text:'选一致性：分区时少数派拒绝服务（ZK/etcd/Raft 系）；写多数派成功才返回。', focus:['cp'],states:{cp:{fill:'blue',textColor:'#fff'}}},
    {title:'AP', text:'选可用性：每个节点都能读写，可能返回旧值（Eureka、Cassandra）；靠最终一致收敛。', focus:['ap'],states:{ap:{fill:'green',textColor:'#fff'}}},
    {title:'BASE', text:'基本可用 + 软状态 + 最终一致，是 AP 的工程化表达；用对账/补偿兜底。', focus:['base']},
    {title:'按业务选', text:'支付/库存要 CP 或补偿；Feed/点赞/购物车可 AP；同一系统不同数据可以不同选择。', focus:['cp','ap']},
    {title:'常见误区', text:'CAP 的 C 是线性一致，不是「强一致」这么笼统；分区时的取舍才叫 CAP，平时延迟与一致性另有取舍（PACELC）。', focus:['base']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'P',ids:['p']},{color:'#2f5b8f',dot:true,label:'CP',ids:['cp']},{color:'#3d7a52',dot:true,label:'AP',ids:['ap']}],
};
/* 可观测性 */
const observe = {
  title: '指标 / 日志 / 链路',
  nodes: [
    N('m','Metrics',-5.0,2.4,'Prometheus',{w:2.2,h:0.8,fill:'yellow'}),
    N('l','Logs',-5.0,1.2,'ELK',{w:1.8,h:0.8,fill:'blue'}),
    N('t','Traces',-5.0,0.0,'OTel/Jaeger',{w:2.2,h:0.8,fill:'green'}),
    N('slo','SLO/告警',-1.4,1.2,'错误预算',{w:2.2,h:0.8}),
    N('trace','TraceId',1.4,1.2,'透传',{w:2.0,h:0.8}),
    N('root','排障',3.8,1.2,'下钻',{w:1.8,h:0.8}),
  ],
  edges:[E('m','slo'),E('l','slo'),E('t','trace'),E('trace','root'),E('slo','root',{dashed:true})],
  steps:[
    {title:'三支柱', text:'指标看趋势与告警、日志看细节与堆栈、链路看调用与耗时；三者靠 TraceId 串起来。', focus:['m','l','t']},
    {title:'SLO', text:'用 SLI（成功率/延迟）定义 SLO，再用错误预算决定能不能发版；告警用燃烧率而非单点阈值。', focus:['slo']},
    {title:'TraceId', text:'入口（网关）生成，经 HTTP header / MQ 属性全链路透传；跨线程用上下文传递，别只存在 ThreadLocal 里。', focus:['trace']},
    {title:'指标方法', text:'RED（Rate/Errors/Duration）看服务，USE（Utilization/Saturation/Errors）看资源；看 P99 而不是均值。', focus:['m']},
    {title:'排障顺序', text:'先看指标确定范围与时间点，再用日志/链路定位到具体实例与依赖，最后回到代码与变更。', focus:['root']},
    {title:'成本', text:'采样率、日志级别、保留期都要设；高基数标签（userId/orderId）会打爆时序库，用 exemplar 关联而不是当标签。', focus:['t','l']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'指标',ids:['m']},{color:'#2f5b8f',dot:true,label:'日志',ids:['l']},{color:'#3d7a52',dot:true,label:'链路',ids:['t']}],
};
/* Transformer */
const transformer = {
  title: '自注意力 + 前馈 + 残差',
  nodes: [
    N('tok','Token',-5.0,1.6,'embedding',{w:2.0,h:0.8}),
    N('att','自注意力',-2.6,1.6,'QK^T softmax V',{w:2.6,h:0.8,fill:'yellow'}),
    N('ffn','前馈',0.2,2.4,'MLP',{w:1.6,h:0.75}),
    N('res','残差/LN',0.2,0.8,'稳定训练',{w:2.2,h:0.75,fill:'blue'}),
    N('out','输出',2.8,1.6,'下一个 token',{w:2.0,h:0.8,fill:'green'}),
    N('kv','KV cache',5.0,1.6,'推理加速',{w:1.8,h:0.75}),
  ],
  edges:[E('tok','att'),E('att','ffn'),E('att','res'),E('res','out'),E('out','kv',{dashed:true})],
  steps:[
    {title:'注意力', text:'Q 与 K 点积算相关性、softmax 归一化成权重，再对 V 加权求和；除以 √d_k 防 softmax 饱和。', focus:['att'],states:{att:{fill:'yellow'}}},
    {title:'多头', text:'多组 Q/K/V 并行看不同子空间，再拼接投影；比单头能捕捉更多关系。', focus:['att']},
    {title:'前馈 + 残差', text:'FFN 做非线性变换，残差 + LayerNorm 稳定深层训练；位置编码补顺序信息。', focus:['ffn','res']},
    {title:'输出', text:'最后一层接 vocab 维度，softmax 预测下一个 token；训练用交叉熵，推理按温度采样。', focus:['out']},
    {title:'KV cache', text:'自回归生成时历史 K/V 不变，缓存起来避免重复计算；显存随序列长线性增长。', focus:['kv']},
    {title:'成本与优化', text:'prefill 吃算力、decode 吃显存带宽；优化靠 GQA/MQA、量化、PagedAttention、连续批处理。', focus:['kv','out']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'注意力',ids:['att']},{color:'#2f5b8f',dot:true,label:'稳定',ids:['res']},{color:'#3d7a52',dot:true,label:'输出',ids:['out']}],
};
/* 测试金字塔 */
const testpyramid = {
  title: '单测多、集成少、E2E 更少',
  nodes: [
    N('unit','单元测试',-5.0,2.4,'快/多',{w:2.2,h:0.8,fill:'green'}),
    N('int','集成测试',-5.0,1.2,'依赖真实',{w:2.2,h:0.8,fill:'yellow'}),
    N('e2e','端到端',-5.0,0.0,'慢/少',{w:2.0,h:0.8,fill:'red'}),
    N('ci','CI 门禁',-1.4,1.2,'必过',{w:2.0,h:0.8,fill:'blue'}),
    N('cov','覆盖率',1.4,1.2,'核心 70-80%',{w:2.2,h:0.8}),
    N('chaos','故障演练',3.8,1.2,'混沌',{w:2.0,h:0.8}),
  ],
  edges:[E('unit','ci'),E('int','ci'),E('e2e','ci'),E('ci','cov'),E('cov','chaos',{dashed:true})],
  steps:[
    {title:'单测', text:'测行为不测实现、mock 外部依赖，快而稳；这是数量最多的一层。', focus:['unit'],states:{unit:{fill:'green',textColor:'#fff'}}},
    {title:'集成', text:'用 Testcontainers 起真实依赖，验证 SQL、序列化、事务等链路问题。', focus:['int']},
    {title:'E2E', text:'只覆盖关键路径，慢且脆；数量要少，失败要能定位到具体环节。', focus:['e2e']},
    {title:'门禁', text:'CI 必过 + 静态分析 + 依赖漏洞扫描；覆盖率看关键路径，别只追数字。', focus:['ci']},
    {title:'演练', text:'混沌工程注入延迟/宕机，验证降级与告警；它是补充，不能替代测试。', focus:['chaos']},
    {title:'反模式', text:'倒金字塔（E2E 过多）、mock 一切、只追覆盖率、测试依赖执行顺序。', focus:['unit','e2e']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'单测',ids:['unit']},{color:'#f0cf68',dot:true,label:'集成',ids:['int']},{color:'#bf4327',dot:true,label:'E2E',ids:['e2e']}],
};

/* refresh 源码 */
const refreshflow = {
  title: 'refresh 十二步，分成四段',
  nodes: [
    N('p','准备',-5.0,1.6,'环境/BeanFactory',{w:2.6,h:0.8,fill:'yellow'}),
    N('b','后置处理',-2.4,1.6,'BFPP/BPP',{w:2.4,h:0.8,fill:'blue'}),
    N('i','实例化',0.4,2.4,'finishBeanFactoryInitialization',{w:3.2,h:0.8,fill:'green'}),
    N('f','完成',0.4,0.8,'onRefresh/finishRefresh',{w:2.8,h:0.8}),
    N('ck','循环依赖',3.4,2.4,'三级缓存',{w:2.0,h:0.75}),
    N('aop','AOP',3.4,0.8,'BPP 后置',{w:1.8,h:0.75}),
  ],
  edges:[E('p','b'),E('b','i'),E('i','f'),E('i','ck',{dashed:true}),E('i','aop',{dashed:true})],
  steps:[
    {title:'准备', text:'obtainFreshBeanFactory / prepareBeanFactory：创建 BeanFactory 并注册内置组件。', focus:['p']},
    {title:'后置处理', text:'invokeBeanFactoryPostProcessors 解析配置类、registerBeanPostProcessors 注册增强器。', focus:['b']},
    {title:'实例化', text:'finishBeanFactoryInitialization 创建所有单例：循环依赖、AOP 代理都在这一步。', focus:['i'],states:{i:{fill:'green',textColor:'#fff'}}},
    {title:'完成', text:'onRefresh 启动内嵌容器，finishRefresh 发布 ContextRefreshedEvent；Runner 在 refresh 之后才执行。', focus:['fin']},
    {title:'异常', text:'refresh 抛异常会销毁已创建单例并关闭容器，进程退出；排查看第一个 caused by。', focus:['i']},
    {title:'排查', text:'启动慢看 BFPP 与包扫描；Bean 不生效看条件装配与代理是否生成。', focus:['b','i']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'准备',ids:['p']},{color:'#2f5b8f',dot:true,label:'后置',ids:['b']},{color:'#3d7a52',dot:true,label:'实例化',ids:['i']}],
};
/* C++/Python */
const cppmem = {
  title: 'C++ 手动管理，Python GIL',
  nodes: [
    N('st','栈',-5.0,2.4,'自动释放',{w:1.8,h:0.75,fill:'green'}),
    N('hp','堆',-5.0,1.2,'new/delete',{w:2.0,h:0.75,fill:'yellow'}),
    N('raii','RAII',-5.0,0.0,'析构释放',{w:1.8,h:0.75,fill:'blue'}),
    N('gil','Python GIL',-1.4,1.2,'单线程执行',{w:2.2,h:0.8,fill:'red'}),
    N('proc','多进程',1.4,1.2,'绕开 GIL',{w:2.0,h:0.75}),
    N('go','协程',3.8,1.2,'用户态',{w:1.8,h:0.75}),
  ],
  edges:[E('st','raii'),E('hp','raii'),E('gil','proc'),E('proc','go',{dashed:true})],
  steps:[
    {title:'内存区', text:'栈自动分配释放、堆手动 new/delete、静态区与常量区随程序生命周期。', focus:['st','hp']},
    {title:'RAII', text:'构造获取资源、析构释放，异常安全；C++ 的核心资源管理思想。', focus:['raii'],states:{raii:{fill:'blue',textColor:'#fff'}}},
    {title:'智能指针', text:'unique_ptr 独占、shared_ptr 引用计数、weak_ptr 破循环；优先 unique，make_shared 一次分配更安全。', focus:['raii']},
    {title:'移动语义', text:'右值引用 + 移动构造把资源「偷」过来，避免深拷贝；std::move 只是类型转换。', focus:['hp']},
    {title:'Python 内存', text:'引用计数为主、分代 GC 处理循环引用；对象有开销，注意小对象与容器。', focus:['gil']},
    {title:'GIL', text:'同一时刻只有一个线程执行字节码；IO 等待会释放，CPU 密集用多进程或 C 扩展。', focus:['gil','proc']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'自动',ids:['st']},{color:'#f0cf68',dot:true,label:'手动',ids:['hp']},{color:'#bf4327',dot:true,label:'GIL',ids:['gil']}],
};
/* AI 工程链路 */
const rageng = {
  title: 'Prompt → 工具 → RAG → 评测',
  nodes: [
    N('p','Prompt',-5.0,1.6,'角色/约束/示例',{w:2.6,h:0.8,fill:'yellow'}),
    N('fc','Function Call',-2.4,1.6,'工具白名单',{w:2.6,h:0.8,fill:'blue'}),
    N('r','RAG',0.4,1.6,'检索增强',{w:1.8,h:0.8,fill:'green'}),
    N('o','输出校验',3.0,2.4,'格式/引用',{w:2.2,h:0.75}),
    N('e','评测',3.0,0.8,'黄金集/回归',{w:2.0,h:0.75,fill:'red'}),
    N('m','监控',5.2,1.6,'成本/延迟',{w:1.8,h:0.75}),
  ],
  edges:[E('p','fc'),E('fc','r'),E('r','o'),E('o','e'),E('e','m',{dashed:true})],
  steps:[
    {title:'Prompt', text:'结构化指令：角色 + 任务 + 约束 + 示例 + 输出格式；系统提示固定并复用 prefix cache。', focus:['p']},
    {title:'工具', text:'Function Call + MCP 白名单 + 参数 Schema 校验；工具输出当数据，防注入。', focus:['fc']},
    {title:'RAG', text:'检索增强并要求引用；无答案时拒答，别让模型自由发挥。', focus:['r'],states:{r:{fill:'green',textColor:'#fff'}}},
    {title:'编排与状态', text:'多步任务用状态机/图编排，检查点支持中断恢复；限制步数与 token 预算。', focus:['fc','p']},
    {title:'评测', text:'黄金集回归看准确率/忠实度；线上看采纳率、追问率与人工兜底率。', focus:['e']},
    {title:'监控与成本', text:'trace 记录每步 token 与延迟，做租户级配额；成本要能算到单次请求。', focus:['m','e']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'Prompt',ids:['p']},{color:'#2f5b8f',dot:true,label:'工具',ids:['fc']},{color:'#3d7a52',dot:true,label:'RAG',ids:['r']}],
};

/* 进程 vs 线程 */
const procthread = {
  title: '进程管资源，线程管调度',
  nodes: [
    N('proc','进程',-5.0,2.4,'独立地址空间',{w:2.6,h:0.85,fill:'yellow'}),
    N('thr','线程',-2.4,2.4,'共享地址空间',{w:2.4,h:0.85,fill:'green'}),
    N('addr','地址空间',-5.0,0.8,'页表独立',{w:2.2,h:0.75}),
    N('share','共享资源',-2.4,0.8,'堆/文件/全局',{w:2.4,h:0.75}),
    N('switch','切换代价',0.6,1.6,'换页表 vs 不换',{w:2.8,h:0.8,fill:'blue'}),
    N('ipc','通信',3.4,1.6,'IPC vs 共享变量',{w:2.8,h:0.8,fill:'red'}),
  ],
  edges:[E('proc','addr'),E('thr','share'),E('proc','switch'),E('thr','switch'),E('proc','ipc',{dashed:true}),E('thr','ipc',{dashed:true})],
  steps:[
    {title:'定义', text:'进程是资源分配单位（独立地址空间），线程是 CPU 调度单位（共享进程资源）。', focus:['proc','thr']},
    {title:'地址空间', text:'进程独立，线程共享堆、文件描述符与全局变量；栈是线程私有的。', focus:['addr','share']},
    {title:'切换', text:'线程切换只换栈与寄存器、不换页表；进程切换要换页表并刷 TLB，更贵。', focus:['switch'],states:{switch:{fill:'blue',textColor:'#fff'}}},
    {title:'通信', text:'进程用 IPC（管道/共享内存/socket），线程直接共享变量（要自己同步）。', focus:['ipc']},
    {title:'崩溃影响', text:'线程崩溃可能拖垮整个进程，进程隔离性更好；容器里注意 PID 命名空间与 init 进程。', focus:['proc']},
    {title:'选型', text:'CPU 密集用多进程/多线程，IO 密集用协程；隔离性要求高就多进程。', focus:['switch','ipc']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'进程',ids:['proc']},{color:'#3d7a52',dot:true,label:'线程',ids:['thr']},{color:'#2f5b8f',dot:true,label:'切换',ids:['switch']}],
};
/* 内存泄漏 */
const leak = {
  title: '老年代只涨不降，沿引用链找持有者',
  nodes: [
    N('obj','泄漏对象',-5.0,2.4,'该回收却活着',{w:2.6,h:0.85,fill:'red'}),
    N('root','GC Roots',-5.0,1.0,'静态/栈/线程',{w:2.2,h:0.8}),
    N('chain','引用链',-2.4,1.6,'谁持有它',{w:2.2,h:0.8,fill:'yellow'}),
    N('mat','MAT 支配树',0.4,2.4,'Retained Size',{w:2.6,h:0.8,fill:'blue'}),
    N('dump','Heap Dump',0.4,0.8,'jmap/jcmd',{w:2.2,h:0.8}),
    N('dumpflag','OOM 自动 dump',0.4,-0.6,'-XX:+HeapDumpOnOutOfMemoryError',{w:3.6,h:0.8,fill:'yellow'}),
    N('fix','修复+复测',3.4,1.6,'断引用/限容量',{w:2.6,h:0.8,fill:'green'}),
  ],
  edges:[E('obj','chain'),E('root','chain'),E('chain','mat'),E('dump','mat'),E('dumpflag','dump',{dashed:true}),E('mat','fix')],
  steps:[
    {title:'现象', text:'jstat 看老年代只涨不降、Full GC 后不回落，GC 时间越来越长、吞吐下降。', focus:['obj'],states:{obj:{fill:'red',textColor:'#fff'}}},
    {title:'先留证', text:'-XX:+HeapDumpOnOutOfMemoryError + HeapDumpPath 自动留证；线上用 jcmd GC.heap_dump，注意会 STW。', focus:['dump','dumpflag']},
    {title:'导出策略', text:'大堆 dump 很慢且占磁盘，挑低峰或用 JFR 采样；容器里确认 dump 目录有空间。', focus:['dump']},
    {title:'找链', text:'MAT 打开支配树，看 Retained Heap 最大的对象，再查 Path to GC Roots（排除弱/软引用）定位持有者。', focus:['chain','mat'],states:{mat:{fill:'blue',textColor:'#fff'}}},
    {title:'常见根因', text:'静态集合只增不减、ThreadLocal 未 remove、连接/流未关闭、缓存无上限、监听器注册未注销。', focus:['chain']},
    {title:'修复与验证', text:'断引用、限容量、改弱引用或加 TTL；压测复测老年代曲线与 Full GC 频率，别只改代码不验证。', focus:['fix']},
  ],
  legend:[{color:'#bf4327',dot:true,label:'泄漏对象',ids:['obj']},{color:'#f0cf68',dot:true,label:'引用链',ids:['chain']},{color:'#2f5b8f',dot:true,label:'MAT',ids:['mat']}],
};

/* 网络分层 */
const layers = {
  title: 'TCP/IP 四层，各自解决什么',
  nodes: [
    N('app','应用层',-5.0,2.4,'HTTP/DNS',{w:2.4,h:0.8,fill:'green'}),
    N('trans','传输层',-5.0,1.2,'TCP/UDP',{w:2.4,h:0.8,fill:'yellow'}),
    N('net','网络层',-5.0,0.0,'IP/ICMP',{w:2.2,h:0.8,fill:'blue'}),
    N('link','链路层',-5.0,-1.2,'以太网/ARP',{w:2.4,h:0.8,fill:'red'}),
    N('encap','封装/解封装',-1.2,1.2,'逐层加头',{w:2.6,h:0.8}),
    N('mtu','MTU/分片',1.8,1.2,'1500B',{w:2.0,h:0.8}),
  ],
  edges:[E('app','trans'),E('trans','net'),E('net','link'),E('app','encap',{dashed:true}),E('net','mtu',{dashed:true})],
  steps:[
    {title:'应用层', text:'HTTP/DNS/WebSocket 等；关心业务语义与数据格式，不关心怎么传输。', focus:['app']},
    {title:'传输层', text:'TCP 可靠有序、UDP 快不保证；用端口寻址，负责分段与重传。', focus:['trans'],states:{trans:{fill:'yellow'}}},
    {title:'网络层', text:'IP 寻址与路由，ICMP 用于探测与差错；负责跨网络转发。', focus:['net']},
    {title:'链路层', text:'MAC/ARP、MTU 分片；同一链路上的帧传输与错误检测。', focus:['link','mtu']},
    {title:'分层的代价', text:'每层加头部、封装/解封装有开销；MTU 1500 导致大包分片，影响吞吐。', focus:['mtu']},
    {title:'按层排障', text:'ping 通不通（网络层）→ telnet 端口（传输层）→ curl 看 HTTP（应用层）→ tcpdump 抓包，别一上来就抓包。', focus:['app','trans']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'应用',ids:['app']},{color:'#f0cf68',dot:true,label:'传输',ids:['trans']},{color:'#2f5b8f',dot:true,label:'网络',ids:['net']},{color:'#bf4327',dot:true,label:'链路',ids:['link']}],
};
/* AQS */
const aqs = {
  title: 'state + CLH 队列，抢不到就排队',
  nodes: [
    N('try','tryAcquire',-5.0,1.6,'CAS state',{w:2.4,h:0.8,fill:'yellow'}),
    N('ok','成功',-2.6,2.4,'拿到锁',{w:1.8,h:0.75,fill:'green'}),
    N('fail','失败',-2.6,0.8,'入队',{w:1.8,h:0.75,fill:'red'}),
    N('clh','CLH 队列',0.4,1.6,'双向链表',{w:2.4,h:0.8,fill:'blue'}),
    N('park','park',3.0,2.4,'阻塞',{w:1.8,h:0.75}),
    N('unpark','unpark',3.0,0.8,'唤醒后继',{w:2.0,h:0.75,fill:'green'}),
  ],
  edges:[E('try','ok'),E('try','fail'),E('fail','clh'),E('clh','park'),E('clh','unpark')],
  steps:[
    { title: '抢锁', text: 'tryAcquire 用 CAS 改 state（ReentrantLock 里 state 是重入次数），成功即拿到锁，失败才走队列——非公平锁可能直接插队成功。', focus:['try'],states:{try:{fill:'yellow'}}},
    { title: '失败入队', text: '把当前线程包装成 Node，CAS 挂到 CLH 双向队列尾部；head 是占位节点，不是持锁线程。', focus:['fail','clh'],states:{clh:{fill:'blue',textColor:'#fff'}}},
    { title: '自旋再阻塞', text: '入队后先看前驱是不是 head，是就再试一次；否则把前驱置为 SIGNAL 再 park，避免「刚 park 就被唤醒」的丢失唤醒。', focus:['park']},
    { title: '释放唤醒', text: 'unlock 时 state 减到 0 才真正释放，再 unpark 后继；后继醒来重新竞争，非公平下不一定拿到。', focus:['unpark'],states:{unpark:{fill:'green',textColor:'#fff'}}},
    { title: '中断与超时', text: 'acquireInterruptibly / tryAcquireNanos 走不同入口，park 被中断会抛异常或返回超时；Condition.await 用的是条件队列。', focus:['clh','park']},
    { title: '公平 vs 非公平', text: '公平锁在 tryAcquire 前先 hasQueuedPredecessors()，有人排队就不插队；非公平吞吐更高，但可能饿死队列里的线程。', focus:['try','clh']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'抢锁',ids:['try']},{color:'#2f5b8f',dot:true,label:'队列',ids:['clh']},{color:'#3d7a52',dot:true,label:'唤醒',ids:['unpark']}],
};
/* 页面置换 */
const paging = {
  title: '缺页时选谁换出：LRU / Clock',
  nodes: [
    N('f1','页框 1',-5.0,2.4,'最近使用',{w:2.0,h:0.75,fill:'green'}),
    N('f2','页框 2',-5.0,1.2,'较早',{w:2.0,h:0.75,fill:'yellow'}),
    N('f3','页框 3',-5.0,0.0,'最久未用',{w:2.2,h:0.75,fill:'red'}),
    N('new','新页请求',-1.4,1.2,'缺页中断',{w:2.2,h:0.8,fill:'blue'}),
    N('lru','LRU',1.6,2.4,'换最久未用',{w:2.0,h:0.75}),
    N('clock','Clock',1.6,0.0,'访问位扫描',{w:2.0,h:0.75}),
  ],
  edges:[E('new','f1'),E('new','lru'),E('new','clock'),E('lru','f3',{dashed:true}),E('clock','f3',{dashed:true})],
  steps:[
    {title:'缺页', text:'访问的页不在内存，触发缺页中断；先看是首次调入还是被换出过。', focus:['new']},
    {title:'选牺牲页', text:'LRU 选最久未用，Clock 用访问位近似；实际内核用 LRU 的变体（双链表 + 活跃/非活跃）。', focus:['lru','clock'],states:{lru:{fill:'yellow'}}},
    {title:'写回', text:'脏页要先写磁盘再换出，干净页可直接丢弃；写回是缺页慢的主因。', focus:['f3'],states:{f3:{fill:'red',textColor:'#fff'}}},
    {title:'抖动', text:'分配的页框少于工作集，就会频繁换入换出，CPU 看着忙但吞吐掉。', focus:['new']},
    {title:'工作集模型', text:'按工作集大小分配页框，避免抖动；容器里靠 memory limit + cgroup 控制。', focus:['new','lru']},
    {title:'调优', text:'减少 RSS、用大页、避免 swap、把热点放内存；先看 pgmajfault 与 si/so。', focus:['f3']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'热页',ids:['f1']},{color:'#f0cf68',dot:true,label:'LRU',ids:['lru']},{color:'#bf4327',dot:true,label:'牺牲页',ids:['f3']}],
};
/* inode */
const inode = {
  title: '目录存名字，inode 存元数据',
  nodes: [
    N('dir','目录项',-5.0,1.6,'name → ino',{w:2.4,h:0.8,fill:'yellow'}),
    N('ino','inode',-2.4,1.6,'权限/大小/块指针',{w:2.8,h:0.8,fill:'blue'}),
    N('blk','数据块',0.4,2.4,'直接/间接',{w:2.4,h:0.75,fill:'green'}),
    N('hard','硬链接',0.4,0.8,'共用 inode',{w:2.0,h:0.75}),
    N('soft','软链接',3.0,0.8,'存路径',{w:1.8,h:0.75}),
    N('full','inode 耗尽',3.0,2.4,'磁盘没满也写不进',{w:2.8,h:0.75,fill:'red'}),
  ],
  edges:[E('dir','ino'),E('ino','blk'),E('ino','hard'),E('ino','soft',{dashed:true}),E('ino','full',{dashed:true})],
  steps:[
    {title:'目录项', text:'目录里存的是「文件名 → inode 号」的映射，文件名本身不在 inode 里。', focus:['dir','ino']},
    {title:'inode', text:'存元数据（权限、大小、时间、块指针）；inode 数量在格式化时就固定了。', focus:['ino'],states:{ino:{fill:'blue',textColor:'#fff'}}},
    {title:'链接', text:'硬链接共用同一 inode、计数 +1；软链接是独立文件，内容存目标路径。', focus:['hard','soft']},
    {title:'耗尽', text:'inode 用完会报 ENOSPC（空间还有），df -i 能看到；小文件多时容易踩。', focus:['full']},
    {title:'删除', text:'link count 归零且没有进程持有打开句柄，才真正释放块；否则只是「文件名没了」。', focus:['hard']},
    {title:'排查', text:'df -i 看 inode、find 找小文件、lsof +L1 找已删除但被占用的文件。', focus:['full']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'目录',ids:['dir']},{color:'#2f5b8f',dot:true,label:'inode',ids:['ino']},{color:'#bf4327',dot:true,label:'耗尽',ids:['full']}],
};
/* 上下文切换 */
const ctx = {
  title: '进程切换换页表，线程切换不换',
  nodes: [
    N('user','用户态',-5.0,2.4,'应用代码',{w:2.0,h:0.75,fill:'green'}),
    N('kern','内核态',-3.0,2.4,'系统调用/中断',{w:2.4,h:0.75,fill:'yellow'}),
    N('save','保存上下文',-5.0,0.8,'寄存器/PC',{w:2.4,h:0.75}),
    N('restore','恢复上下文',-2.4,0.8,'另一个线程',{w:2.4,h:0.75}),
    N('tlb','换页表/TLB',0.6,2.4,'进程切换才做',{w:2.6,h:0.75,fill:'red'}),
    N('cost','开销',0.6,0.8,'几微秒',{w:1.8,h:0.75,fill:'blue'}),
  ],
  edges:[E('user','kern'),E('kern','save'),E('save','restore'),E('restore','user'),E('kern','tlb',{dashed:true}),E('save','cost',{dashed:true})],
  steps:[
    {title:'陷入内核', text:'系统调用、中断、异常都会从用户态切到内核态；这是最轻的一种切换。', focus:['user','kern']},
    {title:'保存/恢复', text:'保存寄存器、PC、栈指针，恢复另一上下文的；还要切换内核栈。', focus:['save','restore']},
    {title:'换地址空间', text:'进程切换要换页表、刷 TLB（或切 ASID），缓存也会变冷。', focus:['tlb'],states:{tlb:{fill:'red',textColor:'#fff'}}},
    {title:'开销', text:'几微秒一次，频繁切换会明显拖吞吐；线程数远超核数时尤其明显。', focus:['cost']},
    {title:'观测', text:'vmstat 的 cs、pidstat -w 的 cswch/nvcswch；被动切换多说明锁或 IO 等待严重。', focus:['cost']},
    {title:'怎么减少', text:'减少线程数、批量 IO、避免锁竞争、用协程；把 CPU 密集与 IO 密集分池。', focus:['save']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'用户态',ids:['user']},{color:'#f0cf68',dot:true,label:'内核态',ids:['kern']},{color:'#bf4327',dot:true,label:'换页表',ids:['tlb']}],
};
/* 分布式事务 */
const dtx = {
  title: '2PC / TCC / Saga / 消息',
  nodes: [
    N('tx','本地事务',-5.0,1.6,'单库',{w:2.0,h:0.75,fill:'green'}),
    N('pc','2PC',-2.6,2.4,'prepare/commit',{w:2.2,h:0.75,fill:'yellow'}),
    N('tcc','TCC',-2.6,0.8,'Try/Confirm/Cancel',{w:2.8,h:0.75,fill:'blue'}),
    N('saga','Saga',0.4,2.4,'正向+补偿',{w:2.0,h:0.75}),
    N('msg','消息',0.4,0.8,'本地消息表',{w:2.2,h:0.75,fill:'green'}),
    N('pick','按一致性选',3.0,1.6,'强/最终',{w:2.2,h:0.8}),
  ],
  edges:[E('tx','pc'),E('tx','tcc'),E('pc','saga',{dashed:true}),E('tcc','msg'),E('msg','pick'),E('saga','pick')],
  steps:[
    {title:'单库', text:'单库单表优先用本地事务，别为了「架构感」引入分布式事务。', focus:['tx']},
    {title:'强一致', text:'2PC/XA 同步阻塞、协调者单点，性能差；适合内部低频、强一致场景。', focus:['pc']},
    {title:'TCC', text:'Try-Confirm-Cancel 三段，业务侵入大，要处理空回滚/悬挂/幂等。', focus:['tcc']},
    {title:'长链路', text:'Saga 用补偿代替回滚，适合跨多服务的长流程；每步都要可逆且幂等。', focus:['saga']},
    {title:'最终一致', text:'本地消息表/事务消息 + 消费幂等，工程上最常用，吞吐好。', focus:['msg','pick']},
    {title:'怎么选', text:'能本地事务就本地；需要强一致且链路短用 TCC/XA；长链路或高并发用消息最终一致。', focus:['pick']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'2PC',ids:['pc']},{color:'#2f5b8f',dot:true,label:'TCC',ids:['tcc']},{color:'#3d7a52',dot:true,label:'消息',ids:['msg']}],
};
/* 一致性哈希 */
const chash = {
  title: '环 + 虚拟节点，只迁相邻区间',
  nodes: [
    N('ring','哈希环',-5.0,1.6,'0 ~ 2^32',{w:2.4,h:0.8,fill:'yellow'}),
    N('n1','节点 A',-2.6,2.4,'',{w:1.8,h:0.75,fill:'green'}),
    N('n2','节点 B',-2.6,0.8,'',{w:1.8,h:0.75,fill:'blue'}),
    N('v','虚拟节点',0.4,1.6,'每节点 100-200',{w:2.6,h:0.8,fill:'blue'}),
    N('key','key 路由',3.0,2.4,'顺时针第一个',{w:2.4,h:0.75}),
    N('move','增删节点',3.0,0.8,'只迁相邻',{w:2.2,h:0.75,fill:'green'}),
  ],
  edges:[E('ring','n1'),E('ring','n2'),E('ring','v'),E('v','key'),E('key','move',{dashed:true})],
  steps:[
    {title:'环', text:'把 0..2^32-1 组成一个环，节点按 hash 落到环上；key 也 hash 到环上。', focus:['ring','n1','n2']},
    {title:'路由', text:'从 key 位置顺时针找第一个节点（TreeMap.ceilingEntry），没有则取 firstEntry 回绕。', focus:['key']},
    {title:'虚拟节点', text:'每个物理节点映射成上百个虚拟节点，解决节点少时分布不均；也支持按权重分配。', focus:['v'],states:{v:{fill:'blue',textColor:'#fff'}}},
    {title:'迁移', text:'增删节点只影响相邻区间，其他 key 不动；这是它相比取模的最大优势。', focus:['move']},
    {title:'倾斜与热点', text:'虚拟节点解决「分布不均」，但解决不了单 key 热点；热点要拆分 key 或加本地缓存。', focus:['v','move']},
    {title:'实现细节', text:'TreeMap<Long, Node> 存环，key 用 MD5/一致性哈希函数；节点变更要重建环并广播。', focus:['ring','key']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'环',ids:['ring']},{color:'#3d7a52',dot:true,label:'节点',ids:['n1','n2']},{color:'#2f5b8f',dot:true,label:'虚拟节点',ids:['v']}],
};

/* 脑裂与选主 */
const raft = {
  title: '多数派选主，少数派不能写',
  nodes: [
    N('n1','节点 1',-5.0,2.4,'Follower',{w:2.0,h:0.75}),
    N('n2','节点 2',-5.0,1.2,'Candidate',{w:2.2,h:0.75,fill:'yellow'}),
    N('n3','节点 3',-5.0,0.0,'Follower',{w:2.0,h:0.75}),
    N('vote','投票',-1.4,1.2,'多数派',{w:2.0,h:0.8,fill:'blue'}),
    N('leader','Leader',1.4,2.4,'任期+1',{w:2.0,h:0.75,fill:'green'}),
    N('split','分区',1.4,0.0,'少数派只读',{w:2.2,h:0.75,fill:'red'}),
  ],
  edges:[E('n1','vote'),E('n2','vote'),E('n3','vote'),E('vote','leader'),E('vote','split',{dashed:true})],
  steps:[
    {title:'心跳超时', text:'Follower 在 election timeout 内没收到心跳，就变 Candidate 并把 term + 1。', focus:['n2']},
    {title:'拉票', text:'向其他节点发 RequestVote，拿到多数票当选 Leader；term 小的候选人会被拒绝。', focus:['vote'],states:{vote:{fill:'blue',textColor:'#fff'}}},
    {title:'日志复制', text:'Leader 收写请求追加日志并广播 AppendEntries，多数派确认后才提交并应用状态机。', focus:['leader'],states:{leader:{fill:'green',textColor:'#fff'}}},
    {title:'脑裂防护', text:'少数派分区既选不出 Leader 也不能提交写，避免双主；恢复后由多数派覆盖。', focus:['split']},
    {title:'日志一致性', text:'比较 (term, index)：Leader 强制 Follower 截断冲突后缀再补发，保证已提交日志不丢。', focus:['leader','vote']},
    {title:'工程细节', text:'随机化 election timeout 防活锁、快照/InstallSnapshot 追落后节点、成员变更用 joint consensus。', focus:['split']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'候选',ids:['n2']},{color:'#3d7a52',dot:true,label:'Leader',ids:['leader']},{color:'#bf4327',dot:true,label:'分区',ids:['split']}],
};
/* 粘包拆包 */
const sticky = {
  title: 'TCP 是字节流，应用要自己划边界',
  nodes: [
    N('s','发送方',-5.0,1.6,'write A/B',{w:2.0,h:0.8}),
    N('buf','字节流',-2.6,1.6,'无边界',{w:2.2,h:0.8,fill:'yellow'}),
    N('sticky','粘包',0.2,2.4,'两条合成一条',{w:2.4,h:0.75,fill:'red'}),
    N('half','拆包',0.2,0.8,'一条拆成两条',{w:2.4,h:0.75,fill:'red'}),
    N('len','长度字段',3.0,2.4,'LengthField',{w:2.4,h:0.75,fill:'green'}),
    N('sep','分隔符/定长',3.0,0.8,'LineBased',{w:2.6,h:0.75,fill:'green'}),
  ],
  edges:[E('s','buf'),E('buf','sticky'),E('buf','half'),E('sticky','len'),E('half','sep')],
  steps:[
    {title:'字节流', text:'TCP 是字节流，不保留消息边界；发送方两次 write 可能被接收方一次 read 读走。', focus:['buf']},
    {title:'两种现象', text:'粘包（多条合并）与拆包（一条被拆开）本质都是「边界丢失」，不是 TCP 的 bug。', focus:['sticky','half']},
    {title:'长度字段', text:'TLV：先读固定长度头拿到 body 长度，再读 body；最通用，Netty 的 LengthFieldBasedFrameDecoder。', focus:['len'],states:{len:{fill:'green',textColor:'#fff'}}},
    {title:'分隔符', text:'文本协议用 \n/\r\n 分隔（LineBasedFrameDecoder），要注意转义与单条最大长度。', focus:['sep']},
    {title:'定长/固定头', text:'定长最简单但浪费；HTTP 用 Content-Length 或 chunked 来表达边界。', focus:['len','sep']},
    {title:'UDP 也有边界问题吗', text:'UDP 保留消息边界，但会丢包/乱序；应用层仍要处理分片与重组。', focus:['buf']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'字节流',ids:['buf']},{color:'#bf4327',dot:true,label:'边界问题',ids:['sticky','half']},{color:'#3d7a52',dot:true,label:'解码器',ids:['len','sep']}],
};
/* 半连接队列 */
const synq = {
  title: 'SYN 队列与 accept 队列',
  nodes: [
    N('c','客户端',-5.0,1.6,'SYN',{w:1.8,h:0.75}),
    N('semi','半连接队列',-2.6,2.4,'SYN_RCVD',{w:2.6,h:0.8,fill:'yellow'}),
    N('full','全连接队列',-2.6,0.8,'ESTABLISHED',{w:2.8,h:0.8,fill:'green'}),
    N('app','应用 accept',0.6,1.6,'取走',{w:2.2,h:0.8,fill:'blue'}),
    N('flood','SYN Flood',3.2,2.4,'伪造源',{w:2.2,h:0.75,fill:'red'}),
    N('cookie','syncookies',3.2,0.8,'缓解',{w:2.2,h:0.75,fill:'green'}),
  ],
  edges:[E('c','semi'),E('semi','full'),E('full','app'),E('c','flood',{dashed:true}),E('flood','cookie',{dashed:true})],
  steps:[
    {title:'SYN 入队', text:'收到 SYN 后进入半连接队列（syn queue），服务端回 SYN+ACK 并等待客户端 ACK。', focus:['semi'],states:{semi:{fill:'yellow'}}},
    {title:'握手完成', text:'收到 ACK 后连接进入全连接队列（accept queue），等待应用 accept。', focus:['full'],states:{full:{fill:'green',textColor:'#fff'}}},
    {title:'应用取走', text:'accept 后从全连接队列移除；应用 accept 太慢会让队列满，表现为连接超时或 RST。', focus:['app']},
    {title:'队列满的后果', text:'半连接满丢 SYN（客户端重传），全连接满丢 ACK 或回 RST；backlog 与 somaxconn 要一起调。', focus:['semi','full']},
    {title:'SYN Flood', text:'伪造源 IP 耗尽半连接队列；开 syncookies（无状态应答）、限速、前端清洗。', focus:['flood','cookie']},
    {title:'怎么观测', text:'ss -s / netstat 看 SYN_RECV 堆积、ListenOverflows/ListenDrops；持续溢出说明 accept 跟不上。', focus:['full','app']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'半连接',ids:['semi']},{color:'#3d7a52',dot:true,label:'全连接',ids:['full']},{color:'#bf4327',dot:true,label:'攻击',ids:['flood']}],
};
/* 动态代理 */
const proxy2 = {
  title: 'JDK 接口代理 vs CGLIB 子类',
  nodes: [
    N('iface','接口',-5.0,2.4,'UserService',{w:2.4,h:0.8,fill:'yellow'}),
    N('impl','实现类',-2.4,2.4,'UserServiceImpl',{w:2.8,h:0.8}),
    N('jdk','JDK Proxy',-5.0,0.8,'InvocationHandler',{w:2.8,h:0.8,fill:'blue'}),
    N('cglib','CGLIB',-2.4,0.8,'子类字节码',{w:2.4,h:0.8,fill:'green'}),
    N('aop','Spring AOP',0.6,1.6,'Boot 默认 CGLIB',{w:2.4,h:0.8}),
    N('limit','限制',3.2,1.6,'final/private 不能代理',{w:3.0,h:0.8,fill:'red'}),
  ],
  edges:[E('iface','jdk'),E('impl','jdk'),E('impl','cglib'),E('jdk','aop'),E('cglib','aop'),E('aop','limit',{dashed:true})],
  steps:[
    {title:'JDK 动态代理', text:'基于接口生成代理类，方法调用进 InvocationHandler；目标类必须实现接口，否则用不了。', focus:['iface','jdk']},
    {title:'CGLIB', text:'通过 ASM 生成子类并重写方法，不需要接口；final 类/final 方法/private 方法拦不到。', focus:['cglib'],states:{cglib:{fill:'green',textColor:'#fff'}}},
    {title:'Spring 怎么选', text:'有接口默认 JDK 代理，没接口用 CGLIB；Spring Boot 2.x 起默认 proxyTargetClass=true（统一 CGLIB）。', focus:['aop']},
    {title:'性能差异', text:'CGLIB 生成慢、调用快；JDK 生成快、调用略慢，JDK 8+ 差距已很小，别为性能纠结。', focus:['jdk','cglib']},
    {title:'边界', text:'private/static/final 方法、自调用都不走代理；JDK 17+ 用 CGLIB 要注意模块 opens 限制。', focus:['limit']},
    {title:'怎么选', text:'需要强制 CGLIB 设 proxyTargetClass=true；能被接口抽象就优先接口，组合比继承更稳。', focus:['aop']},
  ],
  legend:[{color:'#2f5b8f',dot:true,label:'JDK',ids:['jdk']},{color:'#3d7a52',dot:true,label:'CGLIB',ids:['cglib']},{color:'#bf4327',dot:true,label:'限制',ids:['limit']}],
};
/* 负载均衡与服务发现 */
const lb = {
  title: '注册中心 + 负载均衡选实例',
  nodes: [
    N('reg','注册中心',-5.0,1.6,'Nacos/ZK',{w:2.4,h:0.8,fill:'yellow'}),
    N('list','实例列表',-2.6,1.6,'推送',{w:2.2,h:0.8}),
    N('rr','轮询/加权',0.2,2.4,'简单',{w:2.0,h:0.75,fill:'green'}),
    N('hash','一致性哈希',0.2,0.8,'粘滞',{w:2.4,h:0.75,fill:'blue'}),
    N('least','最少连接',3.0,2.4,'负载感知',{w:2.4,h:0.75}),
    N('health','健康检查',3.0,0.8,'剔除',{w:2.2,h:0.75,fill:'red'}),
  ],
  edges:[E('reg','list'),E('list','rr'),E('list','hash'),E('list','least'),E('least','health',{dashed:true})],
  steps:[
    {title:'注册', text:'服务启动时把地址与元数据注册到注册中心，定期心跳。', focus:['reg']},
    {title:'发现', text:'客户端拉取或订阅推送实例列表，本地缓存；注册中心不可用时靠缓存兜底。', focus:['list']},
    {title:'负载均衡', text:'轮询/加权/一致性哈希/最少连接；有状态服务用哈希保证同一 key 落同一实例。', focus:['rr','hash','least']},
    {title:'健康检查', text:'心跳/主动探测摘除不健康实例；摘除要快，避免请求打到坏实例。', focus:['health']},
    {title:'会话保持', text:'粘性会话会带来倾斜与故障放大，优先把服务改成无状态 + 集中式 session。', focus:['hash']},
    {title:'就近与容灾', text:'同机房优先、跨机房兜底；权重可做灰度与流量调度。', focus:['least','health']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'注册中心',ids:['reg']},{color:'#3d7a52',dot:true,label:'轮询',ids:['rr']},{color:'#2f5b8f',dot:true,label:'哈希',ids:['hash']}],
};
/* 灰度/蓝绿 */
const release = {
  title: '蓝绿切换 vs 灰度放量',
  nodes: [
    N('lb','入口',-5.0,1.6,'Nginx/网关',{w:2.4,h:0.8}),
    N('blue','蓝',-2.6,2.4,'旧版本',{w:1.8,h:0.75,fill:'blue'}),
    N('green','绿',-2.6,0.8,'新版本',{w:1.8,h:0.75,fill:'green'}),
    N('canary','金丝雀',0.4,2.4,'按比例/标签',{w:2.4,h:0.8,fill:'yellow'}),
    N('switch','切换',0.4,0.8,'DNS/VIP',{w:2.0,h:0.75}),
    N('rollback','回滚',3.0,1.6,'秒级',{w:2.0,h:0.8,fill:'red'}),
  ],
  edges:[E('lb','blue'),E('lb','green'),E('lb','canary'),E('lb','switch'),E('canary','rollback',{dashed:true}),E('switch','rollback',{dashed:true})],
  steps:[
    {title:'蓝绿', text:'两套完全独立的环境，切流量换版本；资源翻倍，切换快、回滚也快。', focus:['blue','green']},
    {title:'金丝雀', text:'小比例放量（1%→5%→20%→100%），观察错误率与 P99；适合无法整环境复制的场景。', focus:['canary'],states:{canary:{fill:'yellow'}}},
    {title:'切换', text:'DNS/VIP、网关权重或服务注册权重；数据库变更要兼容新旧版本。', focus:['switch']},
    {title:'回滚', text:'指标异常一键切回；回滚预案要演练过，别等出事才找按钮。', focus:['rollback']},
    {title:'数据库兼容', text:'先加字段后删字段、双写双读过渡，避免新旧版本同时跑时字段缺失。', focus:['switch','rollback']},
    {title:'观测门禁', text:'错误率、P99、业务指标（下单/支付成功率）三项都要看，任一不达标就停。', focus:['rollback','canary']},
  ],
  legend:[{color:'#2f5b8f',dot:true,label:'蓝',ids:['blue']},{color:'#3d7a52',dot:true,label:'绿',ids:['green']},{color:'#f0cf68',dot:true,label:'灰度',ids:['canary']}],
};
/* 分布式 ID */
const distid = {
  title: '雪花 / 号段 / 基因法',
  nodes: [
    N('snow','雪花',-5.0,2.4,'时间+机器+序列',{w:2.8,h:0.8,fill:'yellow'}),
    N('seg','号段',-5.0,0.8,'批量取号',{w:2.2,h:0.8,fill:'blue'}),
    N('gene','基因法',-1.4,1.6,'分片键进 ID',{w:2.4,h:0.8,fill:'green'}),
    N('time','时钟回拨',1.6,2.4,'风险',{w:2.0,h:0.75,fill:'red'}),
    N('shard','分片路由',1.6,0.8,'避免二次查询',{w:2.4,h:0.75}),
    N('uniq','全局唯一',3.8,1.6,'趋势递增',{w:2.2,h:0.8}),
  ],
  edges:[E('snow','time'),E('snow','uniq'),E('seg','uniq'),E('gene','shard')],
  steps:[
    {title:'雪花', text:'1 位符号位 + 41 位时间 + 10 位机器 + 12 位序列，共 64 位、单机每毫秒 4096 个；趋势递增对 B+ 树友好。', focus:['snow'],states:{snow:{fill:'yellow'}}},
    {title:'时钟回拨', text:'回拨少就等待追平、多就拒绝服务或报警；多实例必须保证机器位唯一（ZK/配置中心分配）。', focus:['time']},
    {title:'号段', text:'DB 批量取号（step 1000）缓存在内存按需分配，DB 压力小、ID 连续；缺点是有界且重启会跳段。', focus:['seg']},
    {title:'基因法', text:'把分片位嵌进 ID（如用户 ID 后几位），按用户路由时不用再查映射表；要求分片数固定或是 2 的幂。', focus:['gene','shard']},
    {title:'Redis INCR', text:'实现最简单、天然递增，但依赖 Redis 可用性与持久化；重启丢数据要接受跳号或换方案。', focus:['snow']},
    {title:'怎么选', text:'看三点：是否趋势递增（索引友好）、可用性要求、长度是否超 JS 安全整数（53 位）；多数场景雪花 + 号段兜底。', focus:['snow','seg','gene']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'雪花',ids:['snow']},{color:'#2f5b8f',dot:true,label:'号段',ids:['seg']},{color:'#3d7a52',dot:true,label:'基因法',ids:['gene']}],
};
/* Netty Pipeline */
const pipeline = {
  title: 'EventLoop + ChannelPipeline',
  nodes: [
    N('boss','Boss',-5.0,2.4,'accept',{w:1.8,h:0.75}),
    N('worker','Worker',-5.0,0.8,'IO 事件',{w:1.8,h:0.75}),
    N('el','EventLoop',-2.6,1.6,'单线程多 Channel',{w:2.8,h:0.8,fill:'yellow'}),
    N('pipe','Pipeline',0.4,2.4,'ChannelHandler 链',{w:2.2,h:0.8,fill:'blue'}),
    N('dec','解码',0.4,0.8,'ByteBuf→对象',{w:2.2,h:0.75}),
    N('biz','业务 Handler',3.0,1.6,'别阻塞',{w:2.4,h:0.8,fill:'green'}),
  ],
  edges:[E('boss','worker'),E('worker','el'),E('el','pipe'),E('pipe','dec'),E('dec','biz')],
  steps:[
    {title:'线程模型', text:'Boss EventLoop 只负责 accept，Worker EventLoop 处理读写；一个 Channel 固定绑定一个 EventLoop。', focus:['boss','worker']},
    {title:'EventLoop', text:'一个线程管多个 Channel，任务是串行执行的，所以 Handler 里不用加锁。', focus:['el'],states:{el:{fill:'yellow'}}},
    {title:'Pipeline', text:'Inbound 从 head 到 tail、Outbound 从 tail 到 head；Handler 的添加顺序决定处理顺序。', focus:['pipe','dec']},
    {title:'编解码', text:'解码器放最前（处理粘包），编码器放最后；业务 Handler 只处理完整消息。', focus:['dec']},
    {title:'业务线程池', text:'耗时任务丢业务线程池，别在 EventLoop 里阻塞；否则同一线程上的其他 Channel 全部卡住。', focus:['biz']},
    {title:'常见坑', text:'非 @Sharable 的 Handler 被多个 Pipeline 复用、ByteBuf 忘记 release 导致泄漏、异常未捕获导致连接不断开。', focus:['pipe','biz']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'EventLoop',ids:['el']},{color:'#2f5b8f',dot:true,label:'Pipeline',ids:['pipe']},{color:'#3d7a52',dot:true,label:'业务',ids:['biz']}],
};

/* 惊群/活锁/饥饿 */
const thundering = {
  title: '惊群、活锁、饥饿',
  nodes: [
    N('w','等待事件',-5.0,2.4,'多线程',{w:2.2,h:0.75}),
    N('all','全部唤醒',-5.0,1.2,'惊群',{w:2.0,h:0.75,fill:'red'}),
    N('one','只有一个成功',-2.4,1.2,'其余白醒',{w:2.6,h:0.75}),
    N('live','活锁',0.6,2.4,'互相让路',{w:2.0,h:0.75,fill:'yellow'}),
    N('starve','饥饿',0.6,0.8,'长期抢不到',{w:2.2,h:0.75,fill:'blue'}),
    N('fix','EPOLLEXCLUSIVE/公平锁',3.2,1.6,'缓解',{w:3.2,h:0.8,fill:'green'}),
  ],
  edges:[E('w','all'),E('all','one'),E('w','live',{dashed:true}),E('w','starve',{dashed:true}),E('one','fix',{dashed:true})],
  steps:[
    {title:'惊群', text:'多个进程/线程同时被唤醒抢同一个事件，只有一个成功，其余白唤醒——accept 惊群是典型。', focus:['all','one'],states:{all:{fill:'red',textColor:'#fff'}}},
    {title:'活锁', text:'线程不断重试、互相让路却没有进展；和死锁的区别是「一直在动但没结果」。', focus:['live']},
    {title:'饥饿', text:'调度不公平导致某些线程长期拿不到资源；非公平锁在高竞争下可能出现。', focus:['starve']},
    {title:'修复：独占唤醒', text:'Nginx accept_mutex、内核 EPOLLEXCLUSIVE、SO_REUSEPORT 分流，让同一时刻只有一个被唤醒。', focus:['fix']},
    {title:'修复：退避与公平', text:'随机退避打散重试、公平锁/队列保证顺序；分布式锁用排队而不是全部抢。', focus:['fix']},
    {title:'怎么观测', text:'看上下文切换（vmstat cs）、唤醒次数与 CPU 空转；惊群表现为 CPU 高但吞吐不涨。', focus:['all']},
  ],
  legend:[{color:'#bf4327',dot:true,label:'惊群',ids:['all']},{color:'#f0cf68',dot:true,label:'活锁',ids:['live']},{color:'#2f5b8f',dot:true,label:'饥饿',ids:['starve']}],
};
/* TLAB */
const tlab = {
  title: '每个线程在 Eden 里有一块私有缓冲',
  nodes: [
    N('eden','Eden',-5.0,1.6,'共享',{w:2.2,h:0.8,fill:'yellow'}),
    N('t1','TLAB 1',-2.4,2.4,'线程 1',{w:2.0,h:0.75,fill:'green'}),
    N('t2','TLAB 2',-2.4,0.8,'线程 2',{w:2.0,h:0.75,fill:'blue'}),
    N('ptr','指针碰撞',0.6,1.6,'无锁分配',{w:2.2,h:0.8}),
    N('new','TLAB 用完',3.0,2.4,'再申请',{w:2.0,h:0.75}),
    N('big','大对象',3.0,0.8,'直接 Eden/老年代',{w:2.6,h:0.75,fill:'red'}),
  ],
  edges:[E('eden','t1'),E('eden','t2'),E('t1','ptr'),E('t2','ptr'),E('ptr','new'),E('ptr','big',{dashed:true})],
  steps:[
    {title:'私有缓冲', text:'每个线程在 Eden 里分一块 TLAB（-XX:TLABSize 可调），线程在自己的块里分配，天然无锁。', focus:['t1','t2'],states:{t1:{fill:'green',textColor:'#fff'}}},
    {title:'指针碰撞', text:'TLAB 内只移动 top 指针即可分配，不需要 CAS；这是 Java 分配快的核心原因之一。', focus:['ptr']},
    {title:'用完再要', text:'TLAB 用完申请新的，或退化到 Eden 共享区走 CAS；TLAB 太小会频繁申请，太大会浪费。', focus:['new']},
    {title:'大对象', text:'超过阈值（-XX:PretenureSizeThreshold 或 TLAB 剩余）直接在 Eden 或老年代分配，绕过 TLAB。', focus:['big']},
    {title:'浪费与调优', text:'TLAB 有 waste 目标（-XX:TLABWasteTargetPercent，默认 1%）；线程非常多时把 TLAB 调小，否则 Eden 被切碎。', focus:['new']},
    {title:'怎么观测', text:'-Xlog:gc+tlab=trace（JDK 8 用 PrintTLAB）看分配次数与浪费率，配合 GC 日志判断是分配太快还是 TLAB 配置不合适。', focus:['ptr','new']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'TLAB',ids:['t1']},{color:'#2f5b8f',dot:true,label:'TLAB2',ids:['t2']},{color:'#bf4327',dot:true,label:'大对象',ids:['big']}],
};
/* 序列化对比 */
const serialize = {
  title: 'Protobuf vs JSON vs Java 序列化',
  nodes: [
    N('pb','Protobuf',-5.0,2.4,'二进制/IDL',{w:2.4,h:0.8,fill:'green'}),
    N('json','JSON',-5.0,0.8,'文本/可读',{w:2.0,h:0.8,fill:'yellow'}),
    N('java','Java 序列化',-2.4,1.6,'体积大/不跨语言',{w:2.8,h:0.8,fill:'red'}),
    N('size','体积',0.6,2.4,'pb 最小',{w:1.8,h:0.75}),
    N('speed','速度',0.6,0.8,'pb 快',{w:1.8,h:0.75}),
    N('pick','选型',3.0,1.6,'内部 RPC 用 pb',{w:2.4,h:0.8,fill:'blue'}),
  ],
  edges:[E('pb','size'),E('pb','speed'),E('json','size',{dashed:true}),E('java','size',{dashed:true}),E('speed','pick')],
  steps:[
    {title:'Protobuf', text:'二进制、强 schema、跨语言，体积与解析速度都优；字段号是兼容性关键，别复用已删除的号。', focus:['pb'],states:{pb:{fill:'green',textColor:'#fff'}}},
    {title:'JSON', text:'可读、通用、调试友好；体积大、解析慢，适合对外 API 与配置。', focus:['json']},
    {title:'Java 序列化', text:'不跨语言、体积大、反序列化有漏洞风险（gadget chain），生产 RPC 基本不用。', focus:['java']},
    {title:'Hessian/Kryo', text:'RPC 常用，体积小于 JSON；注意版本兼容（字段增删）与类白名单安全。', focus:['java','pb']},
    {title:'选型', text:'内部 RPC 用 Protobuf，对外 API 用 JSON，日志/事件用 JSON 便于排查；不要一套打天下。', focus:['pick']},
    {title:'兼容性', text:'加字段给默认值、删字段用 reserved、不要改字段类型；跨版本要留兼容测试。', focus:['pb']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'Protobuf',ids:['pb']},{color:'#f0cf68',dot:true,label:'JSON',ids:['json']},{color:'#bf4327',dot:true,label:'Java',ids:['java']}],
};
/* 两地三中心 */
const dr = {
  title: '同城双活 + 异地灾备',
  nodes: [
    N('a','同城 A',-5.0,2.4,'双活',{w:2.0,h:0.75,fill:'green'}),
    N('b','同城 B',-5.0,0.8,'双活',{w:2.0,h:0.75,fill:'green'}),
    N('sync','同步复制',-2.4,1.6,'RPO≈0',{w:2.2,h:0.8,fill:'blue'}),
    N('c','异地 C',0.6,1.6,'灾备',{w:1.8,h:0.75,fill:'yellow'}),
    N('async','异步复制',3.0,2.4,'RPO 分钟级',{w:2.4,h:0.75}),
    N('switch','切换',3.0,0.8,'RTO 小时级',{w:2.2,h:0.75,fill:'red'}),
  ],
  edges:[E('a','sync'),E('b','sync'),E('sync','c'),E('c','async'),E('async','switch',{dashed:true})],
  steps:[
    {title:'同城双活', text:'两个机房同时对外服务，流量按 DNS/网关就近接入；单机房故障可秒级切走。', focus:['a','b']},
    {title:'同步复制', text:'同城用同步复制，RPO 接近 0；代价是写延迟增加（多一次跨机房 RTT）。', focus:['sync'],states:{sync:{fill:'blue',textColor:'#fff'}}},
    {title:'异地灾备', text:'第三地异步复制，RPO 分钟级；只读或冷备，别指望它承接全量写。', focus:['c','async']},
    {title:'切换', text:'DNS/网关切流，先只读再全量；切前确认数据追平，切后核对关键指标与对账。', focus:['switch']},
    {title:'演练', text:'明确 RTO/RPO 目标，定期演练切换与切回；没演练过的预案等于没有。', focus:['switch']},
    {title:'成本', text:'三中心成本高，按业务分级：核心交易同城双活 + 异地冷备，非核心单机房多可用区。', focus:['a','c']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'同城',ids:['a','b']},{color:'#2f5b8f',dot:true,label:'同步',ids:['sync']},{color:'#f0cf68',dot:true,label:'异地',ids:['c']}],
};
/* 双写/延迟双删 */
const dualwrite = {
  title: '双写会覆盖，延迟双删降概率',
  nodes: [
    N('db','更新 DB',-5.0,1.6,'事务',{w:2.0,h:0.8}),
    N('cache','缓存',-2.6,1.6,'删/写',{w:1.8,h:0.8}),
    N('race','并发回填',0.4,2.4,'旧值',{w:2.0,h:0.75,fill:'red'}),
    N('del1','删一次',0.4,0.8,'立即',{w:1.8,h:0.75}),
    N('del2','再删一次',3.0,2.4,'延迟 500ms-1s',{w:2.6,h:0.75,fill:'green'}),
    N('binlog','binlog 订阅',3.0,0.8,'canal',{w:2.2,h:0.75,fill:'blue'}),
  ],
  edges:[E('db','cache'),E('cache','race'),E('cache','del1'),E('del1','del2'),E('del2','binlog',{dashed:true})],
  steps:[
    {title:'双写风险', text:'同时更新 DB 和缓存，两个并发请求的写入顺序不可控，旧值可能覆盖新值。', focus:['db','cache'],states:{race:{fill:'red'}}},
    {title:'删除优先', text:'Cache-Aside：更新 DB 后删缓存，让下次读回源，避免「更新缓存」的并发覆盖与无效写。', focus:['del1']},
    {title:'延迟再删', text:'删完可能还有读请求把旧值回填，延迟（如 500ms）再删一次，覆盖这个窗口。', focus:['del2'],states:{del2:{fill:'green',textColor:'#fff'}}},
    {title:'最终方案', text:'binlog 订阅（canal）异步删缓存：顺序可控、业务无侵入，最终一致更稳。', focus:['binlog']},
    {title:'为什么不是更新', text:'更新缓存有两种坑：并发写互相覆盖、以及写多读少时算了却没人读。', focus:['cache']},
    {title:'兜底', text:'短 TTL + 互斥重建 + 不一致监控；要强一致只能读写都走 DB，缓存只做加速。', focus:['del2','binlog']},
  ],
  legend:[{color:'#bf4327',dot:true,label:'竞态',ids:['race']},{color:'#3d7a52',dot:true,label:'延迟删',ids:['del2']},{color:'#2f5b8f',dot:true,label:'binlog',ids:['binlog']}],
};
/* gossip/槽迁移 */
const slot = {
  title: 'Redis Cluster：gossip 传播状态，槽迁移 ASK/MOVED',
  nodes: [
    N('n1','节点 1',-5.0,2.4,'主',{w:1.8,h:0.75}),
    N('n2','节点 2',-5.0,0.8,'主',{w:1.8,h:0.75}),
    N('gossip','gossip',-2.4,1.6,'ping/pong',{w:2.2,h:0.8,fill:'yellow'}),
    N('slot','16384 槽',0.6,2.4,'分配',{w:2.0,h:0.75,fill:'blue'}),
    N('mig','迁移',0.6,0.8,'MIGRATING',{w:2.2,h:0.75}),
    N('ask','ASK/MOVED',3.0,1.6,'重定向',{w:2.4,h:0.8,fill:'green'}),
  ],
  edges:[E('n1','gossip'),E('n2','gossip'),E('gossip','slot'),E('slot','mig'),E('mig','ask')],
  steps:[
    {title:'gossip', text:'节点间周期（约 1 秒）随机互 ping，交换槽位图与节点状态；集群总线端口 = 服务端口 + 10000，防火墙要放行。', focus:['gossip']},
    {title:'槽分配', text:'16384 个槽分配给主节点，默认平均分；用 CLUSTER ADDSLOTS / redis-cli --cluster reshard 调整。', focus:['slot']},
    {title:'迁移', text:'源节点标 MIGRATING、目标标 IMPORTING，用 MIGRATE 逐 key 搬；迁移期间该槽的请求可能被 ASK 重定向。', focus:['mig'],states:{mig:{fill:'yellow'}}},
    {title:'重定向', text:'ASK 是临时跳转（客户端先发 ASKING、不更新槽表），MOVED 是永久迁移（更新本地槽表）。', focus:['ask']},
    {title:'故障转移', text:'主节点下线后，从节点发起选举，需要多数派主节点投票；当选者接管槽位并广播，客户端靠 MOVED 纠正。', focus:['slot']},
    {title:'跨槽限制', text:'多 key 命令要求同槽，否则 CROSSSLOT；用 hash tag（如 {user1}:name、{user1}:age）把相关 key 绑到同一槽。', focus:['slot','ask']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'gossip',ids:['gossip']},{color:'#2f5b8f',dot:true,label:'槽',ids:['slot']},{color:'#3d7a52',dot:true,label:'重定向',ids:['ask']}],
};
/* GTID */
const gtid = {
  title: '全局事务号，切主不用算位点',
  nodes: [
    N('m','主库',-5.0,1.6,'执行事务',{w:2.0,h:0.8,fill:'yellow'}),
    N('g','GTID',-2.6,1.6,'uuid:事务号',{w:2.4,h:0.8,fill:'blue'}),
    N('bin','binlog',0.2,2.4,'带 GTID',{w:2.0,h:0.75}),
    N('s','从库',0.2,0.8,'自动定位',{w:2.0,h:0.75,fill:'green'}),
    N('fail','切主',3.0,2.4,'无需算位点',{w:2.2,h:0.75}),
    N('chk','已执行集合',3.0,0.8,'幂等',{w:2.4,h:0.75}),
  ],
  edges:[E('m','g'),E('g','bin'),E('bin','s'),E('s','fail',{dashed:true}),E('s','chk',{dashed:true})],
  steps:[
    {title:'生成', text:'每个事务分配一个 server_uuid:seq，全局唯一；从库用 executed_gtid_set 记录已执行集合。', focus:['g'],states:{g:{fill:'blue',textColor:'#fff'}}},
    {title:'传输', text:'binlog 事件里带 GTID，从库应用后把该 GTID 加入已执行集合，重复的自动跳过。', focus:['bin']},
    {title:'定位', text:'MASTER_AUTO_POSITION=1 时从库上报自己的集合，主库自动补发缺失事务，不用手算 file+pos。', focus:['s']},
    {title:'切主', text:'新主按 GTID 集合补数据，天然幂等、不会重复执行；位点方式一旦算错就会漏数据或重放。', focus:['fail','chk']},
    {title:'限制', text:'gtid_mode=ON 要配 enforce_gtid_consistency=ON；不能随意跳过事务，部分 DDL 与多源复制需要额外注意 uuid 冲突。', focus:['g']},
    {title:'运维', text:'切主前确认 Seconds_Behind_Master（8.0.22 起改名 Seconds_Behind_Source）与 GTID 已追平，再用 CHANGE REPLICATION SOURCE TO 指向新主。', focus:['s','fail']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'主库',ids:['m']},{color:'#2f5b8f',dot:true,label:'GTID',ids:['g']},{color:'#3d7a52',dot:true,label:'从库',ids:['s']}],
};
/* SLI/SLO */
const slo = {
  title: 'SLI 指标 → SLO 目标 → 错误预算',
  nodes: [
    N('sli','SLI',-5.0,2.4,'成功率/P99',{w:2.2,h:0.8,fill:'yellow'}),
    N('slo2','SLO',-5.0,0.8,'99.9%',{w:1.8,h:0.8,fill:'blue'}),
    N('budget','错误预算',-2.4,1.6,'0.1%',{w:2.2,h:0.8,fill:'green'}),
    N('alert','告警',0.6,2.4,'燃尽率',{w:1.8,h:0.75}),
    N('freeze','冻结发布',0.6,0.8,'预算用完',{w:2.2,h:0.75,fill:'red'}),
    N('review','复盘',3.0,1.6,'改进',{w:1.8,h:0.75}),
  ],
  edges:[E('sli','slo2'),E('slo2','budget'),E('budget','alert'),E('budget','freeze'),E('freeze','review')],
  steps:[
    {title:'SLI', text:'用户可感知的指标：成功率、延迟（P99）、可用性；从入口（网关）采最真实。', focus:['sli']},
    {title:'SLO', text:'定目标值，别盲目追 9：99.9% 与 99.99% 成本差一个量级，按业务定。', focus:['slo2'],states:{slo2:{fill:'blue',textColor:'#fff'}}},
    {title:'错误预算', text:'1 - SLO 是可消耗额度；月底还剩很多说明太保守，用光了就该冻结发布。', focus:['budget'],states:{budget:{fill:'green',textColor:'#fff'}}},
    {title:'动作', text:'燃尽告警（1h 14.4x、6h 6x）+ 预算耗尽冻结发布，比单点阈值少很多误报。', focus:['burn']},
    {title:'落地', text:'从核心链路开始，指标要能自动采集；别一上来全站铺开。', focus:['sli','slo2']},
    {title:'常见坑', text:'SLI 选错（看 CPU 不看成功率）、SLO 定太高导致不敢发版、预算不执行等于没有。', focus:['budget','burn']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'SLI',ids:['sli']},{color:'#2f5b8f',dot:true,label:'SLO',ids:['slo2']},{color:'#3d7a52',dot:true,label:'预算',ids:['budget']}],
};

/* 半消息/回查 */
const halfmsg = {
  title: '半消息 → 本地事务 → 提交/回查',
  nodes: [
    N('p','Producer',-5.0,1.6,'发半消息',{w:2.2,h:0.8}),
    N('half','半消息',-2.6,2.4,'对消费者不可见',{w:2.8,h:0.8,fill:'yellow'}),
    N('tx','本地事务',-2.6,0.8,'执行',{w:2.0,h:0.8,fill:'blue'}),
    N('commit','commit/rollback',0.6,1.6,'通知 Broker',{w:2.8,h:0.8,fill:'green'}),
    N('back','回查',3.6,2.4,'事务状态未知',{w:2.2,h:0.75,fill:'red'}),
    N('vis','可见',3.6,0.8,'消费',{w:1.8,h:0.75}),
  ],
  edges:[E('p','half'),E('half','tx'),E('tx','commit'),E('commit','vis'),E('commit','back',{dashed:true})],
  steps:[
    {title:'半消息', text:'先把消息发到 Broker，但标记为「不可投递」，消费者看不到；这一步失败就直接放弃本地事务。', focus:['half'],states:{half:{fill:'yellow'}}},
    {title:'本地事务', text:'执行本地 DB 事务；成功/失败决定后续 commit 还是 rollback。', focus:['tx'],states:{tx:{fill:'blue',textColor:'#fff'}}},
    {title:'提交/回滚', text:'本地成功就 commit 让消息可见；失败就 rollback 删除半消息，不产生下游副作用。', focus:['commit'],states:{commit:{fill:'green',textColor:'#fff'}}},
    {title:'回查', text:'如果 commit/rollback 丢失，Broker 定时回查生产者的本地事务状态（按事务 ID 查 DB），决定投递还是丢弃。', focus:['check']},
    {title:'消费幂等', text:'消息可能重复投递（回查后补发），消费端必须幂等：唯一键/去重表。', focus:['consume']},
    {title:'适用边界', text:'解决「本地事务 + 发消息」的原子性，RocketMQ 原生支持；Kafka 要靠本地消息表 + 定时投递。', focus:['half','commit']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'半消息',ids:['half']},{color:'#2f5b8f',dot:true,label:'本地事务',ids:['tx']},{color:'#bf4327',dot:true,label:'回查',ids:['back']}],
};
/* 消费组再平衡 */
const rebalance = {
  title: '分区分配与再平衡',
  nodes: [
    N('cg','消费组',-5.0,1.6,'多消费者',{w:2.2,h:0.8,fill:'yellow'}),
    N('p0','分区 0',-2.6,2.4,'',{w:1.8,h:0.7,fill:'green'}),
    N('p1','分区 1',-2.6,1.6,'',{w:1.8,h:0.7,fill:'blue'}),
    N('p2','分区 2',-2.6,0.8,'',{w:1.8,h:0.7,fill:'yellow'}),
    N('c1','消费者 1',0.6,2.4,'',{w:2.0,h:0.75}),
    N('c2','消费者 2',0.6,0.8,'',{w:2.0,h:0.75}),
    N('re','再平衡',3.2,1.6,'cooperative',{w:2.4,h:0.8,fill:'red'}),
  ],
  edges:[E('cg','p0'),E('cg','p1'),E('cg','p2'),E('p0','c1'),E('p1','c1',{dashed:true}),E('p2','c2'),E('cg','re',{dashed:true})],
  steps:[
    {title:'分配', text:'分区按 range/round-robin/sticky 策略分给消费者，一个分区同一时刻只属于一个消费者。', focus:['p0','p1','p2']},
    {title:'成员变化', text:'消费者加入、离开或心跳超时都会触发再平衡；扩容消费者通常伴随一次全量再平衡。', focus:['cg']},
    {title:'再平衡', text:'eager 协议先全部撤销再重新分配（Stop-The-World），cooperative 只迁移需要变动的分区。', focus:['re'],states:{re:{fill:'red',textColor:'#fff'}}},
    {title:'避免抖动', text:'静态成员（group.instance.id）、合理的 session.timeout/heartbeat、增量协作协议，减少无谓再平衡。', focus:['c1','c2']},
    {title:'影响', text:'再平衡期间消费暂停，lag 上涨；顺序消费还可能被打断，要评估窗口。', focus:['re','cg']},
    {title:'观测', text:'看 rebalance 次数与单次时长、消费 lag；频繁再平衡先查心跳超时与 GC 停顿。', focus:['cg']},
  ],
  legend:[{color:'#2f5b8f',dot:true,label:'分区',ids:['p1']},{color:'#3d7a52',dot:true,label:'消费者',ids:['c1','c2']},{color:'#bf4327',dot:true,label:'再平衡',ids:['re']}],
};
/* 执行计划/最左前缀 */
const explain = {
  title: '最左前缀 + 执行计划',
  nodes: [
    N('idx','联合索引',-5.0,1.6,'(a,b,c)',{w:2.2,h:0.8,fill:'yellow'}),
    N('a','a=?',-2.6,2.4,'能用',{w:1.8,h:0.7,fill:'green'}),
    N('ab','a=? and b=?',-2.6,0.8,'能用',{w:2.4,h:0.7,fill:'green'}),
    N('bc','b=? and c=?',0.6,1.6,'用不上',{w:2.4,h:0.75,fill:'red'}),
    N('range','范围中断',3.0,2.4,'b>? 后列失效',{w:2.6,h:0.75}),
    N('plan','explain',3.0,0.8,'type/rows/Extra',{w:2.4,h:0.75,fill:'blue'}),
  ],
  edges:[E('idx','a'),E('idx','ab'),E('idx','bc'),E('ab','range'),E('range','plan',{dashed:true})],
  steps:[
    {title:'最左', text:'联合索引 (a,b,c) 从 a 开始连续匹配；where a=? and b=? and c=? 才能三列都用上。', focus:['a','ab'],states:{a:{fill:'green',textColor:'#fff'}}},
    {title:'跳过 a', text:'只写 b/c 的条件用不上索引，type 会退化成 ALL 或 index。', focus:['bc'],states:{bc:{fill:'red',textColor:'#fff'}}},
    {title:'范围中断', text:'b>? 这类范围会让后面的 c 失去定位能力，只能靠 ICP 在索引层过滤。', focus:['range']},
    {title:'排序', text:'order by 的列顺序与索引一致才免排序，否则 Extra 出现 Using filesort。', focus:['range']},
    {title:'看计划', text:'explain 看 type/rows/Extra，key_len 能看出实际用了几列索引；别只看「有没有用索引」。', focus:['plan']},
    {title:'设计原则', text:'等值列放前、范围列放后，高频排序纳入索引；联合索引顺序按查询而非表结构。', focus:['a','range']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'能用',ids:['a','ab']},{color:'#bf4327',dot:true,label:'用不上',ids:['bc']},{color:'#2f5b8f',dot:true,label:'计划',ids:['plan']}],
};

/* 范式 */
const normalization = {
  title: '1NF → 2NF → 3NF，再按需反范式',
  nodes: [
    N('n1','1NF',-5.0,2.4,'字段原子',{w:1.8,h:0.75,fill:'green'}),
    N('n2','2NF',-5.0,1.2,'非主键完全依赖主键',{w:3.0,h:0.75,fill:'yellow'}),
    N('n3','3NF',-5.0,0.0,'非主键不依赖其他非主键',{w:3.4,h:0.75,fill:'blue'}),
    N('denorm','反范式',-1.2,1.2,'冗余换查询',{w:2.2,h:0.8,fill:'red'}),
    N('order','订单表',1.6,2.4,'用户名冗余',{w:2.2,h:0.75}),
    N('fix','对账/补偿',1.6,0.0,'保一致',{w:2.2,h:0.75,fill:'green'}),
  ],
  edges:[E('n1','n2'),E('n2','n3'),E('n3','denorm',{dashed:true}),E('denorm','order'),E('denorm','fix',{dashed:true})],
  steps:[
    {title:'1NF', text:'字段原子、不可再分：别用逗号分隔的列表存多值，拆成子表或 JSON 列（JSON 也要能整体更新）。', focus:['n1']},
    {title:'2NF', text:'非主属性完全依赖主键，消除部分依赖；联合主键下只依赖其中一列（如订单明细里只依赖订单号）就要拆表。', focus:['n2'],states:{n2:{fill:'yellow'}}},
    {title:'3NF', text:'消除传递依赖：订单表里存客户地址，地址随客户变，应该只留 customer_id。', focus:['n3'],states:{n3:{fill:'blue',textColor:'#fff'}}},
    {title:'BCNF', text:'每个决定因素都是候选键，处理主属性之间的依赖；实际建模到 3NF 就够，BCNF 多用于理论。', focus:['n3']},
    {title:'范式的代价', text:'拆得越细 join 越多，查询越慢；高频查询往往要反范式换性能。', focus:['denorm']},
    {title:'反范式与一致性', text:'冗余字段/宽表能省 join，但要靠事务、binlog 或定时对账保证一致；写多读少的场景谨慎冗余。', focus:['denorm','fix']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'1NF',ids:['n1']},{color:'#f0cf68',dot:true,label:'2NF',ids:['n2']},{color:'#2f5b8f',dot:true,label:'3NF',ids:['n3']},{color:'#bf4327',dot:true,label:'反范式',ids:['denorm']}],
};
/* 创建型图鉴 */
const pcreate = {
  title: '创建型：怎么把对象造出来',
  nodes: [
    N('single','单例',-5.0, 2.4,'全局唯一',{w:2.2,h:0.8,fill:'yellow'}),
    N('fm','工厂方法',-2.4, 2.4,'子类决定',{w:2.4,h:0.8,fill:'green'}),
    N('af','抽象工厂',0.4, 2.4,'产品族',{w:2.4,h:0.8,fill:'blue'}),
    N('builder','建造者',-5.0, 0.6,'分步构造',{w:2.4,h:0.8,fill:'yellow'}),
    N('proto','原型',-2.4, 0.6,'克隆',{w:2.0,h:0.8,fill:'green'}),
    N('pick','按复杂度选',2.8, 1.6,'',{w:2.4,h:0.8}),
  ],
  edges:[E('single','fm',{dashed:true}),E('fm','af'),E('builder','proto',{dashed:true}),E('af','pick',{dashed:true})],
  steps:[
    {title:'单例', text:'全局唯一实例：枚举最安全（防反射/序列化破坏），静态内部类延迟加载，DCL 要加 volatile。', focus:['single']},
    {title:'工厂方法', text:'一个产品一个工厂，符合开闭；抽象工厂管「产品族」，换整套实现时用。', focus:['fm','af']},
    {title:'建造者', text:'分步构造复杂对象，链式调用可读性好；参数多、有可选参数时比构造器清晰。', focus:['builder','proto']},
    {title:'原型', text:'克隆已有对象，注意深拷贝/浅拷贝；对象创建成本高时才有意义。', focus:['proto']},
    {title:'选型', text:'简单 new→单例；多产品→工厂；复杂构造→建造者；复制成本高→原型。', focus:['pick']},
    {title:'坑', text:'单例的线程安全、序列化破坏（readResolve）、以及被当成全局状态滥用。', focus:['single']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'单例/建造者',ids:['single','builder']},{color:'#3d7a52',dot:true,label:'工厂/原型',ids:['fm','proto']},{color:'#2f5b8f',dot:true,label:'抽象工厂',ids:['af']}],
};
/* 结构型图鉴 */
const pstruct = {
  title: '结构型：怎么组合对象',
  nodes: [
    N('adapter','适配器',-5.0, 2.4,'接口转换',{w:2.2,h:0.75,fill:'green'}),
    N('bridge','桥接',-5.0, 1.4,'抽象与实现分离',{w:2.8,h:0.75,fill:'green'}),
    N('composite','组合',-5.0, 0.4,'树形结构',{w:2.2,h:0.75,fill:'green'}),
    N('decorator','装饰器',-1.8, 2.4,'动态加功能',{w:2.4,h:0.75,fill:'yellow'}),
    N('facade','外观',-1.8, 1.4,'统一入口',{w:2.0,h:0.75,fill:'yellow'}),
    N('flyweight','享元',-1.8, 0.4,'共享细粒度',{w:2.2,h:0.75,fill:'yellow'}),
    N('proxy3','代理',1.4, 1.4,'控制访问',{w:1.8,h:0.75,fill:'blue'}),
  ],
  edges:[E('adapter','decorator',{dashed:true}),E('bridge','facade',{dashed:true}),E('composite','flyweight',{dashed:true}),E('decorator','proxy3',{dashed:true})],
  steps:[
    {title:'适配器', text:'把不兼容的接口转成目标接口，用于老系统/第三方 SDK 接入。', focus:['adapter','facade']},
    {title:'外观', text:'给复杂子系统一个简单入口，收口调用顺序与依赖。', focus:['adapter','facade']},
    {title:'装饰器', text:'动态加功能，套娃式组合，比继承灵活；Java IO 流是典型。', focus:['decorator','proxy3']},
    {title:'代理', text:'控制访问：权限、延迟加载、远程调用；与装饰器的区别是「控制」而非「增强」。', focus:['proxy3']},
    {title:'组合/享元/桥接', text:'组合成树（菜单）、享元共享内部状态（池化）、桥接分离抽象与实现（JDBC 驱动）。', focus:['composite','flyweight','bridge']},
    {title:'选型', text:'加功能用装饰、控访问用代理、兼容旧接口用适配器、简化入口用外观。', focus:['decorator','proxy3']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'适配/桥接/组合',ids:['adapter','bridge','composite']},{color:'#f0cf68',dot:true,label:'装饰/外观/享元',ids:['decorator','facade','flyweight']},{color:'#2f5b8f',dot:true,label:'代理',ids:['proxy3']}],
};
/* 行为型图鉴 */
const pbehavior = {
  title: '行为型：对象之间怎么协作',
  nodes: [
    N('chain2','责任链',-5.0, 2.6,'逐级处理',{w:2.2,h:0.7,fill:'green'}),
    N('cmd','命令',-2.8, 2.6,'请求封装',{w:2.0,h:0.7,fill:'green'}),
    N('interp','解释器',-0.6, 2.6,'语法规则',{w:2.2,h:0.7,fill:'green'}),
    N('iter','迭代器',1.8, 2.6,'遍历',{w:1.8,h:0.7,fill:'green'}),
    N('mediator','中介者',-5.0, 1.4,'集中交互',{w:2.2,h:0.7,fill:'yellow'}),
    N('memento','备忘录',-2.8, 1.4,'快照恢复',{w:2.2,h:0.7,fill:'yellow'}),
    N('observer2','观察者',-0.6, 1.4,'发布订阅',{w:2.2,h:0.7,fill:'yellow'}),
    N('state2','状态',1.8, 1.4,'状态驱动',{w:1.8,h:0.7,fill:'yellow'}),
    N('strategy2','策略',-5.0, 0.2,'算法替换',{w:2.0,h:0.7,fill:'blue'}),
    N('template2','模板方法',-2.8, 0.2,'骨架固定',{w:2.4,h:0.7,fill:'blue'}),
    N('visitor','访问者',-0.6, 0.2,'双分派',{w:2.0,h:0.7,fill:'blue'}),
  ],
  edges:[E('chain2','cmd',{dashed:true}),E('mediator','memento',{dashed:true}),E('observer2','state2',{dashed:true}),E('strategy2','template2',{dashed:true}),E('template2','visitor',{dashed:true})],
  steps:[
    {title:'解耦请求', text:'责任链逐级处理可中断、命令把请求封装成对象（可撤销/排队）、中介者集中交互减少网状依赖。', focus:['chain2','cmd','mediator']},
    {title:'观察者', text:'发布订阅解耦，注意同步阻塞与事件顺序；Spring 的 ApplicationEvent 就是它。', focus:['observer2']},
    {title:'状态', text:'把状态与转移封装成对象，避免大量 if-else；状态机适合订单/支付。', focus:['state2']},
    {title:'策略', text:'替换算法，消除 if-else；支付渠道、限流算法常用。', focus:['strategy2']},
    {title:'模板方法', text:'固定骨架、子类填步骤；JdbcTemplate、AbstractList 都是。', focus:['template2']},
    {title:'迭代器/访问者', text:'迭代器统一遍历；访问者适合结构稳定、操作多变的场景，双分派代价是侵入性。', focus:['iter','visitor']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'请求/遍历',ids:['chain2','cmd','iter']},{color:'#f0cf68',dot:true,label:'状态/通知',ids:['observer2','state2','memento']},{color:'#2f5b8f',dot:true,label:'算法/骨架',ids:['strategy2','template2','visitor']}],
};
/* 装饰器 */
const decorator2 = {
  title: '装饰器：套娃加功能，不改原类',
  nodes: [
    N('comp','组件',-5.0,1.6,'Coffee',{w:2.0,h:0.8}),
    N('d1','装饰器 A',-2.6,2.4,'加奶',{w:2.2,h:0.75,fill:'yellow'}),
    N('d2','装饰器 B',0.2,2.4,'加糖',{w:2.2,h:0.75,fill:'yellow'}),
    N('d3','装饰器 C',-2.6,0.8,'加冰',{w:2.2,h:0.75,fill:'yellow'}),
    N('out','最终对象',3.0,1.6,'链式调用',{w:2.4,h:0.8,fill:'green'}),
    N('vs','vs 继承',3.0,0.2,'组合优于继承',{w:2.4,h:0.75,fill:'blue'}),
  ],
  edges:[E('comp','d1'),E('d1','d2'),E('comp','d3'),E('d2','out'),E('d3','out',{dashed:true}),E('out','vs',{dashed:true})],
  steps:[
    {title:'组件', text:'基础对象只做核心功能，实现统一接口。', focus:['comp']},
    {title:'套装饰器', text:'每个装饰器持有一个组件引用，调用前后加逻辑。', focus:['d1','d2','d3'],states:{d1:{fill:'yellow'}}},
    {title:'链式组合', text:'运行时任意组合、顺序可换；Java IO 的 Buffered/Data 流是典型。', focus:['out'],states:{out:{fill:'green',textColor:'#fff'}}},
    {title:'对比继承', text:'继承是编译期静态叠加、类爆炸；装饰器是运行期动态组合。', focus:['d1']},
    {title:'与代理区别', text:'装饰器强调增强、可层层叠加；代理强调控制访问、通常一层。', focus:['d2']},
    {title:'注意', text:'装饰器过多会难调试（栈深、顺序敏感）；接口要足够窄。', focus:['out']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'装饰器',ids:['d1','d2','d3']},{color:'#3d7a52',dot:true,label:'结果',ids:['out']},{color:'#2f5b8f',dot:true,label:'对比',ids:['vs']}],
};
/* 适配器 */
const adapter2 = {
  title: '适配器：把旧接口转成新接口',
  nodes: [
    N('client','调用方',-5.0,1.6,'要新接口',{w:2.0,h:0.8}),
    N('target','目标接口',-2.6,1.6,'Target',{w:2.0,h:0.8,fill:'green'}),
    N('adapter3','适配器',0.2,1.6,'实现 Target',{w:2.2,h:0.8,fill:'yellow'}),
    N('adaptee','旧实现',3.0,1.6,'Adaptee',{w:2.0,h:0.8,fill:'blue'}),
    N('obj','对象适配',3.0,0.2,'组合',{w:1.8,h:0.75}),
    N('cls','类适配',0.2,0.2,'继承',{w:1.8,h:0.75}),
  ],
  edges:[E('client','target'),E('target','adapter3'),E('adapter3','adaptee'),E('adapter3','obj',{dashed:true}),E('adapter3','cls',{dashed:true})],
  steps:[
    {title:'新接口', text:'调用方只依赖 Target 接口，不关心旧实现。', focus:['client','target']},
    {title:'转换', text:'适配器实现 Target，内部调用旧实现（Adaptee），做参数/返回值转换。', focus:['adapter3'],states:{adapter3:{fill:'yellow'}}},
    {title:'对象 vs 类适配', text:'对象适配用组合（更常用），类适配用继承（受单继承限制）。', focus:['obj','cls']},
    {title:'场景', text:'老系统接入、第三方 SDK 包装、日志门面（SLF4J）都是适配器。', focus:['adapter3']},
    {title:'与外观区别', text:'适配器改接口形状（1→1），外观简化子系统（多→1）。', focus:['target']},
    {title:'注意', text:'别把适配器写成业务逻辑层；转换要无状态、可测试。', focus:['adapter3']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'目标',ids:['target']},{color:'#f0cf68',dot:true,label:'适配器',ids:['adapter3']},{color:'#2f5b8f',dot:true,label:'旧实现',ids:['adaptee']}],
};
/* 模板方法 */
const template2 = {
  title: '模板方法：父类定骨架，子类填步骤',
  nodes: [
    N('base','抽象类',-5.0,1.6,'templateMethod',{w:2.8,h:0.8,fill:'yellow'}),
    N('s1','步骤 1',-2.6,2.4,'固定',{w:1.8,h:0.7}),
    N('s2','步骤 2',-2.6,1.6,'抽象',{w:1.8,h:0.7,fill:'blue'}),
    N('s3','步骤 3',-2.6,0.8,'钩子',{w:1.8,h:0.7,fill:'green'}),
    N('sub','子类实现',0.6,1.6,'具体步骤',{w:2.4,h:0.8}),
    N('ex','JdbcTemplate',3.2,1.6,'Spring 例子',{w:2.6,h:0.8,fill:'green'}),
  ],
  edges:[E('base','s1'),E('base','s2'),E('base','s3'),E('s2','sub'),E('base','ex',{dashed:true})],
  steps:[
    {title:'骨架', text:'父类定义执行顺序（模板方法），通常声明为 final 防子类改写。', focus:['base'],states:{base:{fill:'yellow'}}},
    {title:'抽象步骤', text:'子类必须实现的可变步骤，用 abstract 方法声明。', focus:['s2','sub'],states:{s2:{fill:'blue',textColor:'#fff'}}},
    {title:'钩子', text:'可选覆盖的扩展点（hook），默认空实现，让子类按需介入。', focus:['s3']},
    {title:'例子', text:'JdbcTemplate、AbstractList、HttpServlet 的 service/doGet 都是模板方法。', focus:['base']},
    {title:'与策略区别', text:'模板用继承固定骨架，策略用组合替换整个算法；骨架稳定选模板。', focus:['s3']},
    {title:'注意', text:'继承耦合高，步骤别太多；能用组合 + 回调就别用继承。', focus:['sub']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'骨架',ids:['base']},{color:'#2f5b8f',dot:true,label:'抽象步骤',ids:['s2']},{color:'#3d7a52',dot:true,label:'钩子/例子',ids:['s3','ex']}],
};
/* 责任链 */
const chain2 = {
  title: '责任链：请求沿链传递，谁处理谁停',
  nodes: [
    N('req','请求',-5.0,1.6,'',{w:1.8,h:0.75}),
    N('h1','Handler 1',-2.8,2.4,'鉴权',{w:2.2,h:0.75,fill:'green'}),
    N('h2','Handler 2',-2.8,1.6,'限流',{w:2.2,h:0.75,fill:'yellow'}),
    N('h3','Handler 3',-2.8,0.8,'业务',{w:2.2,h:0.75,fill:'blue'}),
    N('next','setNext',0.4,1.6,'链式组装',{w:2.2,h:0.8}),
    N('stop','中断',3.0,1.6,'不满足即返回',{w:2.4,h:0.8,fill:'red'}),
  ],
  edges:[E('req','h1'),E('h1','h2'),E('h2','h3'),E('h1','next',{dashed:true}),E('next','stop',{dashed:true})],
  steps:[
    {title:'组装', text:'每个 Handler 持有 next，setNext 串成链；链头由客户端持有。', focus:['next']},
    {title:'传递', text:'每个 Handler 决定「处理并结束」还是「放行给下一个」。', focus:['h1','h2']},
    {title:'中断', text:'不满足条件直接返回响应，后面的 Handler 不再执行。', focus:['stop'],states:{stop:{fill:'red',textColor:'#fff'}}},
    {title:'顺序', text:'链的顺序决定优先级；setNext 成环会导致死循环，要防。', focus:['next']},
    {title:'例子', text:'Filter/Interceptor、审批流、网关责任链；Netty 的 Pipeline 也是链。', focus:['h3']},
    {title:'与装饰器区别', text:'链上通常只有一个节点处理请求，装饰器是每层都增强；前者可中断，后者层层包裹。', focus:['h1']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'鉴权',ids:['h1']},{color:'#f0cf68',dot:true,label:'限流',ids:['h2']},{color:'#2f5b8f',dot:true,label:'业务',ids:['h3']}],
};

/* SOLID */
const solid = {
  title: 'SOLID 五原则，一句话一个',
  nodes: [
    N('s','S 单一职责',-5.0, 2.4,'一个类一个变化原因',{w:3.0,h:0.8,fill:'green'}),
    N('o','O 开闭',-5.0, 1.4,'扩展开放、修改关闭',{w:3.0,h:0.8,fill:'yellow'}),
    N('l','L 里氏替换',-5.0, 0.4,'子类能替换父类',{w:3.0,h:0.8,fill:'blue'}),
    N('i','I 接口隔离',-1.4, 2.4,'小接口、不强迫实现',{w:3.0,h:0.8,fill:'yellow'}),
    N('d','D 依赖倒置',-1.4, 1.4,'依赖抽象不依赖实现',{w:3.2,h:0.8,fill:'green'}),
    N('spring','Spring 例子',1.8, 1.4,'IoC/策略/模板',{w:2.6,h:0.8}),
  ],
  edges:[E('s','o',{dashed:true}),E('o','l',{dashed:true}),E('l','i',{dashed:true}),E('i','d',{dashed:true}),E('d','spring')],
  steps:[
    {title:'S 单一职责', text:'一个类只为一个变化原因服务；不是「一个类只做一件事」，而是只有一个变更理由。', focus:['s'],states:{s:{fill:'green',textColor:'#fff'}}},
    {title:'O 开闭', text:'对扩展开放、对修改关闭；新增功能靠加实现/配置，而不是改老代码。', focus:['o']},
    {title:'L 里氏替换', text:'子类必须能替换父类且行为不变；破坏前提条件/抛新异常就是违反。', focus:['l']},
    {title:'I 接口隔离', text:'接口小而专，别让实现类被迫实现用不到的方法。', focus:['i']},
    {title:'D 依赖倒置', text:'依赖抽象而非实现；Spring 的 IoC/DI 就是 D 的落地。', focus:['d']},
    {title:'怎么用', text:'SOLID 是指导不是教条：过度抽象比重复更糟，先让代码可读可测再谈原则。', focus:['s','o']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'S/D',ids:['s','d']},{color:'#f0cf68',dot:true,label:'O/I',ids:['o','i']},{color:'#2f5b8f',dot:true,label:'L',ids:['l']}],
};
/* Redis 编码 */
const encoding = {
  title: '小数据用紧凑编码，大了才转哈希表/跳表',
  nodes: [
    N('str','String',-5.0, 2.4,'int/embstr/raw',{w:2.8,h:0.8,fill:'green'}),
    N('list','List',-5.0, 1.4,'快速列表 quicklist / listpack',{w:3.0,h:0.8,fill:'yellow'}),
    N('hash','Hash',-5.0, 0.4,'压缩列表 listpack / hashtable',{w:3.0,h:0.8,fill:'blue'}),
    N('set','Set',-1.4, 2.4,'intset / listpack / hashtable',{w:2.8,h:0.8,fill:'yellow'}),
    N('zset','ZSet',-1.4, 1.4,'压缩列表 listpack / skiplist',{w:3.0,h:0.8,fill:'green'}),
    N('conv','编码转换',1.6, 1.4,'超阈值升级',{w:2.4,h:0.8,fill:'red'}),
  ],
  edges:[E('str','list',{dashed:true}),E('list','hash',{dashed:true}),E('hash','set',{dashed:true}),E('set','zset',{dashed:true}),E('zset','conv',{dashed:true})],
  steps:[
    {title:'小数据紧凑', text:'元素少、值小时用 listpack（hash/zset/list）、intset（set）存，省内存且缓存友好。', focus:['hash','set']},
    {title:'阈值', text:'超过 hash-max-listpack-entries/value 就转 hashtable；zset-max-listpack-entries 同理转跳表。', focus:['conv'],states:{conv:{fill:'red',textColor:'#fff'}}},
    {title:'List', text:'quicklist = 双向链表 + listpack 节点，兼顾插入与内存；list-max-listpack-size 控制单节点大小。', focus:['list']},
    {title:'ZSet', text:'小用 listpack，大用「跳表 + 字典」：字典保证 O(1) 取分数，跳表保证范围查询与排序。', focus:['zset']},
    {title:'转换不可逆', text:'变大后不会自动缩回，删元素也不降级；所以大 hash 删小了内存也不降，必要时重建 key。', focus:['conv']},
    {title:'怎么查', text:'OBJECT ENCODING key 看编码，MEMORY USAGE key 看单 key 内存；排查大 key 时两个一起用。', focus:['hash','zset']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'String/ZSet',ids:['str','zset']},{color:'#f0cf68',dot:true,label:'List/Hash/Set',ids:['list','hash','set']},{color:'#bf4327',dot:true,label:'转换',ids:['conv']}],
};

/* GC 收集器 */
const gcs = {
  title: '七个收集器，按分代与停顿选',
  nodes: [
    N('serial','Serial',-5.0, 2.6,'单线程·新生代',{w:2.6,h:0.75,fill:'green'}),
    N('parnew','ParNew',-2.4, 2.6,'多线程·新生代',{w:2.6,h:0.75,fill:'green'}),
    N('parallel','Parallel',0.4, 2.6,'吞吐优先',{w:2.6,h:0.75,fill:'green'}),
    N('cms','CMS',-5.0, 1.3,'并发·标记清除',{w:2.6,h:0.75,fill:'yellow'}),
    N('g1','G1',-2.4, 1.3,'Region·可预测',{w:2.6,h:0.75,fill:'blue'}),
    N('zgc','ZGC',0.4, 1.3,'亚毫秒·大堆',{w:2.6,h:0.75,fill:'blue'}),
    N('shen','Shenandoah',-5.0, 0.0,'低停顿·并发整理',{w:2.8,h:0.75,fill:'yellow'}),
    N('eps','Epsilon',-2.4, 0.0,'不回收·测试',{w:2.6,h:0.75,fill:'red'}),
  ],
  edges:[E('serial','parnew'),E('parnew','parallel'),E('cms','g1'),E('g1','zgc'),E('shen','zgc'),E('eps','serial',{dashed:true})],
  steps:[
    {title:'新生代', text:'Serial/ParNew/Parallel 做 Minor GC：复制算法，存活对象晋升。', focus:['serial','parnew','parallel']},
    {title:'老年代', text:'CMS 并发标记清除（JDK 14 已移除），停顿短但有碎片；Serial Old/Parallel Old 用标记整理。', focus:['cms'],states:{cms:{fill:'yellow'}}},
    {title:'分区/低停顿', text:'G1 按 Region 回收、可预测停顿；ZGC/Shenandoah 用染色指针/读屏障做到亚毫秒。', focus:['g1','zgc']},
    {title:'怎么选', text:'吞吐优先 Parallel，均衡 G1，低延迟 ZGC；堆小/客户端可用 Serial。', focus:['g1','zgc']},
    {title:'组合关系', text:'经典收集器按「新生代 + 老年代」配对（如已移除的 ParNew + CMS）；G1/ZGC 一个收集器管整堆。', focus:['parnew','cms']},
    {title:'观测', text:'看 GC 日志的停顿分布与 Full GC 次数，再决定换收集器还是调参数。', focus:['g1']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'新生代',ids:['serial','parnew','parallel']},{color:'#f0cf68',dot:true,label:'CMS/Shen',ids:['cms','shen']},{color:'#2f5b8f',dot:true,label:'G1/ZGC',ids:['g1','zgc']}],
};
/* 索引类型 */
const idxtypes = {
  title: '聚簇/二级/联合/覆盖/前缀/全文/哈希',
  nodes: [
    N('clu','聚簇索引',-5.0, 2.6,'主键·存整行',{w:2.8,h:0.75,fill:'yellow'}),
    N('sec','二级索引',-2.2, 2.6,'叶子存主键',{w:2.6,h:0.75,fill:'green'}),
    N('cmp','联合索引',0.6, 2.6,'最左前缀',{w:2.6,h:0.75,fill:'blue'}),
    N('cov','覆盖索引',-5.0, 1.3,'不回表',{w:2.4,h:0.75,fill:'green'}),
    N('pre','前缀索引',-2.2, 1.3,'省空间·区分度',{w:2.6,h:0.75,fill:'yellow'}),
    N('full','全文索引',0.6, 1.3,'倒排·分词',{w:2.4,h:0.75,fill:'blue'}),
    N('hash','哈希索引',-5.0, 0.0,'等值快·不支持范围',{w:3.0,h:0.75,fill:'red'}),
  ],
  edges:[E('clu','sec'),E('sec','cmp'),E('sec','cov',{dashed:true}),E('cmp','pre',{dashed:true}),E('cmp','full',{dashed:true}),E('hash','sec',{dashed:true})],
  steps:[
    {title:'聚簇', text:'主键 B+ 树，叶子存整行；一张表只有一个，主键尽量短且顺序插入。', focus:['clu'],states:{clu:{fill:'yellow'}}},
    {title:'二级', text:'叶子存主键，查非索引列要回表；回表次数多时考虑覆盖索引。', focus:['sec']},
    {title:'联合/覆盖', text:'联合索引按最左前缀匹配；查询列都在索引里就不回表（Using index）。', focus:['cmp','cov']},
    {title:'前缀索引', text:'只索引前 N 个字符，省空间但无法覆盖、无法用于排序，区分度要够。', focus:['pre']},
    {title:'全文索引', text:'倒排索引，适合文本关键词检索；别用 like %x% 代替全文索引。', focus:['full']},
    {title:'哈希索引', text:'只支持等值查询、不支持范围与排序；InnoDB 的自适应哈希是内部行为，不可直接建。', focus:['hash']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'聚簇/前缀',ids:['clu','pre']},{color:'#3d7a52',dot:true,label:'二级/覆盖',ids:['sec','cov']},{color:'#2f5b8f',dot:true,label:'联合/全文',ids:['cmp','full']},{color:'#bf4327',dot:true,label:'哈希',ids:['hash']}],
};

/* 集合全景 */
const collections = {
  title: '按结构选集合：数组/链表/哈希/树/队列',
  nodes: [
    N('arr','数组',-5.0, 2.6,'ArrayList·随机访问',{w:2.8,h:0.75,fill:'green'}),
    N('link','链表',-1.8, 2.6,'LinkedList·增删',{w:2.8,h:0.75,fill:'green'}),
    N('hash','哈希',-5.0, 1.3,'HashMap/HashSet/LinkedHashSet',{w:2.8,h:0.75,fill:'yellow'}),
    N('tree','树',-1.8, 1.3,'TreeMap/TreeSet',{w:2.8,h:0.75,fill:'yellow'}),
    N('queue','队列',-5.0, 0.0,'ArrayDeque/PriorityQueue',{w:3.2,h:0.75,fill:'blue'}),
    N('conc','并发',-1.8, 0.0,'CHM/COW/BlockingQueue',{w:3.2,h:0.75,fill:'blue'}),
    N('weak','弱引用',1.4, 1.3,'WeakHashMap',{w:2.4,h:0.75,fill:'red'}),
  ],
  edges:[E('arr','link',{dashed:true}),E('hash','tree',{dashed:true}),E('queue','conc',{dashed:true}),E('tree','weak',{dashed:true})],
  steps:[
    {title:'数组/链表', text:'数组随机访问 O(1)、缓存友好；链表增删 O(1) 但随机访问 O(n)，且缓存不友好。', focus:['arr','link']},
    {title:'哈希/树', text:'HashMap O(1) 但无序；TreeMap 有序 O(log n)，适合范围查询与排序需求。', focus:['hash','tree']},
    {title:'队列', text:'FIFO 用 ArrayDeque，优先级用 PriorityQueue，阻塞用 BlockingQueue 家族。', focus:['queue']},
    {title:'并发与弱引用', text:'CHM 用 CAS+桶头锁、COW 读多写极少、BlockingQueue 有界；WeakHashMap 用弱 key 防泄漏。', focus:['conc','weak']},
    {title:'怎么选', text:'按读写比、是否有序、是否并发三个维度选；先问「最频繁的操作是什么」。', focus:['hash','tree']},
    {title:'常见坑', text:'无界队列 OOM、COW 写放大、WeakHashMap 不适合当强缓存、HashMap 非线程安全。', focus:['queue','conc']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'数组/链表',ids:['arr','link']},{color:'#f0cf68',dot:true,label:'哈希/树',ids:['hash','tree']},{color:'#2f5b8f',dot:true,label:'队列/并发',ids:['queue','conc']},{color:'#bf4327',dot:true,label:'弱引用',ids:['weak']}],
};
/* IO 体系 */
const io = {
  title: '字节/字符、BIO/NIO/AIO',
  nodes: [
    N('byte','字节流',-5.0, 2.6,'InputStream/OutputStream',{w:3.0,h:0.75,fill:'green'}),
    N('char','字符流',-5.0, 1.3,'Reader/Writer + Buffered 缓冲',{w:3.0,h:0.75,fill:'green'}),
    N('bio','BIO',-1.6, 2.6,'一连接一线程',{w:2.4,h:0.75,fill:'red'}),
    N('nio','NIO',-1.6, 1.3,'Channel/Buffer/Selector',{w:3.0,h:0.75,fill:'blue'}),
    N('aio','AIO',-1.6, 0.0,'回调',{w:2.0,h:0.75,fill:'yellow'}),
    N('mmap','FileChannel/mmap',1.8, 1.3,'mmap / MappedByteBuffer',{w:3.0,h:0.75,fill:'green'}),
  ],
  edges:[E('byte','char'),E('bio','nio'),E('nio','aio'),E('nio','mmap')],
  steps:[
    {title:'字节/字符', text:'二进制用字节流，文本用字符流并显式指定编码（UTF-8），避免平台默认编码导致的乱码。', focus:['byte','char']},
    {title:'BIO', text:'阻塞 IO，一连接一线程；连接数少、实现简单时仍可用，连接多了线程开销顶不住。', focus:['bio']},
    {title:'NIO', text:'Channel/Buffer/Selector 多路复用，一个线程管多个连接；Netty 就是它的封装。', focus:['nio'],states:{nio:{fill:'blue',textColor:'#fff'}}},
    {title:'mmap/AIO', text:'FileChannel.map 做内存映射、sendfile 做零拷贝；AIO 是回调式，Linux 支持有限，工程上少用。', focus:['mmap','aio']},
    {title:'缓冲', text:'Buffered 流减少系统调用次数；关键写入后要 flush，异常路径别把数据留在缓冲里。', focus:['bio']},
    {title:'怎么选', text:'高并发短连接用 NIO/Netty，大文件传输用 mmap/sendfile，简单脚本用 BIO 即可。', focus:['nio','mmap']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'字节/字符',ids:['byte','char','mmap']},{color:'#bf4327',dot:true,label:'BIO',ids:['bio']},{color:'#2f5b8f',dot:true,label:'NIO',ids:['nio']},{color:'#f0cf68',dot:true,label:'AIO',ids:['aio']}],
};
/* 协议全景 */
const protocols = {
  title: '从 ARP 到 QUIC，各管一段',
  nodes: [
    N('arp','ARP',-5.0, 2.6,'IP→MAC',{w:2.0,h:0.75,fill:'green'}),
    N('icmp','ICMP',-2.6, 2.6,'ping/traceroute',{w:2.4,h:0.75,fill:'green'}),
    N('tcp','TCP/UDP',0.4, 2.6,'可靠/快',{w:2.6,h:0.75,fill:'yellow'}),
    N('tls','TLS',-5.0, 1.3,'证书/密钥',{w:2.2,h:0.75,fill:'blue'}),
    N('http','HTTP/1.1 / HTTP/2 / HTTP/3',-2.6, 1.3,'队头阻塞演进',{w:3.2,h:0.75,fill:'blue'}),
    N('quic','QUIC',0.4, 1.3,'UDP 上多路复用',{w:2.6,h:0.75,fill:'green'}),
    N('dns','DNS',-5.0, 0.0,'递归/缓存',{w:2.0,h:0.75,fill:'yellow'}),
    N('ws','WebSocket',-2.6, 0.0,'全双工',{w:2.4,h:0.75,fill:'yellow'}),
  ],
  edges:[E('arp','tcp',{dashed:true}),E('icmp','tcp',{dashed:true}),E('tcp','http'),E('tls','http'),E('http','quic'),E('dns','http',{dashed:true}),E('ws','http',{dashed:true})],
  steps:[
    {title:'链路/网络', text:'同网段靠 ARP 找 MAC，跨网段走网关；ICMP 用于 ping/traceroute 与差错报告。', focus:['arp','icmp']},
    {title:'传输', text:'TCP 可靠有序、有拥塞控制；UDP 快但不保证，QUIC 在它之上自己实现可靠。', focus:['tcp']},
    {title:'安全与 HTTP', text:'TLS 握手做证书校验与密钥协商；HTTP/1.1 队头阻塞、HTTP/2 多路复用、HTTP/3 走 QUIC。', focus:['tls','http']},
    {title:'QUIC', text:'基于 UDP，0-RTT 建连、流级重传，避免 TCP 层队头阻塞；弱网与移动切换下优势明显。', focus:['quic']},
    {title:'WebSocket / DNS', text:'WS 全双工长连接；DNS 递归解析、TTL 缓存，切换流量常用 DNS + 网关双层。', focus:['ws','dns']},
    {title:'怎么排查', text:'按层定位：ping 通不通、telnet 端口、curl 看 HTTP、tcpdump 抓包；别一上来就抓包。', focus:['tcp','http']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'链路/传输',ids:['arp','icmp','tcp']},{color:'#f0cf68',dot:true,label:'HTTP/DNS/WS',ids:['http','dns','ws']},{color:'#2f5b8f',dot:true,label:'TLS',ids:['tls']},{color:'#bf4327',dot:true,label:'QUIC',ids:['quic']}],
};
/* Spring 注解 */
const annos = {
  title: '组件/注入/配置/事务/异步 五类注解',
  nodes: [
    N('comp','组件',-5.0, 2.6,'@Component/@Service/@Repository/@Controller',{w:4.2,h:0.8,fill:'green'}),
    N('inj','注入',-5.0, 1.3,'@Autowired/@Resource/@Qualifier',{w:4.0,h:0.8,fill:'yellow'}),
    N('cfg','配置',-5.0, 0.0,'@Configuration/@Bean/@Import/@Conditional',{w:4.4,h:0.8,fill:'blue'}),
    N('tx','事务',-0.2, 2.6,'@Transactional',{w:2.6,h:0.8,fill:'red'}),
    N('async','异步/事件',-0.2, 1.3,'@Async/@EventListener',{w:3.0,h:0.8,fill:'yellow'}),
    N('mvc2','MVC',-0.2, 0.0,'@RequestMapping/@RequestBody',{w:3.4,h:0.8,fill:'green'}),
  ],
  edges:[E('comp','inj'),E('inj','cfg'),E('cfg','tx',{dashed:true}),E('cfg','async',{dashed:true}),E('cfg','mvc2',{dashed:true})],
  steps:[
    {title:'组件', text:'@Component/@Service/@Repository/@Controller 本质都是 @Component，只是语义分层；被扫描到就注册为 Bean。', focus:['comp'],states:{comp:{fill:'green',textColor:'#fff'}}},
    {title:'注入', text:'@Autowired 按类型（多个候选用 @Qualifier），@Resource 按名称（JSR-250 注解）；构造器注入最推荐。', focus:['inj']},
    {title:'配置', text:'@Configuration + @Bean，@Import/@Conditional 条件装配；@Configuration 默认 proxyBeanMethods=true，保证 @Bean 方法返回单例。', focus:['cfg']},
    {title:'事务/异步/MVC', text:'@Transactional 看传播与失效场景；@Async 要配自定义线程池；@RequestBody 走 HttpMessageConverter。', focus:['tx','as']},
    {title:'校验与切面', text:'@Valid/@Validated 做参数校验，@Aspect/@Around 做切面；注意切面顺序与自调用失效。', focus:['cfg','tx']},
    {title:'记忆法', text:'按「组件 → 注入 → 配置 → 事务 → Web」五组记，每组配一个坑：扫描不到、多候选、@Bean 多例、自调用、参数解析失败。', focus:['comp','inj']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'组件/MVC',ids:['comp','mvc2']},{color:'#f0cf68',dot:true,label:'注入/异步',ids:['inj','async']},{color:'#2f5b8f',dot:true,label:'配置',ids:['cfg']},{color:'#bf4327',dot:true,label:'事务',ids:['tx']}],
};

/* Java 关键字 */
const keywords = {
  title: '修饰符逐个：static / final / transient / abstract',
  nodes: [
    N('static','static',-5.0,2.4,'类级·共享',{w:2.4,h:0.75,fill:'green'}),
    N('final','final',-2.4,2.4,'不可变·内联',{w:2.4,h:0.75,fill:'green'}),
    N('transient','transient',0.4,2.4,'不序列化',{w:2.4,h:0.75,fill:'yellow'}),
    N('abstract','abstract',-5.0,0.8,'抽象类/方法',{w:2.6,h:0.75,fill:'blue'}),
    N('interface','interface',-2.4,0.8,'能力·多实现',{w:2.6,h:0.75,fill:'blue'}),
    N('default','default 方法',0.4,0.8,'接口默认实现',{w:2.8,h:0.75,fill:'blue'}),
  ],
  edges:[E('static','final'),E('final','transient'),E('abstract','interface'),E('interface','default')],
  steps:[
    {title:'static / final', text:'static 类级共享、随类初始化；final 修饰变量不可变、方法不可重写、类不可继承；编译期常量会被内联。', focus:['static','final']},
    {title:'transient', text:'序列化时跳过该字段，反序列化得到默认值；不影响 JSON（Jackson 要 @JsonIgnore）。', focus:['transient']},
    {title:'abstract', text:'抽象类可带状态与实现、只能单继承；抽象方法不能 private/static/final，子类必须实现。', focus:['abstract']},
    {title:'interface / default', text:'接口表能力、可多实现；default 提供默认实现，静态方法不被继承；冲突时子类必须显式重写。', focus:['interface','default']},
    {title:'并发关键字', text:'volatile 保证可见性与有序（不保证原子）；synchronized 互斥 + 可见性，锁对象是 this/Class 或指定对象。', focus:['static','final']},
    {title:'新版本关键字', text:'var 局部变量推断、instanceof 模式匹配、record/sealed/yield；面试被问时顺带说 JDK 版本。', focus:['interface']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'static/final',ids:['static','final']},{color:'#f0cf68',dot:true,label:'transient',ids:['transient']},{color:'#2f5b8f',dot:true,label:'抽象/接口',ids:['abstract','interface','default']}],
};

/* JVM 参数 */
const jvmparams = {
  title: '堆、代、栈、元空间、GC 参数各管什么',
  nodes: [
    N('heap','堆',-5.0, 2.6,'-Xms / -Xmx',{w:2.6,h:0.75,fill:'yellow'}),
    N('young','新生代',-2.4, 2.6,'-Xmn / SurvivorRatio',{w:3.0,h:0.75,fill:'yellow'}),
    N('stack','栈',0.4, 2.6,'-Xss',{w:1.8,h:0.75,fill:'green'}),
    N('meta','元空间',-5.0, 1.3,'MetaspaceSize/Max',{w:3.0,h:0.75,fill:'blue'}),
    N('g1','G1',-2.4, 1.3,'MaxGCPauseMillis/IHOP',{w:3.0,h:0.75,fill:'blue'}),
    N('promo','晋升',0.4, 1.3,'MaxTenuringThreshold/PretenureSize',{w:3.6,h:0.75,fill:'green'}),
    N('dump','OOM',-5.0, 0.0,'HeapDumpOnOutOfMemoryError',{w:3.6,h:0.75,fill:'red'}),
    N('safe','safepoint',-1.8, 0.0,'停顿点',{w:2.4,h:0.75,fill:'red'}),
  ],
  edges:[E('heap','young'),E('young','stack'),E('meta','g1'),E('g1','promo'),E('dump','safe',{dashed:true})],
  steps:[
    {title:'堆与代', text:'-Xms/-Xmx 设堆（建议相等，避免动态伸缩），-Xmn 或 SurvivorRatio 调新生代比例。', focus:['heap','young']},
    {title:'栈与元空间', text:'-Xss 线程栈；MaxMetaspaceSize 一定要设上限，否则类加载泄漏会吃光本地内存。', focus:['stack','meta']},
    {title:'G1 参数', text:'MaxGCPauseMillis 定停顿目标，IHOP 决定何时并发标记与 Mixed GC，G1HeapRegionSize 调 Region 大小。', focus:['g1'],states:{g1:{fill:'blue',textColor:'#fff'}}},
    {title:'晋升与 OOM', text:'MaxTenuringThreshold、PretenureSizeThreshold 控制晋升；HeapDumpOnOutOfMemoryError + HeapDumpPath 留证。', focus:['oom']},
    {title:'排障参数', text:'-Xlog:gc* 输出 GC 日志并滚动，-XX:+PrintFlagsFinal 核对参数是否真生效（常被启动脚本覆盖）。', focus:['log']},
    {title:'调优顺序', text:'先定目标与基线，一次只改一到两个参数，压测 30 分钟以上再对比；优先降分配率而不是调大堆。', focus:['heap','g1']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'堆/代',ids:['heap','young']},{color:'#2f5b8f',dot:true,label:'元空间/G1',ids:['meta','g1']},{color:'#3d7a52',dot:true,label:'晋升',ids:['promo']},{color:'#bf4327',dot:true,label:'OOM/safepoint',ids:['dump','safe']}],
};
/* explain 字段 */
const explainplan = {
  title: 'type 从好到坏，Extra 看代价',
  nodes: [
    N('const','const',-5.0, 2.6,'主键/唯一',{w:2.0,h:0.7,fill:'green'}),
    N('eqref','eq_ref',-2.8, 2.6,'唯一索引关联',{w:2.2,h:0.7,fill:'green'}),
    N('ref','ref',-0.6, 2.6,'普通索引',{w:2.0,h:0.7,fill:'green'}),
    N('range2','range',-5.0, 1.3,'范围',{w:2.0,h:0.7,fill:'yellow'}),
    N('index','index',-2.8, 1.3,'全索引扫描',{w:2.2,h:0.7,fill:'yellow'}),
    N('all','ALL',-0.6, 1.3,'全表',{w:2.0,h:0.7,fill:'red'}),
    N('extra','Extra',-5.0, 0.0,'Using index/filesort/temporary',{w:4.6,h:0.75,fill:'blue'}),
    N('keylen','key_len/rows',-0.2, 0.0,'用了多少索引/扫描行数',{w:3.6,h:0.75,fill:'blue'}),
  ],
  edges:[E('const','eqref'),E('eqref','ref'),E('ref','range2',{dashed:true}),E('range2','index'),E('index','all'),E('all','extra',{dashed:true}),E('extra','keylen',{dashed:true})],
  steps:[
    {title:'好', text:'const（主键/唯一等值）、eq_ref（join 唯一）、ref（普通索引等值）都是索引命中，通常没问题。', focus:['const','eqref','ref'],states:{ref:{fill:'green',textColor:'#fff'}}},
    {title:'中', text:'range 是范围扫描（between/>/<），index 是全索引扫描——比 ALL 好，但仍是整棵索引走一遍。', focus:['range2','index']},
    {title:'差', text:'ALL 是全表扫描：数据量大、又没有合适索引时必须优化，加索引或改写条件。', focus:['all'],states:{all:{fill:'red',textColor:'#fff'}}},
    {title:'关键列', text:'重点看 key（实际用的索引）、rows（估算行数）、filtered（过滤比例）、possible_keys 与 key_len。', focus:['keylen']},
    {title:'Extra', text:'Using index 是覆盖；Using index condition 是 ICP；Using filesort / Using temporary 是要警惕的排序与临时表。', focus:['extra']},
    {title:'8.0 增强', text:'explain analyze 给出真实耗时与行数（8.0.18+），tree 格式比传统表格更直观，适合看子查询与 join 顺序。', focus:['extra','keylen']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'好',ids:['const','eqref','ref']},{color:'#f0cf68',dot:true,label:'中',ids:['range2','index']},{color:'#bf4327',dot:true,label:'差',ids:['all']},{color:'#2f5b8f',dot:true,label:'Extra',ids:['extra']}],
};
/* Redis 命令 */
const redisops = {
  title: '五类数据结构的常用命令',
  nodes: [
    N('str','String',-5.0, 2.6,'SET/GET/INCR/EXPIRE',{w:3.4,h:0.75,fill:'green'}),
    N('list','List',-1.6, 2.6,'LPUSH/RPOP/LRANGE',{w:3.2,h:0.75,fill:'yellow'}),
    N('hash','Hash',-5.0, 1.3,'HSET/HGET/HGETALL',{w:3.4,h:0.75,fill:'blue'}),
    N('set','Set',-1.6, 1.3,'SADD/SMEMBERS/SINTER',{w:3.4,h:0.75,fill:'blue'}),
    N('zset','ZSet',-5.0, 0.0,'ZADD/ZRANGE/ZREVRANK',{w:3.6,h:0.75,fill:'yellow'}),
    N('scan','SCAN vs KEYS',-1.6, 0.0,'游标/阻塞',{w:2.8,h:0.75,fill:'red'}),
    N('tx','MULTI/EXEC/Lua',1.8, 1.3,'原子',{w:3.0,h:0.75,fill:'green'}),
  ],
  edges:[E('str','list'),E('hash','set'),E('zset','scan'),E('tx','str',{dashed:true})],
  steps:[
    {title:'String / List', text:'String 做计数、缓存、分布式锁；List 做简单队列（LPUSH+BRPOP），但别用它做大流量队列。', focus:['str','list']},
    {title:'Hash / Set', text:'Hash 存对象字段（可单字段更新），Set 做去重与交并差（共同好友、标签）。', focus:['hash','set']},
    {title:'ZSet', text:'排行榜、延迟队列（score 存到期时间）、滑动窗口限流（score 存时间戳）。', focus:['zset'],states:{zset:{fill:'yellow'}}},
    {title:'SCAN 替代 KEYS', text:'KEYS 阻塞主线程，生产禁用；SCAN 用游标分批遍历，允许重复、需要自己做去重。', focus:['scan']},
    {title:'事务与 Lua', text:'MULTI/EXEC 只保证不被打断、不回滚（出错命令继续执行）；要原子判断用 Lua 脚本。', focus:['tx']},
    {title:'运维命令', text:'INFO 看内存/命中率、SLOWLOG 看慢命令、MEMORY USAGE/--bigkeys 找大 key、CLUSTER INFO 巡检集群。', focus:['scan','tx']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'String/事务',ids:['str','tx']},{color:'#f0cf68',dot:true,label:'List/ZSet',ids:['list','zset']},{color:'#2f5b8f',dot:true,label:'Hash/Set',ids:['hash','set']},{color:'#bf4327',dot:true,label:'SCAN',ids:['scan']}],
};
/* MQ 语义 */
const mqsem = {
  title: 'ack/nack、重投、死信、顺序、幂等',
  nodes: [
    N('p2','生产',-5.0, 2.6,'confirm',{w:1.8,h:0.7}),
    N('b2','Broker',-2.6, 2.6,'持久化/副本',{w:2.6,h:0.75,fill:'yellow'}),
    N('c3','消费',0.4, 2.6,'ack/nack',{w:2.2,h:0.75,fill:'green'}),
    N('retry','重投',-5.0, 1.3,'重试队列',{w:2.2,h:0.75,fill:'blue'}),
    N('dlq','死信',-2.6, 1.3,'DLQ',{w:1.8,h:0.75,fill:'red'}),
    N('order','顺序',0.4, 1.3,'同 key 同分区',{w:2.6,h:0.75}),
    N('idem','幂等',-5.0, 0.0,'唯一键/状态机',{w:2.8,h:0.75,fill:'green'}),
    N('lag','位点/积压',-1.6, 0.0,'lag 监控',{w:2.6,h:0.75,fill:'red'}),
  ],
  edges:[E('p2','b2'),E('b2','c3'),E('c3','retry',{dashed:true}),E('retry','dlq',{dashed:true}),E('c3','order',{dashed:true}),E('idem','lag',{dashed:true})],
  steps:[
    {title:'生产/存储', text:'生产端 confirm/事务保证到达 Broker，Broker 做持久化 + 副本，三段都做才不丢。', focus:['p2','b2']},
    {title:'消费 ack', text:'处理完再 ack，失败 nack/重投；自动 ack 在异常时会丢消息，生产建议手动 ack。', focus:['c3'],states:{c3:{fill:'green',textColor:'#fff'}}},
    {title:'重投/死信', text:'失败进重试队列（带延迟），超过次数进 DLQ 并告警；无限重试会拖垮消费者。', focus:['retry','dlq']},
    {title:'顺序', text:'同 key 路由到同分区/队列，单消费者单线程；扩分区/扩消费者都会破坏顺序。', focus:['order']},
    {title:'幂等', text:'至少一次语义下消费端必须幂等：业务唯一键、去重表或状态机，重试复用同一幂等键。', focus:['idem']},
    {title:'积压与位点', text:'盯 lag/位点，先扩消费者、再排查消费慢（下游、重试风暴），必要时临时转存新 topic 分流。', focus:['lag']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'Broker',ids:['b2']},{color:'#3d7a52',dot:true,label:'消费/幂等',ids:['c3','idem']},{color:'#bf4327',dot:true,label:'死信/积压',ids:['dlq','lag']}],
};

/* Spring 扩展点 */
const springext = {
  title: 'Aware → BPP → 初始化 → 使用 → 销毁',
  nodes: [
    N('aware','Aware',-5.0, 2.6,'BeanNameAware / BeanFactoryAware / ApplicationContextAware',{w:4.6,h:0.75,fill:'green'}),
    N('bpp1','BPP 前置',-5.0, 1.3,'postProcessBefore',{w:3.0,h:0.75,fill:'yellow'}),
    N('init','InitializingBean',-1.8, 1.3,'afterPropertiesSet',{w:3.0,h:0.75,fill:'blue'}),
    N('bpp2','BPP 后置',-5.0, 0.0,'postProcessAfter',{w:3.0,h:0.75,fill:'yellow'}),
    N('use','使用',-1.8, 0.0,'业务调用',{w:1.8,h:0.75}),
    N('ext2','扩展点',1.4,2.6,'ApplicationListener / ImportSelector / FactoryBean',{w:4.6,h:0.75,fill:'green'}),
    N('des','DisposableBean',1.4, 0.0,'destroy',{w:2.8,h:0.75,fill:'red'}),
  ],
  edges:[E('aware','bpp1'),E('bpp1','init'),E('init','bpp2'),E('bpp2','use'),E('use','des')],
  steps:[
    {title:'Aware', text:'注入容器能力：BeanNameAware/BeanFactoryAware/ApplicationContextAware。', focus:['aware'],states:{aware:{fill:'green',textColor:'#fff'}}},
    {title:'BPP 前后', text:'BeanPostProcessor 在初始化前后增强，AOP 代理在后置里生成。', focus:['bpp1','bpp2']},
    {title:'初始化回调', text:'@PostConstruct → afterPropertiesSet → init-method，顺序固定。', focus:['init']},
    {title:'BFPP', text:'BeanFactoryPostProcessor 改 BeanDefinition（扫描、占位符替换），执行更早。', focus:['bfpp']},
    {title:'事件与装配', text:'ApplicationListener 收事件、ImportSelector 批量导入、FactoryBean 自定义创建逻辑。', focus:['evt','imp']},
    {title:'执行顺序', text:'BFPP → BPP 注册 → 实例化 → BPP 前置 → 初始化方法 → BPP 后置；顺序错了代理会失效。', focus:['bpp1']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'Aware',ids:['aware']},{color:'#f0cf68',dot:true,label:'BPP',ids:['bpp1','bpp2']},{color:'#2f5b8f',dot:true,label:'初始化',ids:['init']},{color:'#bf4327',dot:true,label:'销毁',ids:['des']}],
};
/* MyBatis 执行链 */
const mybatis = {
  title: 'SqlSession → Executor → StatementHandler → JDBC',
  nodes: [
    N('sqls','SqlSession',-5.0, 2.6,'门面',{w:2.2,h:0.75,fill:'green'}),
    N('exec','Executor',-2.6, 2.6,'一级/二级缓存',{w:2.8,h:0.75,fill:'yellow'}),
    N('stmt','StatementHandler',0.6, 2.6,'SQL/参数',{w:3.0,h:0.75,fill:'blue'}),
    N('param','ParameterHandler',-5.0, 1.3,'设参',{w:2.6,h:0.75}),
    N('jdbc','JDBC',-2.6, 1.3,'PreparedStatement',{w:2.8,h:0.75}),
    N('rs','ResultSetHandler',0.6, 1.3,'映射结果',{w:3.0,h:0.75,fill:'blue'}),
    N('type','TypeHandler',-5.0, 0.0,'类型转换',{w:2.6,h:0.75,fill:'green'}),
    N('proxy','MapperProxy',-2.2, 0.0,'动态代理',{w:2.6,h:0.75,fill:'yellow'}),
  ],
  edges:[E('sqls','exec'),E('exec','stmt'),E('stmt','param'),E('param','jdbc'),E('stmt','rs'),E('type','rs',{dashed:true}),E('proxy','sqls',{dashed:true})],
  steps:[
    {title:'门面/执行器', text:'SqlSession 把请求交给 Executor，先查一级缓存，再走 Simple/Reuse/Batch 执行器。', focus:['sqls','exec']},
    {title:'语句/参数', text:'StatementHandler 生成 SQL 与 PreparedStatement，ParameterHandler 设置参数。', focus:['stmt','param','jdbc']},
    {title:'结果映射', text:'ResultSetHandler 用 TypeHandler 把列转成对象属性；复杂映射看 resultMap。', focus:['rs','type']},
    {title:'插件', text:'拦截 Executor/StatementHandler/ParameterHandler/ResultSetHandler 四大对象，分页、租户、审计都靠它。', focus:['plugin']},
    {title:'缓存', text:'一级缓存会话内、二级缓存按 namespace；多表更新会脏，生产慎用二级缓存。', focus:['exec']},
    {title:'性能', text:'批量用 BatchExecutor、避免 N+1、延迟加载要配好，SQL 用 explain 验证。', focus:['exec','stmt']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'门面/类型',ids:['sqls','type']},{color:'#f0cf68',dot:true,label:'执行器/代理',ids:['exec','proxy']},{color:'#2f5b8f',dot:true,label:'语句/映射',ids:['stmt','rs']}],
};
/* Tomcat 组件 */
const tomcat = {
  title: 'Connector 接请求，Container 逐层路由',
  nodes: [
    N('conn','Connector',-5.0, 2.6,'Acceptor/Poller/Worker',{w:4.0,h:0.75,fill:'green'}),
    N('eng','Engine',-5.0, 1.3,'虚拟主机集合',{w:2.6,h:0.75,fill:'yellow'}),
    N('host','Host',-2.6, 1.3,'虚拟主机',{w:2.2,h:0.75,fill:'yellow'}),
    N('ctx','Context',0.2, 1.3,'Web 应用',{w:2.2,h:0.75,fill:'blue'}),
    N('wrap','Wrapper',2.8, 1.3,'Servlet',{w:2.0,h:0.75,fill:'blue'}),
    N('valve','Valve/Pipeline',-5.0, 0.0,'责任链',{w:3.0,h:0.75,fill:'green'}),
    N('life','Lifecycle',-1.8, 0.0,'启停事件',{w:2.4,h:0.75,fill:'red'}),
  ],
  edges:[E('conn','eng'),E('eng','host'),E('host','ctx'),E('ctx','wrap'),E('valve','wrap',{dashed:true}),E('life','conn',{dashed:true})],
  steps:[
    {title:'Connector', text:'Acceptor 接连接、Poller 监听 IO 事件、Worker 线程池处理请求；NIO 下连接数不再受线程数限制。', focus:['conn'],states:{conn:{fill:'green',textColor:'#fff'}}},
    {title:'Container 路由', text:'Engine→Host→Context→Wrapper 逐层定位到具体 Servlet，Context 对应一个 Web 应用。', focus:['eng','host','ctx','wrap']},
    {title:'Valve/Pipeline', text:'容器级责任链（Valve）在应用层 Filter 之前执行；Filter 属于 Servlet 规范。', focus:['valve']},
    {title:'Lifecycle', text:'统一 init/start/stop/destroy 与事件监听，容器启停顺序由它保证。', focus:['life']},
    {title:'调优', text:'maxThreads/acceptCount/maxConnections 一起调；maxThreads 过大只会把压力转嫁给下游。', focus:['conn']},
    {title:'排查', text:'线程栈看阻塞、连接数看 maxConnections、access log 与慢请求定位；先看 P99 与拒绝数。', focus:['conn','valve']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'Connector/Valve',ids:['conn','valve']},{color:'#f0cf68',dot:true,label:'Engine/Host',ids:['eng','host']},{color:'#2f5b8f',dot:true,label:'Context/Wrapper',ids:['ctx','wrap']}],
};
/* Netty 组件 */
const netty = {
  title: 'Bootstrap → EventLoopGroup → Channel → Pipeline',
  nodes: [
    N('boot2','Bootstrap',-5.0, 2.6,'启动配置',{w:2.6,h:0.75,fill:'yellow'}),
    N('elg','EventLoopGroup',-2.4, 2.6,'线程组',{w:3.0,h:0.75,fill:'green'}),
    N('ch','Channel',0.6, 2.6,'连接',{w:2.0,h:0.75,fill:'blue'}),
    N('pipe2','ChannelPipeline',-5.0, 1.3,'Handler 链',{w:3.2,h:0.75,fill:'blue'}),
    N('codec','Codec',-1.8, 1.3,'编解码',{w:2.2,h:0.75,fill:'green'}),
    N('buf','ByteBuf',1.4, 1.3,'缓冲区',{w:2.2,h:0.75,fill:'yellow'}),
    N('fut','ChannelFuture',-5.0, 0.0,'异步结果',{w:2.8,h:0.75,fill:'red'}),
  ],
  edges:[E('boot2','elg'),E('elg','ch'),E('ch','pipe2'),E('pipe2','codec'),E('codec','buf'),E('ch','fut',{dashed:true})],
  steps:[
    {title:'启动', text:'Bootstrap/ServerBootstrap 配 EventLoopGroup、Channel 类型（NioServerSocketChannel）与 TCP 选项。', focus:['boot2','elg']},
    {title:'连接与管线', text:'每个 Channel 一条 Pipeline，Handler 按加入顺序串行处理，天然无锁。', focus:['ch','pipe2']},
    {title:'编解码', text:'Codec 处理粘包与协议转换（LengthField/Protobuf/HTTP），放在 Pipeline 最前面。', focus:['codec','buf']},
    {title:'ByteBuf', text:'读写指针分离、引用计数、可池化；用完必须 release，否则内存泄漏。', focus:['buf']},
    {title:'异步', text:'writeAndFlush 返回 ChannelFuture，用 addListener 处理结果；不要在 EventLoop 里阻塞等待。', focus:['fut']},
    {title:'线程模型', text:'Boss 只接连接、Worker 处理 IO；耗时业务丢业务线程池，否则会拖住整条 EventLoop。', focus:['elg','fut']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'启动/缓冲',ids:['boot2','buf']},{color:'#3d7a52',dot:true,label:'线程组/编解码',ids:['elg','codec']},{color:'#2f5b8f',dot:true,label:'Channel/管线',ids:['ch','pipe2']}],
};

/* Linux 命令 */
const linuxcmd = {
  title: '按资源选命令',
  nodes: [
    N('cpu2','CPU',-5.0,2.6,'top / ps / pidstat',{w:3.0,h:0.75,fill:'red'}),
    N('mem2','内存',-1.6,2.6,'free / vmstat',{w:2.8,h:0.75,fill:'yellow'}),
    N('disk2','磁盘',-5.0,1.3,'df / du / iostat',{w:2.8,h:0.75,fill:'blue'}),
    N('net2','网络',-1.6,1.3,'ss / netstat / tcpdump',{w:3.4,h:0.75,fill:'green'}),
    N('proc2','进程/文件',-5.0,0.0,'ps / lsof / strace',{w:3.2,h:0.75,fill:'green'}),
    N('sys','系统',-1.6,0.0,'uptime / sar',{w:2.6,h:0.75,fill:'yellow'}),
    N('watch','Arthas watch / trace',2.0,2.6,'入参 / 耗时',{w:3.4,h:0.75,fill:'red'}),
    N('tt','tt / ognl / profiler',2.0,1.3,'回放 / 查值 / 火焰图',{w:3.6,h:0.75,fill:'red'}),
  ],
  edges:[E('cpu2','mem2',{dashed:true}),E('disk2','net2',{dashed:true}),E('proc2','sys',{dashed:true}),E('cpu2','watch',{dashed:true}),E('watch','tt')],
  steps:[
    {title:'CPU', text:'top 看整体，top -Hp + pidstat 看线程。', focus:['cpu2'],states:{cpu2:{fill:'red',textColor:'#fff'}}},
    {title:'内存', text:'free 看剩余，vmstat 看 swap/上下文切换。', focus:['mem2']},
    {title:'磁盘', text:'df 看容量，du 看目录，iostat 看 IO。', focus:['disk2']},
    {title:'网络/进程', text:'ss 看连接，lsof 看端口，strace 看系统调用。', focus:['net2','proc2']},
    {title:'Arthas', text:'watch 看入参返回，trace 看耗时；tt 回放、ognl 取值、profiler 出火焰图。', focus:['watch','tt']},
  ],
  legend:[{color:'#bf4327',dot:true,label:'CPU',ids:['cpu2']},{color:'#f0cf68',dot:true,label:'内存/系统',ids:['mem2','sys']},{color:'#2f5b8f',dot:true,label:'磁盘',ids:['disk2']},{color:'#3d7a52',dot:true,label:'网络/进程',ids:['net2','proc2']}],
};
/* K8s 对象 */
const k8sobj = {
  title: '从 Pod 到 Ingress，各管一层',
  nodes: [
    N('podO','Pod',-5.0,2.6,'最小调度单元',{w:2.6,h:0.75,fill:'green'}),
    N('dep','Deployment',-2.4,2.6,'无状态副本',{w:2.8,h:0.75,fill:'green'}),
    N('sts','StatefulSet',0.6,2.6,'有状态/有序',{w:2.8,h:0.75,fill:'yellow'}),
    N('ds','DaemonSet',-5.0,1.3,'每节点一个',{w:2.8,h:0.75,fill:'yellow'}),
    N('svc','Service',-2.4,1.3,'稳定访问',{w:2.4,h:0.75,fill:'blue'}),
    N('ing','Ingress',0.6,1.3,'七层路由',{w:2.4,h:0.75,fill:'blue'}),
    N('cfg','ConfigMap',-5.0,0.0,'配置',{w:2.4,h:0.75,fill:'green'}),
    N('pvc','PV/PVC',-2.2,0.0,'存储',{w:2.4,h:0.75,fill:'red'}),
    N('ns','Namespace',-2.2,-1.3,'隔离',{w:2.4,h:0.75,fill:'green'}),
    N('hpa','HPA',0.6,0.0,'自动扩缩',{w:2.0,h:0.75,fill:'red'}),
    N('kb','kubectl get/describe',3.6,2.6,'状态 / Events',{w:3.6,h:0.75,fill:'blue'}),
    N('kb2','logs / exec',3.6,1.3,'--previous 看崩溃',{w:3.0,h:0.75,fill:'green'}),
  ],
  edges:[E('dep','podO'),E('sts','podO'),E('ds','podO',{dashed:true}),E('svc','podO',{dashed:true}),E('ing','svc'),E('cfg','podO',{dashed:true}),E('pvc','podO',{dashed:true}),E('hpa','dep',{dashed:true}), E('ns','podO',{dashed:true})],
  steps:[
    {title:'工作负载', text:'Deployment 无状态、StatefulSet 有状态、DaemonSet 每节点、Job 一次性。', focus:['dep','sts','ds']},
    {title:'访问', text:'Service 稳定 IP，Ingress 七层路由。', focus:['svc','ing']},
    {title:'配置/存储', text:'ConfigMap 配置，PV/PVC 存储。', focus:['cfg','pvc']},
    {title:'扩缩', text:'HPA 按指标扩副本。', focus:['hpa']},
    {title:'排障', text:'get/describe 看状态与 Events，logs --previous 与 exec 进容器。', focus:['kb','kb2']},
  ],
  legend:[{color:'#3d7a52',dot:true,label:'工作负载',ids:['podO','dep','cfg']},{color:'#f0cf68',dot:true,label:'有状态',ids:['sts','ds']},{color:'#2f5b8f',dot:true,label:'访问',ids:['svc','ing']},{color:'#bf4327',dot:true,label:'存储/扩缩',ids:['pvc','hpa']}],
};
/* 分布式事务方案 */
const dtx2 = {
  title: '2PC/XA、TCC、Saga、消息表、最大努力',
  nodes: [
    N('xa','2PC/XA',-5.0,2.6,'强一致·阻塞',{w:2.8,h:0.75,fill:'red'}),
    N('tcc2','TCC',-2.4,2.6,'Try/Confirm/Cancel',{w:3.0,h:0.75,fill:'yellow'}),
    N('saga2','Saga',0.6,2.6,'正向+补偿',{w:2.6,h:0.75,fill:'yellow'}),
    N('msg2','本地消息表',-5.0,1.3,'业务+消息同库',{w:3.2,h:0.75,fill:'green'}),
    N('best','最大努力通知',-1.8,1.3,'重试+对账',{w:3.0,h:0.75,fill:'green'}),
    N('seata','Seata',0.6,1.3,'AT/TCC/Saga',{w:2.4,h:0.75,fill:'blue'}),
    N('pick2','按一致性选',-2.2,0.0,'强/最终',{w:2.6,h:0.75,fill:'blue'}),
    N('at','Seata AT',3.0,0.2,'undo_log 前后镜像',{w:3.0,h:0.75,fill:'green'}),
  ],
  edges:[E('xa','tcc2'),E('tcc2','saga2'),E('msg2','best'),E('best','seata'),E('seata','pick2',{dashed:true}),E('seata','at',{dashed:true})],
  steps:[
    {title:'强一致', text:'2PC/XA 阻塞、协调者单点。', focus:['xa'],states:{xa:{fill:'red',textColor:'#fff'}}},
    {title:'TCC/Saga', text:'TCC 预留确认取消；Saga 长链路补偿。', focus:['tcc2','saga2']},
    {title:'消息类', text:'本地消息表、最大努力通知，最终一致。', focus:['msg2','best']},
    {title:'框架', text:'Seata 提供 AT/TCC/Saga 模式。', focus:['seata','pick2']},
    {title:'AT 细节', text:'一阶段记 undo_log，二阶段提交删/回滚补偿，全局锁保证写隔离。', focus:['at']},
  ],
  legend:[{color:'#bf4327',dot:true,label:'2PC',ids:['xa']},{color:'#f0cf68',dot:true,label:'TCC/Saga',ids:['tcc2','saga2']},{color:'#3d7a52',dot:true,label:'消息',ids:['msg2','best']},{color:'#2f5b8f',dot:true,label:'Seata',ids:['seata']}],
};

/* 缓存淘汰算法 */
const evictalgo = {
  title: 'FIFO / LRU / LFU / 2Q / ARC / TinyLFU',
  nodes: [
    N('fifo','FIFO',-5.0,2.6,'先进先出',{w:2.2,h:0.75,fill:'yellow'}),
    N('lru','LRU',-2.4,2.6,'最近最少使用',{w:2.6,h:0.75,fill:'green'}),
    N('lfu','LFU',0.4,2.6,'最不经常使用',{w:2.6,h:0.75,fill:'green'}),
    N('q2','2Q',-5.0,1.3,'冷/热两队列',{w:2.4,h:0.75,fill:'blue'}),
    N('arc','ARC',-2.4,1.3,'自适应',{w:2.2,h:0.75,fill:'blue'}),
    N('tiny','TinyLFU',0.4,1.3,'频次+窗口',{w:2.6,h:0.75,fill:'blue'}),
    N('scan','扫描污染',-2.2,0.0,'LRU 的短板',{w:2.6,h:0.75,fill:'red'}),
  ],
  edges:[E('fifo','lru'),E('lru','lfu'),E('q2','arc'),E('arc','tiny'),E('lru','scan',{dashed:true})],
  steps:[
    {title:'基础', text:'FIFO 只看进入时间，LRU 看最近访问，LFU 看访问频次；三者都假设「过去的访问能预测未来」。', focus:['fifo','lru','lfu']},
    {title:'LRU 短板', text:'一次批量扫描（全表导出、爬虫）会把热数据全部冲掉，命中率骤降。', focus:['scan'],states:{scan:{fill:'red',textColor:'#fff'}}},
    {title:'2Q', text:'分冷热两个队列：新数据先进冷区，被再次访问才升入热区，扫描数据很难升级，天然抗污染。', focus:['q2']},
    {title:'ARC', text:'根据命中情况自适应调整冷热比例，兼顾扫描与热点；实现复杂，工程上多用近似。', focus:['arc']},
    {title:'TinyLFU', text:'频次统计（count-min sketch）+ 窗口机制，新数据先进窗口，赢了才进主缓存；Caffeine 用的就是 W-TinyLFU。', focus:['tiny']},
    {title:'Redis 的做法', text:'不是精确 LRU：采样 maxmemory-samples 个 key 挑最久未用；LFU 用 8 位计数 + 衰减，适合热点差异大的场景。', focus:['lru','lfu']},
  ],
  legend:[{color:'#f0cf68',dot:true,label:'FIFO',ids:['fifo']},{color:'#3d7a52',dot:true,label:'LRU/LFU',ids:['lru','lfu']},{color:'#2f5b8f',dot:true,label:'2Q/ARC/TinyLFU',ids:['q2','arc','tiny']},{color:'#bf4327',dot:true,label:'扫描污染',ids:['scan']}],
};
/* JVM 工具逐个：先拿 PID，再按问题选工具 */
const jvmtools = {
  title: '先拿 PID，再按 GC / 内存 / 线程 / 参数 选工具',
  nodes: [
    N('q', '线上异常', -5.4, 1.4, 'CPU / 内存 / 线程', { w: 2.0, h: 0.8, fill: 'red' }),
    N('jps', 'jps -l', -2.9, 1.4, 'PID', { w: 1.8, h: 0.75, fill: 'yellow' }),
    N('jstat', 'jstat -gcutil', 0.4, 3.0, 'GC 频率 / 耗时', { w: 2.7, h: 0.75, fill: 'blue' }),
    N('jmap', 'jmap -histo', 0.4, 2.0, '对象直方图 / dump', { w: 2.9, h: 0.75, fill: 'blue' }),
    N('jstack', 'jstack -l', 0.4, 1.0, '线程栈 / 死锁', { w: 2.5, h: 0.75, fill: 'green' }),
    N('jinfo', 'jinfo -flags', 0.4, 0.0, '参数核验', { w: 2.4, h: 0.75 }),
    N('jcmd', 'jcmd <pid> help', 0.4, -1.2, 'JFR / heap_info', { w: 2.9, h: 0.75, fill: 'yellow' }),
    N('jdb', 'jdb / JDI', 3.4, 1.0, '断点调试', { w: 2.0, h: 0.72 }),
    N('out', '结论 → 代码', 3.4, 2.6, 'MAT / arthas', { w: 2.6, h: 0.8, fill: 'green' }),
  ],
  edges: [E('q', 'jps'), E('jps', 'jstat'), E('jps', 'jmap'), E('jps', 'jstack'), E('jps', 'jinfo'), E('jps', 'jcmd'), E('jmap', 'out'), E('jstack', 'jdb'), E('jdb', 'out'), E('jcmd', 'out', { dashed: true })],
  steps:[
    { title: 'jps 拿 PID', text: 'jps -l 列出 Java 进程与主类，先确认要查的是哪个 PID；容器里注意 PID 命名空间。', focus: ['q', 'jps'], states: { jps: { fill: 'yellow' } } },
    { title: 'jstat 看 GC', text: 'jstat -gcutil <pid> 1000 看各代使用率与 Full GC 次数/耗时，判断是分配太快还是老年代泄漏。', focus: ['jstat'], states: { jstat: { fill: 'blue', textColor: '#fff' } } },
    { title: 'jmap / jstack', text: 'jmap -histo 看对象直方图、必要时 dump 给 MAT；jstack -l 抓线程栈找死锁与阻塞，注意两者都有 STW 风险。', focus: ['jmap', 'jstack'] },
    { title: 'jcmd / JFR', text: 'jcmd <pid> GC.heap_info、Thread.print 更轻量；JFR 可长时间低开销采样，适合偶发卡顿。', focus: ['jcmd'], states: { jcmd: { fill: 'yellow' } } },
    { title: 'jinfo 核参数', text: 'jinfo -flags 确认参数真生效（配置中心/启动脚本可能覆盖），再用 PrintFlagsFinal 交叉验证。', focus: ['jinfo'] },
    { title: 'jdb 断点', text: 'jdb 基于 JDI 可断点、单步、看变量，适合无 IDE 复现；生产慎用，会挂起线程。', focus: ['jdb'], states: { jdb: { fill: 'red', textColor: '#fff' } } },
  ],
  legend: [
    { color: '#bf4327', dot: true, label: '入口', ids: ['q'] },
    { color: '#f0cf68', dot: true, label: 'PID / jcmd', ids: ['jps', 'jcmd'] },
    { color: '#2f5b8f', dot: true, label: 'GC / 内存', ids: ['jstat', 'jmap'] },
    { color: '#3d7a52', dot: true, label: '线程 / 结论', ids: ['jstack', 'out'] },
  ],
};

/* MySQL 连接、线程与 processlist */
const mysqlconn = {
  title: '应用借连接 → 服务端一线程 → processlist 看状态',
  nodes: [
    N('app', '应用', -5.4, 1.8, '连接池', { w: 2.0, h: 0.75, fill: 'blue' }),
    N('pool', 'HikariCP', -5.4, 0.6, '池上限 + 超时', { w: 2.8, h: 0.75, fill: 'yellow' }),
    N('conn', 'TCP 连接', -2.6, 1.8, '握手 + 认证', { w: 2.2, h: 0.75 }),
    N('th', '服务端线程', -2.6, 0.6, 'show processlist', { w: 2.8, h: 0.75, fill: 'green' }),
    N('sleep', 'Sleep 空闲', 0.6, 1.8, 'Time 大 ≠ 慢', { w: 2.6, h: 0.72 }),
    N('query', 'Query 执行中', 0.6, 0.8, '慢 SQL', { w: 2.4, h: 0.72, fill: 'red' }),
    N('lock', 'Locked / MDL', 0.6, -0.2, '等锁 / 等 DDL', { w: 2.8, h: 0.72, fill: 'red' }),
    N('max', 'max_connections', 3.6, 1.8, 'Too many connections', { w: 3.0, h: 0.75, fill: 'red' }),
    N('kill', 'KILL / 调参', 3.6, 0.6, '池上限 + wait_timeout', { w: 3.0, h: 0.75, fill: 'green' }),
  ],
  edges: [E('app', 'pool'), E('pool', 'conn'), E('conn', 'th'), E('th', 'sleep'), E('th', 'query'), E('th', 'lock'), E('sleep', 'max', { dashed: true }), E('query', 'max', { dashed: true }), E('max', 'kill'), E('lock', 'kill', { dashed: true })],
  steps: [
    { title: '从池里借', text: '应用不直连，连接池负责复用与上限；池参数决定并发。', focus: ['app', 'pool'] },
    { title: '一线程一连接', text: '服务端一条连接对应一个线程，Threads_connected 就是线程数。', focus: ['conn', 'th'] },
    { title: '三种状态', text: 'Sleep 空闲、Query 执行中、Locked / MDL 等锁；先分清再定位。', focus: ['sleep', 'query', 'lock'] },
    { title: '连接打满', text: 'Too many connections：池配太大、连接泄漏或慢 SQL 占住。', focus: ['max'], states: { max: { fill: 'red', textColor: '#fff' } } },
    { title: '止损与根治', text: 'kill 空闲 / 异常会话应急；根治靠池上限、maxLifetime 与 wait_timeout。', focus: ['kill'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '应用 / 池', ids: ['app'] },
    { color: '#f0cf68', dot: true, label: '池参数', ids: ['pool'] },
    { color: '#3d7a52', dot: true, label: '线程 / 止损', ids: ['th', 'kill'] },
    { color: '#bf4327', dot: true, label: '慢 SQL / 打满', ids: ['query', 'max'] },
  ],
};

/* Redis Cluster 运维命令 */
const redisadmin = {
  title: '巡检 → 槽定位 → 手动切换 → 防脑裂',
  nodes: [
    N('cli', 'redis-cli --cluster', -5.5, 1.2, 'check / reshard', { w: 3.0, h: 0.75, fill: 'blue' }),
    N('info', 'CLUSTER INFO', -2.1, 2.6, 'cluster_state:ok', { w: 2.9, h: 0.75, fill: 'green' }),
    N('nodes', 'CLUSTER NODES', -2.1, 1.4, '角色 / 槽 / epoch', { w: 3.1, h: 0.75 }),
    N('slots', 'CLUSTER SLOTS', -2.1, 0.2, '槽区间 → 节点', { w: 3.1, h: 0.75 }),
    N('keyslot', 'CLUSTER KEYSLOT', -2.1, -1.0, 'key → 槽', { w: 3.1, h: 0.75 }),
    N('moved', 'MOVED / ASK', 0.9, 0.2, '-c 自动跟随', { w: 2.6, h: 0.72, fill: 'yellow' }),
    N('fail', 'CLUSTER FAILOVER', 1.2, 2.6, 'TAKEOVER / FORCE', { w: 3.2, h: 0.75, fill: 'red' }),
    N('anti', 'min-replicas', 4.0, 1.4, '防脑裂', { w: 2.6, h: 0.72, fill: 'green' }),
  ],
  edges: [E('cli', 'info'), E('cli', 'nodes'), E('cli', 'slots'), E('cli', 'keyslot'), E('slots', 'moved'), E('keyslot', 'moved'), E('nodes', 'fail'), E('fail', 'anti')],
  steps: [
    { title: '巡检', text: 'CLUSTER INFO 看 cluster_state 与 16384 槽是否都分配；CLUSTER NODES 看角色、fail 标记与握手状态。', focus: ['cli', 'info', 'nodes'] },
    { title: '槽定位', text: 'CLUSTER KEYSLOT 算槽、CLUSTER SLOTS 查归属；客户端用 -c 跟随 MOVED/ASK，否则会报错。', focus: ['slots', 'keyslot', 'moved'] },
    { title: '手动切换', text: 'CLUSTER FAILOVER 用于演练（协商切换）；TAKEOVER 不协商直接接管，只在原主彻底失联时用，配合 FORCE。', focus: ['fail'], states: { fail: { fill: 'red', textColor: '#fff' } } },
    { title: '扩缩容', text: 'reshard 迁移槽时源节点 MIGRATING、目标 IMPORTING，客户端会收到 ASK；迁完要确认槽覆盖与数据一致。', focus: ['slots', 'moved'] },
    { title: '故障排查', text: 'cluster_state:fail 先看 NODES 的 fail 标记、槽是否缺失、节点是否握手；再确认总线端口（+10000）是否放行。', focus: ['info', 'nodes'] },
    { title: '监控项', text: '槽覆盖、复制偏移差、慢日志、内存水位、客户端连接数；别只看 QPS，偏移差大说明从库落后。', focus: ['info'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '巡检入口', ids: ['cli'] },
    { color: '#3d7a52', dot: true, label: '状态 / 防脑裂', ids: ['info', 'anti'] },
    { color: '#f0cf68', dot: true, label: '重定向', ids: ['moved'] },
    { color: '#bf4327', dot: true, label: '切主', ids: ['fail'] },
  ],
};

/* Spring Boot 配置项 */
const bootcfg = {
  title: 'yml 打底、profile 分环境、配置中心覆盖',
  nodes: [
    N('yml', 'application.yml', -5.2, 2.2, '端口 / 数据源 / 日志', { w: 3.4, h: 0.78, fill: 'yellow' }),
    N('prof', 'profile', -5.2, 1.0, 'dev / test / prod', { w: 2.8, h: 0.72 }),
    N('srv', 'server.*', -2.0, 3.0, 'server.port / tomcat / ssl', { w: 3.4, h: 0.75, fill: 'blue' }),
    N('ds', 'spring.datasource', -2.0, 2.0, 'url / user / pool', { w: 3.2, h: 0.75, fill: 'blue' }),
    N('act', 'management.endpoints', -2.0, 0.9, '暴露 / 鉴权', { w: 3.2, h: 0.75, fill: 'green' }),
    N('cc', '配置中心', 1.0, 2.6, 'Nacos 动态刷新', { w: 3.0, h: 0.78, fill: 'yellow' }),
    N('runner', 'CommandLineRunner', 1.0, 1.5, '启动后执行', { w: 3.4, h: 0.75 }),
    N('sec', 'Spring Security', 1.0, 0.4, '/actuator 鉴权', { w: 3.0, h: 0.72, fill: 'red' }),
    N('env', '环境变量 / 命令行', 4.2, 2.6, '优先级最高', { w: 3.2, h: 0.75, fill: 'green' }),
  ],
  edges: [E('yml', 'prof'), E('yml', 'srv'), E('yml', 'ds'), E('yml', 'act'), E('yml', 'cc'), E('cc', 'env', { dashed: true }), E('act', 'sec')],
  steps: [
    { title: '主配置', text: 'application.yml 放通用项，application-{profile}.yml 拆环境。', focus: ['yml', 'prof'] },
    { title: '容器与数据源', text: 'server.* 管端口 / 线程 / SSL；spring.datasource 管连接与池。', focus: ['srv', 'ds'] },
    { title: '监控暴露', text: 'management.* 只开需要的端点，独立端口 + Spring Security 鉴权。', focus: ['act', 'sec'] },
    { title: '配置中心', text: 'Nacos 推送变更（2.x 起走 gRPC），@RefreshScope 或 @ConfigurationProperties 生效。', focus: ['cc'], states: { cc: { fill: 'yellow' } } },
    { title: '启动逻辑', text: 'CommandLineRunner 在容器刷新后执行，多实例要防重复。', focus: ['runner'] },
    { title: '优先级', text: '命令行 > 环境变量 > 配置中心 > profile > 默认值。', focus: ['env'], states: { env: { fill: 'green', textColor: '#fff' } } },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '配置文件', ids: ['yml', 'cc'] },
    { color: '#2f5b8f', dot: true, label: '容器 / 数据源', ids: ['srv', 'ds'] },
    { color: '#3d7a52', dot: true, label: '监控 / 最高优先', ids: ['act', 'env'] },
    { color: '#bf4327', dot: true, label: '安全', ids: ['sec'] },
  ],
};

/* 慢日志：采集 → 聚合 → 执行计划 → 优化 → 验证 */
const slowlog = {
  title: '开日志设阈值，聚合出 TOP SQL，再看执行计划',
  nodes: [
    N('on', 'slow_query_log=ON', -5.4, 2.4, 'long_query_time 0.5–1s', { w: 3.6, h: 0.8, fill: 'yellow' }),
    N('file', '慢日志文件', -5.4, 1.2, 'log_output=FILE', { w: 3.0, h: 0.75 }),
    N('tool', 'mysqldumpslow', -2.0, 2.4, '-s t 按耗时', { w: 2.8, h: 0.75, fill: 'blue' }),
    N('pt', 'pt-query-digest', -2.0, 1.2, 'TOP SQL / 扫描行数', { w: 3.0, h: 0.75, fill: 'blue' }),
    N('explain', 'EXPLAIN', 0.9, 2.4, 'type / key / rows', { w: 2.4, h: 0.75, fill: 'green' }),
    N('idx', '加索引 / 改写', 0.9, 1.2, '回表 / 深分页', { w: 3.0, h: 0.75, fill: 'green' }),
    N('verify', '压测 + P99 对比', 3.6, 1.8, '优化前后', { w: 3.0, h: 0.75, fill: 'yellow' }),
  ],
  edges: [E('on', 'file'), E('file', 'tool'), E('file', 'pt'), E('tool', 'explain'), E('pt', 'idx'), E('explain', 'verify'), E('idx', 'verify')],
  steps: [
    { title: '开启与阈值', text: 'slow_query_log=ON，long_query_time 线上 0.5–1s，log_output=FILE。', focus: ['on', 'file'] },
    { title: '聚合分析', text: 'mysqldumpslow -s t 按耗时排；pt-query-digest 出次数、总耗时、扫描行数。', focus: ['tool', 'pt'] },
    { title: '看执行计划', text: 'EXPLAIN 看 type / key / rows / Extra，确认是否走索引。', focus: ['explain'], states: { explain: { fill: 'green', textColor: '#fff' } } },
    { title: '优化', text: '补联合索引减少回表、改写深分页、拆大事务、消除隐式转换。', focus: ['idx'] },
    { title: '验证', text: '压测对比 P99 与扫描行数，再看慢日志条数是否下降。', focus: ['verify'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '采集 / 验证', ids: ['on', 'verify'] },
    { color: '#2f5b8f', dot: true, label: '聚合工具', ids: ['tool', 'pt'] },
    { color: '#3d7a52', dot: true, label: '计划 / 优化', ids: ['explain', 'idx'] },
  ],
};

/* Redis 诊断命令 */
const redisdiag = {
  title: '命令慢看 SLOWLOG，系统慢看 LATENCY，内存看 bigkeys',
  titleAt: [-0.6, 3.75, 0],
  nodes: [
    N('slow', 'SLOWLOG GET', -5.2, 2.6, 'slowlog-log-slower-than', { w: 3.2, h: 0.78, fill: 'red' }),
    N('lat', 'LATENCY DOCTOR', -5.2, 1.4, 'fork / AOF / 过期事件', { w: 3.4, h: 0.78, fill: 'yellow' }),
    N('mem', 'MEMORY USAGE', -5.2, 0.2, '单键内存', { w: 3.0, h: 0.75, fill: 'blue' }),
    N('big', '--bigkeys', -2.0, 2.6, '各类型最大 key', { w: 2.6, h: 0.75, fill: 'blue' }),
    N('bench', 'redis-benchmark', -2.0, 1.4, '基线吞吐 / 延迟', { w: 3.0, h: 0.75, fill: 'green' }),
    N('split', '拆分 / UNLINK', 1.0, 2.6, 'hash 分桶 / 异步删', { w: 3.2, h: 0.75, fill: 'green' }),
    N('hot', '热 key 与 swap', 1.0, 1.4, '本地缓存 / 扩容', { w: 3.0, h: 0.75, fill: 'red' }),
    N('out', '定位到根因', 3.8, 2.0, '命令 / 大 key / 系统', { w: 2.8, h: 0.75, fill: 'yellow' }),
  ],
  edges: [E('slow', 'big'), E('mem', 'big'), E('big', 'split'), E('lat', 'hot'), E('split', 'out'), E('hot', 'out'), E('bench', 'out', { dashed: true })],
  steps: [
    { title: '命令慢', text: 'SLOWLOG GET 看超过 slowlog-log-slower-than 的命令，注意它只算执行时间、不含排队与网络。', focus: ['slow'], states: { slow: { fill: 'red', textColor: '#fff' } } },
    { title: '系统慢', text: 'LATENCY DOCTOR / LATENCY HISTORY 看 fork、AOF 刷盘、过期集中等事件，再对照客户端 RT。', focus: ['lat'] },
    { title: '大 key', text: 'MEMORY USAGE 看单键内存，redis-cli --bigkeys 找各类型最大；大 key 删除要用 UNLINK 异步释放。', focus: ['mem', 'big'] },
    { title: '基线', text: 'redis-benchmark 测吞吐与延迟，用来对比配置变更与网络差异；注意它会打满 CPU，别在生产高峰跑。', focus: ['bench'] },
    { title: '连接与阻塞', text: 'CLIENT LIST 看连接来源与命令、INFO clients 看连接数、INFO stats 看 blocked_clients。', focus: ['mem'] },
    { title: '排查顺序', text: '先命令（慢日志/大 key）→ 系统（LATENCY/持久化）→ 网络与客户端，最后才考虑重启。', focus: ['slow', 'lat'] },
  ],
  legend: [
    { color: '#bf4327', dot: true, label: '慢命令 / 热 key', ids: ['slow', 'hot'] },
    { color: '#f0cf68', dot: true, label: '事件 / 结论', ids: ['lat', 'out'] },
    { color: '#2f5b8f', dot: true, label: '内存 / 大 key', ids: ['mem', 'big'] },
    { color: '#3d7a52', dot: true, label: '基线 / 治理', ids: ['bench', 'split'] },
  ],
};

/* Boot 配置绑定 */
const bootbind = {
  title: '多来源属性 → Binder 松散绑定 → 校验 → 注入 Bean',
  nodes: [
    N('src', 'yml / env / 配置中心', -5.2, 2.2, '多个 PropertySource', { w: 3.6, h: 0.78, fill: 'yellow' }),
    N('import', 'spring.config.import', -5.2, 0.8, 'optional: 前缀', { w: 3.4, h: 0.75, fill: 'yellow' }),
    N('binder', 'Binder', -2.0, 2.2, '松散绑定', { w: 2.4, h: 0.75, fill: 'blue' }),
    N('types', 'List / Map / Duration', -2.0, 1.0, '类型转换', { w: 3.0, h: 0.75 }),
    N('cps', '@ConfigurationProperties', 0.9, 2.2, 'prefix = app.user', { w: 3.6, h: 0.78, fill: 'blue' }),
    N('valid', '@Validated 校验', 0.9, 1.0, 'JSR-303', { w: 2.8, h: 0.75, fill: 'green' }),
    N('bean', '业务 Bean', 4.1, 1.7, '注入使用', { w: 2.4, h: 0.75, fill: 'green' }),
    N('fail', '绑定失败启动报错', -2.0, -0.2, 'ignoreInvalidFields', { w: 3.4, h: 0.75, fill: 'red' }),
  ],
  edges: [E('src', 'binder'), E('import', 'src', { dashed: true }), E('binder', 'cps'), E('cps', 'types'), E('cps', 'valid'), E('valid', 'bean'), E('types', 'fail', { dashed: true }), E('cps', 'bean')],
  steps: [
    { title: '属性来源', text: 'yml、环境变量、命令行、配置中心都是 PropertySource，import 可显式再引入。', focus: ['src', 'import'] },
    { title: 'Binder', text: 'Binder 做类型转换与松散绑定：user-name / userName / USER_NAME 等价。', focus: ['binder', 'types'] },
    { title: '绑定', text: '@ConfigurationProperties(prefix) 批量绑定，复杂类型自动转。', focus: ['cps'], states: { cps: { fill: 'blue', textColor: '#fff' } } },
    { title: '校验', text: '@Validated + JSR-303，失败即启动报错。', focus: ['valid'] },
    { title: '失败', text: '绑定失败默认快速失败；ignoreInvalidFields 可放宽但不建议。', focus: ['fail'] },
    { title: '注入', text: '绑定后的 Bean 直接注入业务使用。', focus: ['bean'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '来源 / 导入', ids: ['src', 'import'] },
    { color: '#2f5b8f', dot: true, label: '绑定', ids: ['binder', 'cps'] },
    { color: '#3d7a52', dot: true, label: '校验 / 使用', ids: ['valid', 'bean'] },
    { color: '#bf4327', dot: true, label: '失败', ids: ['fail'] },
  ],
};

/* MySQL 8.0 新能力 */
const mysql8 = {
  title: '窗口函数、CTE、索引新能力、Hash Join',
  titleAt: [-0.4, 3.6, 0],
  nodes: [
    N('win', '窗口函数', -5.2, 2.6, 'ROW_NUMBER / RANK OVER', { w: 3.2, h: 0.78, fill: 'blue' }),
    N('cte', 'CTE / 递归', -5.2, 1.4, 'WITH [RECURSIVE]', { w: 3.2, h: 0.75, fill: 'green' }),
    N('inv', '不可见索引', -5.2, 0.2, 'INVISIBLE 安全删', { w: 3.2, h: 0.75, fill: 'yellow' }),
    N('desc', '降序索引', -1.7, 2.6, 'DESC 真正生效', { w: 3.0, h: 0.75 }),
    N('hash', 'Hash Join', -1.7, 1.4, '8.0.18+ 等值无索引', { w: 3.4, h: 0.75, fill: 'red' }),
    N('plan', 'EXPLAIN 验证', 1.2, 2.0, 'Extra / type', { w: 2.9, h: 0.75, fill: 'blue' }),
    N('topn', '分组 TopN / 树查询', 4.1, 2.6, '少写临时表', { w: 3.2, h: 0.75, fill: 'green' }),
    N('safe', '删索引前先 INVISIBLE', 4.1, 1.4, '观察期可回滚', { w: 3.2, h: 0.75, fill: 'yellow' }),
    N('fn', '函数索引', -5.2, -1.0, 'UPPER(name) 也能走', { w: 3.2, h: 0.75, fill: 'blue' }),
    N('ddl', '原子 DDL', -1.7, -1.0, '元数据 + binlog 原子', { w: 3.4, h: 0.75, fill: 'yellow' }),
    N('hist', '直方图', 1.2, -1.0, '非索引列选择性', { w: 3.0, h: 0.75, fill: 'green' }),
  ],
  edges: [E('win', 'topn'), E('cte', 'topn'), E('inv', 'safe'), E('desc', 'plan'), E('hash', 'plan'), E('plan', 'topn', { dashed: true }), E('fn', 'plan'), E('ddl', 'safe', { dashed: true }), E('hist', 'plan', { dashed: true })],
  steps: [
    { title: '窗口函数', text: '保留明细做排名/累计：ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)。', focus: ['win'], states: { win: { fill: 'blue', textColor: '#fff' } } },
    { title: 'CTE', text: 'WITH cte AS (...) 拆复杂查询；递归要 UNION ALL + 终止条件。', focus: ['cte'] },
    { title: '索引新能力', text: 'INVISIBLE 先观察再删；8.0 降序索引真正按 DESC 建。', focus: ['inv', 'desc'] },
    { title: 'Hash Join', text: '等值连接无索引时用哈希表探测，Extra 显示 hash join。', focus: ['hash'], states: { hash: { fill: 'red', textColor: '#fff' } } },
    { title: '验证与收益', text: 'EXPLAIN 看计划；分组 TopN、树查询少写临时表，删索引先不可见。', focus: ['plan', 'topn', 'safe'] },
    { title: '索引与统计', text: '函数索引救回「列上做函数」；原子 DDL 保证崩溃一致；直方图补非索引列的选择性。', focus: ['fn', 'ddl', 'hist'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: 'SQL 能力', ids: ['win', 'plan'] },
    { color: '#3d7a52', dot: true, label: 'CTE / 收益', ids: ['cte', 'topn'] },
    { color: '#f0cf68', dot: true, label: '索引治理', ids: ['inv', 'safe'] },
    { color: '#bf4327', dot: true, label: 'Hash Join', ids: ['hash'] },
  ],
};

/* Kafka 运维命令 */
const kafkaops = {
  title: 'topic 管理 + 消费组位点，LAG 大就扩容',
  nodes: [
    N('topic', 'kafka-topics', -5.2, 2.4, '--create / --describe', { w: 3.2, h: 0.78, fill: 'blue' }),
    N('alter', '扩分区 / 副本', -5.2, 1.2, '--alter --partitions', { w: 3.2, h: 0.75 }),
    N('group', 'kafka-consumer-groups', -1.4, 2.4, '--describe 看 LAG', { w: 3.6, h: 0.78, fill: 'green' }),
    N('reset', '--reset-offsets', -1.4, 1.2, 'earliest / latest / datetime', { w: 3.4, h: 0.75, fill: 'yellow' }),
    N('stop', '先停消费者', -1.4, -0.2, '否则重置失败', { w: 3.0, h: 0.72, fill: 'red' }),
    N('off', '__consumer_offsets', 2.0, 2.4, '位点内部主题', { w: 3.2, h: 0.75 }),
    N('lag', 'LAG 涨 → 扩容', 2.0, 1.2, '消费者 ≤ 分区数', { w: 3.2, h: 0.75, fill: 'red' }),
    N('reassign', '副本重分配', 5.3, 2.4, '--generate / --execute', { w: 3.0, h: 0.75, fill: 'blue' }),
    N('quota', '客户端配额', 5.3, 1.2, 'producer / consumer_byte_rate', { w: 3.2, h: 0.75, fill: 'yellow' }),
  ],
  edges: [E('topic', 'alter'), E('group', 'reset'), E('reset', 'stop', { dashed: true }), E('reset', 'off'), E('off', 'lag'), E('alter', 'lag', { dashed: true }), E('topic', 'reassign', { dashed: true }), E('quota', 'lag', { dashed: true })],
  steps: [
    { title: 'topic 管理', text: '--create / --describe / --alter --partitions / --delete，副本与 ISR 在 describe 里看。', focus: ['topic', 'alter'] },
    { title: '位点查看', text: 'kafka-consumer-groups --describe 看 CURRENT / LOG-END / LAG。', focus: ['group'] },
    { title: '重置位点', text: '--reset-offsets --to-earliest/--to-datetime --execute，先停消费者。', focus: ['reset', 'stop'], states: { stop: { fill: 'red', textColor: '#fff' } } },
    { title: '位点存储', text: '提交到 __consumer_offsets，按 group + partition 存。', focus: ['off'] },
    { title: 'LAG 治理', text: '加消费者（不超过分区数）或扩分区，再查下游瓶颈。', focus: ['lag'] },
    { title: '副本与限流', text: '副本重分配 --throttle 限带宽；客户端配额按 client-id/user 限生产消费速率。', focus: ['reassign', 'quota'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: 'topic', ids: ['topic'] },
    { color: '#3d7a52', dot: true, label: '消费组', ids: ['group', 'off'] },
    { color: '#f0cf68', dot: true, label: '重置', ids: ['reset'] },
    { color: '#bf4327', dot: true, label: '风险 / 扩容', ids: ['stop', 'lag'] },
  ],
};

/* JFR 与 JMX */
const jfrmx = {
  title: 'JFR 采样落盘，JMX 指标接 Prometheus 与 Grafana',
  nodes: [
    N('jfr', 'JFR.start', -5.2, 2.4, 'duration / filename', { w: 3.2, h: 0.75, fill: 'blue' }),
    N('evt', '事件采样', -5.2, 1.2, 'CPU / 分配 / 锁 / IO', { w: 3.4, h: 0.75 }),
    N('stop', 'JFR.dump / stop', -1.9, 2.4, '.jfr 文件', { w: 3.2, h: 0.75, fill: 'yellow' }),
    N('jmc', 'JMC / jfr print', -1.9, 1.2, '火焰图 / 热点', { w: 3.2, h: 0.75, fill: 'green' }),
    N('jmx', 'JMX MBean', -1.9, 0.0, 'GC / 线程 / 池', { w: 3.0, h: 0.75, fill: 'blue' }),
    N('exp', 'jmx_exporter', 1.4, 2.4, '→ Prometheus', { w: 3.0, h: 0.75, fill: 'yellow' }),
    N('act', 'Actuator / micrometer', 1.4, 1.2, '/actuator/prometheus', { w: 3.4, h: 0.75, fill: 'green' }),
    N('graf', 'Grafana 面板', 4.6, 1.8, 'SLO / 告警规则', { w: 2.8, h: 0.75, fill: 'red' }),
    N('jhsdb', 'jhsdb / SA', -1.9, -1.2, 'core / attach', { w: 3.0, h: 0.75, fill: 'blue' }),
    N('jfre', 'JFR 自定义事件', 1.8, -0.25, '@Name + EventFactory', { w: 3.4, h: 0.75, fill: 'green' }),
  ],
  edges: [E('jfr', 'evt'), E('jfr', 'stop'), E('stop', 'jmc'), E('evt', 'jmc', { dashed: true }), E('jmx', 'exp'), E('jmx', 'act'), E('exp', 'graf'), E('act', 'graf'), E('jhsdb', 'jmx', { dashed: true }), E('jfre', 'jfr', { dashed: true })],
  steps: [
    { title: '开 JFR', text: 'jcmd <pid> JFR.start duration=60s filename=a.jfr，默认开销低。', focus: ['jfr', 'evt'] },
    { title: '落盘分析', text: 'JFR.dump / stop 得到 .jfr，JMC 或 jfr print 看热点与延迟。', focus: ['stop', 'jmc'], states: { jmc: { fill: 'green', textColor: '#fff' } } },
    { title: 'JMX 指标', text: 'GC / 内存 / 线程 / 连接池都通过 MBean 暴露。', focus: ['jmx'] },
    { title: '接监控', text: 'jmx_exporter 或 Actuator + micrometer 转成 Prometheus 指标。', focus: ['exp', 'act'] },
    { title: '面板与告警', text: 'Grafana 看黄金信号与 SLO，Alertmanager 分级告警。', focus: ['graf'] },
    { title: '兜底与自定义', text: 'jhsdb 读 core / attach；JFR 自定义事件把业务耗时和 JVM 事件对齐。', focus: ['jhsdb', 'jfre'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: 'JFR / JMX', ids: ['jfr', 'jmx'] },
    { color: '#f0cf68', dot: true, label: '落盘 / 导出', ids: ['stop', 'exp'] },
    { color: '#3d7a52', dot: true, label: '分析 / 指标', ids: ['jmc', 'act'] },
    { color: '#bf4327', dot: true, label: '面板告警', ids: ['graf'] },
  ],
};

/* RocketMQ mqadmin 运维 */
const mqadmin = {
  title: '建 topic → 看位点/堆积 → 重置 → 查消息',
  nodes: [
    N('ns', 'Namesrv', -5.4, 2.4, '-n 地址', { w: 2.6, h: 0.75 }),
    N('topic', 'updateTopic', -2.4, 2.4, '建 / 改读写队列', { w: 3.0, h: 0.75, fill: 'blue' }),
    N('status', 'topicStatus', -2.4, 1.2, '队列 / 位点', { w: 2.8, h: 0.75 }),
    N('prog', 'consumerProgress', 0.9, 2.4, '堆积量 diff', { w: 3.2, h: 0.75, fill: 'green' }),
    N('reset', 'resetOffsetByTime', 0.9, 1.2, '按时间回退', { w: 3.4, h: 0.75, fill: 'yellow' }),
    N('trace', 'queryMsg / msgTrace', 4.4, 1.8, 'msgId / key 轨迹', { w: 3.4, h: 0.78, fill: 'red' }),
  ],
  edges: [E('ns', 'topic'), E('topic', 'status'), E('status', 'prog'), E('prog', 'reset'), E('reset', 'trace'), E('topic', 'trace', { dashed: true })],
  steps: [
    { title: '连上集群', text: 'mqadmin -n namesrv:9876，ACL 场景再带 accessKey/secretKey。', focus: ['ns'] },
    { title: '建 topic', text: 'updateTopic 建/改读写队列数，topicStatus 看队列与位点。', focus: ['topic', 'status'] },
    { title: '看堆积', text: 'consumerProgress 看 diff，判断消费是否跟得上。', focus: ['prog'], states: { prog: { fill: 'green', textColor: '#fff' } } },
    { title: '重置位点', text: 'resetOffsetByTime 按时间回退，先停消费者并注意幂等。', focus: ['reset'] },
    { title: '查消息', text: 'queryMsgById/ByKey 查存储，msgTrace 看生产→存储→消费轨迹。', focus: ['trace'] },
  ],
  legend: [
    { color: '#8a7f6c', dot: true, label: '连接', ids: ['ns'] },
    { color: '#2f5b8f', dot: true, label: 'topic', ids: ['topic', 'status'] },
    { color: '#3d7a52', dot: true, label: '消费', ids: ['prog'] },
    { color: '#f0cf68', dot: true, label: '重置 / 查询', ids: ['reset', 'trace'] },
  ],
};

/* ES 集群运维 API */
const esops = {
  title: '先看健康，再看索引/分片，最后看节点与长任务',
  nodes: [
    N('health', '_cluster/health', -5.2, 2.4, 'green / yellow / red', { w: 3.4, h: 0.78, fill: 'green' }),
    N('alloc', 'unassigned_shards', -5.2, 1.2, '副本 / 主分片', { w: 3.4, h: 0.75, fill: 'red' }),
    N('idx', '_cat/indices', -1.6, 2.4, '大小 / 文档数', { w: 3.0, h: 0.75, fill: 'blue' }),
    N('shard', '_cat/shards', -1.6, 1.2, '分片分布', { w: 2.8, h: 0.75 }),
    N('stats', '_nodes/stats', 1.7, 2.4, 'JVM / 磁盘 / 线程池', { w: 3.2, h: 0.75, fill: 'yellow' }),
    N('fix', 'reroute / 扩容', 1.7, 1.2, '重建副本', { w: 3.0, h: 0.75, fill: 'green' }),
    N('slow', '_tasks / hot_threads', 5.0, 1.7, '长任务 / 热点线程', { w: 3.2, h: 0.75, fill: 'red' }),
  ],
  edges: [E('health', 'alloc'), E('health', 'idx'), E('idx', 'shard'), E('alloc', 'fix'), E('shard', 'fix'), E('stats', 'slow'), E('fix', 'slow', { dashed: true })],
  steps: [
    { title: '集群健康', text: 'green 正常、yellow 副本未分配、red 主分片缺失。', focus: ['health'], states: { health: { fill: 'green', textColor: '#fff' } } },
    { title: '未分配分片', text: '看 unassigned_shards：磁盘水位、分配规则、节点离线。', focus: ['alloc'] },
    { title: '索引与分片', text: '_cat/indices 看大小与文档数，_cat/shards 看落在哪。', focus: ['idx', 'shard'] },
    { title: '节点资源', text: '_nodes/stats 看 JVM 堆、磁盘与线程池拒绝。', focus: ['stats'] },
    { title: '修复与长任务', text: 'reroute/扩容恢复副本；_tasks 与 hot_threads 查长任务与热点。', focus: ['fix', 'slow'] },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: '健康 / 修复', ids: ['health', 'fix'] },
    { color: '#bf4327', dot: true, label: '未分配 / 慢', ids: ['alloc', 'slow'] },
    { color: '#2f5b8f', dot: true, label: '索引 / 分片', ids: ['idx', 'shard'] },
    { color: '#f0cf68', dot: true, label: '节点', ids: ['stats'] },
  ],
};

/* 微基准与测量工具 */
const microbench = {
  title: 'JMH 测吞吐、JOL 量布局、profiler 找热点',
  nodes: [
    N('jmh', 'JMH', -5.2, 2.2, '@Benchmark / warmup', { w: 3.0, h: 0.78, fill: 'blue' }),
    N('jol', 'JOL', -5.2, 1.0, 'ClassLayout 打印', { w: 2.8, h: 0.75, fill: 'green' }),
    N('prof', 'async-profiler', -5.2, -0.2, 'CPU / alloc 火焰图', { w: 3.2, h: 0.75, fill: 'yellow' }),
    N('noise', '排除噪声', -1.8, 2.2, 'JIT / GC / 死代码', { w: 3.0, h: 0.75, fill: 'red' }),
    N('bh', 'Blackhole', -1.8, 1.0, '防优化掉', { w: 2.6, h: 0.75 }),
    N('fork', 'fork 进程', -1.8, -0.2, '隔离 JVM', { w: 2.6, h: 0.75 }),
    N('out', '可信结论', 1.6, 1.3, '对比 / 回归', { w: 2.6, h: 0.78, fill: 'green' }),
  ],
  edges: [E('jmh', 'noise'), E('jmh', 'bh'), E('jmh', 'fork'), E('jol', 'out'), E('prof', 'out'), E('noise', 'out', { dashed: true }), E('fork', 'out', { dashed: true })],
  steps: [
    { title: 'JMH', text: '@Benchmark + @Warmup/@Measurement 预热与测量，fork 起独立 JVM 隔离；别用 System.nanoTime 裸测。', focus: ['jmh'], states: { jmh: { fill: 'blue', textColor: '#fff' } } },
    { title: '排除噪声', text: 'JIT 内联与去优化、GC、死代码消除都会让结果失真；用 Blackhole 消费结果、@State 控制共享。', focus: ['noise'] },
    { title: 'Blackhole / fork', text: 'Blackhole.consume 防止结果被优化掉；fork(1) 以上能隔离 JVM 状态，减少偶然误差。', focus: ['bh', 'fork'] },
    { title: 'JOL / profiler', text: 'JOL 看对象布局与缓存行，async-profiler/JFR 看热点；基准只回答「哪个快」，不回答「为什么」。', focus: ['jol'] },
    { title: '参数选择', text: '@State(Scope.Thread/Benchmark) 决定共享粒度；@Fork、@Warmup、@Measurement 的迭代数要能覆盖 JIT 稳定期。', focus: ['jmh', 'noise'] },
    { title: '怎么报告', text: '同机同参数对比，给置信区间与单位（ops/ns），别只报一个数字；结论要能复现。', focus: ['fork'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: 'JMH', ids: ['jmh'] },
    { color: '#3d7a52', dot: true, label: 'JOL / 结论', ids: ['jol', 'out'] },
    { color: '#bf4327', dot: true, label: '噪声', ids: ['noise'] },
    { color: '#f0cf68', dot: true, label: 'profiler', ids: ['prof'] },
  ],
};

/* AOP 失效 */
const aopfail = {
  title: '代理没拦住，就是 AOP 没生效',
  nodes: [
    N('call', '同类自调用', -5.2, 2.2, 'this.method()', { w: 3.0, h: 0.78, fill: 'red' }),
    N('priv', 'private/final/static', -5.2, 1.0, '代理拦不到', { w: 3.4, h: 0.75, fill: 'red' }),
    N('newObj', 'new 出来的对象', -5.2, -0.2, '不在容器', { w: 3.2, h: 0.75, fill: 'red' }),
    N('proxy', '代理对象', -1.8, 1.6, 'JDK / CGLIB', { w: 2.8, h: 0.78, fill: 'blue' }),
    N('point', '切点不匹配', -1.4, 0.2, 'execution 表达式', { w: 3.2, h: 0.75 }),
    N('fix', '自注入 / 拆类', 1.4, 2.2, 'AopContext', { w: 3.4, h: 0.75, fill: 'green' }),
    N('ok', '事务 / 缓存生效', 1.4, 0.9, '走代理', { w: 3.0, h: 0.78, fill: 'green' }),
  ],
  edges: [E('call', 'proxy', { dashed: true }), E('priv', 'proxy', { dashed: true }), E('newObj', 'proxy', { dashed: true }), E('point', 'proxy', { dashed: true }), E('proxy', 'fix'), E('fix', 'ok')],
  steps: [
    { title: '自调用', text: '同类方法互相调用走 this，不经过代理。', focus: ['call'], states: { call: { fill: 'red', textColor: '#fff' } } },
    { title: '拦不到的方法', text: 'private/final/static 无法被代理增强。', focus: ['priv'] },
    { title: '不在容器', text: 'new 出来的对象没有代理。', focus: ['newObj'] },
    { title: '切点', text: 'execution 表达式写错，或注解没匹配。', focus: ['point'] },
    { title: '修复', text: '自注入代理、拆类、AopContext，确认调用方拿到的是代理。', focus: ['fix', 'ok'] },
  ],
  legend: [
    { color: '#bf4327', dot: true, label: '失效原因', ids: ['call', 'priv', 'newObj'] },
    { color: '#2f5b8f', dot: true, label: '代理', ids: ['proxy'] },
    { color: '#3d7a52', dot: true, label: '修复', ids: ['fix', 'ok'] },
  ],
};

/* 分区表 */
const partition = {
  title: '按时间/枚举切分，查询要能裁剪',
  nodes: [
    N('range', 'RANGE 分区', -5.2, 2.2, '按时间', { w: 3.0, h: 0.78, fill: 'blue' }),
    N('hash', 'HASH / LIST', -5.2, 1.0, '散列 / 枚举', { w: 3.0, h: 0.75 }),
    N('key', '分区键约束', -5.2, -0.2, '需在主键/唯一键', { w: 3.4, h: 0.75, fill: 'red' }),
    N('prune', '分区裁剪', -1.8, 1.6, 'EXPLAIN partitions', { w: 3.2, h: 0.78, fill: 'green' }),
    N('arch', '归档 / 冷热', -1.8, 0.4, 'DROP PARTITION', { w: 3.2, h: 0.75, fill: 'yellow' }),
    N('limit', '跨分区限制', 1.4, 1.6, '唯一约束 / join', { w: 3.2, h: 0.75, fill: 'red' }),
    N('pick', '适用判断', 1.4, 0.4, '时间归档用', { w: 3.0, h: 0.75, fill: 'green' }),
  ],
  edges: [E('range', 'prune'), E('hash', 'prune'), E('key', 'limit', { dashed: true }), E('prune', 'arch'), E('arch', 'pick'), E('limit', 'pick', { dashed: true })],
  steps: [
    { title: '分区类型', text: 'RANGE 按时间、LIST 按枚举、HASH 散列。', focus: ['range', 'hash'] },
    { title: '分区键约束', text: '分区键必须包含在主键/唯一键中。', focus: ['key'], states: { key: { fill: 'red', textColor: '#fff' } } },
    { title: '裁剪', text: 'EXPLAIN 看 partitions，条件没带分区键会扫全部。', focus: ['prune'] },
    { title: '归档', text: 'DROP PARTITION 秒删历史，不产生大事务。', focus: ['arch'] },
    { title: '限制与取舍', text: '跨分区唯一约束/join 受限；单机切分不等于分库分表。', focus: ['limit', 'pick'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '类型', ids: ['range', 'hash'] },
    { color: '#bf4327', dot: true, label: '约束 / 限制', ids: ['key', 'limit'] },
    { color: '#3d7a52', dot: true, label: '裁剪 / 选择', ids: ['prune', 'pick'] },
    { color: '#f0cf68', dot: true, label: '归档', ids: ['arch'] },
  ],
};

/* 分布式锁实现 */
const lockimpl = {
  title: 'SETNX 两步不原子，Redisson 补齐续期与重入',
  titleAt: [-0.4, 3.35, 0],
  nodes: [
    N('setnx', 'SETNX + EXPIRE', -5.2, 2.2, '两步非原子', { w: 3.4, h: 0.78, fill: 'red' }),
    N('lua', 'Lua 原子加锁', -5.2, 1.0, 'SET NX PX + 校验', { w: 3.6, h: 0.75, fill: 'green' }),
    N('rlock', 'Redisson RLock', -1.8, 1.6, '可重入 hash', { w: 3.2, h: 0.78, fill: 'blue' }),
    N('watch', '看门狗续期', -1.8, 0.4, '10s → 30s', { w: 3.0, h: 0.75, fill: 'yellow' }),
    N('unlock', '解锁校验持有者', 1.2, 2.2, 'Lua 比对 value', { w: 3.4, h: 0.75, fill: 'green' }),
    N('redlock', 'RedLock 争议', 1.2, 1.0, '时钟 / 网络假设', { w: 3.2, h: 0.75, fill: 'red' }),
    N('use', '什么时候用', 4.4, 1.6, 'DB 锁 / 幂等兜底', { w: 3.0, h: 0.75, fill: 'blue' }),
  ],
  edges: [E('setnx', 'lua'), E('lua', 'rlock'), E('rlock', 'watch'), E('watch', 'unlock'), E('unlock', 'redlock'), E('redlock', 'use', { dashed: true })],
  steps: [
    { title: '两步的问题', text: '先 SETNX 再 EXPIRE：SETNX 成功但进程在 EXPIRE 前宕机，锁就永远不会释放。', focus: ['setnx'], states: { setnx: { fill: 'red', textColor: '#fff' } } },
    { title: '原子加锁', text: 'SET key val NX PX 30000 一条命令完成「不存在才设置 + 过期时间」，避免中间态。', focus: ['lua'] },
    { title: '解锁要校验', text: '用 Lua 先比较 value（持有者标识）再 DEL；直接 DEL 可能删掉别人后来加的锁。', focus: ['lua'] },
    { title: '可重入', text: 'Redisson 用 hash 存「持有者 + 重入计数」，重入 +1、释放 -1，归零才删。', focus: ['rlock'] },
    { title: '续期', text: '看门狗每 10s 把 30s 的锁续到 30s；显式传了 leaseTime 就不续期，要自己保证业务在租约内完成。', focus: ['watch'] },
    { title: '主从与 RedLock', text: '主从切换可能丢锁（主挂了锁还没同步）；RedLock 有争议，强一致场景用 fencing token 或 DB 唯一约束兜底。', focus: ['setnx', 'rlock'] },
  ],
  legend: [
    { color: '#bf4327', dot: true, label: '问题', ids: ['setnx', 'redlock'] },
    { color: '#2f5b8f', dot: true, label: 'Redisson', ids: ['rlock'] },
    { color: '#3d7a52', dot: true, label: '原子 / 解锁', ids: ['lua', 'unlock'] },
    { color: '#f0cf68', dot: true, label: '续期', ids: ['watch'] },
  ],
};

/* Agent 编排：LangGraph vs AgentScope */
const agentflow = {
  title: '图编排 vs 消息驱动，两种 Agent 抽象',
  nodes: [
    N('react', 'ReAct 循环', -5.2, 2.2, '思考 → 行动 → 观察', { w: 3.2, h: 0.78, fill: 'blue' }),
    N('state', 'State 状态', -5.2, 1.0, '共享上下文', { w: 2.8, h: 0.75 }),
    N('node', 'Node / Edge', -1.8, 2.2, '函数即节点', { w: 3.0, h: 0.78, fill: 'green' }),
    N('cond', '条件边', -1.8, 1.0, '路由 / 循环', { w: 2.6, h: 0.75, fill: 'yellow' }),
    N('check', 'Checkpoint', -1.8, -0.2, '中断恢复 / 人工介入', { w: 3.4, h: 0.75, fill: 'green' }),
    N('scope', 'AgentScope', 1.4, 2.2, 'MsgHub 多智能体', { w: 3.2, h: 0.78, fill: 'blue' }),
    N('dist', '分布式 actor', 1.4, 1.0, '并发 / 角色协作', { w: 3.0, h: 0.75 }),
    N('eval', '评估上线', 4.2, 1.6, '轨迹 / 成功率 / 成本', { w: 2.8, h: 0.75, fill: 'red' }),
  ],
  edges: [E('react', 'state'), E('state', 'node'), E('node', 'cond'), E('cond', 'check'), E('check', 'eval', { dashed: true }), E('scope', 'dist'), E('dist', 'eval'), E('node', 'scope', { dashed: true })],
  steps: [
    { title: 'ReAct', text: '思考 → 调工具 → 看结果，循环到能回答为止；要设最大步数与预算，防死循环。', focus: ['react', 'state'] },
    { title: '图编排', text: 'LangGraph：Node 是函数，条件边控制分支/循环，State 共享上下文。', focus: ['node', 'cond'] },
    { title: '断点', text: 'Checkpoint 保存状态，可中断恢复与人工审批；长任务必须可恢复。', focus: ['check'] },
    { title: '多智能体', text: 'AgentScope：MsgHub 广播 + actor 并发；收益是专精并行，代价是通信与误差放大。', focus: ['scope', 'dist'] },
    { title: '运行时与技能', text: '运行时管循环、上下文、工具与预算；Skill 管能力包（权限/版本/依赖），两者解耦。', focus: ['check', 'react'] },
    { title: '评估', text: '用轨迹/成功率/成本做回归，别只看单次 demo；黄金集 + trace 是基础。', focus: ['eval'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: 'ReAct / 多智能体', ids: ['react', 'scope'] },
    { color: '#3d7a52', dot: true, label: '图 / 断点', ids: ['node', 'check'] },
    { color: '#f0cf68', dot: true, label: '条件边', ids: ['cond'] },
    { color: '#bf4327', dot: true, label: '评估', ids: ['eval'] },
  ],
};

/* LSM vs B+ 树 */
const lsm = {
  title: 'B+ 原地更新，LSM 顺序写 + 后台合并',
  nodes: [
    N('b', 'B+ 树', -5.0, 2.2, '原地更新 / 页分裂', { w: 3.0, h: 0.8, fill: 'blue' }),
    N('read', '点查稳定', -5.0, 1.0, '树高 3~4 层', { w: 2.6, h: 0.75 }),
    N('mem', 'MemTable', -1.6, 2.2, '内存有序', { w: 2.6, h: 0.78, fill: 'green' }),
    N('sst', 'SSTable', -1.6, 1.0, '顺序写盘', { w: 2.6, h: 0.75, fill: 'green' }),
    N('comp', 'Compaction', -1.6, -0.2, '合并 / 限速', { w: 2.8, h: 0.75, fill: 'red' }),
    N('pick', '按读写比选', 1.6, 1.4, '写多读少用 LSM', { w: 3.0, h: 0.78, fill: 'yellow' }),
  ],
  edges: [E('b', 'read'), E('mem', 'sst'), E('sst', 'comp'), E('comp', 'pick'), E('read', 'pick', { dashed: true })],
  steps: [
    { title: 'B+ 树', text: '原地更新、页分裂，读稳定但随机写放大；范围查询与事务友好。', focus: ['b', 'read'] },
    { title: 'LSM 写', text: 'MemTable 有序缓冲，满后刷 SSTable 顺序写；把随机写转成顺序写。', focus: ['mem', 'sst'], states: { sst: { fill: 'green', textColor: '#fff' } } },
    { title: 'Compaction', text: '后台合并去重，是读放大与延迟抖动的来源；层数与比例决定写放大。', focus: ['comp'] },
    { title: '选型', text: '写多读少用 LSM（HBase/RocksDB），读多写少用 B+ 树（MySQL）。', focus: ['b', 'sst'] },
    { title: '读放大', text: '查 MemTable + 多层 SST，靠 Bloom Filter 与缓存减少无效查找。', focus: ['read'] },
    { title: '调优', text: '调 level 比例、压缩算法、写入限速；compaction 跟不上就会出现写停顿。', focus: ['comp'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: 'B+ 树', ids: ['b'] },
    { color: '#3d7a52', dot: true, label: 'LSM 写', ids: ['mem', 'sst'] },
    { color: '#bf4327', dot: true, label: '合并', ids: ['comp'] },
    { color: '#f0cf68', dot: true, label: '选型', ids: ['pick'] },
  ],
};

/* 向量索引 */
const ann = {
  title: 'HNSW / IVF / PQ：召回率与延迟的取舍',
  nodes: [
    N('h', 'HNSW', -5.0, 2.2, '分层图 / ef', { w: 2.8, h: 0.78, fill: 'blue' }),
    N('ivf', 'IVF', -5.0, 1.0, '聚类倒排 / nprobe', { w: 2.8, h: 0.75, fill: 'green' }),
    N('pq', 'PQ', -5.0, -0.2, '量化省内存', { w: 2.6, h: 0.75, fill: 'yellow' }),
    N('recall', '召回率 vs 延迟', -1.6, 1.4, 'recall@k', { w: 3.0, h: 0.78, fill: 'red' }),
    N('pick2', '按规模选', 1.4, 1.4, '内存 / QPS / 更新', { w: 2.8, h: 0.78, fill: 'green' }),
  ],
  edges: [E('h', 'recall'), E('ivf', 'recall'), E('pq', 'recall'), E('recall', 'pick2')],
  steps: [
    { title: 'HNSW', text: '分层可导航图，召回高、内存大。', focus: ['h'], states: { h: { fill: 'blue', textColor: '#fff' } } },
    { title: 'IVF', text: '先聚类再倒排，nprobe 调召回与延迟。', focus: ['ivf'] },
    { title: 'PQ', text: '乘积量化压内存，精度换成本。', focus: ['pq'] },
    { title: '评估', text: '与暴力检索比 recall@k，再看 QPS。', focus: ['recall'] },
    { title: '选型', text: '数据量、内存、更新频率决定组合。', focus: ['pick2'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: 'HNSW', ids: ['h'] },
    { color: '#3d7a52', dot: true, label: 'IVF', ids: ['ivf'] },
    { color: '#f0cf68', dot: true, label: 'PQ', ids: ['pq'] },
    { color: '#bf4327', dot: true, label: '评估', ids: ['recall'] },
  ],
};

/* 容量评估与故障演练 */
const capacityplan = {
  title: '峰值 × 成本 → 资源；注入 → 观测 → 降级 → 复盘',
  nodes: [
    N('qps', '峰值 QPS', -5.2, 2.2, '大促峰值', { w: 2.6, h: 0.75, fill: 'blue' }),
    N('cost', '单请求成本', -2.6, 2.2, 'CPU / 内存 / RTT', { w: 2.8, h: 0.75 }),
    N('res', '资源数', 0.2, 2.2, 'QPS × 成本 / 单机', { w: 3.0, h: 0.75, fill: 'green' }),
    N('test', '全链路压测', 3.2, 2.2, '倍速回放', { w: 3.0, h: 0.75, fill: 'yellow' }),
    N('inject', '故障注入', -5.2, 0.9, '延迟 / 宕机 / 分区', { w: 3.2, h: 0.75, fill: 'red' }),
    N('observe', '观测指标', -1.8, 0.9, 'P99 / 错误率', { w: 2.8, h: 0.75 }),
    N('degrade', '限流降级', 1.4, 0.9, '开关 / 切流', { w: 3.0, h: 0.75, fill: 'green' }),
    N('review', '复盘预案', 4.4, 0.9, '值班手册', { w: 2.8, h: 0.75, fill: 'yellow' }),
    N('margin', '留 30–50% 余量', 1.6, -0.4, '按扩容速度', { w: 3.4, h: 0.75, fill: 'blue' }),
  ],
  edges: [E('qps', 'cost'), E('cost', 'res'), E('res', 'test'), E('test', 'margin'), E('inject', 'observe'), E('observe', 'degrade'), E('degrade', 'review'), E('review', 'margin', { dashed: true })],
  steps: [
    { title: '峰值与成本', text: '峰值 QPS × 单请求资源 = 总需求；先按网关/服务/缓存/DB 分层估，别只算一层。', focus: ['qps', 'cost'] },
    { title: '资源数', text: '按单机压测能力反推机器数，逐层找最先到顶的那层（往往是 DB 连接或带宽）。', focus: ['res'] },
    { title: '存储与带宽', text: '存储 = 日增 × 副本 × 保留天数；带宽 = 峰值 QPS × 平均响应大小 × 8。', focus: ['res', 'cost'] },
    { title: '压测验证', text: '线上采样脱敏 + 倍速回放，梯度加压找拐点；留 30–50% 余量应对峰值与故障切换。', focus: ['test', 'margin'] },
    { title: '故障注入', text: '延迟/宕机/网络分区，小流量灰度、可一键停；验证限流降级是否真的生效。', focus: ['inject'] },
    { title: '成本与扩容', text: '按水位线扩容、预留 buffer；成本要能算到钱（机器/存储/带宽/人力），容量方案也是成本方案。', focus: ['cost', 'margin'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '容量', ids: ['qps', 'cost', 'margin'] },
    { color: '#3d7a52', dot: true, label: '资源/降级', ids: ['res', 'degrade'] },
    { color: '#f0cf68', dot: true, label: '压测/复盘', ids: ['test', 'review'] },
    { color: '#bf4327', dot: true, label: '故障', ids: ['inject'] },
  ],
};

/* 库存一致性 */
const inventory = {
  title: '预扣 → 支付 → 扣减 → 回补 → 对账',
  nodes: [
    N('pre', '预扣库存', -5.2, 2.4, 'Redis / DB 条件更新', { w: 3.2, h: 0.78, fill: 'blue' }),
    N('order', '下单', -2.0, 2.4, '订单状态机', { w: 2.4, h: 0.75 }),
    N('pay', '支付', 0.8, 2.4, '回调幂等', { w: 2.4, h: 0.75, fill: 'green' }),
    N('ded', '扣减', 3.6, 2.4, 'DB 最终扣', { w: 2.6, h: 0.75, fill: 'green' }),
    N('idem', '幂等键', -2.0, 1.0, '防重复回补', { w: 2.6, h: 0.75, fill: 'yellow' }),
    N('back', '回补', 0.8, 1.0, '失败 / 超时', { w: 2.4, h: 0.75, fill: 'red' }),
    N('rec', '对账', 3.6, 1.0, '定时核对', { w: 2.4, h: 0.75, fill: 'yellow' }),
  ],
  edges: [E('pre', 'order'), E('order', 'pay'), E('pay', 'ded'), E('pay', 'back', { dashed: true }), E('back', 'pre', { dashed: true }), E('ded', 'rec'), E('idem', 'back', { dashed: true })],
  steps: [
    { title: '预扣', text: 'Redis/DB 条件更新扣减可售，先占住库存；Lua 或 `where stock >= n` 保证原子，不超卖。', focus: ['pre'], states: { pre: { fill: 'blue', textColor: '#fff' } } },
    { title: '下单/支付', text: '订单状态机推进，支付回调幂等更新；超时未支付要能回补。', focus: ['order', 'pay'] },
    { title: '最终扣减', text: '支付成功后 DB 扣实际库存，失败走回补；预扣与实扣之间靠对账兜底。', focus: ['ded'] },
    { title: '回补', text: '超时/失败回补，幂等键防重复释放；先关单再回补，避免重复加库存。', focus: ['back', 'idem'] },
    { title: '防超卖兜底', text: 'DB 侧加乐观锁版本或唯一索引/条件更新，Redis 预扣丢失时还有最后一道闸。', focus: ['ded'] },
    { title: '对账', text: '定时核对「可售 + 占用 + 已售 = 总量」，差异自动补偿或转人工，别只靠日志。', focus: ['idem'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '预扣', ids: ['pre'] },
    { color: '#3d7a52', dot: true, label: '支付/扣减', ids: ['pay', 'ded'] },
    { color: '#bf4327', dot: true, label: '回补', ids: ['back'] },
    { color: '#f0cf68', dot: true, label: '幂等/对账', ids: ['idem', 'rec'] },
  ],
};

/* Dubbo 服务治理 */
const governance = {
  title: '注册发现 → 限流 → 降级 → 路由，规则动态下发',
  nodes: [
    N('reg', '注册中心', -5.2, 2.2, 'ZK / Nacos', { w: 2.6, h: 0.75 }),
    N('limit', '限流', -2.4, 2.2, '令牌桶 / 并发', { w: 2.6, h: 0.75, fill: 'blue' }),
    N('degrade', '降级', 0.2, 2.2, 'Mock / 兜底', { w: 2.6, h: 0.75, fill: 'yellow' }),
    N('route', '路由 / 权重', 3.2, 2.2, '灰度 / 同机房', { w: 3.0, h: 0.75, fill: 'green' }),
    N('timeout', '超时 / 重试', -2.4, 1.0, '幂等 + 退避', { w: 3.0, h: 0.75, fill: 'red' }),
    N('rule', '动态规则', 0.2, 1.0, '配置中心下发', { w: 3.0, h: 0.75, fill: 'green' }),
    N('obs', '监控', 3.2, 1.0, 'QPS / RT / 错误率', { w: 2.8, h: 0.75 }),
  ],
  edges: [E('reg', 'limit'), E('limit', 'degrade'), E('degrade', 'route'), E('rule', 'limit', { dashed: true }), E('rule', 'degrade', { dashed: true }), E('timeout', 'obs'), E('obs', 'rule', { dashed: true })],
  steps: [
    { title: '注册发现', text: '实例注册到注册中心（Nacos/ZK），消费端订阅推送并本地缓存；注册中心只存元数据，调用不经过它。', focus: ['reg'] },
    { title: '限流', text: '令牌桶/并发数按接口与方法粒度限，保护下游；阈值从配置中心动态下发，别写死在代码里。', focus: ['limit'], states: { limit: { fill: 'blue', textColor: '#fff' } } },
    { title: '降级', text: '失败 Mock、兜底返回或返回旧值，避免雪崩；降级开关要能一键切且演练过。', focus: ['degrade'] },
    { title: '路由', text: '灰度（按标签/比例）、同机房优先、权重调整；路由规则同样动态下发。', focus: ['route'] },
    { title: '超时与重试', text: '超时必须小于上游超时；只对幂等请求重试，并配退避与上限，避免重试风暴。', focus: ['timeout', 'rule'] },
    { title: '治理的观测', text: '规则生效情况、限流命中、降级次数、路由分布都要有指标；没有观测的治理等于没有。', focus: ['obs', 'rule'] },
  ],
  legend: [
    { color: '#8a7f6c', dot: true, label: '注册', ids: ['reg'] },
    { color: '#2f5b8f', dot: true, label: '限流', ids: ['limit'] },
    { color: '#f0cf68', dot: true, label: '降级', ids: ['degrade'] },
    { color: '#3d7a52', dot: true, label: '路由/规则', ids: ['route', 'rule'] },
  ],
};

/* Buffer Pool 读写链路 */
const bufferpool = {
  title: '命中直接返回，未命中读页入池；脏页靠 checkpoint 刷',
  nodes: [
    N('req', '读/写请求', -5.4, 2.2, '按页 16KB', { w: 2.8, h: 0.75 }),
    N('bp', 'Buffer Pool', -2.4, 2.2, 'young / old 分代', { w: 3.0, h: 0.8, fill: 'blue' }),
    N('hit', '命中', 0.4, 2.2, '直接返回', { w: 2.2, h: 0.72, fill: 'green' }),
    N('miss', '未命中', 0.4, 1.0, '读磁盘页入池', { w: 2.6, h: 0.75, fill: 'yellow' }),
    N('cb', 'Change Buffer', -2.4, 0.2, '非唯一索引延迟合并', { w: 3.4, h: 0.75, fill: 'green' }),
    N('dirty', '脏页', -2.4, -1.0, '修改后未刷盘', { w: 2.6, h: 0.75, fill: 'red' }),
    N('ckpt', 'checkpoint', 1.0, -1.0, '刷脏 / 推进 LSN', { w: 3.0, h: 0.75, fill: 'blue' }),
    N('redo', 'redo 保护', 4.0, 0.2, '崩溃可恢复', { w: 2.8, h: 0.75, fill: 'yellow' }),
  ],
  edges: [E('req', 'bp'), E('bp', 'hit'), E('bp', 'miss'), E('miss', 'bp', { dashed: true }), E('bp', 'cb', { dashed: true }), E('bp', 'dirty'), E('dirty', 'ckpt'), E('ckpt', 'redo', { dashed: true })],
  steps: [
    { title: '按页访问', text: 'InnoDB 以 16KB 页为单位，先查 Buffer Pool。', focus: ['req', 'bp'] },
    { title: '命中/未命中', text: '命中直接返回；未命中从磁盘读入并按 LRU 淘汰。', focus: ['hit', 'miss'] },
    { title: '分代 LRU', text: 'young/old 分区，防全表扫描冲掉热数据。', focus: ['bp'], states: { bp: { fill: 'blue', textColor: '#fff' } } },
    { title: 'Change Buffer', text: '非唯一二级索引写先缓冲，读时合并，减少随机 IO。', focus: ['cb'] },
    { title: '脏页与刷盘', text: '修改产生脏页，checkpoint 按 LSN 刷盘，redo 保证崩溃恢复。', focus: ['dirty', 'ckpt', 'redo'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: 'Buffer Pool', ids: ['bp', 'ckpt'] },
    { color: '#3d7a52', dot: true, label: '命中/缓冲', ids: ['hit', 'cb'] },
    { color: '#f0cf68', dot: true, label: '读盘/redo', ids: ['miss', 'redo'] },
    { color: '#bf4327', dot: true, label: '脏页', ids: ['dirty'] },
  ],
};

/* MQ 选型 */
const mqpick = {
  title: '吞吐看 Kafka，事务顺序看 RocketMQ，路由看 RabbitMQ',
  nodes: [
    N('kafka', 'Kafka', -5.2, 2.4, '分区顺序写 / 流计算', { w: 3.0, h: 0.8, fill: 'blue' }),
    N('rocket', 'RocketMQ', -5.2, 1.2, '事务消息 / 顺序 / 延时', { w: 3.2, h: 0.8, fill: 'green' }),
    N('rabbit', 'RabbitMQ', -5.2, 0.0, 'Exchange 路由 / 低延迟', { w: 3.2, h: 0.8, fill: 'yellow' }),
    N('s1', '日志 / 流计算', -0.9, 2.4, '高吞吐、可重放', { w: 3.0, h: 0.78, fill: 'blue' }),
    N('s2', '交易 / 订单', -0.9, 1.2, '事务消息、顺序消费', { w: 3.2, h: 0.78, fill: 'green' }),
    N('s3', '复杂路由 / RPC 解耦', -0.9, 0.0, 'Exchange、优先级、TTL', { w: 3.6, h: 0.78, fill: 'yellow' }),
    N('tip', '选型口诀', 3.4, 1.2, '吞吐 / 事务 / 路由 三选一', { w: 3.6, h: 0.8, fill: 'red' }),
  ],
  edges: [E('kafka', 's1'), E('rocket', 's2'), E('rabbit', 's3'), E('kafka', 'tip', { dashed: true }), E('rocket', 'tip', { dashed: true }), E('rabbit', 'tip', { dashed: true })],
  steps: [
    { title: 'Kafka', text: '分区顺序写 + 零拷贝，吞吐最高；适合日志、埋点、流计算。', focus: ['kafka'], states: { kafka: { fill: 'blue', textColor: '#fff' } } },
    { title: 'RocketMQ', text: '事务消息、顺序消息、延时消息齐全，电商交易常用。', focus: ['rocket'] },
    { title: 'RabbitMQ', text: 'Exchange 路由灵活、延迟低，适合复杂分发与 RPC 解耦。', focus: ['rabbit'] },
    { title: '场景映射', text: '日志→Kafka、交易→RocketMQ、路由→RabbitMQ。', focus: ['s1', 's2', 's3'] },
    { title: '口诀', text: '吞吐优先 Kafka，事务顺序 RocketMQ，路由灵活 RabbitMQ。', focus: ['tip'], states: { tip: { fill: 'red', textColor: '#fff' } } },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: 'Kafka', ids: ['kafka', 's1'] },
    { color: '#3d7a52', dot: true, label: 'RocketMQ', ids: ['rocket', 's2'] },
    { color: '#f0cf68', dot: true, label: 'RabbitMQ', ids: ['rabbit', 's3'] },
    { color: '#bf4327', dot: true, label: '结论', ids: ['tip'] },
  ],
};

/* 分布式事务选型 */
const dtxdecision = {
  title: '先问一致性要多强，再问链路多长、能否补偿',
  nodes: [
    N('q', '要强一致吗？', -5.2, 2.2, '业务能否接受中间态', { w: 3.4, h: 0.8, fill: 'blue' }),
    N('xa', '2PC / XA', -5.2, 0.8, '短事务、强一致', { w: 3.0, h: 0.75, fill: 'red' }),
    N('tcc', 'TCC', -1.6, 0.8, '预留资源、可确认/取消', { w: 3.2, h: 0.75, fill: 'yellow' }),
    N('saga', 'Saga', -1.6, -0.4, '长链路、可补偿', { w: 3.0, h: 0.75, fill: 'green' }),
    N('msg', '事务消息 / 本地消息表', 1.8, 2.2, '最终一致、可靠投递', { w: 3.6, h: 0.78, fill: 'green' }),
    N('best', '最大努力通知', 1.8, 1.0, '对账兜底', { w: 3.0, h: 0.75, fill: 'yellow' }),
    N('seata', 'Seata', 1.8, -0.2, 'AT/TCC/Saga 落地', { w: 3.0, h: 0.75, fill: 'blue' }),
    N('tip', '一句话', 5.6, 0.4, '强一致选 XA/TCC，最终一致选消息', { w: 3.4, h: 0.8, fill: 'red' }),
  ],
  edges: [E('q', 'xa'), E('q', 'tcc'), E('tcc', 'saga', { dashed: true }), E('q', 'msg', { dashed: true }), E('msg', 'best', { dashed: true }), E('best', 'seata'), E('seata', 'tip'), E('tcc', 'tip', { dashed: true })],
  steps: [
    { title: '先定一致性', text: '强一致（不能有中间态）还是最终一致（可补偿/对账）。', focus: ['q'] },
    { title: '强一致短事务', text: '2PC/XA：阻塞、协调者单点，只适合短事务。', focus: ['xa'], states: { xa: { fill: 'red', textColor: '#fff' } } },
    { title: '强一致长链路', text: 'TCC 预留资源，Confirm/Cancel 幂等；空回滚与悬挂要处理。', focus: ['tcc'] },
    { title: '最终一致', text: '事务消息或本地消息表可靠投递，消费端幂等。', focus: ['msg'] },
    { title: '兜底与落地', text: '最大努力通知 + 对账；Seata 提供 AT/TCC/Saga 实现。', focus: ['best', 'seata', 'tip'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '决策', ids: ['q', 'seata'] },
    { color: '#bf4327', dot: true, label: '强一致', ids: ['xa', 'tip'] },
    { color: '#f0cf68', dot: true, label: '预留/兜底', ids: ['tcc', 'best'] },
    { color: '#3d7a52', dot: true, label: '最终一致', ids: ['msg', 'saga'] },
  ],
};

/* 秒杀库存扣减 */
const seckillstock = {
  title: '预热 → 限流 → Redis 预扣 → 异步下单 → DB 扣减 → 回补 → 对账',
  nodes: [
    N('pre', '库存预热', -5.4, 2.2, '活动前写入 Redis', { w: 3.0, h: 0.75 }),
    N('limit', '入口限流', -2.2, 2.2, '令牌桶 / 排队', { w: 2.8, h: 0.75, fill: 'blue' }),
    N('redis', 'Redis 预扣', -2.2, 1.0, 'Lua 原子扣减', { w: 3.0, h: 0.78, fill: 'green' }),
    N('mq', '异步下单', 0.7, 1.0, 'MQ 削峰', { w: 2.4, h: 0.75, fill: 'yellow' }),
    N('db', 'DB 扣减', 3.9, 1.0, '条件更新防超卖', { w: 3.0, h: 0.78, fill: 'green' }),
    N('back', '超时回补', 0.7, -0.2, '幂等释放', { w: 2.6, h: 0.75, fill: 'red' }),
    N('rec', '对账', 3.9, -0.2, '可售+占用+已售', { w: 2.8, h: 0.75, fill: 'blue' }),
  ],
  edges: [E('pre', 'limit'), E('limit', 'redis'), E('redis', 'mq'), E('redis', 'back', { dashed: true }), E('mq', 'db'), E('db', 'rec'), E('back', 'rec', { dashed: true })],
  steps: [
    { title: '预热', text: '活动前把库存写入 Redis，避免击穿到 DB。', focus: ['pre'], states: { pre: { fill: 'yellow' } } },
    { title: '限流', text: '入口令牌桶/排队，超过容量直接拒。', focus: ['limit'] },
    { title: '预扣', text: 'Lua 原子判断并扣减，返回是否抢到。', focus: ['redis'], states: { redis: { fill: 'green', textColor: '#fff' } } },
    { title: '异步落库', text: 'MQ 削峰，消费端 DB 条件更新防超卖。', focus: ['mq', 'db'] },
    { title: '回补与对账', text: '超时/失败幂等回补，定时对账修正差异。', focus: ['back', 'rec'] },
  ],
  legend: [
    { color: '#8a7f6c', dot: true, label: '预热', ids: ['pre'] },
    { color: '#2f5b8f', dot: true, label: '限流/对账', ids: ['limit', 'rec'] },
    { color: '#3d7a52', dot: true, label: '预扣/扣减', ids: ['redis', 'db'] },
    { color: '#bf4327', dot: true, label: '回补', ids: ['back'] },
  ],
};

/* IM 消息状态 */
const imstate = {
  title: '发送 → 服务端 seq → 在线推送 / 离线存储 → ACK → 已读',
  nodes: [
    N('c', '发送方', -5.2, 2.2, '本地 seq', { w: 2.6, h: 0.75 }),
    N('srv', '服务端', -2.4, 2.2, '分配会话 seq', { w: 2.6, h: 0.78, fill: 'blue' }),
    N('online', '在线推送', 0.4, 2.2, '长连接下发', { w: 2.6, h: 0.75, fill: 'green' }),
    N('read', '已读回执', 3.2, 2.2, '同步多端', { w: 2.6, h: 0.75, fill: 'blue' }),
    N('store', '离线存储', -2.4, 0.9, '收件箱 / 拉取', { w: 2.6, h: 0.75, fill: 'yellow' }),
    N('ack', 'ACK 已投递', 0.4, 0.9, '未 ACK 重推', { w: 2.6, h: 0.75, fill: 'green' }),
    N('multi', '多端已读位点', 3.2, 0.9, '按端记录', { w: 2.6, h: 0.75, fill: 'red' }),
  ],
  edges: [E('c', 'srv'), E('srv', 'online'), E('srv', 'store', { dashed: true }), E('online', 'ack'), E('ack', 'read'), E('read', 'multi', { dashed: true })],
  steps: [
    { title: '发送', text: '客户端带本地 seq，服务端分配会话内递增 seq。', focus: ['c', 'srv'] },
    { title: '在线/离线', text: '在线走长连接推送；离线写收件箱，上线按 seq 拉取。', focus: ['online', 'store'] },
    { title: 'ACK', text: '客户端 ACK 才算投递，未 ACK 重推并去重。', focus: ['ack'] },
    { title: '已读', text: '已读回执按会话同步，多端各记位点。', focus: ['read', 'multi'] },
    { title: '有序', text: '单会话内按 seq 排序，乱序到达先缓存再上屏。', focus: ['srv', 'srv'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '服务端/已读', ids: ['srv', 'read'] },
    { color: '#3d7a52', dot: true, label: '推送/ACK', ids: ['online', 'ack'] },
    { color: '#f0cf68', dot: true, label: '离线', ids: ['store'] },
    { color: '#bf4327', dot: true, label: '多端', ids: ['multi'] },
  ],
};

/* AQS 条件队列 */
const aqscond = {
  title: '抢锁失败进同步队列，await 进条件队列，signal 再转回',
  nodes: [
    N('try', 'tryAcquire', -5.4, 2.2, 'CAS 抢 state', { w: 2.8, h: 0.75 }),
    N('sync', '同步队列', -2.4, 2.2, 'CLH 双向队列', { w: 2.8, h: 0.78, fill: 'blue' }),
    N('signal', 'signal()', 0.6, 2.2, '转移到同步队列', { w: 2.6, h: 0.75, fill: 'green' }),
    N('reenq', '重新入队', 3.8, 2.2, '等待前驱唤醒', { w: 2.8, h: 0.75, fill: 'blue' }),
    N('await', 'await()', -2.4, 0.8, '释放锁 + 入条件队列', { w: 3.0, h: 0.75, fill: 'yellow' }),
    N('cond', '条件队列', 0.6, 0.8, '单链表', { w: 2.6, h: 0.78, fill: 'yellow' }),
    N('got', '拿到锁继续', 3.8, 0.8, 'acquire 返回', { w: 2.8, h: 0.75, fill: 'green' }),
  ],
  edges: [E('try', 'sync', { dashed: true }), E('try', 'await', { dashed: true }), E('await', 'cond'), E('cond', 'signal'), E('signal', 'reenq'), E('reenq', 'got')],
  steps: [
    { title: '抢锁', text: 'tryAcquire 失败，包装成 Node 入同步队列。', focus: ['try', 'sync'], states: { sync: { fill: 'blue', textColor: '#fff' } } },
    { title: 'await', text: 'await 释放锁并把节点移到条件队列。', focus: ['await', 'cond'] },
    { title: 'signal', text: 'signal 把条件队列节点转回同步队列。', focus: ['signal'], states: { signal: { fill: 'green', textColor: '#fff' } } },
    { title: '重新竞争', text: '在同步队列等前驱释放，再抢锁。', focus: ['reenq'] },
    { title: '继续', text: '拿到锁从 await 返回，继续执行。', focus: ['got'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '同步队列', ids: ['sync', 'reenq'] },
    { color: '#f0cf68', dot: true, label: '条件队列', ids: ['await', 'cond'] },
    { color: '#3d7a52', dot: true, label: 'signal/继续', ids: ['signal', 'got'] },
  ],
};

export const SCENES = {
  rb: (c) => build(c, rb),
  tcp: (c) => build(c, tcp),
  objlayout: (c) => build(c, objlayout),
  thread: (c) => build(c, thread),
  btree: (c) => build(c, btree),
  epoll: (c) => build(c, epoll),
  beanlife: (c) => build(c, beanlife),
  resize: (c) => build(c, resize),
  circular: (c) => build(c, circular),
  g1: (c) => build(c, g1),
  cmg1: (c) => build(c, cmg1),
  rejectflow: (c) => build(c, rejectflow),
  mvcccase: (c) => build(c, mvcccase),
  cwnd: (c) => build(c, cwnd),
  lockup: (c) => build(c, lockup),
  rehash: (c) => build(c, rehash),
  lockwait: (c) => build(c, lockwait),
  isr: (c) => build(c, isr),
  aop: (c) => build(c, aop),
  icp: (c) => build(c, icp),
  propagation: (c) => build(c, propagation),
  persist: (c) => build(c, persist),
  merge: (c) => build(c, merge),
  di: (c) => build(c, di),
  twopc: (c) => build(c, twopc),
  breakdown: (c) => build(c, breakdown),
  classload: (c) => build(c, classload),
  gateway: (c) => build(c, gateway),
  k8s: (c) => build(c, k8s),
  tuning: (c) => build(c, tuning),
  optimizer: (c) => build(c, optimizer),
  evict: (c) => build(c, evict),
  rowlocks: (c) => build(c, rowlocks),
  jvmarea: (c) => build(c, jvmarea),
  poolflow: (c) => build(c, poolflow),
  isolation: (c) => build(c, isolation),
  cluster: (c) => build(c, cluster),
  logs: (c) => build(c, logs),
  bytecode: (c) => build(c, bytecode),
  mergeidx: (c) => build(c, mergeidx),
  aofrewrite: (c) => build(c, aofrewrite),
  card: (c) => build(c, card),
  worker: (c) => build(c, worker),
  connpool: (c) => build(c, connpool),
  sentinel: (c) => build(c, sentinel),
  directmem: (c) => build(c, directmem),
  txfail: (c) => build(c, txfail),
  replication: (c) => build(c, replication),
  consistency: (c) => build(c, consistency),
  escape: (c) => build(c, escape),
  idempotent: (c) => build(c, idempotent),
  barrier: (c) => build(c, barrier),
  expire: (c) => build(c, expire),
  eo: (c) => build(c, eo),
  flow: (c) => build(c, flow),
  replsync: (c) => build(c, replsync),
  parentdelegate: (c) => build(c, parentdelegate),
  coveridx: (c) => build(c, coveridx),
  tls: (c) => build(c, tls),
  gmp: (c) => build(c, gmp),
  star: (c) => build(c, star),
  ragflow: (c) => build(c, rag),
  reqflow: (c) => build(c, reqflow),
  routing: (c) => build(c, routing),
  twoptr: (c) => build(c, twoptr),
  lake: (c) => build(c, lake),
  invert: (c) => build(c, invert),
  binary: (c) => build(c, binary),
  backtrack: (c) => build(c, backtrack),
  unionfind: (c) => build(c, unionfind),
  monostack: (c) => build(c, monostack),
  seckill: (c) => build(c, seckill),
  feed: (c) => build(c, feed),
  im: (c) => build(c, im),
  topk: (c) => build(c, topk),
  capacityplan: (c) => build(c, capacityplan),
  troubleshoot: (c) => build(c, troubleshoot),
  auth: (c) => build(c, auth),
  circuit: (c) => build(c, circuit),
  vmem: (c) => build(c, vmem),
  ranking: (c) => build(c, ranking),
  patternmap: (c) => build(c, patternmap),
  pay: (c) => build(c, pay),
  proxy: (c) => build(c, proxy),
  flame: (c) => build(c, flame),
  cacheline: (c) => build(c, cacheline),
  object: (c) => build(c, object),
  ddd: (c) => build(c, ddd),
  sparkdag: (c) => build(c, sparkdag),
  flinkck: (c) => build(c, flinkck),
  lambda: (c) => build(c, lambda),
  juc: (c) => build(c, juc),
  lockmap: (c) => build(c, lockmap),
  lockfree: (c) => build(c, lockfree),
  lru: (c) => build(c, lru),
  fs: (c) => build(c, fs),
  zk: (c) => build(c, zk),
  valuepass: (c) => build(c, valuepass),
  bootstart: (c) => build(c, bootstart),
  cap: (c) => build(c, cap),
  observe: (c) => build(c, observe),
  transformer: (c) => build(c, transformer),
  testpyramid: (c) => build(c, testpyramid),
  refreshflow: (c) => build(c, refreshflow),
  cppmem: (c) => build(c, cppmem),
  rageng: (c) => build(c, rageng),
  procthread: (c) => build(c, procthread),
  leak: (c) => build(c, leak),
  layers: (c) => build(c, layers),
  aqs: (c) => build(c, aqs),
  paging: (c) => build(c, paging),
  inode: (c) => build(c, inode),
  ctx: (c) => build(c, ctx),
  dtx: (c) => build(c, dtx),
  chash: (c) => build(c, chash),
  raft: (c) => build(c, raft),
  sticky: (c) => build(c, sticky),
  synq: (c) => build(c, synq),
  proxy2: (c) => build(c, proxy2),
  lb: (c) => build(c, lb),
  release: (c) => build(c, release),
  distid: (c) => build(c, distid),
  pipeline: (c) => build(c, pipeline),
  thundering: (c) => build(c, thundering),
  tlab: (c) => build(c, tlab),
  serialize: (c) => build(c, serialize),
  dr: (c) => build(c, dr),
  dualwrite: (c) => build(c, dualwrite),
  slot: (c) => build(c, slot),
  gtid: (c) => build(c, gtid),
  slo: (c) => build(c, slo),
  halfmsg: (c) => build(c, halfmsg),
  rebalance: (c) => build(c, rebalance),
  explain: (c) => build(c, explain),
  normalization: (c) => build(c, normalization),
  pcreate: (c) => build(c, pcreate),
  pstruct: (c) => build(c, pstruct),
  pbehavior: (c) => build(c, pbehavior),
  decorator2: (c) => build(c, decorator2),
  adapter2: (c) => build(c, adapter2),
  template2: (c) => build(c, template2),
  chain2: (c) => build(c, chain2),
  solid: (c) => build(c, solid),
  encoding: (c) => build(c, encoding),
  gcs: (c) => build(c, gcs),
  idxtypes: (c) => build(c, idxtypes),
  collections: (c) => build(c, collections),
  io: (c) => build(c, io),
  protocols: (c) => build(c, protocols),
  annos: (c) => build(c, annos),
  keywords: (c) => build(c, keywords),
  jvmparams: (c) => build(c, jvmparams),
  explainplan: (c) => build(c, explainplan),
  redisops: (c) => build(c, redisops),
  mqsem: (c) => build(c, mqsem),
  springext: (c) => build(c, springext),
  mybatis: (c) => build(c, mybatis),
  tomcat: (c) => build(c, tomcat),
  netty: (c) => build(c, netty),
  linuxcmd: (c) => build(c, linuxcmd),
  k8sobj: (c) => build(c, k8sobj),
  dtx2: (c) => build(c, dtx2),
  evictalgo: (c) => build(c, evictalgo),
  jvmtools: (c) => build(c, jvmtools),
  mysqlconn: (c) => build(c, mysqlconn),
  redisadmin: (c) => build(c, redisadmin),
  bootcfg: (c) => build(c, bootcfg),
  slowlog: (c) => build(c, slowlog),
  redisdiag: (c) => build(c, redisdiag),
  bootbind: (c) => build(c, bootbind),
  mysql8: (c) => build(c, mysql8),
  kafkaops: (c) => build(c, kafkaops),
  jfrmx: (c) => build(c, jfrmx),
  mqadmin: (c) => build(c, mqadmin),
  esops: (c) => build(c, esops),
  microbench: (c) => build(c, microbench),
  aopfail: (c) => build(c, aopfail),
  partition: (c) => build(c, partition),
  lockimpl: (c) => build(c, lockimpl),
  agentflow: (c) => build(c, agentflow),
  lsm: (c) => build(c, lsm),
  ann: (c) => build(c, ann),
  capacity: (c) => build(c, capacity),
  inventory: (c) => build(c, inventory),
  governance: (c) => build(c, governance),
  bufferpool: (c) => build(c, bufferpool),
  mqpick: (c) => build(c, mqpick),
  dtxdecision: (c) => build(c, dtxdecision),
  seckillstock: (c) => build(c, seckillstock),
  imstate: (c) => build(c, imstate),
  aqscond: (c) => build(c, aqscond),
};
