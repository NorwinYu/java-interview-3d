/** 轨道 C · 数据 · C4 数据库进阶 / C5 缓存架构 */

export const C4 = {
  id: 'db-adv',
  track: 'C',
  num: 'C4',
  title: '数据库进阶',
  kicker: '分库分表 · 主从 · 连接池',
  sub: '单表撑不住之后，问题从 SQL 变成路由与一致性',
  scene: 'dbadv',
  altScenes: [{ id: 'connpool', label: '连接池' }, { id: 'distid', label: '分布式 ID' }, { id: 'normalization', label: '范式' }, { id: 'partition', label: '分区表' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '分库分表不是「表大了就拆」，而是<em>写放大、连接数、跨库查询</em>三件事同时逼近上限后的选择。拆完之后，路由、跨库 join、跨分页、分布式事务、全局 ID 会一个接一个冒出来——面试问的就是你有没有想过这些代价。',
  numbers: [
    { v: '2000万', l: '单表经验上限' },
    { v: '16', l: '分片数常见起点' },
    { v: '2', l: '主从复制线程' },
    { v: '1/2', l: '连接池 = 核数×2~4' },
  ],
  mechanism: [
    '垂直拆分：按业务拆库、按冷热拆表；水平拆分：按分片键把同一张表拆到多个库/表。分片键选错，后面全是跨库查询。',
    '路由：分片键取模（均匀但扩容难）或一致性哈希 / 基因法（扩容只迁移部分数据）；跨分片查询要广播 + 内存聚合。',
    '跨库问题：join 拆成多次查询、分页要先查各分片再归并、排序要各分片 TopN 再合并、事务要分布式方案。',
    '全局 ID：雪花 / 号段 / Redis INCR，必须趋势递增，避免页分裂。',
    '主从复制：binlog dump 线程 → IO 线程写 relay log → SQL 线程回放；异步复制有延迟，半同步至少一个从库确认。',
    '主从延迟的坑：写完立刻读从库可能读不到（刚下单查不到订单），方案是「写后读主」或强制走主库。',
    '连接池：HikariCP 默认 10，经验值 <code>核数 × 2 + 磁盘数</code>；连接不是越多越好，超过 DB 处理能力只会排队。',
    '大表 DDL：MySQL 8.0 有 instant add column，但改索引/改类型仍可能锁表；用 gh-ost / pt-online-schema-change。',
  ],
  qa: [
    {
      q: '什么时候该分库分表？',
      tag: '必答',
      a: '先看三个信号：单表数据量到千万级、单库 QPS/连接数打满、单表写入成为瓶颈。优先做索引优化、归档冷数据、读写分离；还撑不住再水平拆分。拆之前必须定好分片键，否则跨库查询会把收益吃回去。',
      follow: [
        { q: '分片键怎么选？', a: '选查询必带、分布均匀、尽量不与其它维度冲突的字段，比如订单表的 user_id；用 order_id 查询要么建「订单号 → 用户」映射表，要么用基因法：把用户分片位直接编进 order_id，不用再查映射。' },
        { q: '跨分片分页怎么做？', a: '各分片取 offset+limit 条，内存归并排序后取目标页；深分页用「上一页最后一条的排序值」做游标。' },
      ],
    },
    {
      q: '主从延迟怎么解决？',
      tag: '高频',
      a: '先定位：<code>Seconds_Behind_Master</code>（8.0.22 起改名 Seconds_Behind_Source）、relay log 堆积、大事务、从库单线程回放（5.7 起支持并行复制）。业务侧：写后立刻读走主库、关键读强制主库、用缓存兜住；架构侧：半同步复制、提升从库配置、拆分大事务。',
      follow: [
        { q: '为什么会有延迟？', a: '主库并发写、从库单线程回放，加上网络与 relay log 落盘；大事务会把延迟放大到分钟级。' },
        { q: '读写分离后一致性问题？', a: '接受最终一致，用「写后读主」窗口 + 缓存双删；强一致场景别走从库。' },
      ],
    },
    {
      q: '连接池越大越好吗？',
      tag: '高频',
      a: '不是。数据库的连接是昂贵资源，连接数超过 CPU 处理能力后只会增加上下文切换和锁竞争。HikariCP 的经验公式是 <code>((核数 × 2) + 有效磁盘数)</code>，再配合压测微调；连接池要配 <code>connectionTimeout</code> 和 <code>maxLifetime</code>，避免拿到坏连接。',
      follow: [
        { q: '连接泄漏怎么发现？', a: '看池的 active/idle 指标和 <code>leakDetectionThreshold</code>；常见是忘记 close 或用完没归还。' },
        { q: '为什么连接池要小于线程池？', a: '线程池再大，最终都要抢 DB 连接；连接池应作为下游容量的闸门，倒逼上游限流。' },
      ],
    },
    {
      q: 'MySQL 的 JSON 类型怎么用？能建索引吗？',
      tag: '高频',
      a: 'JSON 列存二进制 JSON，支持 JSON_EXTRACT/->/->>、JSON_TABLE、函数索引；不能直接对 JSON 列建普通索引，可建生成列 + 索引，或 8.0 多值索引（CAST(... AS ... ARRAY)）。',
      follow: [
        { q: '-> 和 ->> 区别？', a: '-> 返回 JSON 值（带引号），->> 返回文本；查询/比较常用 ->>。' },
        { q: 'JSON 生成列索引？', a: 'STORED/VIRTUAL 生成列提取字段，再建普通索引；VIRTUAL 不占行存储。' },
        { q: 'JSON 适合什么场景？', a: '稀疏/多变字段、配置/日志；高频查询字段仍建议拆列。' },
      ],
    },
  ],
  code: {
    label: '分片路由与跨分片聚合（伪代码）',
    src: `// 分片键：user_id；order_id 查询走映射表
int shard = Math.floorMod(userId, 16);
DataSource ds = shardDataSources.get(shard);

// 跨分片分页：各分片取前 offset+limit，再归并
List<Order> merged = new ArrayList<>();
for (DataSource d : allShards) {
    merged.addAll(query(d, sql + " limit " + (offset + limit)));
}
merged.sort(comparing(Order::getCreatedAt).reversed());
return merged.subList(offset, Math.min(offset + limit, merged.size()));

// 全局 ID：号段模式
// update id_generator set max_id = max_id + step where biz = 'order';
// 本地缓存 [max_id - step, max_id]，用完再取`,
  },
  traps: [
    '上来就说「分库分表」，不问数据量、QPS 和现有优化空间。',
    '分片键选了自增 id，结果按用户查询全部要广播。',
    '忽略主从延迟，答不出「刚下单查不到」怎么解。',
  ],
  links: [
    { t: 'MySQL 8.0 · Replication', y: '8.0', url: 'https://dev.mysql.com/doc/refman/8.0/en/replication.html' },
    { t: 'HikariCP · About Pool Sizing', y: '5.x', url: 'https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing' },
  ],
  quiz: [
    {
      q: '分库分表后，跨分片分页最稳妥的做法是？',
      options: ['只查第一个分片', '各分片取 offset+limit 后内存归并', '禁止分页', '用 limit 0,10 直接查'],
      answer: 1,
      why: '每个分片都可能贡献目标页的数据，必须先各取足够多再归并排序。',
    },
    {
      q: '主从延迟最可能被什么放大？',
      options: ['小事务', '大事务与从库单线程回放', '索引太多', '连接池太小'],
      answer: 1,
      why: '大事务导致 relay log 长时间回放，从库单线程容易堆积。',
    },
    {
      q: '连接池大小的经验公式更接近？',
      options: ['越大越好', '核数 × 2 + 磁盘数', '等于线程池大小', '固定 100'],
      answer: 1,
      why: 'HikariCP 的经验值，超过数据库处理能力只会增加竞争。',
    },
  ],
};

export const C5 = {
  id: 'cache',
  track: 'C',
  num: 'C5',
  title: '缓存架构',
  kicker: '多级缓存 · 热点 · 一致性',
  sub: '缓存不是加一层 Redis，是设计一条「逐层变贵」的路径',
  scene: 'cache',
  altScenes: [{ id: 'breakdown', label: '缓存三兄弟' }, { id: 'consistency', label: '缓存一致性' }, { id: 'evictalgo', label: '淘汰算法' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '缓存的本质是<em>用空间换时间，用一致性换吞吐</em>。多级缓存的设计目标只有一个：让绝大多数请求停在最便宜的那一层。所以每加一层，都要回答「失效怎么同步、脏数据能忍多久」。',
  numbers: [
    { v: '5', l: '典型缓存层级' },
    { v: '~100ns', l: '本地缓存' },
    { v: '~1ms', l: 'Redis' },
    { v: '~10ms', l: 'MySQL' },
  ],
  mechanism: [
    '多级缓存：浏览器 → CDN → Nginx → 本地缓存（Caffeine）→ Redis → DB，逐层变慢变贵；命中率是核心指标。',
    '本地缓存：Caffeine 用 W-TinyLFU 淘汰，适合极热数据；多实例之间不一致，要靠消息广播或短 TTL 兜底。',
    '缓存模式：Cache-Aside（旁路，最常用）、Read-Through、Write-Through、Write-Behind；写穿牺牲写延迟换一致性，写回牺牲一致性换吞吐。',
    '一致性：先更新 DB 再删缓存；延迟双删兜底；binlog 订阅（Canal）做最终一致；强一致只能加锁或串行化。',
    '热点 key：本地缓存 + 分片（key 加后缀打散）+ 限流；发现靠采样统计或客户端埋点。',
    '大 key：拆分、压缩、异步删除（unlink）；大 key 会阻塞主线程、拖慢网络。',
    '缓存治理：容量评估（热数据量 × 平均大小）、命中率、淘汰率、TTL 分布、雪崩保护。',
    '本地缓存与 Redis 的失效顺序：先删 Redis 再广播本地失效，或反过来，都要接受一个短暂不一致窗口。',
  ],
  qa: [
    {
      q: '多级缓存怎么保证一致性？',
      tag: '必答',
      a: '没有强一致，只有「窗口足够小」。常见做法：更新 DB → 删 Redis → 发广播让各实例删本地缓存；本地缓存 TTL 设短（秒级）兜底；对一致性敏感的数据直接不走本地缓存。',
      follow: [
        { q: '为什么先删缓存再更新 DB 不行？', a: '并发读会在删除后、更新前把旧值重新加载进缓存，导致长期脏数据；先更新 DB 再删缓存窗口更小。' },
        { q: '延迟双删的时间怎么定？', a: '大于一次读请求的耗时（读 DB + 回填缓存），通常 500ms~1s；本质是概率优化，不是保证。' },
      ],
    },
    {
      q: '本地缓存和 Redis 怎么分工？',
      tag: '高频',
      a: '本地缓存放「极热、容忍短暂不一致」的数据，比如配置、类目、活动开关；Redis 放「跨实例共享、需要原子操作」的数据，比如库存、分布式锁、排行榜。本地缓存扛住 90% 的读，Redis 做共享层，DB 做真相。',
      follow: [
        { q: '本地缓存会 OOM 吗？', a: '会，必须设 maximumSize 和 TTL；Caffeine 默认不限制容量。' },
        { q: '多实例本地缓存怎么失效？', a: 'Redis pub/sub 或 MQ 广播「失效消息」，各实例清本地；消息丢了靠 TTL 兜底。' },
      ],
    },
    {
      q: '热点 key 怎么发现和处理？',
      tag: '实战',
      a: '发现：客户端埋点统计 key 访问频次、Redis 慢查询/监控、或采样分析。处理：本地缓存挡一层、key 加随机后缀打散到多个节点、读请求限流、必要时单独扩容。',
      follow: [
        { q: '打散后怎么聚合？', a: '读的时候按后缀依次读再合并；写的时候要写所有分片，适合读多写少。' },
        { q: '热点 key 和缓存击穿的区别？', a: '击穿是「一个 key 失效瞬间」，热点是「一个 key 长期高并发」；前者用互斥锁，后者要分片 + 本地缓存。' },
      ],
    },
  ],
  code: {
    label: 'Cache-Aside + 本地缓存失效广播',
    src: `public User getUser(long id) {
    String key = "user:" + id;

    // L1：本地缓存（纳秒级）
    User u = local.get(key);
    if (u != null) return u;

    // L2：Redis（毫秒级）
    u = redis.get(key);
    if (u != null) {
        local.put(key, u, 30, TimeUnit.SECONDS);   // 短 TTL 兜底
        return u;
    }

    // L3：DB（十毫秒级）
    u = db.selectById(id);
    if (u != null) {
        redis.setex(key, 300, u);
        local.put(key, u, 30, TimeUnit.SECONDS);
    }
    return u;
}

// 更新：先 DB，再删 Redis，再广播本地失效
db.update(u);
redis.del("user:" + u.getId());
mq.send(new CacheEvict("user:" + u.getId()));   // 各实例监听后 local.invalidate`,
  },
  traps: [
    '只讲 Redis 不讲本地缓存，多级缓存的题答不完整。',
    '把「先删缓存再更新 DB」当标准答案，说不出并发脏读窗口。',
    '忽略本地缓存的容量上限和实例间不一致。',
  ],
  links: [
    { t: 'Caffeine · Wiki', y: '3.x', url: 'https://github.com/ben-manes/caffeine/wiki' },
    { t: 'Redis · Client-side caching', y: '7.x', url: 'https://redis.io/docs/latest/develop/clients/client-side-caching/' },
  ],
  quiz: [
    {
      q: '多级缓存里，本地缓存最适合放？',
      options: ['库存扣减', '分布式锁', '极热且容忍短暂不一致的数据', '订单流水'],
      answer: 2,
      why: '本地缓存多实例不一致，只适合配置、类目、开关这类数据。',
    },
    {
      q: 'Cache-Aside 的标准写路径是？',
      options: ['先删缓存再写 DB', '先写 DB 再删缓存', '只写缓存', '只写 DB'],
      answer: 1,
      why: '先写 DB 再删缓存，脏窗口更小；再配合延迟双删或 binlog 兜底。',
    },
    {
      q: '热点 key 最有效的第一层处理是？',
      options: ['加 Redis 从库', '本地缓存挡读', '换更大的 key', '关闭缓存'],
      answer: 1,
      why: '本地缓存把绝大部分读挡在应用进程内，成本最低、见效最快。',
    },
  ],
};
