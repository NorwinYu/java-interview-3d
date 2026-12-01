export const QA_EXTRA14 = {
  redis: [
    { q: 'Redis 的渐进式 rehash 是怎么做的？', tag: '必考', a: '扩容时分配 ht[1]，rehashidx 从 0 开始；每次增删改查顺带迁移一个桶，期间读写先查 ht[0] 再查 ht[1]；迁移完交换两表并重置 rehashidx=-1。', follow: [{ q: '为什么要渐进？', a: '一次性迁移会阻塞单线程。' }, { q: '迁移期间扩容/缩容？', a: '暂停，等当前 rehash 完成。' }] },
  ],
  mvcc: [
    { q: '锁等待超时和死锁怎么排查？', tag: '高频', a: '超时报 Lock wait timeout exceeded，看 innodb_trx 与 data_locks 找持锁事务；死锁看 LATEST DETECTED DEADLOCK，InnoDB 自动回滚代价小的事务。', follow: [{ q: '怎么减少？', a: '走索引、短事务、固定顺序、降 RC。' }, { q: '能关死锁检测吗？', a: '可以但不建议，改为等锁超时更慢。' }] },
  ],
  kafka: [
    { q: 'ISR 和 HW 是什么？消费者能读到哪？', tag: '必考', a: 'ISR 是与 Leader 保持同步的副本集合；HW 是 ISR 最小 LEO，消费者只能读到 HW 之前的消息，保证切主不丢已提交数据。', follow: [{ q: '落后副本怎么办？', a: '超过 lag 阈值踢出 ISR。' }, { q: 'acks=all 就够吗？', a: '还要 min.insync.replicas≥2。' }] },
  ],
  'spring-tx': [
    { q: 'Spring AOP 的代理和拦截器链是怎么工作的？', tag: '必考', a: '外部调用进代理对象（JDK/CGLIB），代理按 Advisor 组装 MethodInterceptor 链，事务/日志等环绕执行，最后调用目标方法；自调用不经过代理会失效。', follow: [{ q: '代理什么时候创建？', a: '初始化后 BPP 的 postProcessAfterInitialization。' }, { q: '怎么解决自调用？', a: 'AopContext.currentProxy / 拆类 / TransactionTemplate。' }] },
  ],
};
