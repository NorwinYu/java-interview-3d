export const QA_EXTRA41 = {
  'jvm-adv': [
    { q: '常用 JVM 参数分几类？', tag: '必考', a: '按用途分五类：堆（-Xms/-Xmx/-Xmn）、栈（-Xss）、元空间（MaxMetaspaceSize）、GC（MaxGCPauseMillis、IHOP）、排障（HeapDumpOnOutOfMemoryError）。先定堆与 GC 目标，再补排障参数，别一次改一堆。', follow: [{ q: 'Xms=Xmx 为什么？', a: '避免扩缩抖动。' }, { q: 'safepoint 是什么？', a: '线程到达安全点才能 STW：安全点是 OopMap 能准确描述栈上引用的位置（方法调用、循环回边、方法返回等），线程在这些点轮询标志后主动挂起；STW 耗时含等所有线程到达安全点的时间。' }] },
    { q: '常见 GC 失败日志怎么读？', tag: '高频', a: 'promotion failed：晋升时老年代不够；concurrent mode failure：CMS 并发回收赶不上分配；to-space exhausted：G1 转移存活对象时堆里已没有空闲 Region 可用（Survivor 和老年代都放不下），即 Evacuation Failure；Humongous：大对象占 Region。看到这些先看分配率与堆大小。', follow: [{ q: '怎么处理？', a: '调堆/新生代、排查泄漏、换收集器。' }, { q: '日志参数？', a: '-Xlog:gc*。' }] },
  ],
  'mysql-index': [
    { q: 'explain 的 type 和 Extra 怎么看？', tag: '必考', a: 'type 从好到坏：const/eq_ref/ref/range/index/ALL；Extra 里 Using index 是覆盖索引，Using filesort/Using temporary 要优化，Using index condition 是 ICP。', follow: [{ q: 'key_len 说明什么？', a: '用了联合索引的几列；也可按字节数反推：utf8mb4 每字符 4B、int 4B、可空 +1B、变长 +2B。' }, { q: 'rows 可信吗？', a: '估算值，统计信息影响。' }] },
  ],
  redis: [
    { q: 'Redis 各类型常用命令？', tag: '必考', a: '按类型记：String 的 SET/GET/INCR、Hash 的 HSET/HGETALL、List 的 LPUSH/BRPOP、Set 的 SADD/SINTER、ZSet 的 ZADD/ZRANGEBYSCORE；遍历 key 用 SCAN，别用 KEYS。', follow: [{ q: 'KEYS 为什么禁用？', a: '阻塞单线程。' }, { q: '事务与 Lua？', a: 'MULTI/EXEC 不原子回滚，Lua 原子。' }] },
  ],
  mq: [
    { q: 'ack/nack、重投、死信、顺序、幂等怎么串起来？', tag: '必考', a: '消费成功 ack；失败 nack 进重试队列，超过次数进死信；顺序靠同 key 同分区+单消费者；幂等靠唯一键/状态机兜底重复投递。', follow: [{ q: '重投会乱序吗？', a: '会，顺序场景要阻塞重试。' }, { q: '积压看什么？', a: 'lag 与消费速率。' }] },
  ],
};
