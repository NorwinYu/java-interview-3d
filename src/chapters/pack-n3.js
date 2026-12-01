import { build, N, E } from '../core/diagram.js';

/* E10 Nginx */
const nginx = {
  title: '入口层：接入 → 转发 → 缓存/限流',
  nodes: [
    N('client', '客户端', -5.4, 1.4, 'HTTPS', { w: 1.6, h: 0.8 }),
    N('proxy', 'Nginx', -2.8, 1.4, 'master + worker', { w: 2.2, h: 0.9, fill: 'yellow' }),
    N('s1', '后端 1', 0.6, 2.3, 'weight=3', { w: 1.7, h: 0.75 }),
    N('s2', '后端 2', 0.6, 1.4, 'weight=1', { w: 1.7, h: 0.75 }),
    N('s3', '后端 3', 0.6, 0.5, 'backup', { w: 1.7, h: 0.75 }),
    N('cache', 'proxy_cache', 3.6, 2.0, '静态/热点响应', { w: 2.2, h: 0.8, fill: 'green' }),
    N('limit', 'limit_req / conn', 3.6, 0.6, '漏桶 + 并发限制', { w: 2.2, h: 0.8, fill: 'red' }),
  ],
  edges: [
    E('client', 'proxy', { label: '443' }),
    E('proxy', 's1'), E('proxy', 's2'), E('proxy', 's3', { dashed: true }),
    E('proxy', 'cache', { dashed: true, color: 'green' }), E('proxy', 'limit', { dashed: true, color: 'red' }),
  ],
  steps: [
    { title: '接入：TLS + HTTP/2', text: 'Nginx 终结 TLS，复用连接；静态资源直接返回。', focus: ['client', 'proxy'] },
    { title: '负载均衡', text: 'upstream 轮询/加权/least_conn/ip_hash；max_fails 做被动健康检查。', focus: ['s1', 's2', 's3'], states: { proxy: { fill: 'yellow' } } },
    { title: '缓存：挡住回源', text: 'proxy_cache 按状态码与 TTL 缓存；用 bypass 控制跳过。', focus: ['cache'], states: { cache: { fill: 'green', textColor: '#fff' } } },
    { title: '限流：保护后端', text: 'limit_req 漏桶（burst/nodelay）+ limit_conn 并发限制，超限 503。', focus: ['limit'], states: { limit: { fill: 'red', textColor: '#fff' } } },
    { title: '与 Gateway 的分工', text: 'Nginx 做四/七层入口与粗粒度防护；Gateway 做业务路由、鉴权、灰度。', focus: ['proxy'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '入口', ids: ['client', 'proxy'] },
    { color: '#2f5b8f', dot: true, label: '后端服务', ids: ['s1', 's2', 's3'] },
    { color: '#3d7a52', dot: true, label: '缓存', ids: ['cache'] },
    { color: '#bf4327', dot: true, label: '限流', ids: ['limit'] },
  ],
};

/* I3 分布式存储 */
const storage = {
  title: '元数据、副本、再平衡：海量数据的三问',
  nodes: [
    N('client', '客户端', -5.4, 1.4, 'PUT / GET', { w: 1.6, h: 0.8 }),
    N('meta', '元数据服务', -2.6, 1.4, 'bucket/key → 位置', { w: 2.4, h: 0.9, fill: 'yellow' }),
    N('dn1', '数据节点 1', 0.8, 2.3, '副本 A', { w: 2.0, h: 0.75, kind: 'cyl' }),
    N('dn2', '数据节点 2', 0.8, 1.4, '副本 B', { w: 2.0, h: 0.75, kind: 'cyl' }),
    N('dn3', '数据节点 3', 0.8, 0.5, '副本 C', { w: 2.0, h: 0.75, kind: 'cyl' }),
    N('ec', '纠删码 / 归档', 3.8, 1.4, '10+4，冷数据', { w: 2.2, h: 0.9, fill: 'green' }),
  ],
  edges: [
    E('client', 'meta', { label: '查位置' }),
    E('meta', 'dn1'), E('meta', 'dn2'), E('meta', 'dn3'),
    E('dn2', 'ec', { dashed: true, color: 'green', label: '降冷' }),
  ],
  steps: [
    { title: '先问元数据放哪', text: '集中式（HDFS NameNode）简单但有单点；分布式（Ceph）扩展性好但复杂。', focus: ['meta'], states: { meta: { fill: 'yellow' } } },
    { title: '写副本：多数派返回', text: '按机架感知选 3 个节点，多数派成功即返回；副本保证不丢。', focus: ['dn1', 'dn2', 'dn3'] },
    { title: '冷数据转 EC', text: '纠删码把存储开销降到约 1.4x，代价是重建慢、计算贵。', focus: ['ec'], states: { ec: { fill: 'green', textColor: '#fff' } } },
    { title: '扩容与再平衡', text: '按哈希分片，节点增减时迁移部分数据；一致性哈希减少迁移量。', focus: ['dn3', 'meta'] },
    { title: '小文件与大文件', text: '小文件压垮元数据；大文件用分片上传，断点续传靠分片记录。', focus: ['client', 'meta'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '元数据', ids: ['meta'] },
    { color: '#2f5b8f', dot: true, label: '数据副本', ids: ['dn1', 'dn2', 'dn3'] },
    { color: '#3d7a52', dot: true, label: '冷数据编码', ids: ['ec'] },
  ],
};

/* E11 性能优化 */
const perf = {
  title: '先度量，再分层，最后只改一处',
  nodes: [
    N('metric', '度量', -5.4, 1.4, 'P99 / 错误率 / 链路', { w: 2.4, h: 0.85, fill: 'yellow' }),
    N('flame', '火焰图', -2.6, 1.4, 'perf / async-profiler', { w: 2.4, h: 0.85 }),
    N('jvm', 'JVM', 0.2, 2.3, 'GC / 对象分配', { w: 1.8, h: 0.8 }),
    N('db', 'DB', 0.2, 1.4, '索引 / 慢查询 / 连接池', { w: 2.2, h: 0.8 }),
    N('cache', '缓存', 0.2, 0.5, '命中率 / 热点', { w: 1.8, h: 0.8 }),
    N('api', '接口并行', 3.2, 2.0, 'CompletableFuture', { w: 2.2, h: 0.8, fill: 'green' }),
    N('net', '网络 / CDN', 3.2, 0.6, '连接复用 / 压缩', { w: 2.2, h: 0.8 }),
  ],
  edges: [
    E('metric', 'flame', { label: '定位' }),
    E('flame', 'jvm'), E('flame', 'db'), E('flame', 'cache'),
    E('db', 'api', { dashed: true }), E('cache', 'net', { dashed: true }),
  ],
  steps: [
    { title: '先度量：P99 与链路', text: '看长尾不看均值；用链路找到最慢的一跳。', focus: ['metric'], states: { metric: { fill: 'yellow' } } },
    { title: '火焰图找热点', text: '按栈帧聚合，宽度 = 占比；区分 CPU / 内存 / 锁。', focus: ['flame'] },
    { title: '分层定位', text: 'JVM（GC）、DB（慢查询）、缓存（命中率）逐层排除。', focus: ['jvm', 'db', 'cache'] },
    { title: '接口层：串行改并行', text: '多个 RPC 用 CompletableFuture 并行 + 超时 + 兜底。', focus: ['api'], states: { api: { fill: 'green', textColor: '#fff' } } },
    { title: '压测与回归', text: '明确目标、逐步加压、只改一个变量，改完复测。', focus: ['net', 'metric'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '度量', ids: ['metric'] },
    { color: '#2f5b8f', dot: true, label: '分层定位', ids: ['flame', 'jvm', 'db', 'cache'] },
    { color: '#3d7a52', dot: true, label: '优化手段', ids: ['api', 'net'] },
  ],
};

export const SCENES = {
  nginx: (c) => build(c, nginx),
  storage: (c) => build(c, storage),
  perf: (c) => build(c, perf),
};
