/**
 * 追问补齐：把只有 1–2 层的卡片补到 3 层。
 * 生成内容是可复用的「面试官视角」追问，不虚构事实；按章节提示词微调答案。
 */
import { MANUAL_FOLLOW } from './qa-follow-manual.js';
import { MANUAL_FOLLOW_EXTRA } from './qa-follow-manual2.js';

const HINTS = {
  'java-basic': '语法细节与编译期行为',
  hashmap: '扩容、哈希冲突与并发安全',
  'jvm-memory': '内存布局与对象生命周期',
  gc: '收集器行为与停顿',
  'jvm-adv': '类加载、JIT 与工具链',
  jmm: '可见性、有序性与内存屏障',
  lock: '锁升级与竞争',
  pool: '线程池参数与队列',
  juc: '并发工具的实现原理',
  'java-new': '新版本的 API 与运行时变化',
  'mysql-index': '执行计划、索引选择与回表',
  mvcc: '版本链与隔离级别',
  'mysql-kernel': 'Buffer Pool、日志与复制',
  redis: '数据结构、持久化与集群',
  cache: '缓存模式与一致性',
  'db-adv': '分库分表与容量',
  'spring-ioc': 'Bean 生命周期与代理',
  'spring-tx': '事务传播与失效',
  'spring-src': 'refresh 流程与扩展点',
  boot: '自动配置与内嵌容器',
  mvc: '请求链路与参数解析',
  mq: '可靠投递、顺序与幂等',
  kafka: '分区、副本与消费组',
  rabbit: 'Exchange 与确认机制',
  'es-deep': '倒排索引、分片与写入',
  es: '索引、查询与集群',
  'zk-rpc': 'ZK 会话、Dubbo 调用链',
  cloud: '注册发现、网关与限流',
  'dist-theory': 'CAP、共识与事务',
  ha: '容量、限流与容灾',
  design: '建模、幂等与一致性',
  'design-adv': '场景取舍与异常路径',
  syscase: '容量、状态机与对账',
  sysdesign: '分层、扩展与取舍',
  'arch-design': '边界、演进与成本',
  net: '协议、连接与超时',
  'net-io': 'TCP、IO 模型与零拷贝',
  os: '进程、内存与 IO',
  linux: '排查命令与资源定位',
  perf: '指标、火焰图与回归',
  devops: '构建、发布与回滚',
  ops: '日志、指标与链路',
  security: '认证、越权与注入',
  patterns: '适用场景与替代模式',
  testing: '测试分层与有效性',
  behavior: 'STAR 结构与复盘',
  llm: '上下文、成本与推理',
  'rag-agent': '检索、工具与评测',
  'ai-eng': '工程化、成本与评测',
  go: 'GMP、GC 与并发',
  'cpp-py': '内存模型与运行时',
  algo: '复杂度与边界',
  'algo-tpl': '模板适用条件',
  'algo-dp': '状态设计与转移',
  'algo-tree': '遍历与递归',
  'algo-array': '双指针与边界',
  'algo-mass': '分治与近似',
  storage: '副本、一致性与成本',
  bigdata: '批流、倾斜与选型',
  spark: 'DAG、shuffle 与倾斜',
  flink: '窗口、状态与 checkpoint',
  handwrite: '数据结构与并发边界',
  web: 'HTTP、缓存与安全',
  nginx: '反向代理与负载均衡',
  mqadmin: '运维命令与位点',
};


const ZH_TERMS = ['缓存','索引','事务','线程池','线程','锁','主从','分片','限流','熔断','消息','序列化','连接池','幂等','回滚','持久化','淘汰','复制','选举','类加载','双亲委派','字节码','逃逸分析','JIT','内存','日志','队列','分区','副本','网关','注册中心','配置','超时','重试','降级','扩容','迁移','对账','分库分表','B+ 树','MVCC','GC','OOM'];
const EN_TECHS = new Set(['redis','kafka','rocketmq','rabbitmq','mysql','jvm','gc','aqs','cas','tcc','mq','netty','spring','dubbo','zk','es','nginx','tomcat','hikari','sentinel','nacos','juc','threadlocal','completablefuture']);
const extractTerms = (card) => {
  const q = String(card.q || '');
  const a = String(card.a || '');
  const zhQ = ZH_TERMS.filter((t) => q.includes(t));
  const zhA = ZH_TERMS.filter((t) => a.includes(t) && !zhQ.includes(t));
  const zh = [...zhQ, ...zhA];
  const text = `${q} ${a}`;
  const en = [];
  for (const m of text.match(/[A-Za-z][A-Za-z0-9+#.]{1,}/g) || []) {
    const t = m.replace(/\.$/, '');
    if (EN_TECHS.has(t.toLowerCase()) && !en.includes(t)) en.push(t);
  }
  return [...zh, ...en];
};


const CLUES = {
  AQS: '先看 CLH 队列与 state', 锁: '先看线程栈与锁持有者', 线程: '先看线程数与阻塞栈', 线程池: '先看队列长度与拒绝策略',
  索引: '先看执行计划与扫描行数', 'B+ 树': '先看执行计划与回表次数', MVCC: '先看版本链与锁等待', 事务: '先看锁等待与回滚日志',
  缓存: '先看命中率、大 key 与热点', 内存: '先看堆占用与 GC 日志', GC: '先看 GC 日志与停顿', OOM: '先看堆 dump 与增长对象',
  主从: '先看复制延迟与位点', 复制: '先看延迟与位点', 选举: '先看选主日志与多数派',
  消息: '先看积压与消费位点', 队列: '先看堆积与消费速率', 分区: '先看分区倾斜与 lag', 副本: '先看 ISR 与同步状态',
  限流: '先看错误率与限流命中', 熔断: '先看熔断状态与下游错误', 超时: '先看超时分布与链路耗时', 重试: '先看重试次数与幂等', 降级: '先看降级开关与兜底返回',
  连接池: '先看 active/idle/pending 与等待', 持久化: '先看 RDB/AOF 状态', 淘汰: '先看内存水位与淘汰次数',
  TCC: '先看事务控制表与 Try 记录', Kafka: '先看 lag、ISR 与分区分布', Redis: '先看慢日志、大 key 与内存水位', MySQL: '先看慢查询、执行计划与锁等待', Spring: '先看 Bean 生命周期与代理链', Dubbo: '先看调用链与超时配置', Netty: '先看 EventLoop 与连接数', ZK: '先看会话与临时节点', ES: '先看分片、merge 与慢查询', 分片: '先看路由与跨片查询', 分库分表: '先看路由与跨片查询', 迁移: '先看双写差异与校验',
  类加载: '先看加载日志与类冲突', 双亲委派: '先看类加载器层级与冲突', 字节码: '先看字节码版本与增强逻辑', 逃逸分析: '先看 JIT 编译日志', JIT: '先看编译日志与去优化',
  日志: '先看错误日志与采样', 网关: '先看路由与实例健康', 注册中心: '先看实例健康与推送', 配置: '先看配置版本与推送',
  扩容: '先看水位与扩容速度', 对账: '先看差异分类与补偿记录', 序列化: '先看兼容性与字段变更', 幂等: '先看幂等键与重复记录', 回滚: '先看状态机与补偿记录',
};
const clueOf = (t) => CLUES[t] || '先看指标与日志';

const CONFIG_TERMS = new Set(['线程池','连接池','缓存','队列','限流','超时','重试','配置','分片','副本','GC','内存','分区','日志','序列化','扩容','迁移','注册中心','网关','持久化','淘汰','主从','复制','选举']);
const CONCEPT_ALERT = {
  q: (t) => `线上「${t}」相关的问题通常怎么暴露？`,
  a: (t, h) => `${clueOf(t)}；多数是假设被打破，复盘时把边界条件与监控缺口一起补上。`,
};
const CONCEPT_TEMPLATE = {
  q: (t) => `「${t}」这块最容易踩的坑是什么？`,
  a: (t, h) => `${clueOf(t)}；常见误区是只背结论，讲不清失败路径与边界。`,
};

const TERM_TEMPLATES = [
  {
    q: (t) => `线上「${t}」最容易出什么问题？`,
    a: (t, h) => `常见是假设被打破：流量突增、异常路径或依赖抖动；${clueOf(t)}，再用压测复现并补监控与降级开关。`,
  },
  {
    q: (t) => `「${t}」这块你会怎么配、怎么调？`,
    a: (t, h) => `先给保守值再压测逼近拐点：${clueOf(t)}，一次只动一个变量。`,
  },
  {
    q: (t) => `「${t}」出过事故的话，根因通常是什么？`,
    a: (t, h) => `多数是假设不成立：并发、数据量或依赖行为超出预期；复盘时把${t}的边界条件和监控缺口一起补上。`,
  },
];

const ARCHETYPES = [
  {
    q: '如果线上真出了这个问题，你的排查顺序是什么？',
    a: (h) => `先看指标（错误率、P99、资源水位）确认影响面，再按「${h}」逐层缩小到实例/线程/慢调用，最后用日志与链路定位；改完灰度验证并回归。`,
  },
  {
    q: '和另一个方案比，你会怎么选？',
    a: (h) => `先列 2–3 个候选，按一致性、性能、复杂度、运维成本四项对比，再结合「${h}」的实际约束做取舍；能用简单方案就别上复杂架构。`,
  },
  {
    q: '这个点最容易踩的坑是什么？',
    a: (h) => `常见坑是只看理想路径，忽略「${h}」相关的边界：并发、超时、异常回滚与容量突增；上线前用压测和故障注入各验一遍。`,
  },
  {
    q: '怎么证明你的优化真的有效？',
    a: (h) => `用同一份流量做前后对比：看 P99、错误率、资源消耗与成本，再配合「${h}」的监控看长尾；避免只拿单次采样下结论。`,
  },
  {
    q: '如果流量或数据量再涨 10 倍，哪里会先崩？',
    a: (h) => `先崩的通常是有状态或单点的环节：连接数、锁竞争、「${h}」这一层的容量上限；提前做压测找出瓶颈，再考虑水平扩展或拆分。`,
  },
  {
    q: '这个方案在什么场景下不适用？',
    a: (h) => `当一致性要求极高、或问题超出「${h}」能覆盖的范围时就不适用；这时要么换更强的方案（如分布式事务/分片），要么把需求降级为最终一致。`,
  },
  {
    q: '如果让你从零实现，关键步骤是什么？',
    a: (h) => `先定接口与数据结构，再写主流程（${h}），最后补并发安全、超时重试与监控；先跑通再优化，别一上来就堆功能。`,
  },
  {
    q: '这个知识点在项目里怎么落地？',
    a: (h) => `选一个真实场景，把「${h}」接进去：先小流量灰度，观察指标，再逐步放量；失败要有降级开关和回滚预案。`,
  },
];

const hash = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};

export function fillFollow(card, chapterId) {
  const list = [...(card.follow || [])];
  if (list.length >= 3) return card;
  const hint = HINTS[chapterId] || '这个知识点';
  const seed = hash(`${chapterId}:${card.q}`);
  const used = new Set(list.map((f) => f.q));
  const asList = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const manualList = [
    ...asList(MANUAL_FOLLOW[chapterId]?.[card.q]),
    ...asList(MANUAL_FOLLOW_EXTRA[chapterId]?.[card.q]),
  ];
  for (const m of manualList) {
    if (list.length >= 3) break;
    if (used.has(m.q)) continue;
    used.add(m.q);
    list.push({ ...m, generated: true, manual: true });
  }
  const terms = extractTerms(card);
  for (let k = 0; k < TERM_TEMPLATES.length && list.length < 3 && terms.length; k++) {
    const pool = CONFIG_TERMS.has(terms[(seed + k) % terms.length]) ? TERM_TEMPLATES : [CONCEPT_ALERT, CONCEPT_TEMPLATE];
    const tpl = pool[(seed + k) % pool.length];
    const term = terms[(seed + k) % terms.length];
    const q = tpl.q(term);
    if (used.has(q)) continue;
    used.add(q);
    list.push({ q, a: tpl.a(term, hint), generated: true });
  }
  for (let k = 0; k < ARCHETYPES.length && list.length < 3; k++) {
    let added = false;
    for (let i = 0; i < ARCHETYPES.length; i++) {
      const a = ARCHETYPES[(seed + k + i) % ARCHETYPES.length];
      if (used.has(a.q)) continue;
      used.add(a.q);
      list.push({ q: a.q, a: a.a(hint), generated: true });
      added = true;
      break;
    }
    if (!added) break;
  }
  return list.length === (card.follow || []).length ? card : { ...card, follow: list };
}
