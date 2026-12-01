import { build, N, E } from '../core/diagram.js';

/* H1 数组与字符串 */
const algarr = {
  title: '三种把 O(n²) 压成 O(n) 的手段',
  nodes: [
    N('a0', 'a[0]', -4.8, 0.5, '', { w: 0.7, h: 0.55, kind: 'box' }),
    N('a1', 'a[1]', -3.9, 0.5, '', { w: 0.7, h: 0.55, kind: 'box' }),
    N('a2', 'a[2]', -3.0, 0.5, '', { w: 0.7, h: 0.55, kind: 'box' }),
    N('a3', 'a[3]', -2.1, 0.5, '', { w: 0.7, h: 0.55, kind: 'box' }),
    N('a4', 'a[4]', -1.2, 0.5, '', { w: 0.7, h: 0.55, kind: 'box' }),
    N('a5', 'a[5]', -0.3, 0.5, '', { w: 0.7, h: 0.55, kind: 'box' }),
    N('two', '双指针', -4.4, 2.1, '相向 / 快慢 / 同向', { w: 2.2, h: 0.8 }),
    N('win', '滑动窗口', -1.2, 2.1, '右扩左缩 + 状态', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('pre', '前缀和', 2.0, 2.1, '区间和 O(1)', { w: 2.0, h: 0.8 }),
    N('hash', '哈希', 4.8, 2.1, '查找 O(1)', { w: 1.7, h: 0.8 }),
  ],
  edges: [
    E('two', 'a0', { dashed: true, color: 'faint' }),
    E('win', 'a2', { dashed: true, color: 'faint' }),
    E('pre', 'a4', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '双指针：把两层循环变一层', text: '相向（两数之和）、快慢（去重/找环）、同向（合并有序数组），都是利用单调性。', focus: ['two', 'a0'] },
    { title: '滑动窗口：连续子数组', text: '右指针扩张、左指针在不满足条件时收缩；每个元素进出各一次，O(n)。', focus: ['win', 'a2', 'a3'], states: { win: { fill: 'yellow' } } },
    { title: '前缀和：区间查询 O(1)', text: 'pre[i] 存前 i 项和；配合哈希可求「和为 K 的子数组个数」。', focus: ['pre'] },
    { title: '哈希：把查找变成 O(1)', text: '两数之和、异位词、去重，都是空间换时间。', focus: ['hash'] },
    { title: '二分：有序才有的加速', text: '统一左闭右开，找边界用 r=mid / l=mid+1；二分答案要先证明单调性。', focus: ['pre'] },
    { title: '边界与复杂度', text: '空数组、单元素、全相同；先写对循环条件再优化，别一上来就写花活。', focus: ['two', 'win'] },
  ],
};

/* H2 树与图 */
const algtree = {
  title: '树靠递归，图靠 visited',
  nodes: [
    N('root', '1', 0, 2.6, '', { w: 0.7, h: 0.6 }),
    N('l', '2', -1.6, 1.6, '', { w: 0.7, h: 0.6 }),
    N('r', '3', 1.6, 1.6, '', { w: 0.7, h: 0.6 }),
    N('ll', '4', -2.5, 0.6, '', { w: 0.7, h: 0.6 }),
    N('lr', '5', -0.7, 0.6, '', { w: 0.7, h: 0.6 }),
    N('bfs', 'BFS / 层序', -4.6, -0.6, '队列', { w: 2.0, h: 0.75 }),
    N('topo', '拓扑排序', -2.0, -0.6, '入度 0 入队', { w: 2.0, h: 0.75 }),
    N('uf', '并查集', 0.6, -0.6, '路径压缩', { w: 1.8, h: 0.75 }),
    N('sp', '最短路', 3.0, -0.6, 'Dijkstra', { w: 1.8, h: 0.75 }),
  ],
  edges: [
    E('root', 'l'), E('root', 'r'), E('l', 'll'), E('l', 'lr'),
    E('bfs', 'topo', { dashed: true, color: 'faint' }), E('topo', 'uf', { dashed: true, color: 'faint' }),
    E('uf', 'sp', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '二叉树：四种遍历', text: '前中后序是 DFS（递归/栈），层序是 BFS（队列）；BST 中序有序。', focus: ['root', 'l', 'r'] },
    { title: '图：先标记 visited', text: '邻接表存储，BFS/DFS 都要标记访问，避免环上无限循环。', focus: ['ll', 'lr'] },
    { title: '拓扑排序：入度 0 入队', text: 'Kahn 算法；队列空时还有节点说明有环。', focus: ['topo'], states: { topo: { fill: 'yellow' } } },
    { title: '并查集与最短路', text: '连通性用并查集（路径压缩）；最短路用 Dijkstra（非负权）。', focus: ['uf', 'sp'] },
    { title: 'BST 与平衡树', text: 'BST 中序有序，第 k 小/范围查询都用它；退化到链表就上红黑树/AVL。', focus: ['root'] },
    { title: '递归与栈', text: '深树递归会爆栈，改显式栈或 Morris；复杂度和树高 h 直接相关。', focus: ['l', 'r'] },
  ],
};

/* H3 DP 与回溯 */
const algdp = {
  title: 'DP 是在填一张表，回溯是在走一棵树',
  nodes: [
    N('c00', 'dp[0][0]', -3.6, 1.9, '', { w: 1.1, h: 0.55, kind: 'box' }),
    N('c01', 'dp[0][1]', -2.4, 1.9, '', { w: 1.1, h: 0.55, kind: 'box' }),
    N('c02', 'dp[0][2]', -1.2, 1.9, '', { w: 1.1, h: 0.55, kind: 'box' }),
    N('c10', 'dp[1][0]', -3.6, 1.1, '', { w: 1.1, h: 0.55, kind: 'box' }),
    N('c11', 'dp[1][1]', -2.4, 1.1, '', { w: 1.1, h: 0.55, kind: 'box' }),
    N('c12', 'dp[1][2]', -1.2, 1.1, '', { w: 1.1, h: 0.55, kind: 'box' }),
    N('state', '定义状态', 1.6, 2.2, 'dp[i] 表示什么', { w: 2.0, h: 0.75 }),
    N('trans', '转移方程', 3.8, 2.2, '从子问题推', { w: 1.9, h: 0.75 }),
    N('back', '回溯', 1.6, 0.5, '选择 → 递归 → 撤销', { w: 2.4, h: 0.8, fill: 'yellow' }),
    N('prune', '剪枝', 3.9, 0.5, '排序去重 / 可行性', { w: 2.2, h: 0.8 }),
  ],
  edges: [
    E('c00', 'c11', { dashed: true }), E('c01', 'c11', { dashed: true }), E('c10', 'c11', { dashed: true }),
    E('state', 'trans', { dashed: true, color: 'faint' }),
    E('back', 'prune', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '先定义状态', text: '问「最后一步是什么」，把问题拆成更小的同类子问题；状态要无后效性。', focus: ['state'] },
    { title: '写转移方程', text: 'dp[i] 由哪些更小的状态推出来；注意初始化与遍历顺序。', focus: ['trans', 'c11'], states: { c11: { fill: 'yellow' } } },
    { title: '01 背包：容量倒序', text: '一维数组倒序保证每件物品只用一次；完全背包正序。', focus: ['c00', 'c10'] },
    { title: '回溯：树上的 DFS', text: '选择 → 递归 → 撤销；同层去重、可行性剪枝。', focus: ['back', 'prune'], states: { back: { fill: 'yellow' } } },
    { title: '区间与序列', text: '区间 DP 按长度枚举；LIS 可 O(n²) 也可贪心+二分到 O(n log n)。', focus: ['trans'] },
    { title: '空间优化', text: '滚动数组只改遍历方向、不改语义；要输出方案就得额外记转移来源。', focus: ['c00'] },
  ],
};

/* H4 海量数据 */
const algmass = {
  title: '内存装不下：分桶、堆、位图',
  nodes: [
    N('src', '海量数据', -5.2, 1.4, '1e9 条', { w: 1.9, h: 0.8 }),
    N('bucket', '哈希分桶', -2.8, 1.4, '同 key 进同一桶', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('heap', '小顶堆 TopK', -0.2, 1.4, 'O(n log k)', { w: 2.2, h: 0.8 }),
    N('bitmap', '位图 / 布隆', 2.4, 1.4, '存在性判断', { w: 2.2, h: 0.8 }),
    N('out', '外排序', 4.8, 1.4, '分块 + 多路归并', { w: 2.0, h: 0.8 }),
    N('merge', '汇总', 1.2, 0.1, '合并各分片结果', { w: 2.4, h: 0.75, fill: 'green' }),
  ],
  edges: [
    E('src', 'bucket'), E('src', 'heap'), E('src', 'bitmap'), E('src', 'out'),
    E('bucket', 'merge', { dashed: true }), E('heap', 'merge', { dashed: true }),
    E('bitmap', 'merge', { dashed: true }), E('out', 'merge', { dashed: true }),
  ],
  steps: [
    { title: '先问约束', text: '数据量、内存上限、是否精确、能否多轮扫描——不同答案选不同方案。', focus: ['src'] },
    { title: '去重：分桶或位图', text: '整数范围小用位图；URL 等字符串用哈希分桶 + HashSet；允许误判用布隆。', focus: ['bucket', 'bitmap'], states: { bitmap: { fill: 'yellow' } } },
    { title: 'TopK：小顶堆', text: '大小为 K 的小顶堆，O(n log k)；分布式各节点先算局部 TopK。', focus: ['heap'] },
    { title: '排序：外排 + 归并', text: '分块排序写临时文件，再多路归并；同 key 必须进同一桶。', focus: ['out'] },
    { title: '汇总', text: '各分片结果归并，注意数据倾斜与去重。', focus: ['merge'], states: { merge: { fill: 'green', textColor: '#fff' } } },
  ],
};

/* F4 计算机组成 */
const arch = {
  title: '存储层次：每往下一层慢一个量级',
  nodes: [
    N('reg', '寄存器', 0, 3.0, '~0.3ns', { w: 1.6, h: 0.5 }),
    N('l1', 'L1 缓存', 0, 2.3, '~1ns · 64B 缓存行', { w: 2.2, h: 0.55 }),
    N('l2', 'L2 缓存', 0, 1.6, '~4ns', { w: 2.8, h: 0.55 }),
    N('l3', 'L3 缓存', 0, 0.9, '~15ns · 多核共享', { w: 3.4, h: 0.55 }),
    N('mem', '主存', 0, 0.2, '~100ns · MESI', { w: 4.0, h: 0.55, fill: 'yellow' }),
    N('disk', '磁盘 / SSD', 0, -0.6, '差 10³–10⁵ 倍', { w: 4.6, h: 0.55, fill: 'red' }),
  ],
  edges: [],
  steps: [
    { title: '越往下越慢', text: '每往下一层，容量大一个量级、速度也慢一个量级；程序快不快，很大程度取决于数据停在哪一层。', focus: ['reg', 'l1', 'l2'] },
    { title: '缓存行', text: '缓存按 64 字节缓存行搬运：顺序遍历数组能吃到预取，随机访问链表处处 miss；两个变量挤在同一行还会伪共享。', focus: ['l1'] },
    { title: 'MESI 一致性', text: '多核各自缓存同一行时靠 MESI 协议同步：一个核写，其他核的副本失效；volatile 和锁的开销就在这里。', focus: ['l3', 'mem'] },
    { title: '主存与磁盘', text: '主存约 100ns；SSD 随机读几十微秒、机械盘寻道毫秒级，差 10³–10⁵ 倍——能放内存就别落盘。', focus: ['mem', 'disk'] },
    { title: '工程含义', text: '顺序 IO 代替随机 IO、批量读、页缓存与零拷贝，本质都是少跨层。', focus: ['disk'], states: { disk: { fill: 'red', textColor: '#fff' } } },
  ],
};

/* J1 系统设计方法论 */
const sysdesign = {
  title: '4S：场景 → 存储 → 服务 → 扩展',
  nodes: [
    N('req', '澄清需求', -5.0, 1.5, '功能 / 规模 / 一致性', { w: 2.2, h: 0.8 }),
    N('est', '容量估算', -2.4, 1.5, 'QPS / 存储 / 带宽', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('path', '读写路径', 0.2, 1.5, '一次请求经过谁', { w: 2.1, h: 0.8 }),
    N('neck', '找瓶颈', 2.8, 1.5, '最先到顶的那层', { w: 2.0, h: 0.8 }),
    N('scale', '扩展与降级', 5.2, 1.5, '缓存 / 分片 / 异步', { w: 2.2, h: 0.8, fill: 'green' }),
    N('sla', 'SLA', 1.4, 0.1, '可用性 / 延迟目标', { w: 2.0, h: 0.75 }),
  ],
  edges: [
    E('req', 'est'), E('est', 'path'), E('path', 'neck'), E('neck', 'scale'),
    E('path', 'sla', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '先澄清需求', text: '功能边界、用户量、读写比例、一致性要求、延迟目标。先问再画：很多「设计题」其实是需求没对齐，比如要不要强一致、能不能接受最终一致。', focus: ['req'] },
    { title: '容量估算', text: 'DAU 1000 万 × 人均 20 次 = 2 亿/天 ≈ 2300 QPS 均值，峰值按 3 倍留；存储 = 条数 × 单条大小 × 副本数 × 保留天数。', focus: ['est'], states: { est: { fill: 'yellow' } } },
    { title: '画读写路径', text: '一次请求经过网关 → 服务 → 缓存 → DB/MQ，标出每层容量与延迟预算（总 200ms 的话，DB 通常只能给 20ms）。', focus: ['path'] },
    { title: '找瓶颈', text: '最先到顶的通常是 DB 连接数、单表数据量、同步调用链或无界队列；先用压测找出拐点，再决定优化顺序。', focus: ['neck'] },
    { title: '扩展手段排序', text: '按代价从低到高：缓存 → 读写分离 → 分库分表 → 异步化 → 多活；每加一层都要考虑一致性与运维成本。', focus: ['scale'], states: { scale: { fill: 'green', textColor: '#fff' } } },
    { title: 'SLA 与降级', text: '可用性目标决定冗余与故障域（99.9% ≈ 月停 43 分钟）；降级预案要能一键切，并且演练过，否则故障时不敢按。', focus: ['sla'] },
  ],
};

/* J2 系统案例 */
const syscase = {
  title: '每个案例，都有一对核心矛盾',
  nodes: [
    N('feed', 'Feed', -3.8, 1.9, '写扩散 vs 读扩散', { w: 2.4, h: 0.85, fill: 'yellow' }),
    N('im', 'IM', -1.0, 1.9, '实时 vs 有序/离线', { w: 2.4, h: 0.85 }),
    N('search', '搜索', 1.8, 1.9, '召回 vs 排序', { w: 2.4, h: 0.85 }),
    N('taxi', '打车', 4.6, 1.9, '实时位置 vs 匹配', { w: 2.4, h: 0.85 }),
    N('core', '通用骨架', 0.6, 0.4, '容量 → 路径 → 瓶颈 → 降级', { w: 4.2, h: 0.85, fill: 'green' }),
  ],
  edges: [
    E('feed', 'core', { dashed: true, color: 'faint' }),
    E('im', 'core', { dashed: true, color: 'faint' }),
    E('search', 'core', { dashed: true, color: 'faint' }),
    E('taxi', 'core', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: 'Feed：推还是拉', text: '普通用户推、大 V 拉；收件箱只存 ID，读时回表合并。', focus: ['feed'], states: { feed: { fill: 'yellow' } } },
    { title: 'IM：连接 + 序号 + 离线', text: '长连接推送，会话内 seq 保序，离线消息落收件箱。', focus: ['im'] },
    { title: '搜索：两阶段', text: '召回（倒排/向量）→ 粗排 → 精排 → 重排；深分页用 search_after。', focus: ['search'] },
    { title: '打车：位置 + 匹配', text: '司机位置高频上报到 Redis GEO，按网格召回，状态机派单。', focus: ['taxi'] },
    { title: '都套同一个骨架', text: '先估容量，再画读写路径，找瓶颈，最后讲故障与降级。', focus: ['core'], states: { core: { fill: 'green', textColor: '#fff' } } },
  ],
};

/* K1 Go */
const go = {
  title: 'GMP：协程怎么跑在有限的线程上',
  legend: [
    { color: '#2f5b8f', dot: true, label: 'G（协程）', ids: ['g1', 'g2', 'g3'] },
    { color: '#f0cf68', dot: true, label: 'P（处理器）', ids: ['p'] },
    { color: '#2b2723', dot: true, label: 'M（线程）', ids: ['m'] },
    { color: '#3d7a52', dot: true, label: '通道 / GC', ids: ['ch', 'gc'] },
  ],
  nodes: [
    N('g1', 'G1', -4.6, 2.4, 'goroutine', { w: 1.3, h: 0.6 }),
    N('g2', 'G2', -4.6, 1.5, 'goroutine', { w: 1.3, h: 0.6 }),
    N('g3', 'G3', -4.6, 0.6, 'goroutine', { w: 1.3, h: 0.6 }),
    N('p', 'P', -2.4, 1.5, '本地队列', { w: 1.8, h: 1.2, fill: 'yellow' }),
    N('m', 'M', -0.2, 1.5, 'OS 线程', { w: 1.6, h: 1.2, kind: 'cyl' }),
    N('gq', '全局队列', -2.4, -0.4, '锁保护', { w: 1.8, h: 0.7 }),
    N('ch', 'channel', 3.0, 1.5, 'hchan · 缓冲 + 等待队列', { w: 2.6, h: 0.9, fill: 'green' }),
    N('gc', '三色 GC', 3.0, 0.1, '混合写屏障', { w: 2.2, h: 0.8 }),
  ],
  edges: [
    E('g1', 'p', { dashed: true }), E('g2', 'p', { dashed: true }), E('g3', 'p', { dashed: true }),
    E('p', 'm', { label: '绑定' }), E('gq', 'p', { dashed: true, color: 'faint' }),
    E('m', 'ch', { label: '通信' }),
  ],
  steps: [
    { title: 'G / M / P 三个角色', text: 'G 协程、M 线程、P 逻辑处理器；P 持有本地队列，M 必须绑 P 才能跑。', focus: ['g1', 'g2', 'p', 'm'], states: { p: { fill: 'yellow' } } },
    { title: '调度与工作窃取', text: '本地队列空 → 全局队列 → 偷其他 P；系统调用阻塞时 M/P 解绑。', focus: ['gq', 'p'] },
    { title: 'channel 是同步通道', text: 'hchan 有环形缓冲和 sendq/recvq；无缓冲必须收发配对。', focus: ['ch'], states: { ch: { fill: 'green', textColor: '#fff' } } },
    { title: '三色 GC + 混合写屏障', text: '并发标记，STW 只在开始/结束的短暂阶段，目标是亚毫秒。', focus: ['gc'] },
    { title: '逃逸分析与 pprof', text: '逃逸对象进堆、增加 GC 压力；用 pprof 看 CPU/内存热点，GOGC 与 GOMEMLIMIT 控制节奏。', focus: ['gc'] },
    { title: '与 Java 对照', text: 'Go 协程比线程轻、无分代 GC；Java 有成熟 JUC 与多种收集器，选型看团队与生态。', focus: ['g1', 'gc'] },
  ],
};

/* K2 C++ / Python */
const cpppy = {
  title: 'C++ 管内存，Python 管 GIL',
  nodes: [
    N('cpp', 'C++', -3.6, 2.6, '编译 · 确定性', { w: 2.0, h: 0.7 }),
    N('py', 'Python', 2.6, 2.6, '解释 · 动态', { w: 2.0, h: 0.7 }),
    N('raii', 'RAII / 智能指针', -3.6, 1.6, '析构自动释放', { w: 2.6, h: 0.75 }),
    N('vp', '虚函数表', -3.6, 0.7, 'vtable + vptr', { w: 2.2, h: 0.75 }),
    N('move', '移动语义', -3.6, -0.2, '右值引用', { w: 2.2, h: 0.75 }),
    N('gil', 'GIL', 2.6, 1.6, '同一时刻一个线程', { w: 2.2, h: 0.75, fill: 'red' }),
    N('rc', '引用计数 + 分代 GC', 2.6, 0.7, '循环引用', { w: 2.8, h: 0.75 }),
    N('async', 'asyncio / 多进程', 2.6, -0.2, 'IO vs CPU', { w: 2.6, h: 0.75 }),
  ],
  edges: [E('cpp', 'raii', { dashed: true }), E('cpp', 'vp', { dashed: true }), E('ppy', 'gil', { dashed: true })],
  steps: [
    { title: 'C++：资源即对象', text: 'RAII 把资源生命周期绑定到对象；unique_ptr / shared_ptr / weak_ptr 管理堆内存。', focus: ['cpp', 'raii'] },
    { title: 'C++：多态靠虚表', text: '每个类一张 vtable，对象里存 vptr；基类析构要 virtual，否则派生类析构不执行。', focus: ['vp', 'move'] },
    { title: 'C++：移动语义', text: '右值引用把资源「偷」过来，避免深拷贝；std::move 只是类型转换。', focus: ['move'] },
    { title: 'Python：GIL 限制 CPU 并行', text: '同一时刻只有一个线程执行字节码；IO 阻塞会释放 GIL，所以 IO 密集仍有效。', focus: ['py', 'gil'], states: { gil: { fill: 'red', textColor: '#fff' } } },
    { title: 'Python：多进程 / asyncio', text: 'CPU 密集用多进程，IO 密集用 asyncio；热点用 C/Rust 扩展释放 GIL。', focus: ['rc', 'async'] },
    { title: '怎么选', text: '性能与系统级选 C++，云原生并发选 Go，快速开发与 AI 生态选 Python；看团队与交付速度。', focus: ['cpp', 'py'] },
  ],
};

/* L1 测试 */
const testing = {
  title: '测试金字塔：越往下越多、越快',
  nodes: [
    N('e2e', '端到端', 0, 2.8, '少量 · 慢 · 脆', { w: 2.0, h: 0.55, fill: 'red' }),
    N('int', '集成测试', 0, 2.0, '真实依赖 · Testcontainers', { w: 3.4, h: 0.6 }),
    N('unit', '单元测试', 0, 1.0, '大量 · 快 · 稳定', { w: 4.6, h: 0.7, fill: 'green' }),
    N('review', 'Code Review', 3.4, 0.0, '正确性 / 边界 / 并发', { w: 2.6, h: 0.8 }),
    N('ci', '质量门禁', 0.4, 0.0, 'CI + 静态分析', { w: 2.4, h: 0.8, fill: 'yellow' }),
  ],
  edges: [E('unit', 'int'), E('int', 'e2e'), E('review', 'ci', { dashed: true, color: 'faint' })],
  steps: [
    { title: '金字塔：单测最多', text: '单测覆盖逻辑、快、稳定；集成测交互；端到端只留关键链路。', focus: ['unit'] },
    { title: '单测 FIRST', text: '快、独立、可重复、自校验、及时；只 mock 外部依赖。', focus: ['int'] },
    { title: '覆盖率是参考', text: '重点覆盖异常与边界；盲目追 100% 会写出无效断言。', focus: ['unit'] },
    { title: 'Review + 门禁', text: '人看逻辑，工具看风格；CI 不通过不合并。', focus: ['ci'] },
    { title: '故障演练', text: '混沌工程验证降级与告警，是测试的补充而不是替代。', focus: ['chaos'] },
    { title: '反模式', text: '倒金字塔、mock 一切、测试依赖执行顺序、只追覆盖率。', focus: ['unit', 'ci'] },
  ],
};

/* L2 行为面试 */
const behavior = {
  title: 'STAR：把经历讲成可验证的故事',
  nodes: [
    N('s', 'S 背景', -4.6, 1.6, '业务 / 规模 / 约束', { w: 2.0, h: 0.8 }),
    N('t', 'T 目标', -2.2, 1.6, '你要解决什么', { w: 2.0, h: 0.8 }),
    N('a', 'A 行动', 0.4, 1.6, '你做的决策与取舍', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('r', 'R 结果', 3.2, 1.6, '量化 + 复盘', { w: 2.0, h: 0.8, fill: 'green' }),
    N('lib', '故事库', 0.4, 0.2, '高光 / 故障 / 冲突 / 失败', { w: 3.4, h: 0.8 }),
  ],
  edges: [
    E('s', 't'), E('t', 'a'), E('a', 'r'), E('a', 'lib', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: 'S + T：30 秒讲清背景', text: '业务是什么、规模多大、你的目标与约束（时间/人力/一致性）。', focus: ['s', 't'] },
    { title: 'A：只讲「我」做的决策', text: '2–3 个关键动作，重点是取舍：为什么选 A 不选 B。', focus: ['a'], states: { a: { fill: 'yellow' } } },
    { title: 'R：量化 + 复盘', text: '延迟/成本/稳定性变化；如果重来会改什么。', focus: ['r'], states: { r: { fill: 'green', textColor: '#fff' } } },
    { title: '准备三层追问', text: '为什么这么做、替代方案、踩了什么坑；每个都备一句话结论。', focus: ['q'] },
    { title: '常见扣分', text: '团队流水账、只讲成功、数字造假、讲不清自己的贡献。', focus: ['a'] },
    { title: '节奏', text: '3–5 分钟讲完，留出追问时间；别把 STAR 讲成技术连载。', focus: ['s', 'r'] },
  ],
};

/* M1 LLM */
const llm = {
  title: '一次生成：token → attention → 采样',
  nodes: [
    N('text', '文本', -5.2, 1.4, '"今天天气"', { w: 1.5, h: 0.75 }),
    N('tok', 'Token', -3.2, 1.4, '子词切分', { w: 1.5, h: 0.75, fill: 'yellow' }),
    N('emb', 'Embedding', -1.0, 1.4, '向量', { w: 1.7, h: 0.75 }),
    N('att', 'Attention', 1.4, 1.4, 'Q·K → softmax → V', { w: 2.0, h: 0.8 }),
    N('ffn', 'FFN', 3.4, 1.4, '非线性变换', { w: 1.4, h: 0.75 }),
    N('logits', '采样', 5.2, 1.4, 'temperature / top-p', { w: 1.8, h: 0.75, fill: 'green' }),
    N('kv', 'KV Cache', 1.4, 0.0, '缓存历史 K/V，decode 只算新 token', { w: 3.0, h: 0.8 }),
  ],
  edges: [
    E('text', 'tok'), E('tok', 'emb'), E('emb', 'att'), E('att', 'ffn'), E('ffn', 'logits'),
    E('att', 'kv', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '分词与向量化', text: '文本切成 token，查 embedding 表变成向量；中文一个 token 约 1–2 个字。', focus: ['text', 'tok', 'emb'] },
    { title: 'Attention 聚合上下文', text: '每个 token 用 Q 和所有 K 算相关性，softmax 后对 V 加权；复杂度 O(n²)。', focus: ['att'], states: { att: { fill: 'yellow' } } },
    { title: 'KV Cache 加速 decode', text: '历史 K/V 缓存复用，避免每步重算；显存随序列长线性增长。', focus: ['kv'] },
    { title: '训练三阶段', text: '预训练（下一 token）→ SFT（指令）→ RLHF/DPO（对齐偏好）。', focus: ['train'] },
    { title: '推理成本', text: 'prefill 吃算力、decode 吃显存带宽；优化靠压缩上下文、批处理、量化。', focus: ['kv', 'att'] },
    { title: '幻觉与评估', text: 'RAG/工具/拒答兜事实，黄金集看忠实度与引用准确率；别只凭感觉。', focus: ['att'] },
  ],
};

/* M2 RAG */
const rag = {
  title: 'RAG：切块 → 检索 → 重排 → 生成',
  nodes: [
    N('docs', '文档', -5.4, 1.4, 'PDF / 网页 / 表格', { w: 1.7, h: 0.75 }),
    N('chunk', '切块', -3.4, 1.4, '语义切分 + 重叠', { w: 1.9, h: 0.75, fill: 'yellow' }),
    N('idx', '向量库', -1.2, 1.4, 'embedding 索引', { w: 1.8, h: 0.75 }),
    N('ret', '召回', 0.8, 1.4, '向量 + BM25', { w: 1.7, h: 0.75 }),
    N('rank', '重排', 2.8, 1.4, 'cross-encoder', { w: 1.7, h: 0.75 }),
    N('gen', '生成 + 引用', 4.9, 1.4, '只根据资料回答', { w: 2.0, h: 0.75, fill: 'green' }),
    N('eval', '评估', 2.4, 0.0, '召回率 / 忠实度 / 人工', { w: 2.8, h: 0.8 }),
  ],
  edges: [
    E('docs', 'chunk'), E('chunk', 'idx'), E('idx', 'ret'), E('ret', 'rank'), E('rank', 'gen'),
    E('gen', 'eval', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '切块：粒度决定上限', text: '按语义/标题切，带重叠；块太大噪声多、太小丢上下文。', focus: ['docs', 'chunk'], states: { chunk: { fill: 'yellow' } } },
    { title: '检索：混合更稳', text: '向量召回语义、BM25 召回关键词，合并去重；专有名词靠后者。', focus: ['idx', 'ret'] },
    { title: '重排：精度提升', text: 'cross-encoder 对 query-doc 打分，取 top 3–5 拼上下文。', focus: ['rank'] },
    { title: '生成与引用', text: '拼上下文并要求引用来源；检索不到就拒答，别让模型编。', focus: ['llm'] },
    { title: '评估', text: '召回率、忠实度、引用准确率；先修 Recall@k，再换生成模型。', focus: ['rank'] },
    { title: '更新与权限', text: '文档增量索引与删除同步；检索按用户权限过滤，避免越权召回。', focus: ['idx'] },
  ],
};

export const SCENES = {
  algarr: (c) => build(c, algarr),
  algtree: (c) => build(c, algtree),
  algdp: (c) => build(c, algdp),
  algmass: (c) => build(c, algmass),
  arch: (c) => build(c, arch),
  sysdesign: (c) => build(c, sysdesign),
  syscase: (c) => build(c, syscase),
  go: (c) => build(c, go),
  cpppy: (c) => build(c, cpppy),
  testing: (c) => build(c, testing),
  behavior: (c) => build(c, behavior),
  llm: (c) => build(c, llm),
  rag: (c) => build(c, rag),
};
