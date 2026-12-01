import { build, N, E } from '../core/diagram.js';

/* D10 分布式理论 */
const theory = {
  title: 'CAP：P 必选，在 C 和 A 之间选',
  nodes: [
    N('c', 'Consistency', -2.8, 2.6, '所有节点看到同一份数据', { w: 2.6, h: 0.8 }),
    N('a', 'Availability', 2.8, 2.6, '每个请求都有响应', { w: 2.6, h: 0.8 }),
    N('p', 'Partition', 0, 1.1, '网络分区（必选）', { w: 2.8, h: 0.8, fill: 'yellow' }),
    N('cp', 'CP 系统', -3.6, -0.2, 'ZK / etcd / Raft', { w: 2.2, h: 0.75, fill: 'blue' }),
    N('ap', 'AP 系统', 3.6, -0.2, 'Eureka / Nacos 临时实例', { w: 2.8, h: 0.75, fill: 'green' }),
    N('qc', 'Quorum', 0, -0.2, 'W + R > N', { w: 1.8, h: 0.75 }),
  ],
  edges: [
    E('c', 'p', { dashed: true }), E('a', 'p', { dashed: true }), E('c', 'a', { dashed: true, color: 'faint' }),
    E('p', 'cp', { dashed: true }), E('p', 'ap', { dashed: true }), E('p', 'qc', { dashed: true }),
  ],
  steps: [
    { title: 'CAP 三者不可兼得', text: '一致性、可用性、分区容忍；网络分区一定会发生，所以 P 必选。', focus: ['c', 'a', 'p'], states: { p: { fill: 'yellow' } } },
    { title: '选 CP：宁可不可用', text: 'ZK/etcd 选主期间拒绝写，保证不返回旧数据。', focus: ['cp'], states: { cp: { fill: 'blue', textColor: '#fff' } } },
    { title: '选 AP：宁可返回旧数据', text: 'Eureka/Nacos 临时实例在网络分区时仍返回本地缓存，保证可用。', focus: ['ap'], states: { ap: { fill: 'green', textColor: '#fff' } } },
    { title: 'Quorum 是可调旋钮', text: 'W + R > N 就能读到最新写；N=3 时 W=2、R=2。', focus: ['qc'] },
    { title: 'Raft：多数派 + 任期', text: 'Leader 复制日志到多数派才提交；选举靠随机超时避免分裂。', focus: ['cp', 'qc'] },
  ],
};

/* E6 高可用 */
const ha = {
  title: '高可用三件事：挡住、切断、兜底',
  nodes: [
    N('in', '流量入口', -5.4, 1.4, '网关 / LB', { w: 1.8, h: 0.8 }),
    N('limit', '限流', -3.2, 1.4, '令牌桶 / 滑动窗口', { w: 2.2, h: 0.85, fill: 'yellow' }),
    N('breaker', '熔断', -0.4, 1.4, '失败率 → 打开 → 半开', { w: 2.4, h: 0.85, fill: 'red' }),
    N('fallback', '降级', 2.6, 1.4, '兜底数据 / 关非核心', { w: 2.4, h: 0.85 }),
    N('out', '返回', 5.2, 1.4, '用户可感知', { w: 1.6, h: 0.8 }),
    N('iso', '隔离', 1.0, 0.0, '线程池 / 信号量', { w: 2.2, h: 0.75 }),
  ],
  edges: [
    E('in', 'limit'), E('limit', 'breaker'), E('breaker', 'fallback'), E('fallback', 'out'),
    E('breaker', 'iso', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '限流：挡住超量流量', text: '令牌桶允许突发、漏桶恒定速率；分布式限流用 Redis + Lua。', focus: ['limit'], states: { limit: { fill: 'yellow' } } },
    { title: '熔断：切断坏依赖', text: '失败率/慢调用比例超阈值 → 打开，直接失败；半开放探针试探恢复。', focus: ['breaker'], states: { breaker: { fill: 'red', textColor: '#fff' } } },
    { title: '隔离：别让一个依赖拖垮全部', text: '线程池隔离强、有切换开销；信号量隔离轻量但占调用线程。', focus: ['iso'] },
    { title: '降级：给出兜底', text: '返回缓存/默认值，关闭非核心功能；降级要有开关，能一键切。', focus: ['fallback'] },
    { title: '超时与重试', text: '超时逐层递减，重试要退避 + 幂等 + 次数上限，避免重试风暴。', focus: ['in', 'out'] },
  ],
};

/* E7 场景进阶 */
const design2 = {
  title: '四类场景，四套核心矛盾',
  nodes: [
    N('short', '短链', -3.6, 1.6, '发号 + 缓存', { w: 1.8, h: 0.8, fill: 'yellow' }),
    N('im', 'IM', -0.9, 1.6, '连接 + 有序 + 离线', { w: 2.2, h: 0.8 }),
    N('feed', 'Feed', 1.9, 1.6, '推拉结合', { w: 1.8, h: 0.8 }),
    N('pay', '支付', 4.6, 1.6, '幂等 + 对账', { w: 1.8, h: 0.8, fill: 'red' }),
    N('base', '通用骨架', 0.2, 0.1, '容量估算 → 读写路径 → 瓶颈 → 降级', { w: 4.4, h: 0.8, fill: 'green' }),
  ],
  edges: [
    E('short', 'base', { dashed: true, color: 'faint' }),
    E('im', 'base', { dashed: true, color: 'faint' }),
    E('feed', 'base', { dashed: true, color: 'faint' }),
    E('pay', 'base', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '短链：发号 + 缓存 + 302', text: '发号器 → Base62 → MySQL/Redis；302 便于统计；布隆过滤器防遍历。', focus: ['short'], states: { short: { fill: 'yellow' } } },
    { title: 'IM：长连接 + 会话 seq', text: '消息有序靠会话内递增 seq；离线消息落收件箱；多端按位点同步。', focus: ['im'] },
    { title: 'Feed：推拉结合', text: '普通用户推、大 V 拉；收件箱存 ID，读时回表。', focus: ['feed'] },
    { title: '支付：幂等 + 状态机 + 对账', text: '业务单号唯一索引；状态只允许合法流转；T+1 与渠道流水核对。', focus: ['pay'], states: { pay: { fill: 'red', textColor: '#fff' } } },
    { title: '所有场景都套这个骨架', text: '先估容量，再画读写路径，找瓶颈，最后讲故障与降级。', focus: ['base'], states: { base: { fill: 'green', textColor: '#fff' } } },
  ],
};

/* E8 工程化 */
const devops = {
  title: '代码到线上：一条可回滚的交付链',
  nodes: [
    N('git', 'Git', -5.4, 1.3, '分支 / MR / Review', { w: 1.8, h: 0.8 }),
    N('maven', 'Maven', -3.0, 1.3, '构建 / 依赖调解', { w: 2.0, h: 0.8 }),
    N('docker', 'Docker', -0.4, 1.3, '镜像分层 / 多阶段', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('k8s', 'K8s', 2.4, 1.3, 'Deployment / Service', { w: 2.2, h: 0.8 }),
    N('run', '灰度发布', 5.2, 1.3, '1% → 100%', { w: 1.9, h: 0.8, fill: 'green' }),
    N('probe', '探针', 2.4, -0.1, 'liveness / readiness / startup', { w: 3.0, h: 0.75 }),
  ],
  edges: [
    E('git', 'maven'), E('maven', 'docker'), E('docker', 'k8s'), E('k8s', 'run'),
    E('k8s', 'probe', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '提交与构建', text: '分支模型 + MR 评审；Maven 依赖冲突用 dependency:tree 和 dependencyManagement。', focus: ['git', 'maven'] },
    { title: '镜像：分层复用', text: '每条指令一层；多阶段构建把编译环境留在 builder 阶段，最终镜像只带 JRE + jar。', focus: ['docker'], states: { docker: { fill: 'yellow' } } },
    { title: 'K8s 调度', text: 'Deployment 管副本与滚动更新，Service 做服务发现，Ingress 做入口。', focus: ['k8s'] },
    { title: '探针决定接不接流量', text: 'readiness 失败摘流量、liveness 失败重启、startup 保护慢启动。', focus: ['probe'] },
    { title: '灰度与回滚', text: '按比例放量，异常立即回滚；镜像版本固定，别用 latest。', focus: ['run'], states: { run: { fill: 'green', textColor: '#fff' } } },
  ],
};

/* F3 算法 */
const algo = {
  title: '复杂度光谱：先选对结构，再写代码',
  nodes: [
    N('o1', 'O(1)', -5.2, 1.8, '哈希 / 数组下标', { w: 1.6, h: 0.8 }),
    N('olog', 'O(log n)', -3.0, 1.8, '二分 / 平衡树 / 跳表', { w: 2.2, h: 0.8 }),
    N('on', 'O(n)', -0.2, 1.8, '双指针 / 一次遍历', { w: 2.0, h: 0.8 }),
    N('onlog', 'O(n log n)', 2.6, 1.8, '排序 / 堆', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('on2', 'O(n²)', 5.2, 1.8, '双重循环（1e4 以内）', { w: 2.2, h: 0.8, fill: 'red' }),
    N('hand', '手撕高频', 0.2, 0.2, '链表 / 二叉树 / DP / 回溯', { w: 3.6, h: 0.8, fill: 'green' }),
  ],
  edges: [
    E('o1', 'olog', { dashed: true, color: 'faint' }), E('olog', 'on', { dashed: true, color: 'faint' }),
    E('on', 'onlog', { dashed: true, color: 'faint' }), E('onlog', 'on2', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '先看数据规模', text: '1e5 以上基本只能 O(n log n) 或 O(n)；O(n²) 只适合 1e4 以内。', focus: ['onlog', 'on2'] },
    { title: '排序：快排 / 归并 / 堆', text: '快排平均快、最坏 O(n²)（随机 pivot 规避）；归并稳定；堆排原地。', focus: ['onlog'], states: { onlog: { fill: 'yellow' } } },
    { title: '查找：二分与哈希', text: '有序用二分注意边界；去重/计数用哈希；范围查询用树。', focus: ['olog', 'o1'] },
    { title: '手撕四件套', text: '链表（反转/找环）、二叉树（遍历/层序）、DP（状态+转移）、回溯（剪枝去重）。', focus: ['hand'], states: { hand: { fill: 'green', textColor: '#fff' } } },
    { title: '海量数据', text: 'TopK 小顶堆、去重布隆/位图、排序外排、计数分桶。', focus: ['on', 'hand'] },
  ],
};

/* G1 大数据 */
const bigdata = {
  title: '一条数据链路：采集 → 存储 → 计算 → 数仓 → 应用',
  nodes: [
    N('src', '采集', -5.4, 1.4, '日志 / binlog / 埋点', { w: 2.0, h: 0.8 }),
    N('hdfs', 'HDFS / 对象存储', -2.6, 1.4, '块 + 副本', { w: 2.4, h: 0.8 }),
    N('calc', 'Spark / Flink', 0.2, 1.4, '批 / 流', { w: 2.4, h: 0.85, fill: 'yellow' }),
    N('dw', '数仓分层', 3.0, 1.4, 'ODS → DWD → DWS → ADS', { w: 3.0, h: 0.8 }),
    N('app', '应用', 5.6, 1.4, '报表 / 推荐 / 风控', { w: 1.8, h: 0.8, fill: 'green' }),
    N('hb', 'HBase', 0.2, 0.0, 'LSM · rowkey 设计', { w: 2.2, h: 0.75 }),
  ],
  edges: [
    E('src', 'hdfs'), E('hdfs', 'calc'), E('calc', 'dw'), E('dw', 'app'),
    E('calc', 'hb', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '存储：HDFS', text: 'NameNode 存元数据、DataNode 存块（默认 3 副本）；适合大文件，不适合小文件。', focus: ['hdfs'] },
    { title: '计算：Spark 批 / Flink 流', text: 'Spark 内存 RDD + DAG，减少落盘；Flink 事件时间 + watermark + checkpoint。', focus: ['calc'], states: { calc: { fill: 'yellow' } } },
    { title: '数仓分层', text: 'ODS 原始 → DWD 明细 → DWS 汇总 → ADS 应用；维度建模。', focus: ['dw'] },
    { title: 'OLTP 侧：HBase', text: 'LSM 写优化；rowkey 加盐/反转避免热点。', focus: ['hb'] },
    { title: '服务应用', text: '报表、推荐、风控从数仓/HBase 取数，注意与在线库隔离。', focus: ['app'], states: { app: { fill: 'green', textColor: '#fff' } } },
  ],
};

export const SCENES = {
  theory: (c) => build(c, theory),
  ha: (c) => build(c, ha),
  design2: (c) => build(c, design2),
  devops: (c) => build(c, devops),
  algo: (c) => build(c, algo),
  bigdata: (c) => build(c, bigdata),
};
