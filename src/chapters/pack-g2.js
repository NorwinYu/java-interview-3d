import { build, N, E } from '../core/diagram.js';

const spark = {
  title: 'DAG 按宽依赖切 stage，shuffle 落盘',
  nodes: [
    N('rdd', 'RDD', -5.2, 1.6, 'textFile', { w: 1.8, h: 0.8 }),
    N('s1', 'Stage 1', -2.6, 2.4, 'map/filter（窄）', { w: 2.6, h: 0.8, fill: 'green' }),
    N('sh', 'Shuffle', 0.4, 1.6, '写索引+数据', { w: 2.2, h: 0.85, fill: 'red' }),
    N('s2', 'Stage 2', 3.0, 2.4, 'reduceByKey（宽）', { w: 2.8, h: 0.8, fill: 'blue' }),
    N('out', 'Action', 3.0, 0.6, 'save/collect', { w: 2.0, h: 0.8 }),
    N('ck', 'checkpoint', -2.6, 0.6, '截断血缘', { w: 2.2, h: 0.75, fill: 'yellow' }),
  ],
  edges: [E('rdd', 's1'), E('s1', 'sh', { label: '宽依赖' }), E('sh', 's2'), E('s2', 'out'), E('rdd', 'ck', { dashed: true })],
  steps: [
    { title: '懒执行', text: 'transformation 只记录血缘（lineage），不读数据；直到 action 才提交 DAG。所以「为什么我的 job 没跑」通常是因为没触发 action。', focus: ['rdd'] },
    { title: '窄依赖', text: 'map/filter 一个父分区只对应一个子分区，可以流水线执行、不落盘；失败只重算对应分区。', focus: ['s1'], states: { s1: { fill: 'green', textColor: '#fff' } } },
    { title: '宽依赖切 stage', text: 'reduceByKey/join 需要按 key 重分布（shuffle），是 stage 的分界：上游先全部写完，下游才能开始。', focus: ['sh'], states: { sh: { fill: 'red', textColor: '#fff' } } },
    { title: 'shuffle 落盘', text: 'map 端写索引 + 数据文件，reduce 端拉取；磁盘与网络是瓶颈。能用 reduceByKey 就别用 groupByKey——前者 map 端预聚合。', focus: ['sh', 's2'] },
    { title: 'action 触发', text: '提交 DAG，按 stage 生成 task 集合，task 数 = 分区数；分区太少并行度不够，太多调度开销大。', focus: ['out'] },
    { title: 'cache 与 checkpoint', text: 'cache/persist 把数据放内存或磁盘但血缘还在，失败仍要重算；checkpoint 截断血缘，适合迭代计算与超长链路。', focus: ['ck'], states: { ck: { fill: 'yellow' } } },
  ],
  legend: [
    { color: '#3d7a52', dot: true, label: '窄依赖', ids: ['s1'] },
    { color: '#bf4327', dot: true, label: 'shuffle', ids: ['sh'] },
    { color: '#2f5b8f', dot: true, label: '宽依赖', ids: ['s2'] },
  ],
};

const flink = {
  title: 'source → operator → sink，barrier 切快照',
  nodes: [
    N('src', 'Source', -5.2, 1.6, 'Kafka', { w: 1.8, h: 0.8 }),
    N('op1', '算子 1', -2.6, 2.4, 'keyBy/window', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('op2', '算子 2', -2.6, 0.8, '聚合', { w: 1.8, h: 0.8 }),
    N('ck', 'Checkpoint', 0.4, 1.6, 'barrier 对齐', { w: 2.4, h: 0.85, fill: 'blue' }),
    N('sink', 'Sink', 3.2, 1.6, '2PC 提交', { w: 2.0, h: 0.8, fill: 'green' }),
    N('wm', 'Watermark', 0.4, 0.2, '时间进度', { w: 2.2, h: 0.75 }),
  ],
  edges: [E('src', 'op1'), E('src', 'op2'), E('op1', 'ck'), E('op2', 'ck'), E('ck', 'sink'), E('op1', 'wm', { dashed: true })],
  steps: [
    { title: '接入', text: 'source 必须可重放（Kafka 用 offset 回拨），否则失败后数据无法重放，只能做到至多一次；这是端到端精确一次的前提。', focus: ['src'] },
    { title: '窗口聚合', text: '事件时间按数据自带时间戳，watermark 表示「小于该时间的认为到齐」并触发窗口；迟到数据靠 allowedLateness 或侧输出兜底。', focus: ['op1', 'wm'], states: { wm: { fill: 'yellow' } } },
    { title: '状态', text: 'keyed state 按 key 分区，算子本地维护；大状态用 RocksDB 后端 + 增量 checkpoint，否则快照时间会拖垮作业。', focus: ['op1', 'op2'] },
    { title: 'Checkpoint', text: 'JobManager 注入 barrier，算子收到后对齐（或非对齐）并异步快照到 HDFS/S3；反压时对齐会变慢，非对齐 checkpoint 可缓解。', focus: ['ck'], states: { ck: { fill: 'blue', textColor: '#fff' } } },
    { title: '精确一次', text: 'sink 两阶段提交：checkpoint 期间预提交、完成后真正 commit；外部系统不支持事务就得靠幂等写入。', focus: ['sink'], states: { sink: { fill: 'green', textColor: '#fff' } } },
    { title: '反压怎么查', text: '看 checkpoint 时长、busy/backpressure 指标与下游延迟；下游慢会一路传导到 source，先解决最慢算子而不是盲目加并行度。', focus: ['src', 'op2'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '窗口', ids: ['op1'] },
    { color: '#2f5b8f', dot: true, label: 'Checkpoint', ids: ['ck'] },
    { color: '#3d7a52', dot: true, label: 'Sink', ids: ['sink'] },
  ],
};

export const SCENES = {
  spark: (c) => build(c, spark),
  flink: (c) => build(c, flink),
};
