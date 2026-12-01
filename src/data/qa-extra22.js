export const QA_EXTRA22 = {
  'mysql-kernel': [
    { q: 'MySQL 主从复制的流程和延迟原因？', tag: '必考', a: '主库写 binlog → dump 线程推送 → 从库 IO 线程写 relay log → SQL 线程回放。延迟常因大事务、从库单线程回放、从库压力大；用并行复制、半同步、GTID 缓解。', follow: [{ q: '怎么监控延迟？', a: 'Seconds_Behind_Master（8.0.22 起改名 Seconds_Behind_Source）不准，用 pt-heartbeat/GTID 位点差。' }, { q: '主从切换怎么做？', a: 'MHA/Orchestrator/云托管，配合 VIP 或代理。' }] },
  ],
  cache: [
    { q: '缓存和数据库怎么保持一致？', tag: '必考', a: 'Cache-Aside：更新 DB 后删缓存，而不是更新缓存；仍有并发回填窗口，用延迟双删、binlog 订阅（canal）异步删、短 TTL 兜底。强一致只能读写都走 DB。', follow: [{ q: '为什么删不更新？', a: '更新缓存有并发覆盖与无效计算。' }, { q: '延迟双删延迟多久？', a: '大于一次读请求耗时，通常 500ms-1s。' }] },
  ],
  'jvm-adv': [
    { q: '逃逸分析有什么用？', tag: '高频', a: 'C2 判断对象是否逃出方法/线程：未逃逸可做标量替换（把对象拆成若干局部变量，根本不创建对象；HotSpot 并没有实现真正的栈上分配，常说的栈上分配指的就是它）和锁消除，减少堆分配与 GC；已逃逸正常堆分配。开关是 -XX:+DoEscapeAnalysis（默认开），标量替换另有 -XX:+EliminateAllocations（默认开），优化不改变程序语义。', follow: [{ q: '怎么开启？', a: '默认开启（-XX:+DoEscapeAnalysis）。' }, { q: '为什么没看到栈上分配？', a: 'HotSpot 没有真正的栈上分配，只有标量替换；它要等方法被 C2 编译后才生效，而且对象一旦被传给没内联进来的方法、存入字段或数组就算逃逸，优化随之失效。' }] },
  ],
  mq: [
    { q: '消息消费怎么保证幂等？', tag: '必考', a: '唯一键（业务单号）、状态机 CAS（已支付不能再支付）、一次性 token、去重表；MQ 只能 at-least-once，exactly-once 靠业务幂等或事务消息。', follow: [{ q: '去重表怎么设计？', a: '唯一索引 + 请求 ID，插入失败即重复。' }, { q: '幂等和去重区别？', a: '幂等是结果一致，去重是只处理一次。' }] },
  ],
};
