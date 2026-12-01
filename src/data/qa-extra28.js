export const QA_EXTRA28 = {
  design: [
    { q: '排行榜怎么实现？', tag: '必考', a: 'Redis ZSet 存 score+member，ZADD 更新、ZREVRANGE 取 TopN、ZREVRANK 取我的名次；日/周/总榜按权重合并，分页用 rank 区间。', follow: [{ q: '同分怎么排？', a: 'score 相同按 member 字典序或时间戳二级排序。' }, { q: '数据量大？', a: '分桶/分段榜，冷数据归档。' }] },
  ],
  patterns: [
    { q: '设计模式怎么分类？各举一个 Spring 里的例子？', tag: '高频', a: '创建型（单例/工厂/建造者）→ BeanFactory；结构型（代理/适配/装饰）→ AOP；行为型（策略/观察者/模板）→ ApplicationEvent、JdbcTemplate。', follow: [{ q: '最常用哪个？', a: '策略、工厂、代理、模板方法。' }, { q: '别滥用？', a: '模式是沟通工具，不是目标。' }] },
  ],
  'design-adv': [
    { q: '支付回调乱序怎么处理？', tag: '高频', a: '用状态机 + 版本号：状态只能前进（待支付→已支付→已退款），回调用业务单号幂等，旧状态的回调直接丢弃；必要时按 updated_at 比较，避免旧事件覆盖新状态。', follow: [{ q: '回调丢了怎么办？', a: '主动查单补偿 + 定时对账，别只依赖回调。' }, { q: '同一笔重复回调会怎样？', a: '幂等键命中直接返回首次结果，不重复记账。' }, { q: '退款和支付回调并发呢？', a: '按订单维度加锁或用状态机 CAS，保证只有一个方向生效。' }] },
  ],
  nginx: [
    { q: '反向代理要配哪些头？', tag: '高频', a: 'Host、X-Real-IP、X-Forwarded-For、X-Forwarded-Proto；WebSocket 要 Upgrade/Connection；上游用 keepalive 连接池。', follow: [{ q: '为什么要 XFF？', a: '后端拿真实客户端 IP。' }, { q: '超时怎么配？', a: 'connect/read/send 分别设。' }] },
  ],
  perf: [
    { q: '火焰图和 trace 怎么配合定位？', tag: '必考', a: '先用 trace 找到慢的那一跳（哪个服务/哪个 SQL），再用火焰图看该进程内 CPU 花在哪个栈；trace 给「哪里慢」，火焰图给「为什么慢」，两者时间窗要对齐。', follow: [{ q: '火焰图能看 IO 等待吗？', a: 'on-CPU 火焰图看不到，要用 off-CPU 或 wall-clock 采样。' }, { q: '采样频率怎么定？', a: '99Hz 左右足够，太高影响性能，太低会丢短热点。' }, { q: '怎么确认优化有效？', a: '同一压测流量前后对比火焰图宽度与 P99，别只看单次采样。' }] },
  ],
  arch: [
    { q: '伪共享怎么验证和量化？', tag: '高频', a: '用 JMH 对比相邻变量与填充后变量的累加吞吐，或用 perf c2c 看 cache line 争用；差异明显才值得填充。', follow: [{ q: '@Contended 为什么要开参数？', a: 'JDK 8 需 -XX:-RestrictContended，否则注解被忽略。' }, { q: '填充多少合适？', a: '常见按 64B 缓存行填到 128B，覆盖相邻预取。' }, { q: '哪些场景最容易踩？', a: '多线程计数器数组、队列的 head/tail 指针相邻时。' }] },
  ],
};
