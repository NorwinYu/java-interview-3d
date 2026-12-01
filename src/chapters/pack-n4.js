import { build, N, E } from '../core/diagram.js';

/* D13 Kafka */
const kafka = {
  title: '生产者 → 分区日志 → 消费者，副本在旁路同步',
  nodes: [
    N('p', 'Producer', -5.4, 1.4, '批量 + 压缩 + 幂等', { w: 2.2, h: 0.85 }),
    N('p0', 'Partition 0', -2.4, 2.3, '分段 log + 稀疏索引', { w: 2.6, h: 0.8, fill: 'yellow' }),
    N('p1', 'Partition 1', -2.4, 0.5, '顺序追加', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('isr', 'ISR 副本', 0.8, 2.4, 'HW 之前才可见', { w: 2.2, h: 0.8, fill: 'blue' }),
    N('hw', 'HW / LEO', 0.8, 0.6, '消费位点', { w: 2.0, h: 0.8 }),
    N('c', 'Consumer', 3.8, 1.4, '手动提交 offset', { w: 2.0, h: 0.85 }),
  ],
  edges: [
    E('p', 'p0', { label: 'key 路由' }), E('p', 'p1'),
    E('p0', 'isr', { label: '复制' }), E('p0', 'c'), E('p1', 'c'),
    E('isr', 'hw', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '分区：顺序追加', text: '按 key 路由到分区，段文件只追加；稀疏索引按 offset 二分。', focus: ['p', 'p0', 'p1'] },
    { title: '复制与 ISR', text: 'Follower 拉取 Leader；ISR 是跟得上的副本，HW 之前对消费者可见。', focus: ['p0', 'isr'], states: { isr: { fill: 'blue', textColor: '#fff' } } },
    { title: 'acks 与不丢', text: 'acks=all + min.insync.replicas=2，Leader 挂掉也不丢已提交消息。', focus: ['isr', 'hw'] },
    { title: '消费：位移与再平衡', text: '手动提交 offset；cooperative-sticky 减少再平衡抖动。', focus: ['c', 'hw'] },
    { title: '快在哪', text: '顺序写 + 页缓存 + sendfile 零拷贝 + 批量压缩。', focus: ['p', 'p0'] },
  ],
  legend: [
    { color: '#2f5b8f', dot: true, label: '生产', ids: ['p'] },
    { color: '#f0cf68', dot: true, label: '分区日志', ids: ['p0', 'p1'] },
    { color: '#3d7a52', dot: true, label: '副本 / 消费', ids: ['isr', 'hw', 'c'] },
  ],
};

/* D14 ES 深入 */
const esdeep = {
  title: 'buffer → refresh → segment → merge',
  nodes: [
    N('w', '写入', -5.4, 1.4, 'index / bulk', { w: 1.8, h: 0.8 }),
    N('buf', '内存 buffer', -2.8, 1.4, '按段组织', { w: 2.2, h: 0.85, fill: 'yellow' }),
    N('tl', 'translog', -2.8, 0.3, '宕机重放', { w: 2.0, h: 0.75 }),
    N('seg', 'segment', 0.2, 2.3, '不可变 · 可搜索', { w: 2.4, h: 0.85, fill: 'blue' }),
    N('merge', 'merge', 0.2, 0.5, '合并小段 · 清删除', { w: 2.2, h: 0.8 }),
    N('q', '查询', 3.6, 1.4, '倒排 + 打分 + 聚合', { w: 2.4, h: 0.85, fill: 'green' }),
  ],
  edges: [
    E('w', 'buf'), E('w', 'tl'), E('buf', 'seg', { label: 'refresh 1s' }),
    E('seg', 'merge'), E('seg', 'q'), E('tl', 'seg', { dashed: true, color: 'faint', label: 'flush' }),
  ],
  steps: [
    { title: '写入 buffer + translog', text: '先写内存和 WAL，保证宕机可恢复。', focus: ['w', 'buf', 'tl'] },
    { title: 'refresh：近实时', text: '默认 1s 生成新 segment，进入文件系统缓存，此时可搜索。', focus: ['seg'], states: { seg: { fill: 'blue', textColor: '#fff' } } },
    { title: 'flush 落盘', text: 'segment 落盘、清 translog；数据持久化。', focus: ['tl', 'seg'] },
    { title: 'merge：不可变的代价', text: '小段合并、清理删除标记；IO 大，要限速/低峰做。', focus: ['merge'] },
    { title: '查询：倒排 + 聚合', text: 'query 打分、filter 缓存、doc_values 聚合。', focus: ['q'], states: { q: { fill: 'green', textColor: '#fff' } } },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '写入缓冲', ids: ['buf'] },
    { color: '#2f5b8f', dot: true, label: '段', ids: ['seg', 'merge'] },
    { color: '#3d7a52', dot: true, label: '查询', ids: ['q'] },
  ],
};

/* I4 架构设计 */
const archdesign = {
  title: '从领域到服务：边界、聚合、防腐层',
  nodes: [
    N('domain', '业务领域', -5.2, 1.6, '事件风暴', { w: 2.0, h: 0.85 }),
    N('bc', '限界上下文', -2.6, 1.6, '订单 / 库存 / 支付', { w: 2.4, h: 0.85, fill: 'yellow' }),
    N('agg', '聚合根', 0.2, 2.3, '一致性边界', { w: 2.0, h: 0.8 }),
    N('svc', '微服务', 0.2, 0.9, '独立部署 / 数据', { w: 2.2, h: 0.8 }),
    N('acl', '防腐层', 2.8, 0.2, '隔离外部模型', { w: 2.0, h: 0.8 }),
    N('ma', '单元化多活', 3.2, 1.9, '数据同步 + 调度', { w: 2.2, h: 0.85, fill: 'green' }),
  ],
  edges: [
    E('domain', 'bc'), E('bc', 'agg'), E('agg', 'svc'), E('svc', 'acl', { dashed: true }), E('bc', 'ma', { dashed: true, color: 'green' }),
  ],
  steps: [
    { title: '事件风暴：找领域与边界', text: '把业务动作、事件、角色贴出来，聚类成限界上下文。', focus: ['domain', 'bc'], states: { bc: { fill: 'yellow' } } },
    { title: '聚合根：一致性边界', text: '一个聚合内强一致，外部只能通过聚合根访问。', focus: ['agg'] },
    { title: '映射到服务与数据', text: '每个上下文独立部署、独立数据；跨上下文用 API/事件。', focus: ['svc'] },
    { title: '防腐层：隔离外部', text: '第三方支付/老系统用适配层包住，不污染领域模型。', focus: ['acl'] },
    { title: '多活：单元化', text: '按用户/地域分单元，数据同步 + 流量调度；难点在冲突与回追。', focus: ['ma'], states: { ma: { fill: 'green', textColor: '#fff' } } },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '领域', ids: ['domain', 'bc', 'agg'] },
    { color: '#2f5b8f', dot: true, label: '服务 / 适配', ids: ['svc', 'acl'] },
    { color: '#3d7a52', dot: true, label: '多活', ids: ['ma'] },
  ],
};

export const SCENES = {
  kafka: (c) => build(c, kafka),
  esdeep: (c) => build(c, esdeep),
  archdesign: (c) => build(c, archdesign),
};
