export const QA_EXTRA49 = {
  'perf': [
    { q: 'JMH 怎么写一个可信的微基准？', tag: '高频', a: '@Benchmark + @State(Scope.Thread)，配置 warmup/measurement 迭代与 fork，结果用 Blackhole 消费防止死代码消除；默认 fork 多个 JVM 隔离 JIT 与 GC 噪声。', follow: [{ q: '为什么不用 System.nanoTime 直接测？', a: 'JIT 会内联/消除代码、没预热、GC 干扰，测出来经常是「空循环」的时间。' }, { q: 'fork 有什么用？', a: '每个 fork 起独立 JVM，避免前一个基准污染 JIT profile 与堆状态。' }, { q: '结果怎么看？', a: '看 Score ± Error 与单位（ops/us 或 ns/op），差异小于误差就别下结论。' }] },
  ],
  'jvm-memory': [
    { q: 'JOL 怎么测量对象大小与内存布局？', tag: '进阶', a: 'ClassLayout.parseInstance(obj).toPrintable() 打印对象头、字段偏移、对齐填充；可对比 -XX:+UseCompressedOops 开关、字段重排与继承后的实际大小。', follow: [{ q: '能测数组吗？', a: '用 parseInstance(new int[n]) 或 GraphLayout，看 header 与 length 字段。' }, { q: '为什么字段顺序会影响大小？', a: 'JVM 会按类型重排以减少 padding，但父类字段仍在前。' }, { q: '和估算的差别？', a: '估算常忽略对象头与对齐，JOL 给的是实测值。' }] },
  ],
  'jvm-adv': [
    { q: 'ASM 和 ByteBuddy 分别适合什么场景？', tag: '高频', a: 'ASM 直接读写字节码，性能高但 API 底层；ByteBuddy 用链式 API 做 subclass/redefine/agent，开发效率高。arthas、SkyWalking、Mockito 都在用。', follow: [{ q: '什么时候需要改字节码？', a: '无侵入埋点、Mock、热修复、AOP 增强、Java Agent。' }, { q: '和动态代理区别？', a: '代理靠接口/子类，改字节码能增强已有类与 private 方法。' }, { q: '风险？', a: '版本兼容、栈帧/校验错误、调试困难，需充分测试与回滚。' }] },
  ],
  'spring-ioc': [
    { q: 'Spring AOP 为什么会失效？', tag: '必考', a: '同类自调用走 this 不走代理；private/final/static 方法拦不到；new 出来的对象不在容器；切点表达式不匹配；异常被内部 try-catch 吞掉也会让事务不生效。', follow: [{ q: '自调用怎么解决？', a: '自注入代理、拆到另一个 Bean、AopContext.currentProxy()（需 exposeProxy）。' }, { q: '事务和 AOP 的关系？', a: '@Transactional 就是 AOP 增强，代理没生效事务就不生效。' }, { q: '怎么确认走了代理？', a: '打印 bean.getClass() 看是否含 CGLIB/Proxy，或断点进切面。' }] },
  ],
  'db-adv': [
    { q: '分区表怎么选、有什么限制？', tag: '高频', a: 'RANGE 按时间、LIST 按枚举、HASH 散列；分区键必须包含在主键/唯一键中；查询要能裁剪到分区（EXPLAIN 看 partitions），否则扫全部分区。', follow: [{ q: '适合什么场景？', a: '时间序列/日志归档：DROP PARTITION 秒删历史，比 DELETE 快且不产生大事务。' }, { q: '有什么坑？', a: '跨分区唯一约束无法保证、跨分区 join 变慢、分区数过多元数据开销大。' }, { q: '和分库分表区别？', a: '分区是单机单表内切分；分库分表跨实例，解决容量与并发上限。' }] },
  ],
  'redis': [
    { q: 'Redisson 分布式锁是怎么实现的？', tag: '高频', a: 'RLock.tryLock(waitTime, leaseTime)：Lua 脚本 SETNX + 可重入计数（hash），看门狗每 10s 把过期时间续到 30s；解锁校验持有者再删。', follow: [{ q: '看门狗什么时候生效？', a: 'leaseTime 不传（-1）才启用；显式 leaseTime 到期就释放，不续期。' }, { q: '和 SETNX 手写锁比？', a: '解决了续期、可重入、误删、等待重试，但要引入 Redisson 依赖。' }, { q: 'RedLock 可靠吗？', a: '多数派加锁有争议（时钟/网络假设），强一致场景更推荐 fencing token 或 DB 锁。' }] },
  ],
  'dist-theory': [
    { q: 'Seata AT 模式是怎么做到无侵入的？', tag: '高频', a: '一阶段拦截业务 SQL，解析出前后镜像写 undo_log，并注册分支事务；二阶段提交异步删 undo_log，回滚则用镜像反向补偿。', follow: [{ q: '全局锁解决什么？', a: '保证同一行在全局事务提交前不被其他全局事务写，避免脏写。' }, { q: '读隔离怎么保证？', a: '默认读未提交；要读已提交用 @GlobalLock 或 SELECT FOR UPDATE 校验全局锁。' }, { q: '和 TCC 怎么选？', a: 'AT 无侵入适合大部分 CRUD；TCC 适合跨服务资源预留、需要强控制时。' }] },
  ],
};
