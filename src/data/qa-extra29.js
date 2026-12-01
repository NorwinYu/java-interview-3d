export const QA_EXTRA29 = {
  storage: [
    { q: '对象存储和文件系统有什么区别？', tag: '高频', a: '对象存储扁平 bucket/key、按对象整体读写、不支持随机写与事务；文件系统有目录树、支持随机读写与 posix 语义。对象存储适合图片/视频/备份。', follow: [{ q: '大文件怎么传？', a: '分片上传 + 断点续传 + 合并。' }, { q: '怎么保证不丢？', a: '多副本/EC + scrub 校验。' }] },
  ],
  'arch-design': [
    { q: 'DDD 落地最容易踩什么坑？', tag: '高频', a: '把 DDD 当微服务必选项、聚合划太大、领域模型和表结构强绑定、防腐层缺失导致外部模型污染。先从核心域试点。', follow: [{ q: '聚合怎么划？', a: '按一致性边界，别跨聚合强一致。' }, { q: '什么时候不用 DDD？', a: '简单 CRUD。' }] },
  ],
  spark: [
    { q: 'Spark 的 stage 是怎么切的？', tag: '必考', a: '按宽依赖切：遇到 shuffle（groupByKey/join）就切一个新 stage；窄依赖尽量流水线合并；task 数 = 分区数。', follow: [{ q: '为什么要切？', a: 'shuffle 要等上游全部写完。' }, { q: '怎么减少 shuffle？', a: 'map-side 聚合、broadcast join。' }] },
  ],
  flink: [
    { q: 'Checkpoint 和 Savepoint 的区别？', tag: '高频', a: 'Checkpoint 自动周期、用于故障恢复、可增量；Savepoint 手动触发、用于升级/迁移、携带元数据。', follow: [{ q: '怎么触发？', a: 'flink savepoint <jobId> <path>。' }, { q: '能改并行度吗？', a: 'Savepoint 支持恢复时改。' }] },
  ],
};
