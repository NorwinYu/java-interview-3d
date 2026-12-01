/** 补充：Kafka 深入 / ES 深入 / 架构设计 */

export const D13 = {
  id: 'kafka',
  track: 'D',
  num: 'D13',
  title: 'Kafka 深入',
  kicker: '分段日志 · ISR · 幂等事务',
  sub: '快在顺序写，稳在副本，准在幂等',
  scene: 'kafka',
  altScenes: [{ id: 'isr', label: 'ISR 副本' }, { id: 'eo', label: '精确一次' }, { id: 'rebalance', label: '消费组再平衡' }, { id: 'kafkaops', label: '运维命令' }],
  status: 'ready',
  freq: '必考',
  intuition:
    'Kafka 的题可以拆成三层：<em>存储为什么快</em>（顺序写 + 页缓存 + 零拷贝 + 批量）、<em>怎么不丢</em>（副本 + ISR + acks=all）、<em>怎么不重</em>（幂等生产者 + 事务）。答全这三层，基本就是满分。',
  numbers: [
    { v: '1GB', l: '默认段大小' },
    { v: 'ISR', l: '同步副本集合' },
    { v: 'PID+seq', l: '幂等去重' },
    { v: 'HW/LEO', l: '消费可见位点' },
  ],
  mechanism: [
    '存储：每个 Partition 是一组分段文件（.log + .index + .timeindex），只追加不修改；稀疏索引按 offset 二分定位。',
    '为什么快：顺序写盘 + 页缓存（读走 cache）+ sendfile 零拷贝 + 批量发送 + 压缩。',
    '副本：Leader 处理读写、Follower 拉取；ISR 是跟得上的副本集合，HW 之前的消息才对消费者可见，LEO 是日志末端。',
    'acks：0 不等、1 等 Leader、all 等 ISR 全部；配 min.insync.replicas=2 才能在挂一台时不丢。',
    '幂等生产者：PID + 分区 + 序列号，Broker 去重；跨分区/跨会话的 exactly-once 用事务（transactional.id + 两阶段提交）。',
    '消费者：offset 提交（自动/手动）、消费组再平衡（eager 全停 vs cooperative 增量）、__consumer_offsets 存位移。',
    '分区数：决定并行度，但不能无限加（文件句柄、再平衡、端到端延迟）；按峰值吞吐 / 单分区能力估算。',
  ],
  qa: [
    {
      q: 'Kafka 为什么吞吐高？',
      tag: '必答',
      a: '四个原因：顺序追加写（避免随机 IO）、页缓存（读写都走 OS cache）、sendfile 零拷贝（避免用户态拷贝）、批量 + 压缩（减少网络与 IO 次数）。再加上分区并行。',
      follow: [
        { q: '页缓存和 JVM 堆的关系？', a: 'Kafka 不把消息放 JVM 堆，靠 OS 页缓存，避免 GC 压力；重启后缓存还在。' },
        { q: '零拷贝用在读还是写？', a: '消费读取时用 sendfile，把页缓存直接送到 socket。' },
      ],
    },
    {
      q: 'ISR、HW、LEO 是什么？',
      tag: '必答',
      a: 'ISR 是与 Leader 保持同步的副本集合；LEO 是每个副本日志末端 offset；HW 是 ISR 中最小的 LEO，消费者只能读到 HW 之前的消息。Leader 挂掉后从 ISR 选新 Leader，保证不丢已提交数据。',
      follow: [
        { q: '副本落后太多会怎样？', a: '被踢出 ISR；如果 ISR 只剩 Leader 且 min.insync.replicas=2，acks=all 会失败。' },
        { q: 'HW 之前一定不丢吗？', a: '配合 acks=all + min.insync 才成立；acks=1 时 Leader 挂了仍可能丢。' },
      ],
    },
    {
      q: '怎么保证不丢、不重？',
      tag: '高频',
      a: '不丢：acks=all + 重试 + 多副本 + min.insync.replicas≥2 + 消费端手动提交。不重：幂等生产者（PID+seq）解决单分区单会话重复；跨分区/重启用事务或消费端幂等。',
      follow: [
        { q: '消费端什么时候提交 offset？', a: '处理完业务再提交；先提交后处理会丢消息。' },
        { q: '再平衡时怎么减少抖动？', a: '用 cooperative-sticky 增量再平衡、静态成员（group.instance.id）、合理 session.timeout。' },
      ],
    },
  ],
  code: {
    label: 'Kafka 关键配置',
    src: `# 生产端：不丢 + 幂等
acks=all
enable.idempotence=true
retries=Integer.MAX_VALUE
max.in.flight.requests.per.connection=5   # 幂等开启后仍有序
compression.type=lz4
linger.ms=5
batch.size=32768

# Broker：副本与刷盘
default.replication.factor=3
min.insync.replicas=2
log.segment.bytes=1073741824
log.flush.interval.messages=10000

# 消费端：手动提交
enable.auto.commit=false
isolation.level=read_committed
max.poll.records=500`,
  },
  traps: [
    '把「顺序写」说成「内存写」，忽略页缓存与零拷贝。',
    '只说 acks=all，漏掉 min.insync.replicas。',
    '认为 Kafka 天然 exactly-once，忽略消费端幂等。',
  ],
  links: [
    { t: 'Kafka · Design', y: '3.x', url: 'https://kafka.apache.org/documentation/#design' },
    { t: 'KIP-98 · Exactly Once Delivery', y: '2017', url: 'https://cwiki.apache.org/confluence/display/KAFKA/KIP-98+-+Exactly+Once+Delivery+and+Transactional+Messaging' },
  ],
  quiz: [
    {
      q: '消费者能读到的最新位置是？',
      options: ['LEO', 'HW', 'ISR', 'offset'],
      answer: 1,
      why: 'HW 之前的消息才对消费者可见，保证副本一致。',
    },
    {
      q: '保证不丢的关键组合是？',
      options: ['acks=1 + 重试', 'acks=all + min.insync.replicas≥2', '批量 + 压缩', '自动提交'],
      answer: 1,
      why: 'all 等 ISR 全部确认，min.insync 保证至少 2 副本。',
    },
    {
      q: '幂等生产者靠什么去重？',
      options: ['消息 ID', 'PID + 分区 + 序列号', '时间戳', 'offset'],
      answer: 1,
      why: 'Broker 按 PID/分区/seq 去重。',
    },
  ],
};

export const D14 = {
  id: 'es-deep',
  track: 'D',
  num: 'D14',
  title: 'Elasticsearch 深入',
  kicker: '段合并 · 分片 · 向量检索',
  sub: '倒排是查询快的原因，段是写入慢的原因',
  scene: 'esdeep',
  altScenes: [{ id: 'merge', label: '段合并' }, { id: 'esops', label: '集群运维' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'ES 的写入链路是<em>buffer → translog → refresh → segment → merge</em>，查询链路是<em>倒排 → 打分 → 聚合</em>。把「段不可变」这一条记住，近实时、删除标记、段合并、深分页就都能推出来。',
  numbers: [
    { v: '1s', l: 'refresh 间隔' },
    { v: '不可变', l: 'segment' },
    { v: 'tiered', l: 'merge 策略（后台按需触发）' },
    { v: 'HNSW', l: '向量索引' },
  ],
  mechanism: [
    '写入：内存 buffer + translog → refresh 生成新 segment（进文件系统缓存，可搜索）→ flush 落盘 → 后台 merge 合并小段。',
    '段不可变：更新 = 标记删除 + 新增；删除只是 .del 标记，merge 时才真正清理。',
    '近实时：refresh 默认 1s，所以写入后约 1s 才能搜到；要更快可调小 refresh_interval 或手动 refresh。',
    '查询：query 打分、filter 不打分可缓存；聚合用 doc_values 列式存储；text 分词、keyword 不分词。',
    '集群：master 选举需多数派，避免脑裂；分片分配由 master 决定，副本提升读吞吐与可用性。',
    '调优：bulk 批量、refresh_interval 调大、段合并策略、避免大聚合与深分页（search_after）。',
    '向量检索：dense_vector + HNSW，kNN 查询；与 BM25 混合做 hybrid search。',
  ],
  qa: [
    {
      q: 'ES 写入到可搜索经历了什么？',
      tag: '必答',
      a: '写内存 buffer 和 translog → refresh（默认 1s）把 buffer 生成新 segment 并进入文件系统缓存，此时可搜索 → flush 把 segment 落盘并清 translog → 后台 merge 合并小段、清理删除标记。',
      follow: [
        { q: '为什么是近实时？', a: 'refresh 是周期性的，不是每条写完立刻可见。' },
        { q: 'translog 作用？', a: '宕机后重放未刷盘的写操作，类似 WAL。' },
      ],
    },
    {
      q: '段合并为什么重要？',
      tag: '高频',
      a: '每次 refresh 产生一个小段，段太多会拖慢查询、浪费文件句柄；merge 把多个小段合并成大段，并真正删除被标记的文档。代价是 IO 与 CPU，所以要在低峰期或限速。',
      follow: [
        { q: '删除文档什么时候真正消失？', a: 'merge 时；之前只是 .del 标记，仍占空间。' },
        { q: '怎么减少段？', a: '调大 refresh_interval、批量写入、force merge（只读索引）。' },
      ],
    },
    {
      q: 'ES 集群怎么防脑裂？',
      tag: '高频',
      a: 'master 选举需要多数派（discovery 配置），7.x 起自动管理 voting configuration；网络分区时少数派无法选出 master，避免双主。再配合副本与分片分配策略保证可用性。',
      follow: [
        { q: 'master 节点要几个？', a: '至少 3 个专用 master-eligible 节点，避免 2 个时脑裂。' },
      ],
    },
  ],
  code: {
    label: '写入与查询调优',
    src: `# 写入
PUT /orders/_settings
{ "index": { "refresh_interval": "30s", "number_of_replicas": 1 } }

# bulk 批量（每批 5-15MB）
POST _bulk
{ "index": { "_index": "orders", "_id": "1" } }
{ "orderNo": "A1", "amount": 100 }

# 深分页
GET /orders/_search
{ "size": 20, "sort": [{"createdAt":"desc"},{"orderNo":"desc"}], "search_after": [1730000000000, "A10086"] }

# 向量检索（kNN）
GET /docs/_search
{ "knn": { "field": "embedding", "query_vector": [...], "k": 10, "num_candidates": 100 } }`,
  },
  traps: [
    '说「写完立刻能搜到」，忽略 refresh。',
    '删除文档以为立刻释放空间，忽略 merge。',
    '深分页只会 from+size，不知道 search_after。',
  ],
  links: [
    { t: 'ES · Near real-time search', y: '8.x', url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/near-real-time.html' },
    { t: 'ES · kNN search', y: '8.x', url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/knn-search.html' },
  ],
  quiz: [
    {
      q: 'refresh 的作用是？',
      options: ['落盘', '让新写入的文档可被搜索', '合并段', '删除文档'],
      answer: 1,
      why: 'refresh 生成新 segment 并进入文件系统缓存，才可搜索。',
    },
    {
      q: '删除的文档什么时候真正清除？',
      options: ['立即', 'refresh 时', 'merge 时', '重启时'],
      answer: 2,
      why: '删除只是标记，merge 合并段时才物理清理。',
    },
    {
      q: '避免脑裂的关键是？',
      options: ['副本数', 'master 选举多数派', 'refresh 间隔', '分片数'],
      answer: 1,
      why: '只有拿到多数派票才能成为 master。',
    },
  ],
};

export const I4 = {
  id: 'arch-design',
  track: 'I',
  num: 'I4',
  title: '架构设计',
  kicker: 'DDD · 拆分 · 中台 · 多活',
  sub: '架构题考的是「边界」与「代价」',
  scene: 'archdesign',
  altScenes: [{ id: 'ddd', label: 'DDD' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '架构设计题不考画图，考<em>边界怎么划、代价是什么、以后怎么演进</em>。DDD 给边界、微服务给独立部署、中台给复用、多活给可用性——每一个都要能说出「换来了什么、失去了什么」。',
  numbers: [
    { v: 'BC', l: '限界上下文' },
    { v: '3', l: '拆分维度：业务/数据/团队' },
    { v: '单元化', l: '多活的落地方式' },
    { v: '演进', l: '绞杀者模式' },
  ],
  mechanism: [
    'DDD：限界上下文划边界，聚合根保证一致性，领域事件解耦，防腐层隔离外部模型。',
    '微服务拆分：按业务能力（不是技术分层）、按数据所有权、按团队边界（康威定律）；拆完要能独立部署与回滚。',
    '中台：把可复用能力沉淀（用户/商品/交易），代价是耦合与响应速度；不是所有公司都需要。',
    '多活：单元化（按用户/地域分单元）+ 数据同步 + 流量调度；难点是一致性与切换时的数据回追。',
    '演进式架构：绞杀者模式（新老并行、逐步替换）、分支抽象（在抽象层后切换新旧实现）、特性开关。',
    '技术选型：先看约束（团队/成本/一致性/规模），再看组件；没有银弹，只有取舍。',
    '架构评审：目标、约束、方案对比、风险与回滚、监控与容量。',
    '架构评审先讲约束：团队规模、预算、合规、存量系统；脱离约束的「最佳实践」都是空谈。',
    '拆分前先量化：模块间调用次数、发布耦合度、故障影响面；拆完要能独立部署、独立扩容、独立回滚。',
    '演进路线写清「先做什么、后做什么、什么条件下回滚」，大爆炸式重写几乎必败。',
  ],
  qa: [
    {
      q: '怎么拆分微服务？',
      tag: '必答',
      a: '按业务能力拆（订单/库存/支付），不是按 controller/service/dao 拆；每个服务拥有自己的数据，跨服务用 API/事件；边界参考 DDD 限界上下文与团队结构。拆完要能独立部署、独立扩容、独立回滚。',
      follow: [
        { q: '拆太细有什么问题？', a: '分布式事务、链路变长、运维成本上升；宁可按需合并。' },
        { q: '怎么保证数据一致？', a: '优先最终一致（事件/补偿/对账），强一致只放在单个聚合内。' },
      ],
    },
    {
      q: 'DDD 怎么落地？',
      tag: '高频',
      a: '先事件风暴梳理领域与边界，再划分限界上下文；每个上下文内建聚合根与领域事件，对外用防腐层适配；最后映射到服务与表。不要为了 DDD 而 DDD，简单 CRUD 不需要。',
      follow: [
        { q: '聚合根的作用？', a: '保证聚合内一致性，外部只能通过聚合根访问。' },
        { q: '领域事件怎么用？', a: '聚合内状态变更后发事件，其他上下文订阅，解耦且可最终一致。' },
      ],
    },
    {
      q: '中台值不值得做？',
      tag: '高频',
      a: '业务足够多、能力重复度高时才值得；否则会变成「大泥球」。判断标准：复用频次、变更频率、团队规模。落地要按领域建能力中心，配 API 网关与 SLA，而不是把老系统包一层。',
      follow: [
        { q: '中台的代价？', a: '耦合、响应变慢、组织协调成本；业务变化快时反而拖累。' },
      ],
    },
  ],
  code: {
    label: '限界上下文与聚合（示意）',
    src: `// 订单上下文
@AggregateRoot
class Order {
    OrderId id;
    List<OrderItem> items;
    OrderStatus status;

    void pay(PaymentId pid) {
        if (status != CREATED) throw new IllegalStateException();
        status = PAID;
        registerEvent(new OrderPaid(id, pid));   // 领域事件
    }
}

// 库存上下文通过事件订阅，而不是直接调订单库
@EventListener
void on(OrderPaid e) { stockService.deduct(e.orderId()); }

// 防腐层：外部支付模型不污染领域
interface PaymentGateway { PayResult pay(Money amount); }`,
  },
  traps: [
    '按技术分层拆服务（controller 服务、dao 服务）。',
    '认为 DDD 一定要上微服务/中台。',
    '多活只讲「部署两套」，讲不出数据同步与冲突。',
  ],
  links: [
    { t: 'Martin Fowler · Bounded Context', y: '2014', url: 'https://martinfowler.com/bliki/BoundedContext.html' },
    { t: 'Martin Fowler · StranglerFigApplication', y: '2004', url: 'https://martinfowler.com/bliki/StranglerFigApplication.html' },
  ],
  quiz: [
    {
      q: '微服务拆分不应按？',
      options: ['业务能力', '数据所有权', '技术分层', '团队边界'],
      answer: 2,
      why: '按 controller/service/dao 拆会制造分布式单体。',
    },
    {
      q: '聚合根的主要职责是？',
      options: ['数据库表', '保证聚合内一致性', '做缓存', '限流'],
      answer: 1,
      why: '外部只能通过聚合根访问，保证边界内一致。',
    },
    {
      q: '绞杀者模式指的是？',
      options: ['一次性重写', '新老系统并行、逐步替换', '停机迁移', '双写'],
      answer: 1,
      why: '用新实现逐步包住老系统，最后替换。',
    },
  ],
};
