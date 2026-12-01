export const QA_EXTRA15 = {
  'mysql-index': [
    { q: 'ICP 和覆盖索引能叠加吗？', tag: '高频', a: '能，但作用点不同：覆盖索引让查询根本不需要回表，ICP 是在必须回表时先用索引列过滤、少回表几次；两者同时存在时 Extra 可能只显示 Using index。', follow: [{ q: 'ICP 生效的前提？', a: '联合索引且过滤列在索引中，MySQL 5.6+，且不是覆盖索引查询。' }, { q: '为什么 ICP 只对二级索引有效？', a: '聚簇索引叶子就是整行，不存在「先过滤再回表」。' }, { q: '怎么看 ICP 有没有生效？', a: 'Extra 出现 Using index condition，handler_read_next 次数下降。' }] },
  ],
  'spring-tx': [
    { q: 'REQUIRED、REQUIRES_NEW、NESTED 有什么区别？', tag: '必考', a: 'REQUIRED 加入当前事务；REQUIRES_NEW 挂起当前、新开独立事务；NESTED 用保存点，内层回滚只到保存点，外层回滚全回滚。', follow: [{ q: '日志用哪个？', a: 'REQUIRES_NEW，主事务回滚也要保留。' }, { q: 'NESTED 和 REQUIRES_NEW 区别？', a: 'NESTED 共享外层事务，REQUIRES_NEW 完全独立。' }] },
  ],
  redis: [
    { q: 'RDB、AOF、混合持久化怎么选？', tag: '必考', a: 'RDB 快照恢复快、可能丢最后一次；AOF 追加实时、文件大恢复慢；混合持久化（RDB 头 + AOF 尾）兼顾恢复速度与数据量。能丢一点用 RDB，不能丢用 AOF everysec。', follow: [{ q: 'AOF 重写是什么？', a: 'fork 子进程生成新 AOF，主进程把增量追加，最后替换。' }, { q: 'fork 会阻塞吗？', a: '短暂阻塞，复制页表；大实例要关注。' }] },
  ],
  'es-deep': [
    { q: 'ES 段合并是什么？为什么删除的文档还在？', tag: '高频', a: 'refresh 产生小段，merge 把相邻小段合并成大段；删除只是 .del 标记，merge 时才物理清理，所以删除后空间不会立刻释放。', follow: [{ q: '什么时候 merge？', a: '后台按 tiered 策略，低峰期更合适。' }, { q: 'force merge 呢？', a: '只读索引合并到 1 段，写入索引别用。' }] },
  ],
};
