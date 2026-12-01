import { build, N, E } from '../core/diagram.js';

/* ---------------- C1 B+ 树与回表 ---------------- */
const btree = {
  title: '一次回表 = 多一次 B+ 树下降',
  nodes: [
    N('idxRoot', '二级索引根', -3.9, 2.3, 'idx_age', { w: 2.0, h: 0.8 }),
    N('idxLeaf', 'age=30 叶子', -3.9, 0.9, '[age=30 | id=1001]', { w: 2.4, h: 0.8 }),
    N('pkRoot', '聚簇索引根', 1.4, 2.3, 'PRIMARY', { w: 2.0, h: 0.8 }),
    N('pkLeaf', 'id=1001 叶子', 1.4, 0.9, '[整行数据]', { w: 2.2, h: 0.8 }),
    N('cover', '覆盖索引', 4.6, 1.6, 'name / city 也在索引里', { w: 1.9, h: 0.9 }),
  ],
  edges: [
    E('idxRoot', 'idxLeaf', { label: '下降' }),
    E('idxLeaf', 'pkRoot', { label: '回表', color: 'red', bow: 0.35 }),
    E('pkRoot', 'pkLeaf', { label: '再下降' }),
    E('idxLeaf', 'cover', { label: '免回表', color: 'green', dashed: true }),
  ],
  steps: [
    { title: '先走二级索引', text: 'WHERE age = 30，优化器选择 idx_age，从根节点下降到叶子。', focus: ['idxRoot', 'idxLeaf'] },
    { title: '叶子只有索引列 + 主键', text: '二级索引叶子存的是 [age, id]，拿不到 name、city。', focus: ['idxLeaf'], states: { idxLeaf: { fill: 'yellow' } } },
    { title: '回表：再走一次聚簇索引', text: '用 id=1001 回到主键索引再下降一次，取出整行——这就是回表的成本。', focus: ['idxLeaf', 'pkRoot', 'pkLeaf'], states: { pkRoot: { fill: 'red', textColor: '#fff' } } },
    { title: '覆盖索引可以免回表', text: '把要查的列都放进索引 (age, name, city)，Extra 显示 Using index，不需要第二次下降。', focus: ['cover'], states: { cover: { fill: 'green', textColor: '#fff' } } },
  ],
};

/* ---------------- C3 Redis 渐进式 rehash ---------------- */
const redis = {
  title: '渐进式 rehash：两张表并存，一次搬一个桶',
  legend: [
    { color: '#2f5b8f', dot: true, label: '旧表 ht[0]', ids: ['ht0', 'b0', 'b1', 'b2'] },
    { color: '#3d7a52', dot: true, label: '新表 ht[1]', ids: ['ht1', 'c0', 'c1', 'c2', 'c3'] },
    { color: '#f0cf68', dot: true, label: '迁移进度', ids: ['p'] },
  ],
  nodes: [
    N('ht0', 'ht[0]', -3.2, 2.2, '旧表 · 4 个桶', { w: 2.6, h: 0.8 }),
    N('ht1', 'ht[1]', 2.4, 2.2, '新表 · 8 个桶', { w: 2.8, h: 0.8 }),
    N('p', 'rehashidx = 2', -3.2, 0.0, '当前迁移进度', { w: 2.2, h: 0.7, fill: 'yellow' }),
    N('b0', '0', -4.4, 1.1, '', { w: 0.7, h: 0.55, kind: 'box' }),
    N('b1', '1', -3.2, 1.1, '', { w: 0.7, h: 0.55, kind: 'box' }),
    N('b2', '2', -2.0, 1.1, '迁移中', { w: 0.7, h: 0.55, kind: 'box' }),
    N('c0', '0', 1.2, 1.1, '', { w: 0.7, h: 0.55, kind: 'box' }),
    N('c1', '1', 2.1, 1.1, '', { w: 0.7, h: 0.55, kind: 'box' }),
    N('c2', '2', 3.0, 1.1, '', { w: 0.7, h: 0.55, kind: 'box' }),
    N('c3', '+', 3.9, 1.1, '', { w: 0.7, h: 0.55, kind: 'box' }),
  ],
  edges: [
    E('b0', 'c0', { dashed: true, color: 'green' }),
    E('b1', 'c1', { dashed: true, color: 'green' }),
    E('b2', 'c2', { dashed: true, color: 'red', label: '正在搬' }),
  ],
  steps: [
    { title: '扩容：先分配 ht[1]', text: '新表大小是第一个 ≥ used×2 的 2 的幂；此时两张表同时存在，查询要两张都看。', focus: ['ht0', 'ht1'] },
    { title: 'rehashidx 记录进度', text: '从一个桶一个桶地搬，每次增删改查顺手迁移一个桶，避免一次性卡住主线程。', focus: ['p', 'b0'] },
    { title: '查询：先 0 后 1', text: '读 key 时先查 ht[0]，没找到再查 ht[1]；写操作只写 ht[1]，保证不会重复。', focus: ['ht0', 'b1', 'c1'] },
    { title: '搬完释放旧表', text: '所有桶迁移完成后 ht[0] 释放，ht[1] 变成新的 ht[0]，rehashidx 置 -1。', focus: ['ht1'], states: { ht0: { fill: 'gray', sub: '已释放' }, ht1: { fill: 'green', textColor: '#fff' } } },
    { title: '触发条件', text: '负载因子 ≥1（或 <0.1 收缩）触发；大 key 与高写入时迁移会持续很久。', focus: ['ht0'] },
    { title: '代价', text: '迁移期间内存接近翻倍、CPU 多一份开销；百万级大 hash 要提前拆分。', focus: ['ht1'] },
  ],
};

/* ---------------- C4 分库分表 ---------------- */
const dbadv = {
  title: '分片路由与跨分片聚合',
  nodes: [
    N('app', '应用', -4.9, 1.3, 'order 服务', { w: 1.5, h: 0.8 }),
    N('router', '分片路由', -2.6, 1.3, 'user_id % 4', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('s0', '分片 0', -0.2, 2.2, 'user 0/4/8', { w: 1.5, h: 0.7, kind: 'cyl' }),
    N('s1', '分片 1', 1.8, 2.2, '', { w: 1.5, h: 0.7, kind: 'cyl' }),
    N('s2', '分片 2', -0.2, 0.5, '', { w: 1.5, h: 0.7, kind: 'cyl' }),
    N('s3', '分片 3', 1.8, 0.5, '', { w: 1.5, h: 0.7, kind: 'cyl' }),
    N('agg', '结果归并', 4.4, 1.3, '排序 / 分页 / 聚合', { w: 2.0, h: 0.9 }),
  ],
  edges: [
    E('app', 'router'), E('router', 's0'), E('router', 's1'), E('router', 's2'), E('router', 's3'),
    E('s0', 'agg', { dashed: true, color: 'green' }), E('s1', 'agg', { dashed: true, color: 'green' }),
    E('s2', 'agg', { dashed: true, color: 'green' }), E('s3', 'agg', { dashed: true, color: 'green' }),
  ],
  steps: [
    { title: '按分片键路由', text: 'user_id % 4 决定去哪个库；分片键选得好，90% 查询只打一个分片。', focus: ['app', 'router'], states: { router: { fill: 'yellow' } } },
    { title: '单分片查询', text: '带 user_id 的查询直接命中一个分片，和单库没有区别。', focus: ['router', 's1'], states: { s1: { fill: 'green', textColor: '#fff' } } },
    { title: '跨分片：广播 + 归并', text: '不带分片键的查询要广播到所有分片，再按排序字段归并、重新分页；深分页代价大。', focus: ['s0', 's1', 's2', 's3', 'agg'] },
    { title: '代价：分布式事务与全局 ID', text: '跨库写入要分布式事务，主键要全局唯一且趋势递增（雪花/号段）。', focus: ['agg'], states: { agg: { fill: 'red', textColor: '#fff' } } },
    { title: '扩容与再平衡', text: '取模扩容要整体重分布，用一致性哈希或成倍扩容+双写迁移；迁移期间双读比对。', focus: ['router', 'agg'] },
    { title: '运维', text: '分片数一次规划够、路由表集中管理、监控各分片热点与延迟；跨片 join 尽量消灭。', focus: ['agg'] },
  ],
};

/* ---------------- C5 多级缓存 ---------------- */
const cache = {
  title: '多级缓存：让请求停在最便宜的一层',
  legend: [
    { color: '#2f5b8f', dot: true, label: '边缘', ids: ['browser', 'cdn', 'nginx'] },
    { color: '#f0cf68', dot: true, label: '应用 / 共享缓存', ids: ['local', 'redis'] },
    { color: '#3d7a52', dot: true, label: '回源 / 失效', ids: ['db', 'evict'] },
  ],
  nodes: [
    N('browser', '浏览器', -5.2, 1.6, 'Cache-Control', { w: 1.5, h: 0.8 }),
    N('cdn', 'CDN', -3.4, 1.6, '静态资源', { w: 1.3, h: 0.8 }),
    N('nginx', 'Nginx', -1.9, 1.6, 'proxy_cache', { w: 1.3, h: 0.8 }),
    N('local', 'Caffeine', 0.0, 1.6, '本地 · 纳秒级', { w: 1.7, h: 0.9 }),
    N('redis', 'Redis', 2.2, 1.6, '共享 · 毫秒级', { w: 1.6, h: 0.9 }),
    N('db', 'MySQL', 4.4, 1.6, '真相 · 十毫秒级', { w: 1.6, h: 0.9 }),
    N('evict', '失效广播', 0.0, -0.3, 'MQ / pub-sub 清除各实例本地缓存', { w: 3.2, h: 0.8 }),
  ],
  edges: [
    E('browser', 'cdn'), E('cdn', 'nginx'), E('nginx', 'local'),
    E('local', 'redis', { label: 'miss' }), E('redis', 'db', { label: 'miss' }),
    E('db', 'redis', { dashed: true, color: 'green', bow: 0.3, label: '回填' }),
    E('redis', 'local', { dashed: true, color: 'green', bow: -0.3, label: '回填' }),
    E('evict', 'local', { dashed: true, color: 'red' }),
  ],
  steps: [
    { title: '逐层变贵', text: '每往右一层，延迟涨一个量级、容量小一个量级；目标是让绝大多数请求停在左边。', focus: ['browser', 'cdn', 'nginx'] },
    { title: '本地缓存扛热读', text: 'Caffeine 用 W-TinyLFU 淘汰，纳秒级；多实例之间会不一致，TTL 要短。', focus: ['local'], states: { local: { fill: 'green', textColor: '#fff' } } },
    { title: 'Redis 做共享层', text: '跨实例共享、支持原子操作；大 key 会阻塞主线程，热 key 要打散。', focus: ['redis'], states: { redis: { fill: 'blue', textColor: '#fff' } } },
    { title: '回源 + 回填', text: '都没命中才查 DB，查完依次回填 Redis 和本地；注意空值也要缓存，防穿透。', focus: ['db'], states: { db: { fill: 'yellow' } } },
    { title: '一致性：删缓存 + 广播', text: '先更新 DB 再删 Redis，再广播让各实例清本地；窗口靠短 TTL 兜底。', focus: ['evict'], states: { evict: { fill: 'red', textColor: '#fff' } } },
  ],
};

export const SCENES = {
  btree: (c) => build(c, btree),
  redis: (c) => build(c, redis),
  dbadv: (c) => build(c, dbadv),
  cache: (c) => build(c, cache),
};
