export const QA_EXTRA38 = {
  gc: [
    { q: '常见 GC 收集器怎么选？', tag: '必考', a: 'Serial 单线程（客户端/小堆）；Parallel（Parallel Scavenge + Parallel Old）多线程、吞吐优先；ParNew + CMS 并发低停顿但有碎片，JDK 14 已移除（JEP 363），只在 JDK 8 老系统里还能选；G1 默认、可预测停顿；ZGC/Shenandoah 亚毫秒、大堆；Epsilon 只分配不回收（测试）。', follow: [{ q: 'JDK 默认？', a: 'JDK9+ G1；但 CPU 少于 2 核或内存不足约 1.8GB 时（小容器常见）不算 server-class 机器，会自动选 Serial，要显式加 <code>-XX:+UseG1GC</code>。' }, { q: '什么时候上 ZGC？', a: '大堆且停顿敏感。' }] },
    { q: 'G1 的 Mixed GC 什么时候触发？', tag: '高频', a: '老年代占用达到整堆容量的 -XX:InitiatingHeapOccupancyPercent（默认 45%，JDK 9+ 默认开启自适应 IHOP，这个值只是初始值）时启动并发标记，标记完成后进入 Mixed GC，按回收价值混合回收年轻代与部分老年代 Region。', follow: [{ q: 'Mixed GC 会回收全部老年代吗？', a: '不会，只挑回收收益高的 Region；回收速度跟不上分配就退化成 Full GC。' }, { q: '和 CMS 的并发清理差在哪？', a: 'G1 把存活对象复制到新 Region 后整体释放旧 Region，天然无碎片；CMS 是标记清除，得靠 Full GC 整理。' }, { q: 'IHOP 设多少合适？', a: '默认 45%，但 JDK 9+ 默认开启自适应 IHOP（<code>-XX:+G1UseAdaptiveIHOP</code>），45% 只是初始值，一般不用手调；并发标记总是来不及（日志出现 to-space exhausted 或 Full GC）时再下调到 35–40%，给并发标记留时间。' }] },
  ],
  'mysql-index': [
    { q: '聚簇索引和二级索引的区别？', tag: '必考', a: '聚簇索引叶子存整行（InnoDB 主键）；二级索引叶子存主键，查非索引列要回表。一张表只有一个聚簇索引；主键别太长，因为每个二级索引的叶子都带主键，主键变长会让所有索引一起变大。', follow: [{ q: '为什么建议自增主键？', a: '顺序插入减少页分裂。' }, { q: '没有主键？', a: '用唯一非空索引或隐藏 row_id。' }] },
    { q: '前缀索引、全文索引、哈希索引分别用在哪？', tag: '高频', a: '前缀索引对长字符串取前 N 字符，省空间但区分度下降；全文索引用分词+倒排做全文检索（InnoDB 5.6+）；哈希索引只支持等值（Memory 引擎/自适应哈希）。', follow: [{ q: '前缀长度怎么定？', a: '看区分度，接近全列即可。' }, { q: '全文索引和 ES？', a: 'ES 更强，MySQL 适合轻量。' }] },
    { q: '联合索引和最左前缀是什么关系？', tag: '必考', a: '联合索引 (a,b,c) 按 a→b→c 排序，查询从 a 开始连续匹配才能用；范围查询会中断后续列定位，可用索引下推过滤。', follow: [{ q: 'order by 能用吗？', a: '顺序一致且前面等值时可用。' }, { q: '能跳过 a 吗？', a: '不能。' }] },
  ],
  juc: [
    { q: 'Phaser 和 Exchanger 是什么？', tag: '高频', a: 'Phaser 是可重用的多阶段屏障，支持动态注册与分阶段推进（CyclicBarrier 的增强）；Exchanger 用于两个线程交换数据（遗传算法/流水线）。', follow: [{ q: '和 CyclicBarrier？', a: 'Phaser 可分阶段、动态增减。' }, { q: 'Exchanger 用在哪？', a: '双缓冲交换。' }] },
  ],
  redis: [
    { q: 'Redis 的持久化、主从、哨兵、Cluster 怎么配合？', tag: '必考', a: 'RDB/AOF 做持久化；主从做读扩展与备份；哨兵做主从故障转移；Cluster 做分片（16384 槽）与多主。生产常见：Cluster + 每主带从 + AOF。', follow: [{ q: 'Cluster 还需要哨兵吗？', a: '不需要，自带故障转移。' }, { q: '持久化选哪个？', a: '能丢用 RDB，不能丢用 AOF everysec。' }] },
  ],
};
