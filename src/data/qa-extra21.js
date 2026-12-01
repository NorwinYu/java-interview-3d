export const QA_EXTRA21 = {
  'db-adv': [
    { q: '连接池怎么做监控和告警？', tag: '高频', a: '盯四个指标：活跃/空闲/等待线程数、获取连接耗时、连接存活时间、泄漏检测；等待数持续大于 0 或获取耗时 P99 上升就说明池不够或 SQL 太慢，先查慢查询再扩容。', follow: [{ q: '怎么发现连接泄漏？', a: '开 leakDetectionThreshold（如 5s），日志会打出未归还的调用栈。' }, { q: 'active 长期等于 max 是好事吗？', a: '不是，说明一直在排队；要么 SQL 慢、要么池太小、要么下游卡住。' }, { q: '连接池和 DB 连接数怎么对齐？', a: '所有实例池上限之和留 20% 余量，低于 max_connections。' }] },
  ],
  redis: [
    { q: '哨兵怎么选新主？会丢数据吗？', tag: '高频', a: '客观下线后 Raft 选 leader，按 slave-priority、复制偏移量、runid 选新主；异步复制下未同步的写会丢，WAIT 可缓解。', follow: [{ q: 'quorum 怎么定？', a: '多数派，避免脑裂。' }, { q: '客户端怎么切？', a: '订阅哨兵事件 + 重连新主。' }] },
  ],
  'jvm-memory': [
    { q: '直接内存是什么？为什么会 OOM？', tag: '高频', a: 'DirectByteBuffer 分配在堆外，不受堆限制，靠 Cleaner 在对象不可达时释放；长期不 Full GC 或分配过快会 OOM: Direct buffer memory，用 -XX:MaxDirectMemorySize 限制。额度不足时 JDK 会先调 System.gc() 再重试，所以开了 -XX:+DisableExplicitGC 更容易堆外 OOM。', follow: [{ q: '为什么要用？', a: '零拷贝/NIO 减少一次堆内复制。' }, { q: '怎么排查？', a: 'NMT、BufferPool MXBean。' }] },
  ],
  'spring-tx': [
    { q: 'Spring 事务为什么会失效？', tag: '必考', a: '自调用不过代理、方法是 private/final（Spring 6 起 CGLIB 代理下 protected 和包可见方法也能生效，JDK 代理仍须 public）、异常被 catch 吞掉、抛受检异常但未配 rollbackFor、多线程/异步、类未被 Spring 管理。', follow: [{ q: '怎么解决自调用？', a: 'AopContext.currentProxy / 拆类 / TransactionTemplate。' }, { q: '异步注解呢？', a: '@Async 在新线程，事务不传递。' }] },
  ],
};
