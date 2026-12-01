/** 轨道 I · 系统设计 / 计算机组成 / 跨语言 */

export const I1 = {
  id: 'arch',
  track: 'F',
  num: 'F4',
  title: '计算机组成与性能',
  kicker: 'CPU · 缓存 · 内存屏障',
  sub: '所有「性能问题」，最后都能落到缓存和内存',
  scene: 'arch',
  altScenes: [{ id: 'cacheline', label: '缓存行' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '硬件题考的是<em>层次结构</em>：寄存器 → L1 → L2 → L3 → 内存 → 磁盘，每往下一层慢一个量级。CPU 为了填满流水线会乱序执行、预取、分支预测；而多核之间靠缓存一致性协议同步——这就是 JMM 和内存屏障的物理来源。',
  numbers: [
    { v: '~1ns', l: 'L1 命中' },
    { v: '~100ns', l: '内存访问' },
    { v: '64B', l: '缓存行' },
    { v: '~10⁵', l: '磁盘 vs 内存倍数' },
  ],
  mechanism: [
    '存储层次：寄存器 / L1 / L2 / L3 / 主存 / SSD / HDD，容量越大越慢；程序局部性决定命中率。',
    '缓存行 64B：一次读一整行；两个变量落在同一行会被多核互相失效（伪共享），用填充或 @Contended 隔离。',
    'MESI：Modified/Exclusive/Shared/Invalid，写操作要拿独占权；这是「可见性」问题的硬件根源。',
    '乱序执行与内存屏障：CPU 和编译器都会重排；StoreLoad 屏障（mfence）保证写对其他核可见。',
    '流水线与分支预测：分支预测失败要清空流水线（十几拍），所以排过序的数据分支更可预测、处理更快。',
    'NUMA：多路 CPU 访问本地内存快、远端慢；大内存服务要绑核/本地分配。',
    '性能工具：perf stat 看 IPC/cache-miss，perf record + 火焰图看热点，vmstat/iostat 看系统瓶颈。',
  ],
  qa: [
    {
      q: '什么是伪共享？怎么解决？',
      tag: '必答',
      a: '两个线程分别写两个变量，如果它们落在同一条 64B 缓存行，任一方的写都会让另一方的缓存行失效，导致缓存行在核间来回同步。解决：把变量填充到不同缓存行，或用 @Contended（需开启参数）。',
      follow: [
        { q: 'JDK 里哪里用了？', a: 'LongAdder 的 Cell、Thread 的字段、Disruptor 的 Sequence。' },
      ],
    },
    {
      q: '内存屏障为什么需要？',
      tag: '必答',
      a: '编译器和 CPU 会重排指令、写缓冲会延迟刷出，多核看到的内存顺序可能不一致。内存屏障（LoadLoad/StoreStore/LoadStore/StoreLoad）限制重排并强制刷写，保证可见性与有序性。',
      follow: [
        { q: 'volatile 用了哪些屏障？', a: '写前 StoreStore、写后 StoreLoad；读后 LoadLoad 和 LoadStore（HotSpot 实现）。' },
      ],
    },
    {
      q: '为什么数组遍历比链表快？',
      tag: '高频',
      a: '数组连续内存，缓存行一次加载多个元素，预取器友好；链表节点分散，每次都要 cache miss，还可能有指针追逐。数据量越大差距越明显。',
      follow: [
        { q: '什么情况链表更优？', a: '频繁中间插入删除、且不需要随机访问；或节点很大、拷贝成本高。' },
      ],
    },
  ],
  code: {
    label: '一次 cache miss 的代价（量级）',
    src: `L1 cache hit        ~ 1 ns       (4 cycles)
L2 cache hit        ~ 4 ns       (12 cycles)
L3 cache hit        ~ 15 ns      (40 cycles)
Main memory         ~ 100 ns     (300+ cycles)
SSD random read     ~ 100 us
HDD seek            ~ 10 ms

// 例：遍历 1000 万个 int
// 数组：连续访问，几乎全是 L1/L2 命中
// 链表：每个节点一次 cache miss，慢 5~10 倍

// 查看 cache miss
perf stat -e cache-misses,cache-references ./app
perf record -g ./app && perf report`,
  },
  traps: [
    '把「多线程可见性」只归因于 JMM，说不出 MESI 与写缓冲。',
    '认为 CPU 一定按代码顺序执行，忽略乱序与分支预测。',
    '说「链表插入 O(1) 所以更快」，忽略缓存局部性。',
  ],
  links: [
    { t: 'What Every Programmer Should Know About Memory', y: '2007', url: 'https://people.freebsd.org/~lstewart/articles/cpumemory.pdf' },
    { t: 'perf wiki', y: '2024', url: 'https://perf.wiki.kernel.org/' },
  ],
  quiz: [
    {
      q: '缓存行大小通常是？',
      options: ['16B', '32B', '64B', '128B'],
      answer: 2,
      why: '主流 x86/ARM 都是 64 字节。',
    },
    {
      q: '伪共享的解决方式是？',
      options: ['加锁', '填充到不同缓存行', '用 volatile', '减少线程'],
      answer: 1,
      why: '让热点变量独占缓存行，避免互相失效。',
    },
    {
      q: '数组比链表快的主要原因是？',
      options: ['数组更小', '缓存局部性好', '数组支持泛型', '链表不能随机访问'],
      answer: 1,
      why: '连续内存 + 预取，缓存命中率高。',
    },
  ],
};

export const J1 = {
  id: 'sysdesign',
  track: 'I',
  num: 'I1',
  title: '系统设计方法论',
  kicker: '4S · 容量估算 · 瓶颈',
  sub: '系统设计不是堆组件，是「按约束做取舍」',
  scene: 'sysdesign',
  altScenes: [{ id: 'capacity', label: '容量估算' }],
  status: 'ready',
  freq: '必考',
  intuition:
    '系统设计题的评分点是<em>结构化</em>：先澄清需求与规模，再估算容量，然后画读写路径、找瓶颈、给扩展方案、最后讲故障与降级。上来就画 Kafka 和 Redis 的，基本挂。',
  numbers: [
    { v: '4S', l: 'Scenario / Storage / Service / Scale' },
    { v: 'QPS', l: '峰值 = 均值 × 2~5' },
    { v: '80/20', l: '缓存命中目标' },
    { v: '3', l: '副本是常见起点' },
  ],
  mechanism: [
    '澄清需求：功能边界、用户量、读写比例、一致性要求、延迟目标、预算。',
    '容量估算：DAU → 日请求 → 峰值 QPS；存储 = 条数 × 单条大小 × 副本数 × 保留天数。',
    '4S：Scenario（场景）、Storage（存储选型）、Service（服务拆分）、Scale（扩展）。',
    '读写路径：先画「一次请求经过哪些组件」，再标每层的容量与延迟。',
    '找瓶颈：单点、热点、大表、慢查询、同步调用链、无界队列。',
    '扩展手段：缓存、读写分离、分库分表、异步化、水平扩容、CDN、多级缓存。',
    '故障与降级：超时、重试、熔断、限流、降级开关、数据对账。',
    '先给数字再画图：DAU、峰值 QPS、单条大小、保留天数，四个数就能推出机器数与存储；没有数字的方案没法评审。',
    '每层给延迟预算：网关 5ms、服务 20ms、缓存 2ms、DB 20ms，加起来必须小于 SLA；超了先砍同步调用再加缓存。',
    '扩展顺序：缓存 → 读写分离 → 分库分表 → 异步化 → 多活，越往后一致性成本越高；能用索引和缓存解决就别急着分片。',
  ],
  qa: [
    {
      q: '系统设计怎么开头？',
      tag: '必答',
      a: '先花 2-3 分钟澄清：核心功能是什么、多少用户、读写比例、能接受多大延迟与不一致。然后给一个量级估算（QPS/存储），再画高层架构。不要一上来就进细节。',
      follow: [
        { q: '估算错了怎么办？', a: '说清假设，量级对就行；面试官更看重推导过程而不是精确数字。' },
      ],
    },
    {
      q: '怎么找系统的瓶颈？',
      tag: '必答',
      a: '沿读写路径逐层看：入口带宽、网关 QPS、服务线程池、缓存命中率、DB 连接数与慢查询、MQ 堆积。每一层都有容量上限，最先到顶的就是瓶颈。',
      follow: [
        { q: '怎么验证？', a: '压测 + 监控：逐步加压看 RT 拐点，结合 CPU/连接数/队列长度定位。' },
      ],
    },
  ],
  code: {
    label: '容量估算模板',
    src: `// 假设：DAU 1000 万，人均 20 次读 / 2 次写
日读请求 = 1e7 * 20 = 2e8
日写请求 = 1e7 * 2  = 2e7
峰值 QPS ≈ 日请求 / 86400 * 3
  读 ≈ 2e8 / 86400 * 3 ≈ 7000
  写 ≈ 2e7 / 86400 * 3 ≈ 700

// 存储：每条 1KB，保留 3 年，3 副本
2e7 * 1KB * 365 * 3 * 3 ≈ 65 TB

// 缓存：热点 20% 数据
65TB * 0.2 ≈ 13TB → 分片 Redis

// 带宽：峰值读 * 平均响应大小
7000 * 10KB ≈ 70 MB/s`,
  },
  traps: [
    '不澄清需求直接画架构。',
    '估算只有数字没有推导。',
    '只讲正常路径，不讲故障与降级。',
  ],
  links: [
    { t: 'System Design Primer', y: 'GitHub', url: 'https://github.com/donnemartin/system-design-primer' },
    { t: 'ByteByteGo · System Design 101', y: '2024', url: 'https://github.com/ByteByteGoHq/system-design-101' },
  ],
  quiz: [
    {
      q: '系统设计的第一步应该是？',
      options: ['画架构图', '澄清需求与规模', '选数据库', '写代码'],
      answer: 1,
      why: '需求和规模决定后面所有选型。',
    },
    {
      q: '峰值 QPS 通常是均值的？',
      options: ['1 倍', '2~5 倍', '10 倍以上', '不确定'],
      answer: 1,
      why: '按业务波动留 2~5 倍余量，再乘以安全系数。',
    },
    {
      q: '找瓶颈的正确方式是？',
      options: ['猜', '沿读写路径逐层看容量', '只压测 DB', '看代码行数'],
      answer: 1,
      why: '每层都有上限，最先到顶的那层就是瓶颈。',
    },
  ],
};

export const J2 = {
  id: 'syscase',
  track: 'I',
  num: 'I2',
  title: '大规模系统案例',
  kicker: 'Feed · IM · 搜索 · 打车',
  sub: '每个案例，都有一对核心矛盾',
  scene: 'syscase',
  altScenes: [{ id: 'seckill', label: '秒杀' }, { id: 'feed', label: 'Feed' }, { id: 'im', label: 'IM' }, { id: 'capacityplan', label: '容量与演练' }, { id: 'inventory', label: '库存一致性' }, { id: 'seckillstock', label: '秒杀扣减' }, { id: 'imstate', label: '消息状态' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '案例题不要背架构图，要抓住<em>那对矛盾</em>：Feed 是「写扩散 vs 读扩散」，IM 是「实时 vs 有序/离线」，搜索是「召回 vs 排序」，打车是「实时位置 vs 匹配效率」。抓住矛盾，方案自然长出来。',
  numbers: [
    { v: '推/拉', l: 'Feed 两种扩散' },
    { v: 'seq', l: 'IM 会话序号' },
    { v: '召回→排序', l: '搜索两阶段' },
    { v: 'GeoHash', l: '附近的人' },
  ],
  mechanism: [
    'Feed：推模式写扩散（读快写慢）、拉模式读扩散（写快读慢）、推拉结合（大 V 拉、普通推）。',
    'IM：长连接 + 会话内 seq 保证有序；离线消息存收件箱；多端按已读位点同步。',
    '搜索：写入建倒排；查询两阶段——召回（倒排/向量）→ 排序（粗排/精排）；深分页用 search_after。',
    '打车：司机位置高频上报（GeoHash/网格索引）→ 附近司机召回 → 派单（距离/评分/供需）→ 状态机。',
    '订单：状态机 + 幂等 + 超时取消（延迟队列）+ 对账。',
    '评论/点赞：计数用 Redis，落库异步；热点内容本地缓存。',
    '通知：模板 + 渠道（推送/短信/站内信）+ 去重与频控。',
    '场景题先写状态机：订单/支付/履约各有状态与合法迁移，异常路径（超时、重复、逆向）比正常路径更常被追问。',
    '容量按峰值算并留 30–50% 余量；秒杀类要单独估算瞬时流量，不能拿日均 QPS 设计。',
    '一致性先定「允许多久不一致」：能接受分钟级就用对账 + 补偿，不能接受才上分布式事务。',
  ],
  qa: [
    {
      q: '设计一个微博 Feed。',
      tag: '必答',
      a: '发博：写微博表 + 推给粉丝收件箱（普通用户推、大 V 拉）。读：读自己收件箱 + 拉大 V 的最近微博，合并排序。收件箱只存 ID，读时回表；删除用逻辑删除过滤。',
      follow: [
        { q: '粉丝几千万怎么推？', a: '大 V 走拉模式，粉丝读时实时合并；或只推活跃粉丝。' },
        { q: '怎么保证不重复？', a: '收件箱按 (userId, postId) 唯一，或读时去重。' },
      ],
    },
    {
      q: '设计一个打车系统。',
      tag: '高频',
      a: '司机端每 3-5 秒上报位置 → 写 Redis Geo / 网格索引；乘客叫车 → 按网格召回附近司机 → 派单（距离 + 评分 + 供需）→ 订单状态机（待接单/已接单/行程中/完成/取消）。',
      follow: [
        { q: '位置数据怎么存？', a: 'Redis GEO（GEOADD/GEOSEARCH）或自建网格索引；自建 GeoHash 前缀方案要连相邻格子一起查，防边界漏司机；只保留最新位置，历史轨迹落时序库。' },
        { q: '派单怎么防重复？', a: '订单状态机 + 分布式锁 + 司机接单幂等。' },
      ],
    },
    {
      q: '设计一个搜索系统。',
      tag: '高频',
      a: '写入：MySQL → Canal/binlog → ES 建倒排。查询：召回（倒排 + 向量）→ 粗排（规则/轻模型）→ 精排（模型）→ 重排（多样性）。深分页用 search_after，热词做缓存。',
      follow: [
        { q: 'ES 和 MySQL 怎么同步？', a: 'Canal 订阅 binlog 异步写 ES，配合全量重建与对账。' },
      ],
    },
    {
      q: '对账差异怎么分类和处理？',
      tag: '必答',
      a: '长款（渠道有本地无）、短款（本地有渠道无）、状态不一致（金额同状态不同）、时间差（跨日/时区）。长款挂账查来源，短款补推/冲正，状态以渠道为准修正；差异进差错池，修复幂等可回滚。',
      follow: [
        { q: '为什么不能直接比金额？', a: '有手续费、汇率、部分退款、跨日，必须按订单/流水归一化后比。' },
        { q: '千万级怎么比？', a: '两边按主键有序读，流式 + 缓冲窗口，内存不随量增长。' },
        { q: '差异自动修复安全吗？', a: '幂等 + 可回滚 + 审计；资金类高风险差异人工复核。' },
      ],
    },
    {
      q: '清结算和分账怎么设计？',
      tag: '高频',
      a: '清分算「谁该给谁多少」（手续费、汇率、分账比例），结算实际打款；按时间窗口生成结算单，幂等、可对账、可回滚；分账记录每个接收方和金额，支持退款/拒付冲回。',
      follow: [
        { q: '和支付的区别？', a: '支付是用户付款；清结算是商户/渠道/平台之间分账打款。' },
        { q: '结算单怎么防重复打款？', a: '结算单唯一键 + 状态机 + 打款幂等，对账兜底。' },
        { q: '跨境要注意什么？', a: '币种/汇率/舍入、税务、合规、到账时间。' },
      ],
    },
    {
      q: 'IAP（应用内购买）怎么对账？',
      tag: '进阶',
      a: '资金先到 Apple/Google，平台再结算；服务端验票/验单，记录交易 ID、商品、金额、币种；回调 + 主动查询 + 平台账单对账；退款/拒付要同步扣回。难点是票据验证、跨区定价、平台延迟。',
      follow: [
        { q: '和普通支付区别？', a: '渠道是平台，结算周期长，验单/票据是关键。' },
        { q: '票据怎么验？', a: '服务端调平台验证接口，校验签名/环境/商品/金额，防伪造。' },
        { q: '掉单怎么办？', a: '客户端补单 + 服务端主动查询 + 平台账单对账。' },
      ],
    },
    {
      q: '支付系统怎么压测？',
      tag: '高频',
      a: '按峰值 QPS 压核心链路（下单/支付/查询/回调），Mock 渠道避免真扣款；看 P99、错误率、DB 连接数、下游 RT，压到拐点找瓶颈；用影子流量校准生产差异。',
      follow: [
        { q: '怎么避免真扣款？', a: 'Mock 渠道/沙箱 + 独立环境；影子流量打标。' },
        { q: '压测看哪些指标？', a: 'P99、错误率、连接池、GC、下游超时、队列堆积。' },
        { q: '生产能直接压吗？', a: '谨慎，影子流量/小比例；资金链路要审批和回滚预案。' },
      ],
    },
  ],
  code: {
    label: 'Feed 收件箱（推拉结合）伪代码',
    src: `// 发博：普通用户推给粉丝，大 V 只写发件箱
void publish(Post p) {
    postMapper.insert(p);
    if (user.isBigV(p.authorId)) return;          // 大 V 走拉
    for (long fan : followerService.fans(p.authorId)) {
        inboxMapper.insert(fan, p.id, p.createdAt); // 收件箱只存 ID
    }
}

// 读：自己收件箱 + 大 V 发件箱，合并排序
List<Post> timeline(long uid, long cursor) {
    List<Long> ids = inboxMapper.page(uid, cursor, 50);
    for (long bigV : followService.bigVOf(uid)) {
        ids.addAll(postMapper.recent(bigV, 20));
    }
    return postMapper.loadAndSort(ids);            // 回表 + 去重 + 排序
}`,
  },
  traps: [
    'Feed 只讲推模式，粉丝多时写放大答不出来。',
    'IM 只讲 WebSocket，不讲 seq 与离线。',
    '搜索只讲 ES，不讲召回/排序两阶段。',
  ],
  links: [
    { t: 'System Design Primer · 案例', y: 'GitHub', url: 'https://github.com/donnemartin/system-design-primer#system-design-topics-start-here' },
    { t: 'Redis · Geospatial', y: '7.x', url: 'https://redis.io/docs/latest/develop/data-types/geospatial/' },
  ],
  quiz: [
    {
      q: '大 V 发博更适合？',
      options: ['推给所有粉丝', '拉模式读时合并', '不推送', '只推给活跃粉丝'],
      answer: 1,
      why: '粉丝太多，写扩散成本高，读时拉取更划算。',
    },
    {
      q: '打车系统里司机位置最适合存？',
      options: ['MySQL 行', 'Redis GEO', 'Kafka', '本地缓存'],
      answer: 1,
      why: '高频更新 + 附近查询，Redis GEO 天然合适。',
    },
    {
      q: '搜索的两阶段是？',
      options: ['写入 / 读取', '召回 / 排序', '缓存 / 落库', '分片 / 副本'],
      answer: 1,
      why: '先召回候选集，再精排。',
    },
  ],
};
