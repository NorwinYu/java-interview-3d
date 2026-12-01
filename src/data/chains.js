/**
 * 连环追问链：模拟面试官从「是什么」一路挖到「源码/线上」。
 * 每条链 5-6 层，渲染在章节问答卡之后。
 */
export const CHAINS = {
  pool: [
    {
      title: 'ThreadLocal 六连问',
      levels: [
        { q: 'ThreadLocal 怎么保证线程隔离？', a: '每个 Thread 内部有一个 ThreadLocalMap，key 是 ThreadLocal 的弱引用，value 是强引用。读写只操作当前线程的 map，所以线程之间互不可见。' },
        { q: '为什么 key 要用弱引用？', a: '让 ThreadLocal 对象本身在外部不再引用时可以被回收，避免 ThreadLocal 实例泄漏；但 value 仍是强引用，key 被回收后 value 变成无法访问的“僵尸”条目。' },
        { q: '那 value 为什么会泄漏？', a: '线程长期存活（尤其线程池）时，ThreadLocalMap 一直挂在 Thread 上，key 被回收后 value 仍被 map 强引用，无法释放；Entry 是 WeakReference<ThreadLocal>，但 value 不是。' },
        { q: '既然会泄漏，为什么还要弱引用？', a: '弱引用至少能让 key 被回收，set/get 时通过 expungeStaleEntry 清理脏 Entry；如果 key 是强引用，ThreadLocal 对象本身也永远无法回收，泄漏更严重。' },
        { q: '线程池里怎么避免？', a: '用完必须 remove()，放在 finally 里；或者用 try-with-resources 封装。静态 ThreadLocal 同样要 remove，不能因为“全局”就不清。' },
        { q: '父子线程怎么传值？', a: 'InheritableThreadLocal 在创建子线程时把父线程的 map 拷贝过去；但线程池复用线程不会重新创建，所以会失效。TTL（TransmittableThreadLocal）在提交任务时捕获、执行前 set、执行后 restore，解决线程池透传。' },
      ],
    },
    {
      title: 'AQS 六连问',
      levels: [
        { q: 'AQS 的核心结构是什么？', a: '一个 volatile int state + 一个 CLH 变体双向队列 + Node 的 waitStatus（JDK 8/11 的写法；JDK 14 起 AQS 重写，字段改名 status，节点分为 ExclusiveNode / SharedNode / ConditionNode）。state 表示锁/信号量/计数，子类通过 CAS 改它。' },
        { q: '独占锁怎么获取？', a: '先 tryAcquire CAS 改 state，成功即拿到；失败就包装成 Node 入队，然后 park 等待前驱唤醒。' },
        { q: '释放时怎么唤醒？', a: 'tryRelease 改 state，然后 unpark 后继节点；后继被唤醒后重新尝试获取，失败继续 park。' },
        { q: '为什么用 CLH 变体而不是自旋？', a: '纯自旋浪费 CPU，纯阻塞又要频繁上下文切换；CLH 变体让每个节点只关心前驱，入队后阻塞，唤醒后重试，兼顾两者。' },
        { q: 'Condition 怎么实现？', a: '每个 Condition 有一个条件队列，await 时释放锁并进入条件队列，signal 把节点转移到同步队列，等重新拿到锁才返回。' },
        { q: '公平锁和非公平锁差在哪？', a: '公平锁在 tryAcquire 时先检查队列里有没有前驱，有就排队；非公平锁直接 CAS 抢，抢不到再排队，吞吐更高但可能饥饿。' },
      ],
    },
    {
      title: '线程池七参数六连问',
      levels: [
        { q: '线程池的七个参数是什么？', a: 'corePoolSize、maximumPoolSize、keepAliveTime、unit、workQueue、threadFactory、handler。' },
        { q: '任务提交的处理顺序？', a: '核心线程未满 → 建核心线程；核心满 → 入队列；队列满 → 扩到最大；最大也满 → 拒绝策略。' },
        { q: '为什么先入队再扩容？', a: '队列是缓冲，先扩容会让线程数在尖峰时暴涨；先入队能把线程稳定在 core，避免频繁创建销毁。' },
        { q: '拒绝策略有哪些？', a: 'AbortPolicy（抛异常）、CallerRunsPolicy（调用线程执行）、DiscardPolicy（丢弃）、DiscardOldestPolicy（丢最老）、自定义（降级/落库）。' },
        { q: '参数怎么定？', a: 'CPU 密集 N+1，IO 密集 2N 起步；结合 QPS、任务耗时、下游容量压测确定，别拍脑袋。' },
        { q: '怎么监控线程池？', a: '活跃线程数、队列长度、拒绝次数、任务耗时；用 Micrometer/自定义指标暴露，配告警。' },
      ],
    },

    {
      title: '线程池源码六连问',
      levels: [
        { q: 'execute 的提交流程？', a: 'workerCount < core 就 addWorker；否则入队；入队失败且未到 max 再 addWorker；仍失败则拒绝。' },
        { q: 'addWorker 做了什么？', a: 'CAS 增加 workerCount，新建 Worker（封装 Thread 与首个任务），启动线程；失败回滚计数。' },
        { q: 'Worker 怎么跑任务？', a: 'runWorker 循环 getTask 取任务，执行 beforeExecute/afterExecute，getTask 返回 null 或任务抛异常则退出，异常退出后 processWorkerExit 会补一个新 Worker；submit 的异常则被封进 Future，get 时才抛。' },
        { q: '空闲线程怎么回收？', a: 'getTask 用 poll(keepAliveTime) 阻塞，超时返回 null；超过 core 的线程或 allowCoreThreadTimeOut 时回收。' },
        { q: 'Worker 为什么要继承 AQS？', a: '用不可重入锁标识 Worker 是否正在执行任务（执行前 lock、执行完 unlock），shutdown 时 tryLock 成功才算空闲、才去中断，避免误中断正在执行的任务；不可重入是防止任务内调用 setCorePoolSize 等方法时中断到自己。' },
        { q: 'shutdown 和 shutdownNow 的区别？', a: 'shutdown 停止接收新任务、中断空闲线程、等队列跑完；shutdownNow 中断所有线程并返回未执行任务。' },
      ],
    },

  ],
  hashmap: [
    {
      title: 'HashMap 六连问',
      levels: [
        { q: 'put 的完整流程？', a: '计算扰动后的 hash → (n-1)&hash 定位桶 → 空桶直接放 → 有值则比较 key（== 或 equals）→ 链表尾插/红黑树插入 → ++size 超过阈值就扩容。' },
        { q: '为什么容量必须是 2 的幂？', a: '这样 (n-1)&hash 等价于取模且只需一次位运算；扩容时容量翻倍，元素要么留在原索引，要么移到原索引+oldCap，不需要重新计算 hash。' },
        { q: '扰动函数为什么高 16 位异或？', a: '让高位也参与索引计算，减少低位相同导致的碰撞；hashCode 分布不均时这一步很关键。' },
        { q: '树化阈值为什么是 8、退化是 6？', a: '链长 8 在泊松分布下概率约 6e-8，几乎不会发生；6 与 8 留出缓冲，避免在临界值反复树化/退化。红黑树节点约占链表节点两倍空间。' },
        { q: '扩容时元素怎么迁移？', a: '容量翻倍后多一位，用 hash & oldCap 判断：0 留在 lo 链原位，非 0 放到 hi 链（原索引 + oldCap）。JDK8 用两条链一次迁移，避免逐个 rehash。' },
        { q: '多线程 put 会怎样？', a: 'JDK7 头插法在并发扩容时可能形成环形链表，get 死循环；JDK8 改尾插后链表扩容不会成环，但仍会丢数据/覆盖，红黑树并发调整时还可能死循环。并发场景用 ConcurrentHashMap。' },
      ],
    },
  ],
  gc: [
    {
      title: 'GC 六连问',
      levels: [
        { q: '怎么判断对象可以回收？', a: '可达性分析：从 GC Roots（栈、静态变量、JNI、锁等）出发，不可达的对象可回收；引用计数无法解决循环引用。' },
        { q: '三色标记怎么工作？', a: '黑=已扫描且可达，灰=可达但子引用未扫描，白=未访问。从根开始把灰节点出栈、子节点入灰，直到灰栈为空，剩下白色即可回收。' },
        { q: '漏标是怎么产生的？', a: '并发标记时用户线程改引用，两件事同时发生才会漏标：黑对象新指向白对象，且所有灰对象到该白对象的引用都被删除。破坏其一即可：前者靠增量更新，后者靠 SATB 记录旧引用。' },
        { q: '增量更新和 SATB 的区别？', a: 'CMS 用增量更新：记录“黑→白”的新引用，重新扫描黑对象；G1 用 SATB：记录删除前的旧引用，按旧快照标记，可能多标但不漏标。' },
        { q: 'G1 怎么做到可预测停顿？', a: '堆划分成 Region，按垃圾量排序，在 MaxGCPauseMillis 约束下选一批 Region 回收（CSet），用停顿预测模型控制年轻代/混合回收规模。' },
        { q: '什么时候会 Full GC？', a: '晋升失败（老年代不够）、元空间耗尽、并发模式失败（CMS）、System.gc、大对象分配失败。Full GC 要尽量避免，先看 GC 日志定位原因。' },
      ],
    },
  ],
  mvcc: [
    {
      title: 'MVCC 六连问',
      levels: [
        { q: 'MVCC 解决什么问题？', a: '让读不加锁、读写不阻塞：快照读读取 ReadView 创建时可见的版本（RR 在事务内第一次快照读时创建），避免不可重复读；当前读才加锁。' },
        { q: 'ReadView 里有什么？', a: 'm_ids（活跃事务 ID 列表）、min_trx_id、max_trx_id、creator_trx_id。它决定哪些版本对当前事务可见。' },
        { q: '可见性怎么判断？', a: '沿版本链从新到旧：trx_id == creator 可见；< min 可见；≥ max 不可见；介于两者看是否在 m_ids，在则不可见。' },
        { q: 'RR 和 RC 的 ReadView 有什么区别？', a: 'RR 在第一次快照读时创建并固定，之后复用；RC 每次快照读都重新创建，所以能看到别的事务新提交的数据。' },
        { q: '当前读加什么锁？', a: 'RC 下主要加记录锁；RR 下加 Next-Key Lock（记录锁 + 间隙锁），锁住记录和它前面的间隙，防止插入幻影。' },
        { q: '幻读到底怎么解决？', a: '快照读靠 MVCC 的一致性视图；当前读靠 Next-Key Lock。两者混用仍有边界情况，所以 RR 也做不到完全串行。' },
      ],
    },
    {
      title: 'MySQL 锁与隔离六连问',
      levels: [
        { q: 'InnoDB 有哪些锁？', a: '行级：记录锁、间隙锁、Next-Key Lock、插入意向锁；表级：表锁、意向锁（IS/IX）；还有 MDL 元数据锁。' },
        { q: '记录锁、间隙锁、Next-Key 的区别？', a: '记录锁锁住索引记录本身；间隙锁锁住两条记录之间的开区间；Next-Key 是记录锁 + 前面的间隙，RR 下当前读默认用它。' },
        { q: '什么时候会退化成记录锁？', a: '唯一索引等值命中时，Next-Key 退化为记录锁，因为不存在可插入的间隙冲突。' },
        { q: '意向锁是干什么的？', a: '表级标记「表里有行锁」，让表锁快速判断是否需要逐行检查；IS 表示要加共享行锁，IX 表示要加排他行锁。' },
        { q: 'RC 和 RR 的锁差异？', a: 'RC 基本不加间隙锁（唯一键冲突除外），所以并发更高但可能幻读；RR 加 Next-Key，防幻读但锁范围大。' },
        { q: '怎么减少锁冲突？', a: '走索引避免全表锁、缩短事务、固定加锁顺序、能降 RC 就降、拆分大事务、热点行用排队/分段。' },
      ],
    },

  ],
  'mysql-index': [
    {
      title: '索引六连问',
      levels: [
        { q: '为什么 MySQL 用 B+ 树而不是 B 树/红黑树？', a: 'B+ 树矮胖（三层存千万级）、非叶子只存键、叶子双向链表适合范围查询；红黑树太高，B 树非叶子存数据导致扇出小。' },
        { q: '三层 B+ 树能存多少行？', a: '16KB 页，非叶子存「键+指针」约 1200 个，三层约 1200×1200×16 ≈ 2000 万行，具体看行大小与主键长度。' },
        { q: '最左前缀原则是什么？', a: '联合索引 (a,b,c) 按 a→b→c 排序，查询必须从 a 开始连续匹配；范围查询（b>2）会中断后续列用于定位，但可以用索引下推在索引层过滤。' },
        { q: '什么是回表？', a: '二级索引叶子只存主键，查询非索引列时要拿主键回聚簇索引再查一次，多一次随机 IO；回表行数多时优化器可能放弃索引。' },
        { q: '怎么避免回表？', a: '覆盖索引：把查询列都放进索引，explain 的 Extra 出现 Using index 就不再回表。' },
        { q: '优化器为什么会选错索引？', a: '统计信息不准、区分度低、回表成本估算偏差；可以用 force index 验证，或 analyze table 更新统计信息。' },
      ],
    },
    {
      title: 'MySQL 优化器六连问',
      levels: [
        { q: '优化器怎么选索引？', a: '基于成本模型：估算扫描行数、回表次数、排序/临时表代价，选总成本最低的计划；成本参数与统计信息都会影响结果。' },
        { q: '统计信息从哪来？', a: 'innodb_stats_persistent 持久化采样（默认 20 个页），analyze table 可手动更新。' },
        { q: '为什么会选错索引？', a: '统计信息过期、列区分度低（如性别）、回表成本估算偏差、范围查询行数估算不准、索引选择率变化；用 analyze table 与 force index 验证。' },
        { q: '怎么验证选错了？', a: 'explain 看 type/rows/Extra（Using filesort/temporary），用 force index 对比实际耗时与扫描行数，再看 optimizer_trace。' },
        { q: '优化器提示怎么用？', a: 'USE INDEX / FORCE INDEX / IGNORE INDEX / STRAIGHT_JOIN，谨慎使用，绑定后要随数据变化复核。' },
        { q: '怎么让优化器选对？', a: 'analyze table 更新统计、建更匹配的联合/覆盖索引、改写 SQL 减少回表与排序、必要时 force index 并定期复核。' },
      ],
    },

  ],
  'spring-ioc': [
    {
      title: '循环依赖六连问',
      levels: [
        { q: 'Spring 怎么解决循环依赖？', a: '用三级缓存提前暴露早期引用：A 实例化后把 ObjectFactory 放进三级，B 依赖 A 时从三级拿到早期 A（必要时生成代理）放进二级，B 完成后 A 继续填充。' },
        { q: '三级缓存分别是什么？', a: 'singletonObjects（成品）、earlySingletonObjects（早期引用，保证三级工厂只调一次、多个依赖方拿到同一个早期对象）、singletonFactories（ObjectFactory，用完即从三级移除）。' },
        { q: '为什么需要三级而不是两级？', a: '三级存的是工厂，只有在真正发生循环依赖时才调用 getEarlyBeanReference 生成代理；两级会在每次创建时都提前生成代理，破坏 AOP 时机。' },
        { q: '构造器注入为什么不行？', a: '对象还没实例化，无法提前暴露引用，Spring 直接抛 BeanCurrentlyInCreationException。' },
        { q: '还有哪些情况会失效？', a: 'prototype 作用域、@Async 等后置代理（它不在 getEarlyBeanReference 里提前代理，注入出去的是原始对象、最终却成了代理，一致性校验失败报错）、构造器注入；Spring Boot 2.6+ 默认禁止循环依赖，需要显式开启。' },
        { q: 'AOP 代理到底什么时候生成？', a: '正常在初始化后的 postProcessAfterInitialization（AbstractAutoProxyCreator）；循环依赖时在 getEarlyBeanReference 提前生成，保证注入的是代理。' },
      ],
    },
  ],
  mq: [
    {
      title: 'MQ 可靠性六连问',
      levels: [
        { q: '一条消息怎么保证不丢？', a: '三段：生产端确认（confirm/acks）、Broker 持久化 + 副本、消费端处理完再 ack。任何一段放松都会丢。' },
        { q: '生产端怎么确认？', a: 'Kafka 用 acks=all + 重试 + 幂等；RocketMQ 用同步发送 + sendStatus；RabbitMQ 用 publisher confirm + return。' },
        { q: 'Broker 怎么保证不丢？', a: '刷盘策略（同步/异步）+ 多副本（ISR/主从）+ min.insync.replicas；单副本 + 异步刷盘在宕机时会丢。' },
        { q: '消费端怎么保证？', a: '关闭自动 ack，处理完业务再手动提交 offset/ack；失败重试 + 死信队列兜底。' },
        { q: '重复消费怎么办？', a: '业务幂等：唯一键、状态机 CAS、去重表；MQ 只能保证 at-least-once，exactly-once 要靠业务或事务消息。' },
        { q: '顺序怎么保证？', a: '同一业务 key 路由到同一分区/队列，单消费者单线程消费；扩分区会破坏顺序。' },
      ],
    },
    {
      title: '分布式事务六连问',
      levels: [
        { q: '分布式事务有哪些方案？', a: '2PC/XA、TCC、Saga、本地消息表、事务消息、最大努力通知。按一致性要求与链路长度选。' },
        { q: '2PC 的问题是什么？', a: '同步阻塞、协调者单点、参与者宕机导致长时间锁资源，还有提交阶段「部分成功」的不一致窗口。' },
        { q: 'TCC 的三个阶段？', a: 'Try 预留资源、Confirm 确认执行、Cancel 取消释放；要处理空回滚、悬挂、幂等三个经典问题。' },
        { q: 'Saga 怎么补偿？', a: '正向链路逐步执行，失败时按反向顺序调用补偿接口；适合长事务，但隔离性弱，需要业务容忍中间态。' },
        { q: '本地消息表怎么工作？', a: '业务与消息记录在同一个本地事务里落库，定时任务投递 MQ，成功则标记；失败重试，消费端幂等。' },
        { q: '怎么选？', a: '强一致短事务用 2PC/TCC；长链路跨多服务用 Saga；只要最终一致用本地消息表/事务消息；对外通知用最大努力通知。' },
      ],
    },

    {
      title: 'RocketMQ 存储六连问',
      levels: [
        { q: 'RocketMQ 的存储结构？', a: 'CommitLog 存所有消息（顺序追加），ConsumeQueue 按 topic/queue 建索引（定长 20B），IndexFile 支持按 key 查。' },
        { q: '为什么这么设计？', a: '所有消息顺序写 CommitLog 提升吞吐；ConsumeQueue 小、可全部缓存，消费时先查索引再随机读 CommitLog。' },
        { q: '刷盘策略有哪些？', a: '同步刷盘（SYNC_FLUSH，不丢但慢）与异步刷盘（ASYNC_FLUSH，快但宕机可能丢）；按可靠性要求配。' },
        { q: '主从复制怎么工作？', a: '同步复制（主等从确认）与异步复制；经典主从下主挂不会自动升主，需手动切换，5.x 控制器模式可自动选主，异步复制可能丢未同步消息。' },
        { q: '事务消息怎么实现？', a: '先发半消息 → 执行本地事务 → commit/rollback；失败时 Broker 回查生产者的本地事务状态。' },
        { q: '重试和死信？', a: '消费失败进重试队列（%RETRY%），超过最大次数进死信队列（%DLQ%），需要人工处理。' },
      ],
    },

  ],

  redis: [
    {
      title: 'Redis 持久化与集群六连问',
      levels: [
        { q: 'RDB 和 AOF 有什么区别？', a: 'RDB 是某一时刻的快照，文件小、恢复快，但会丢最后一次快照后的数据；AOF 追加写命令，实时性好、文件大、恢复慢。Redis 4.0 起支持混合持久化（RDB 头 + AOF 尾）。' },
        { q: 'AOF 重写是怎么工作的？', a: 'fork 子进程根据当前数据生成新 AOF，主进程同时把新命令写入 aof_buf 与重写缓冲区；子进程完成后主进程把增量追加到新文件并替换旧文件，避免阻塞。' },
        { q: '主从复制的流程？', a: '从库发 psync，主库做一次全量（bgsave + 发送 RDB），之后增量传播；断线重连用 psync + repl_backlog 做部分重同步，避免全量。' },
        { q: '哨兵和 Cluster 怎么选？', a: '哨兵是「主从 + 监控 + 自动切换」，只有一个主写，容量受单机限制；Cluster 是分片，16384 个槽分布到多主，支持水平扩容。数据量大用 Cluster，只要高可用用哨兵。' },
        { q: 'Cluster 的槽迁移怎么进行？', a: '源节点标记 MIGRATING、目标标记 IMPORTING，逐个 key 迁移；客户端访问未迁移的 key 收到 ASK 重定向，迁移完成后用 MOVED 永久重定向。' },
        { q: '主从异步复制会丢数据吗？', a: '会。网络分区时旧主仍在写，切换后这部分写丢失；可以用 min-replicas-to-write 限制「至少 N 个从库确认才允许写」，但会降低可用性。' },
      ],
    },
    {
      title: '分布式锁六连问',
      levels: [
        { q: '怎么用 Redis 做分布式锁？', a: 'SET key value NX PX ttl：NX 保证互斥，PX 防死锁，value 用唯一 ID 标识持有者。' },
        { q: '为什么 value 要唯一？', a: '释放时要校验是不是自己的锁，避免「业务超时后锁被抢，旧请求把新持有者的锁删了」。' },
        { q: '释放怎么保证原子？', a: '用 Lua 脚本先比较 value 再 del，避免「比较完、del 前锁过期」的竞态。' },
        { q: '锁过期了业务还没执行完？', a: '看门狗续期：后台线程定期把 TTL 续到阈值（Redisson 默认 30s/10s），业务结束再主动释放。' },
        { q: '主从切换会丢锁吗？', a: '会：异步复制下主库写锁后宕机，从库还没同步就升主，另一个客户端能拿到同名锁。RedLock 有争议，强一致场景用 ZK/etcd。' },
        { q: 'ZK 的分布式锁怎么实现？', a: '临时顺序节点：每个客户端建节点，序号最小者持锁，其余 watch 前一个节点；会话断开节点自动删除，天然避免死锁。' },
      ],
    },

    {
      title: 'Redis 集群运维六连问',
      levels: [
        { q: 'Cluster 的槽和节点怎么分布？', a: '16384 个槽分给多个主节点，每个主节点带从节点；客户端按 CRC16(key) % 16384 路由。' },
        { q: '节点之间怎么通信？', a: 'gossip 协议：meet 握手、ping/pong 交换槽与状态、fail 判定；不需要中心节点。' },
        { q: '扩容时槽怎么迁移？', a: 'CLUSTER SETSLOT 标记 MIGRATING/IMPORTING，MIGRATE 逐个搬 key；客户端收到 ASK 重定向，完成后 MOVED。' },
        { q: '故障转移怎么发生？', a: '从节点发现主节点 fail，发起选举，需要多数主节点投票；当选后接管槽。' },
        { q: '集群有哪些限制？', a: '多 key 操作要在同槽（用 hash tag）、事务/Lua 不能跨槽、批量操作受限。' },
        { q: '日常怎么运维？', a: 'redis-cli --cluster check/fix 看槽覆盖，监控延迟、内存、主从偏移；扩容前先压测。' },
      ],
    },

  ],
  'spring-tx': [
    {
      title: 'Spring AOP 代理六连问',
      levels: [
        { q: 'Spring AOP 底层怎么实现？', a: '动态代理：有接口用 JDK Proxy，没有接口用 CGLIB 生成子类。Spring Boot 2.x 默认 CGLIB（proxy-target-class=true），避免接口缺失问题。' },
        { q: '代理对象在什么时候创建？', a: '在 Bean 初始化完成后，由 AbstractAutoProxyCreator 的 postProcessAfterInitialization 判断是否需要代理；循环依赖时则在 getEarlyBeanReference 提前创建。' },
        { q: '怎么判断一个 Bean 要不要代理？', a: '看容器里的 Advisor/Pointcut 是否匹配该类的方法；有匹配才创建代理，没有就返回原对象。' },
        { q: '事务是怎么织进代理的？', a: 'TransactionInterceptor 实现 MethodInterceptor，代理调用时先开启事务，执行业务方法，成功提交、异常回滚。' },
        { q: '为什么同类方法调用事务会失效？', a: 'this 调用不经过代理对象，拦截器不会执行；只有通过代理的调用才会被增强。' },
        { q: '怎么解决同类调用失效？', a: '注入自身代理（AopContext.currentProxy() 需 exposeProxy）、拆到另一个 Bean、或用 TransactionTemplate 手动控制。' },
      ],
    },
    {
      title: 'Spring 事务传播六连问',
      levels: [
        { q: '七种传播行为有哪些？', a: 'REQUIRED（默认，加入或新建）、REQUIRES_NEW（挂起当前、新开）、NESTED（保存点）、SUPPORTS（有就加入）、NOT_SUPPORTED（挂起）、MANDATORY（必须有）、NEVER（必须没有）。' },
        { q: 'REQUIRED 和 REQUIRES_NEW 的区别？', a: 'REQUIRED 加入当前事务，一起提交/回滚（内层抛异常即使被外层 catch，事务也已标记 rollback-only，外层提交时抛 UnexpectedRollbackException）；REQUIRES_NEW 挂起当前事务、新开一个，独立提交/回滚。' },
        { q: 'NESTED 和 REQUIRES_NEW 的区别？', a: 'NESTED 用保存点，内层回滚只回滚到保存点，外层回滚会一起回滚；REQUIRES_NEW 完全独立。' },
        { q: '什么时候用 REQUIRES_NEW？', a: '日志/审计/消息记录，主事务回滚也要保留；或失败不影响主流程的旁路操作。' },
        { q: '传播为什么会失效？', a: '自调用不走代理、方法是 private/final（Spring 6 起 CGLIB 代理下 protected 和包可见方法也能生效）、异常被 catch 吞掉、rollbackFor 没配（默认只回滚 RuntimeException 和 Error）。' },
        { q: '事务超时和只读？', a: 'timeout 控制事务最长执行时间；readOnly 提示数据库优化，避免不必要的锁与写。' },
      ],
    },

  ],
  kafka: [
    {
      title: 'Kafka 副本六连问',
      levels: [
        { q: '副本之间怎么同步？', a: 'Follower 主动向 Leader 发 Fetch 拉取消息，拉取后 LEO 推进；Leader 维护每个 Follower 的 LEO，据此算 ISR 与 HW。' },
        { q: 'ISR 是怎么维护的？', a: 'Follower 落后超过 replica.lag.time.max.ms 就被踢出 ISR；追上后再加回。ISR 只包含「跟得上」的副本。' },
        { q: 'HW 是怎么推进的？', a: 'HW = ISR 中最小的 LEO。消费者只能读到 HW 之前的消息，保证切换 Leader 后不会读到未同步的数据。' },
        { q: 'Leader 挂了怎么选新主？', a: 'Controller（KRaft 模式下由仲裁选举，Kafka 4.0 起彻底移除 ZooKeeper）从 ISR 中选一个副本当 Leader；如果开启 unclean.leader.election，可能选非 ISR 副本，代价是丢数据。' },
        { q: 'acks=all 就一定不丢吗？', a: '不一定，还要 min.insync.replicas ≥ 2 且 ISR 足够；如果 ISR 只剩 Leader，acks=all 退化为 acks=1，仍可能丢。' },
        { q: '副本同步的性能代价？', a: '跨机房复制增加延迟与带宽；批量 + 压缩能缓解；ISR 频繁抖动会拖慢写入，要调大 lag 阈值或排查网络。' },
      ],
    },
  ],
  'net-io': [
    {
      title: 'Netty 线程模型六连问',
      levels: [
        { q: 'Netty 的线程模型是什么？', a: 'BossGroup 负责 accept 连接，WorkerGroup 负责 IO 读写；每个 EventLoop 是一个单线程，绑定多个 Channel，串行处理事件避免锁。' },
        { q: '为什么一个 EventLoop 能管多个 Channel？', a: '基于 epoll 的事件驱动：一个线程 select 多个 fd，事件就绪后逐个处理；Channel 的所有事件都在同一个 EventLoop 上串行执行，天然无锁。' },
        { q: 'ChannelPipeline 怎么工作？', a: '每个 Channel 有一条 Handler 链，Inbound 事件从 head 到 tail，Outbound 从 tail 到 head；Handler 可以动态增删。' },
        { q: '耗时任务能直接写在 Handler 里吗？', a: '不能。EventLoop 被阻塞会导致该线程上所有 Channel 卡住；要丢到业务线程池（addLast 一个 DefaultEventExecutorGroup）。' },
        { q: '粘包拆包怎么解决？', a: '用 LengthFieldBasedFrameDecoder（长度字段）、LineBasedFrameDecoder（分隔符）或定长解码器；本质是给字节流加边界。' },
        { q: 'Netty 的零拷贝体现在哪？', a: 'ByteBuf 支持堆外内存与 Composite 零拷贝合并；FileRegion 用 sendfile 发文件；slice/duplicate 共享底层数组不复制。' },
      ],
    },
  ],
  'jvm-adv': [
    {
      title: 'JVM 调优六连问',
      levels: [
        { q: '调优第一步做什么？', a: '先度量：GC 日志、堆 dump、业务指标（P99/吞吐）；没有数据不调参，多数问题先定位是 GC、内存泄漏还是代码。' },
        { q: '堆大小怎么定？', a: '按存活对象大小与停顿目标定；Xmx/Xms 设成一样避免动态扩缩，新生代用 Xmn 或比例控制，别盲目求大。' },
        { q: '收集器怎么选？', a: '默认 G1，适合大多数场景；超大堆且要求亚毫秒停选用 ZGC；小堆低延迟可用 Shenandoah/ZGC。' },
        { q: '常见的 GC 问题有哪些？', a: '频繁 Young GC（新生代小/分配率高）、Full GC（晋升失败、元空间耗尽、大对象、显式 System.gc）、并发模式失败（CMS）。' },
        { q: '内存泄漏怎么排查？', a: 'jmap -dump 导出，MAT 看支配树与 GC Roots 引用链；常见是无界集合、缓存、ThreadLocal、监听器未注销。' },
        { q: '调优的边界在哪？', a: '参数只能缓解，根因多在代码：无界集合、大对象、缓存不设上限、连接未关。先改代码，再谈参数。' },
      ],
    },
    {
      title: 'JVM 字节码与类加载六连问',
      levels: [
        { q: '字节码文件里有什么？', a: '魔数 CAFEBABE、版本号、常量池、访问标志、字段/方法表、Code 属性（指令、异常表、行号表）。' },
        { q: '类加载的五个阶段？', a: '加载 → 验证 → 准备（静态变量零值）→ 解析（符号引用转直接引用）→ 初始化（执行 clinit）。' },
        { q: '双亲委派解决什么？', a: '保证核心类只由 Bootstrap 加载，防止同名类替换，也避免重复加载。' },
        { q: '为什么要破坏双亲委派？', a: 'SPI（JDBC 驱动）用线程上下文类加载器；Tomcat 每个 WebApp 独立加载器做隔离；热部署需要替换加载器。' },
        { q: '字节码增强怎么做的？', a: 'ASM/Javassist/ByteBuddy 在加载期或运行期修改字节码；AOP、监控、Mock 都靠它。' },
        { q: '类什么时候能被卸载？', a: '类加载器可回收、无实例、无 Class 引用；通常只有自定义加载器（如 Tomcat）才满足。' },
      ],
    },

    {
      title: 'JVM 性能诊断六连问',
      levels: [
        { q: '常用诊断工具？', a: 'jps、jstat、jstack、jmap、jcmd、arthas、MAT；按 CPU/内存/线程/GC 分类用。' },
        { q: 'CPU 高怎么查？', a: 'top -Hp 找线程，printf %x 转十六进制（JDK 17 及之前；新版如 JDK 25 的 nid 已是十进制，不用转），jstack 里搜 nid 找栈；arthas thread -n 更直接。' },
        { q: '内存持续上涨？', a: 'jstat -gcutil 看 GC 频率与老年代，jmap -dump 后用 MAT 看支配树与 GC Roots 引用链。' },
        { q: 'GC 频繁怎么定位？', a: '看分配率、新生代大小、晋升速率；对象朝生夕死却频繁 Full GC，多半是晋升失败或大对象。' },
        { q: '线程阻塞怎么查？', a: 'jstack 看 BLOCKED/WAITING 的栈与锁持有者，结合 jconsole 死锁检测。' },
        { q: '线上不重启怎么诊断？', a: 'arthas dashboard/trace/watch/ognl 动态观察，无需改代码与重启。' },
      ],
    },

  ],
  cache: [
    {
      title: '缓存三兄弟六连问',
      levels: [
        { q: '缓存穿透是什么？', a: '请求的数据在缓存和 DB 都不存在，每次都打到 DB。常见于恶意攻击或无效 ID。' },
        { q: '布隆过滤器怎么解决？', a: '位数组 + k 个哈希，插入时置位，查询时全为 1 才「可能存在」；不存在一定拒绝，存在有小概率误判。' },
        { q: '布隆的缺点？', a: '有误判率、标准布隆不能删除、容量要预估；数据量大时用计数布隆、定期重建或换 Cuckoo Filter。' },
        { q: '还有哪些方案？', a: '空值缓存（短 TTL）、互斥锁/单飞、接口限流与参数校验、布隆前置；组合使用，别只靠一种。' },
        { q: '缓存击穿呢？', a: '热点 key 过期瞬间大量请求打 DB；用互斥锁重建、逻辑过期、或永不过期 + 后台刷新。' },
        { q: '缓存雪崩呢？', a: '大量 key 同时失效或缓存集群故障；加随机 TTL、多级缓存、熔断降级、集群高可用。' },
      ],
    },
  ],
  cloud: [
    {
      title: 'Spring Cloud 六连问',
      levels: [
        { q: 'Spring Cloud 的核心组件有哪些？', a: '注册中心、配置中心、网关、负载均衡、熔断限流、链路追踪；按 Netflix/Alibaba 生态选。' },
        { q: '注册中心怎么选？', a: 'Nacos（AP/CP 可切、配置一体）、Eureka（AP）、Consul（CP）；看一致性与运维成本。' },
        { q: '网关做什么？', a: '路由转发、鉴权、限流、灰度、日志；Spring Cloud Gateway 基于 WebFlux，Nginx 做四/七层入口。' },
        { q: '熔断降级用什么？', a: 'Sentinel（规则丰富、控制台）或 Resilience4j；配半开、慢调用比例、异常比例。' },
        { q: '配置中心怎么推送？', a: '长轮询（Nacos 客户端 30s 拉取并对比 MD5）或长连接推送，变更秒级生效；要支持灰度、回滚、加密与变更审计。' },
        { q: '链路追踪怎么做？', a: '入口生成 TraceId，通过 HTTP/RPC header 透传，OTel/SkyWalking 采集；日志 MDC 串起来。' },
      ],
    },
  ],
  devops: [
    {
      title: 'K8s 调度六连问',
      levels: [
        { q: 'Pod 的调度流程？', a: 'API Server 接收 → Scheduler 过滤（资源/亲和/污点）→ 打分选节点 → kubelet 拉镜像启动。' },
        { q: '亲和性与反亲和性？', a: 'nodeAffinity 按节点标签选；podAffinity 聚合同类 Pod，podAntiAffinity 打散，提升可用性。' },
        { q: '污点和容忍？', a: 'Taint 让节点排斥 Pod，Toleration 让特定 Pod 允许上去；常用于专用节点与驱逐。' },
        { q: 'requests 和 limits 的区别？', a: 'requests 是调度依据与保障，limits 是上限；超 limits 会被限流或 OOMKilled，QoS 等级由此决定。' },
        { q: '三种探针的区别？', a: 'liveness 失败重启容器；readiness 失败摘流量；startup 保护慢启动，成功前不执行前两者。' },
        { q: '滚动更新怎么回滚？', a: 'maxSurge/maxUnavailable 控制节奏，ReplicaSet 保留历史版本，kubectl rollout undo 回滚。' },
      ],
    },
  ],
  boot: [
    {
      title: 'Spring Boot 自动配置六连问',
      levels: [
        { q: '自动配置是怎么生效的？', a: '@SpringBootApplication 里的 @EnableAutoConfiguration 导入 AutoConfigurationImportSelector，读取 META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports 里的配置类。' },
        { q: '条件注解起什么作用？', a: '@ConditionalOnClass / OnBean / OnMissingBean / OnProperty 等按需装配，保证只有依赖存在、用户没自定义时才生效。' },
        { q: '怎么排除某个自动配置？', a: '@SpringBootApplication(exclude=...) 或 spring.autoconfigure.exclude 配置。' },
        { q: '自定义 starter 怎么做？', a: '拆 autoconfigure 模块 + imports 文件 + 条件注解 + @ConfigurationProperties 绑定配置，业务方引入即生效。' },
        { q: '配置的优先级？', a: '命令行参数 > JVM 系统属性（-D）> 环境变量 > application-{profile}.yml > application.yml > 默认值，同名配置文件 jar 外的优先于 jar 内的；后加载覆盖先加载。' },
        { q: '启动流程的关键步骤？', a: 'SpringApplication.run：准备环境 → 创建上下文 → refresh（解析配置、启动容器、实例化单例）→ 发布就绪事件。' },
      ],
    },
  ],
  'es-deep': [
    {
      title: 'ES 段合并六连问',
      levels: [
        { q: '为什么需要段合并？', a: '每次 refresh 产生一个小段，段太多会拖慢查询、耗尽文件句柄；merge 把小段合并成大段。' },
        { q: '合并的过程？', a: '按 tiered 策略选大小相近的段，合并成新段并写入磁盘，最后替换旧段；期间删除标记被真正清理。' },
        { q: '合并的代价？', a: '大量磁盘 IO 与 CPU，可能影响写入与查询延迟；大段合并尤其明显。' },
        { q: '怎么控制合并？', a: '调大 refresh_interval 减少小段、限制 merge 线程数、低峰期执行、只读索引用 force merge。' },
        { q: 'force merge 什么时候用？', a: '只读索引/历史归档，在低峰期把段数 force merge 到 1，减少查询开销；写入索引不要用，会产生大量 IO 与写放大。' },
        { q: '删除和合并的关系？', a: '删除只是 .del 标记，merge 时才物理清除；所以频繁删除后要等 merge 才释放空间。' },
      ],
    },
  ],

  algo: [
    {
      title: '算法解题套路六连问',
      levels: [
        { q: '拿到题先做什么？', a: '看输入规模估复杂度（n≤20 可暴搜，n≤1e5 要 O(n log n)），再选数据结构，最后想边界。' },
        { q: '常见套路有哪些？', a: '双指针/滑动窗口、二分、DFS/BFS、DP、贪心、单调栈、并查集、前缀和/差分。' },
        { q: '怎么快速选套路？', a: '有序→二分/双指针；极值/计数→DP；连通/层序→DFS/BFS；区间→差分/线段树；括号/下一个更大→单调栈。' },
        { q: '怎么验证解法？', a: '先用手推小样例验证思路，再写暴力对拍随机数据，补边界（空、单元素、极值、重复）；最后估算复杂度是否达标。' },
        { q: '手写要注意什么？', a: '边界与空输入、整型溢出（用 long）、递归深度（栈溢出）、重复元素去重、原地修改的副作用、多线程可见性；写完先跑小样例。' },
        { q: '平时怎么准备？', a: '按专题刷（双指针/DP/图/树）、背模板（二分/并查集/回溯）、复盘错题写思路；面试前保持手感，简单题也要写，别只刷难题。' },
      ],
    },
  ],
  syscase: [
    {
      title: '秒杀系统六连问',
      levels: [
        { q: '秒杀的核心问题？', a: '瞬时高并发、超卖、刷单、系统雪崩；本质是「把有限的库存卖给有限的人」。' },
        { q: '怎么削峰？', a: '前端限流/答题/按钮置灰、网关限流、MQ 异步下单，把同步写变成异步。' },
        { q: '怎么防超卖？', a: 'Redis 预扣（Lua 原子）或 DB 乐观锁/唯一索引；扣减与订单要幂等。' },
        { q: '怎么防刷？', a: '实名与风控画像（设备/IP/行为）、接口频率限制、验证码/答题、黑名单、设备指纹；高风险请求进人工或延迟队列，避免脚本刷。' },
        { q: '库存怎么最终一致？', a: 'Redis 预扣 + 异步落库 + 定时对账回补；失败补偿与超时释放。' },
        { q: '怎么保证可用？', a: '秒杀独立部署、非核心功能降级、网关限流与熔断、库存预热、全链路压测、预案演练；宁可少卖，不能被打挂。' },
      ],
    },
  ],
  ds: [
    {
      title: '红黑树六连问',
      levels: [
        { q: '红黑树的五条性质？', a: '节点非红即黑；根是黑；叶子（NIL）是黑；红节点的子节点必须是黑；任一节点到其所有叶子的路径上黑节点数相同（黑高相等）。' },
        { q: '这些性质保证了什么？', a: '最长路径不超过最短路径的两倍（红黑交替），树高 O(log n)；插入最多 2 次、删除最多 3 次旋转，比 AVL 的严格平衡更省调整。' },
        { q: '插入怎么调整？', a: '新节点染红，若父节点是黑直接结束；父红则看叔叔：叔叔红→父叔染黑、祖父染红并上移；叔叔黑→按 LL/RR/LR/RL 旋转并重新染色。' },
        { q: '删除怎么调整？', a: '删红节点不影响黑高；删黑节点会导致黑高失衡，用兄弟节点的颜色与子节点情况分四类处理（借红、变色、旋转），必要时把双重黑上移。' },
        { q: '和 AVL 怎么选？', a: 'AVL 严格平衡（高度差 ≤1），查询略快但插删旋转多；红黑树弱平衡、插删代价小，工程里更常用（TreeMap、HashMap 树化、Linux CFS）。' },
        { q: '哪些地方真的用了红黑树？', a: 'TreeMap/TreeSet、HashMap 树化后的桶、Linux 内核 CFS 调度器与 epoll 的监听集合、Nginx 的定时器。' },
      ],
    },
  ],
  go: [
    {
      title: 'Go 六连问',
      levels: [
        { q: 'GMP 模型是什么？', a: 'G 是协程、M 是线程、P 是处理器；P 持有本地队列，G 排在 P 的队列里、由绑定 P 的 M 执行；P 的数量由 GOMAXPROCS 控制（默认核数）。' },
        { q: '为什么 Go 能开百万协程？', a: '协程栈初始 2KB 可增长，用户态调度，切换不陷内核；M 数量受限，G 数量可以很大。' },
        { q: 'channel 的底层？', a: '环形缓冲 + 发送/接收等待队列 + 锁；无缓冲时发送阻塞直到有人接收。' },
        { q: 'select 怎么工作？', a: '多路复用，多个 case 就绪时随机选，避免饥饿；default 非阻塞。' },
        { q: 'GC 是什么策略？', a: '三色标记 + 并发标记 + 混合写屏障，目标低停顿；STW 主要在标记开始/结束。' },
        { q: '内存逃逸怎么判断？', a: '编译器分析对象是否逃出函数；逃逸则堆分配，否则栈分配，可用 go build -gcflags=-m 看。' },
      ],
    },
  ],
  behavior: [
    {
      title: '行为面试六连问',
      levels: [
        { q: 'STAR 怎么讲？', a: 'Situation 背景、Task 目标、Action 你的动作、Result 结果；结果要量化，动作要体现你的判断。' },
        { q: '被追问「为什么这么做」？', a: '讲约束与备选方案，说明取舍依据，再给验证方式；不要只讲结论。' },
        { q: '失败经历怎么讲？', a: '选真实且有复盘的，讲你的责任、补救、后续改进；别甩锅。' },
        { q: '冲突怎么处理？', a: '先对齐目标与事实，再讲你的沟通动作与折中，最后结果；避免评价对方人品。' },
        { q: '优先级怎么排？', a: '影响 × 成本，和上级对齐目标；冲突时摆排期与影响让对方决策。' },
        { q: '反问问什么？', a: '团队目标、当前最大技术挑战、决策方式、成长路径；别问薪资加班。' },
      ],
    },
  ],
  'rag-agent': [
    {
      title: 'RAG 六连问',
      levels: [
        { q: 'RAG 的完整链路？', a: '文档解析 → 切块 → 向量化 → 入库 → 查询改写 → 检索 → 重排 → 拼上下文 → 生成 → 引用。' },
        { q: '切块怎么切？', a: '按语义/标题切，300-800 token，10-20% 重叠；表格代码单独处理。' },
        { q: '检索为什么不准？', a: '切块差、embedding 不匹配、查询与文档语义鸿沟；用混合检索 + 改写 + 重排。' },
        { q: '重排做什么？', a: '用 cross-encoder 对候选精排，提升 top-k 准确率，代价是延迟。' },
        { q: '怎么评估？', a: '召回率、忠实度、引用准确率、答案相关性；建黄金集离线评 + 线上抽检。' },
        { q: 'RAG 和微调怎么选？', a: '知识更新用 RAG，风格/格式用微调；生产常先 RAG，不够再 LoRA。' },
      ],
    },
  ],
  'algo-dp': [
    {
      title: 'DP 六连问',
      levels: [
        { q: 'DP 五步是什么？', a: '定义状态、转移方程、初始化、遍历顺序、返回结果。' },
        { q: '怎么判断能用 DP？', a: '有重叠子问题 + 最优子结构；暴力会重复计算。' },
        { q: '状态定义怎么想？', a: '问「到底在决定什么」，用下标/维度表示；先写暴力递归再改记忆化。' },
        { q: '遍历顺序怎么定？', a: '依赖谁就先算谁；一维背包必须倒序防重复选。' },
        { q: '空间怎么优化？', a: '滚动数组/一维数组，注意覆盖顺序。' },
        { q: '怎么验证？', a: '小样例手推 + 暴力对拍 + 边界（空/单元素）。' },
      ],
    },
  ],
  mvc: [
    {
      title: 'Spring MVC 六连问',
      levels: [
        { q: '一次请求怎么落到方法？', a: 'Tomcat 接连接 → DispatcherServlet → HandlerMapping 找 handler → HandlerAdapter 执行 → 参数解析 → 返回值处理 → 视图/JSON。' },
        { q: 'DispatcherServlet 九大组件？', a: 'HandlerMapping、HandlerAdapter、ViewResolver、HandlerExceptionResolver、MultipartResolver、LocaleResolver、ThemeResolver、RequestToViewNameTranslator、FlashMapManager（其中 ThemeResolver 在 Spring 6.0 废弃、7.0 移除，现在实际是八个）。' },
        { q: '拦截器和过滤器区别？', a: 'Filter 在 Servlet 容器层，Interceptor 在 Spring MVC 内，能拿到 handler；顺序：Filter → Interceptor → Controller。' },
        { q: '参数怎么绑定？', a: 'HandlerMethodArgumentResolver，@RequestParam/@RequestBody/@PathVariable 各有解析器。' },
        { q: '异常怎么处理？', a: '@ControllerAdvice + @ExceptionHandler 做全局处理，底层是 HandlerExceptionResolver 的实现 ExceptionHandlerExceptionResolver：先找 Controller 内的方法，再找 Advice，按异常类型就近匹配；Filter 里抛的异常它管不到。' },
        { q: 'Tomcat 线程模型？', a: 'Acceptor 接连接 → Poller 监听 → Worker 处理；NIO 默认。' },
      ],
    },
  ],
  rabbit: [
    {
      title: 'RabbitMQ 六连问',
      levels: [
        { q: 'Exchange 有哪几种？', a: 'direct 按 routingKey、topic 通配、fanout 广播、headers 按头。' },
        { q: '消息怎么路由？', a: 'Producer → Exchange → Binding → Queue；路由不到可配 mandatory 退回。' },
        { q: '怎么保证不丢？', a: 'publisher confirm、队列/消息持久化、消费手动 ack、Quorum 队列。' },
        { q: '重复消费怎么办？', a: '业务幂等：唯一键/去重表/状态机。' },
        { q: '死信队列怎么用？', a: '消息被拒/过期/队列满 → DLX → 死信队列，人工或补偿处理。' },
        { q: '和 Kafka 怎么选？', a: 'RabbitMQ 路由灵活、延迟低；Kafka 吞吐高、生态好。' },
      ],
    },
  ],
  bigdata: [
    {
      title: '大数据六连问',
      levels: [
        { q: '批处理和流处理区别？', a: '批处理有界数据、高吞吐；流处理无界数据、低延迟；Flink 一套引擎两种模式。' },
        { q: 'Lambda 和 Kappa 架构？', a: 'Lambda 批+流双链路；Kappa 只保留流，用重放处理历史。' },
        { q: '数据湖和数仓区别？', a: '数仓 schema-on-write、结构化；数据湖 schema-on-read、原始数据，湖仓一体融合。' },
        { q: 'Flink 怎么保证 exactly-once？', a: 'checkpoint + 两阶段提交 sink + 状态后端，端到端精确一次。' },
        { q: '数据倾斜怎么处理？', a: '加盐、两阶段聚合、broadcast join、提高并行度。' },
        { q: '小文件问题？', a: 'HDFS 元数据压力，合并/归档/对象存储。' },
      ],
    },
  ],
  es: [
    {
      title: 'ES 六连问',
      levels: [
        { q: '倒排索引是什么？', a: '词 → 文档列表；分词后建词典与 posting list，支持快速全文检索。' },
        { q: '写入流程？', a: 'buffer + translog → refresh 生成 segment → flush 落盘 → merge。' },
        { q: '为什么近实时？', a: 'refresh 默认 1s，新段先进文件系统缓存才可搜。' },
        { q: '深分页问题？', a: 'from+size 要合并排序，越深越慢；用 search_after。' },
        { q: '聚合怎么快？', a: 'doc_values 列存 + filter 缓存 + 预聚合。' },
        { q: '集群脑裂？', a: 'master 选举要多数派，7.x 自动 voting configuration。' },
      ],
    },
  ],
  juc: [
    {
      title: 'JUC 六连问',
      levels: [
        { q: 'CountDownLatch 和 CyclicBarrier 区别？', a: 'Latch 一次性、等事件；Barrier 可重用、等线程到齐。' },
        { q: 'Semaphore 怎么限流？', a: '许可证数量控制并发，acquire/release。' },
        { q: 'CompletableFuture 怎么编排？', a: 'thenApply/thenCompose/thenCombine/allOf，注意线程池。' },
        { q: '并发容器怎么选？', a: 'CHM 高并发读写、COW 读多写少、BlockingQueue 生产消费。' },
        { q: 'Atomic 原理？', a: 'CAS + volatile，ABA 用版本号。' },
        { q: 'ThreadLocal 在 JUC 里怎么用？', a: '每线程副本，线程池要 remove。' },
      ],
    },
  ],
  'dist-theory': [
    {
      title: '分布式理论六连问',
      levels: [
        { q: 'CAP 是什么？怎么选？', a: '一致性、可用性、分区容忍；P 必选，剩下在 C/A 间权衡，注册中心常选 AP，协调选 CP。' },
        { q: 'BASE 是什么？', a: '基本可用、软状态、最终一致；是对 CAP 中 A 的工程妥协。' },
        { q: '2PC 和 3PC 区别？', a: '3PC 加 CanCommit 与超时，减少阻塞但仍不能完全解决；工程多用 TCC/Saga/消息。' },
        { q: 'Paxos 和 Raft 区别？', a: 'Raft 是 Paxos 的工程化变体，强 leader、日志复制更易理解；etcd/Consul 用 Raft。' },
        { q: '一致性哈希解决什么？', a: '节点增减只迁移相邻区间；虚拟节点解决倾斜。' },
        { q: '脑裂怎么防？', a: '多数派选举、fencing token、租约；网络分区时少数派不可写。' },
      ],
    },
  ],
  'java-new': [
    {
      title: 'Java 新特性六连问',
      levels: [
        { q: 'Lambda 的底层？', a: 'invokedynamic + 方法句柄：编译期把 lambda 体脱糖成私有方法并生成 invokedynamic 指令，首次执行时由引导方法 LambdaMetafactory.metafactory 动态生成实现函数式接口的类并绑定调用点。' },
        { q: 'Stream 和 for 循环怎么选？', a: 'Stream 可读性强、易并行，但有装箱与创建开销；简单循环 for 更快。' },
        { q: 'Optional 该怎么用？', a: '表达「可能没有」，链式 map/orElse；别当参数、别滥用 get。' },
        { q: 'record 和 Lombok 区别？', a: 'record 是语言级不可变数据载体，自动 equals/hashCode/toString；Lombok 是编译期生成。' },
        { q: '虚拟线程适合什么？', a: 'IO 密集、高并发阻塞；CPU 密集无收益；JDK 21～23 在 synchronized 内阻塞会 pin，JDK 24 起（JEP 491）已解决。' },
        { q: '模块化解决了什么？', a: 'JDK9 模块化，强封装与依赖声明；实际项目用得少。' },
      ],
    },
  ],
  linux: [
    {
      title: 'Linux 排查六连问',
      levels: [
        { q: 'CPU 高怎么查？', a: 'top -Hp → 线程 ID 转十六进制（JDK 17 及之前；新版是十进制） → jstack 搜 nid；或 arthas thread -n。' },
        { q: '内存涨怎么查？', a: 'free/top 看 RSS，jstat 看堆，jmap dump + MAT。' },
        { q: '磁盘满怎么查？', a: 'df -h、du -sh *、lsof +L1 找已删除未释放。' },
        { q: '网络怎么查？', a: 'ss -tanp、ss -s、tcpdump、iftop。' },
        { q: '进程怎么查？', a: 'ps -ef、pgrep、/proc/PID/{status,fd,stack}。' },
        { q: '文件句柄耗尽？', a: 'ulimit -n、lsof | wc -l、/proc/sys/fs/file-nr。' },
      ],
    },
  ],
  security: [
    {
      title: '安全六连问',
      levels: [
        { q: '认证和授权区别？', a: '认证证明你是谁，授权决定你能做什么；网关做认证，服务做细粒度授权。' },
        { q: 'JWT 怎么用？安全吗？', a: '签名防篡改但不加密，别放敏感信息；要短有效期 + 刷新 token + 吊销名单。' },
        { q: 'OAuth2 四种模式？', a: '授权码（最常用）、简化、密码（废弃）、客户端凭证；第三方登录用授权码 + PKCE。' },
        { q: 'CSRF 怎么防？', a: 'SameSite Cookie、CSRF token、校验 Origin/Referer。' },
        { q: 'XSS 怎么防？', a: '输出转义、CSP、HttpOnly Cookie；富文本白名单。' },
        { q: '越权怎么防？', a: '每个接口校验数据归属，别只信前端传的 ID；水平/垂直越权都要防。' },
      ],
    },
  ],
  patterns: [
    {
      title: '设计模式六连问',
      levels: [
        { q: '单例怎么写最稳？', a: '枚举或静态内部类；双重检查要 volatile。' },
        { q: '工厂三兄弟区别？', a: '简单工厂 switch、工厂方法每产品一工厂、抽象工厂管产品族。' },
        { q: '代理模式用在哪？', a: 'AOP、RPC、懒加载；JDK 接口/CGLIB 子类。' },
        { q: '策略模式解决什么？', a: '把 if-else 分支抽成策略类，运行时选择；配合工厂/Map。' },
        { q: '模板方法呢？', a: '父类定骨架、子类填步骤；Spring 的 JdbcTemplate 就是。' },
        { q: '观察者用在哪？', a: '事件监听、发布订阅；Spring 的 ApplicationEvent。' },
      ],
    },
  ],
  jmm: [
    {
      title: 'JMM 六连问',
      levels: [
        { q: 'JMM 解决什么问题？', a: '定义多线程下读写的可见性、有序性与原子性规则，屏蔽硬件差异。' },
        { q: '可见性怎么保证？', a: 'volatile 写后刷主存并失效其他核缓存，读时从主存加载；synchronized 解锁前刷出。' },
        { q: '有序性怎么保证？', a: 'happens-before + 内存屏障，禁止指令重排；volatile 写前 StoreStore、写后 StoreLoad。' },
        { q: 'happens-before 有哪些？', a: '程序顺序、监视器锁、volatile、线程 start/join、中断、对象终结、传递性。' },
        { q: 'volatile 保证原子性吗？', a: '不保证，i++ 是读改写三步；用 AtomicInteger/synchronized。' },
        { q: '伪共享怎么解决？', a: '缓存行填充 @Contended，让变量独占缓存行。' },
      ],
    },
  ],
  lock: [
    {
      title: '锁六连问',
      levels: [
        { q: '对象头里存什么？', a: '对象头 = Mark Word（哈希、GC 年龄、锁状态，旧版本还有偏向线程 ID）+ Klass Pointer（类型指针），数组对象再加数组长度。' },
        { q: '偏向锁是什么？', a: '第一个线程 CAS 写 ThreadID，之后同线程零 CAS；有竞争才撤销。JDK 15 起默认关闭、JDK 18 移除，现代 JDK 已没有这一级。' },
        { q: '轻量级锁怎么工作？', a: '栈上 Lock Record + CAS 把 Mark Word 指向它；CAS 失败且非重入就直接膨胀，这一层不自旋。' },
        { q: '什么时候膨胀为重量级？', a: '轻量级 CAS 失败（真实竞争）或调用 wait() 时膨胀；进 ObjectMonitor 后先自适应自旋，抢不到再入队阻塞。' },
        { q: '死锁怎么排查？', a: 'jstack 打印 Found one Java-level deadlock；预防固定顺序/tryLock。' },
        { q: 'synchronized 和 ReentrantLock 怎么选？', a: '简单同步用 synchronized，需要超时/中断/公平/条件变量用 ReentrantLock。' },
      ],
    },
  ],
  'zk-rpc': [
    {
      title: 'ZK 与 Dubbo 六连问',
      levels: [
        { q: 'ZK 的角色和 znode？', a: 'Leader/Follower/Observer，znode 持久/临时/顺序，watch 监听变更。' },
        { q: 'ZK 怎么选主？', a: 'ZAB 协议，多数派投票，epoch 最大者胜。' },
        { q: 'watch 机制？', a: '一次性触发，客户端注册回调；适合配置/注册变更。' },
        { q: 'Dubbo 调用链？', a: 'Proxy → Cluster（容错）→ Directory（路由）→ LoadBalance → Invoker → 网络。' },
        { q: '注册中心作用？', a: '服务注册与发现，推送地址列表；ZK/Nacos。' },
        { q: '容错策略？', a: 'Failover 重试、Failfast、Failsafe、Forking、Broadcast。' },
      ],
    },
  ],
  'spring-src': [
    {
      title: 'Spring 源码六连问',
      levels: [
        { q: 'refresh 十二步？', a: 'prepare → obtain → prepareBeanFactory → postProcess → invokeBFPP → registerBPP → initMessage → initEvent → onRefresh → registerListeners → finishInit → finishRefresh。' },
        { q: 'BeanDefinition 谁注册？', a: 'ConfigurationClassPostProcessor 解析配置类。' },
        { q: 'BeanFactoryPostProcessor 和 BeanPostProcessor？', a: '前者改定义，后者改实例。' },
        { q: '循环依赖怎么解？', a: '三级缓存 + getEarlyBeanReference。' },
        { q: 'AOP 代理何时创建？', a: '初始化后 postProcessAfterInitialization；循环依赖时提前。' },
        { q: '常用扩展点？', a: 'BPP/BFPP/Aware/InitializingBean/ApplicationListener。' },
      ],
    },
  ],
  design: [
    {
      title: '场景设计六连问',
      levels: [
        { q: '秒杀怎么设计？', a: '前端限流 → 网关 → Redis 预扣 → MQ → DB，防超卖靠 Lua/唯一索引。' },
        { q: '幂等怎么做？', a: '唯一键/状态机/token/去重表。' },
        { q: '排行榜？', a: 'ZSet ZADD/ZREVRANGE，多榜合并。' },
        { q: '短链？', a: '发号器 + Base62 + 302，缓存热点。' },
        { q: '限流？', a: '令牌桶/漏桶/滑动窗口；分布式用 Redis+Lua，是因为判断和计数要多步原子执行，分开 GET/INCR 并发下会超放。' },
        { q: '库存扣减？', a: '预扣 + 异步落库 + 对账回补。' },
      ],
    },
  ],
  'design-adv': [
    {
      title: '场景进阶六连问',
      levels: [
        { q: 'IM 怎么设计？', a: '长连接网关 + 消息服务 + 离线存储 + 多端同步。' },
        { q: 'Feed 推拉？', a: '普通推、大 V 拉，收件箱 ZSet。' },
        { q: '支付链路？', a: '下单→支付→回调幂等→对账补偿。' },
        { q: '扫码登录？', a: '二维码 token + 手机确认 + 轮询/长连接。' },
        { q: '评论/点赞？', a: '计数缓存 + 异步落库 + 防刷。' },
        { q: '通知系统？', a: '模板 + 渠道 + 频控 + 去重。' },
      ],
    },
  ],
  'algo-tpl': [
    {
      title: '算法模板六连问',
      levels: [
        { q: '单调栈？', a: '找下一个更大/更小，栈存下标，遇破坏单调性弹出结算。' },
        { q: '单调队列？', a: '滑动窗口最值，队头保持最大/最小。' },
        { q: 'Trie？', a: '前缀树，插入/查询 O(L)，适合前缀匹配。' },
        { q: '并查集？', a: '路径压缩 + 按秩合并，连通性/Kruskal。' },
        { q: '线段树？', a: '区间改/区间查，懒标记下推。' },
        { q: '二分？', a: '左闭右开，找第一个 >= target。' },
      ],
    },
  ],
  handwrite: [
    {
      title: '手写组件六连问',
      levels: [
        { q: 'LRU？', a: 'HashMap + 双向链表，get 移头，put 超容删尾。' },
        { q: '线程池？', a: 'core→队列→max→拒绝，ctl 位运算。' },
        { q: '限流器？', a: '令牌桶按速率补令牌，懒计算。' },
        { q: '布隆？', a: '位数组 + k 哈希，存在误判。' },
        { q: '一致性哈希？', a: '环 + 虚拟节点，TreeMap.ceilingEntry。' },
        { q: '单例？', a: '枚举或静态内部类，DCL 要 volatile。' },
      ],
    },
  ],
  sysdesign: [
    {
      title: '系统设计六连问',
      levels: [
        { q: '4S 是什么？', a: 'Scenario/Storage/Service/Scale。' },
        { q: '容量怎么估？', a: '日增×副本×天数，QPS/单机定机器，留余量。' },
        { q: '一致性怎么选？', a: '按业务容忍度，强一致加锁，最终一致补偿。' },
        { q: '存储怎么选？', a: '关系型/文档/KV/搜索/时序，按查询模式。' },
        { q: '怎么演进？', a: '绞杀者、防腐层、开关。' },
        { q: '成本怎么控？', a: '按 QPS 与存储估，留 30-50%。' },
      ],
    },
  ],
  storage: [
    {
      title: '分布式存储六连问',
      levels: [
        { q: '对象存储模型？', a: 'bucket/key 扁平，整体读写。' },
        { q: 'HDFS 架构？', a: 'NameNode 元数据 + DataNode 块 + 3 副本。' },
        { q: '副本 vs EC？', a: '副本恢复快成本高，EC 省空间重建慢。' },
        { q: '元数据放哪？', a: '集中式有单点，分布式可扩展。' },
        { q: '扩容怎么均衡？', a: '分片 + 再平衡，一致性哈希减少迁移。' },
        { q: '小文件？', a: '合并归档/对象存储，避免压垮 NameNode。' },
      ],
    },
  ],
  'cpp-py': [
    {
      title: 'C++/Python 六连问',
      levels: [
        { q: 'C++ 内存布局？', a: '栈/堆/全局/常量，对象含 vptr + 对齐。' },
        { q: 'RAII 是什么？', a: '构造获取、析构释放，智能指针。' },
        { q: 'Python GIL？', a: '同一时刻一个线程执行字节码，CPU 密集用多进程。' },
        { q: '解释器执行？', a: '编译成字节码 → 虚拟机执行。' },
        { q: '协程？', a: '用户态调度，asyncio/goroutine。' },
        { q: '怎么选语言？', a: '性能 C++、并发 Go、开发效率 Python。' },
      ],
    },
  ],
  testing: [
    {
      title: '测试六连问',
      levels: [
        { q: '单测怎么写？', a: '测行为、mock 外部、边界与异常。' },
        { q: '集成测试？', a: '真实依赖/容器，验证链路。' },
        { q: '契约测试？', a: '消费者驱动，防接口不兼容。' },
        { q: '覆盖率？', a: '核心 70-80%，别唯指标。' },
        { q: '故障演练？', a: '混沌工程注入延迟/异常，验证熔断。' },
        { q: 'CI 门禁？', a: '编译/单测/静态检查/安全扫描。' },
      ],
    },
  ],
  llm: [
    {
      title: 'LLM 六连问',
      levels: [
        { q: 'Transformer 核心？', a: '自注意力 + 前馈 + 残差，并行处理序列。' },
        { q: '注意力怎么算？', a: 'QK^T 缩放 softmax 乘 V。' },
        { q: '采样参数？', a: 'temperature/top-p/top-k。' },
        { q: '幻觉？', a: '预测下一个 token 而非查事实，RAG/工具/引用缓解。' },
        { q: '上下文窗口？', a: 'token 上限，长文要切块/摘要。' },
        { q: '成本在哪？', a: 'prefill 算力 + decode 带宽 + KV cache。' },
      ],
    },
  ],
  spark: [
    {
      title: 'Spark 六连问',
      levels: [
        { q: 'RDD 是什么？', a: '不可变分区集合，血缘容错。' },
        { q: 'DAG 怎么切？', a: '宽依赖切 stage。' },
        { q: 'shuffle 怎么做？', a: 'map 写索引+数据，reduce 拉取。' },
        { q: '内存怎么管？', a: '执行/存储统一内存，可借用。' },
        { q: '倾斜怎么办？', a: '加盐/两阶段聚合/broadcast。' },
        { q: '怎么调优？', a: '分区数、序列化、并行度、缓存。' },
      ],
    },
  ],
  flink: [
    {
      title: 'Flink 六连问',
      levels: [
        { q: '事件时间是什么？', a: '按数据时间戳，配水位线。' },
        { q: '水位线？', a: '表示时间进度，触发窗口。' },
        { q: '窗口类型？', a: '滚动/滑动/会话。' },
        { q: '状态后端？', a: '内存/RocksDB。' },
        { q: 'Checkpoint？', a: 'barrier 对齐 + 快照 + 恢复。' },
        { q: '精确一次？', a: '可重放 source + CKPT + 2PC sink。' },
      ],
    },
  ],
  'java-basic': [
    {
      title: 'Java 基础五连问',
      levels: [
        { q: '值传递还是引用传递？', a: '只有值传递：基本类型传值，对象传引用的副本。' },
        { q: 'equals 和 hashCode 契约？', a: 'equals 相等则 hashCode 必须相等；重写 equals 必须重写 hashCode。' },
        { q: 'String 为什么不可变？', a: 'final 类 + 私有 final 数组，返回新对象；常量池与线程安全。' },
        { q: '泛型擦除？', a: '编译期替换为上界，运行时对象不带类型实参（声明处的泛型签名仍在 Signature 属性里，可反射读取）。' },
        { q: '异常怎么选？', a: '业务用 unchecked + 全局处理，资源用 try-with-resources。' },
      ],
    },
  ],
  'jvm-memory': [
    {
      title: 'JVM 内存五连问',
      levels: [
        { q: '运行时数据区？', a: 'PC/栈/本地方法栈线程私有；堆/元空间共享；直接内存本地。' },
        { q: '对象创建过程？', a: '类加载检查 → 分配 → 零值 → 对象头 → init。' },
        { q: '对象布局？', a: '对象头 + 实例数据 + 对齐填充。' },
        { q: '逃逸分析？', a: '未逃逸可标量替换（HotSpot 以此代替栈上分配）、锁消除。' },
        { q: 'OOM 怎么查？', a: 'dump + MAT，看支配树与 GC Roots。' },
      ],
    },
  ],
  'db-adv': [
    {
      title: '数据库进阶五连问',
      levels: [
        { q: '什么时候分库分表？', a: '单表数据/连接数到瓶颈，先索引/归档/读写分离。' },
        { q: '分片键怎么选？', a: '高基数、查询必带、分布均匀。' },
        { q: '主从延迟怎么办？', a: '强一致读主，半同步/等 GTID。' },
        { q: '连接池怎么配？', a: '按 DB 核数×2-4，设超时与校验。' },
        { q: '大表 DDL？', a: 'Online DDL / gh-ost，避开高峰。' },
      ],
    },
  ],
  'mysql-kernel': [
    {
      title: 'MySQL 内核五连问',
      levels: [
        { q: 'Buffer Pool 作用？', a: '缓存页，减少磁盘 IO；LRU 分代防污染。' },
        { q: 'redo/undo/binlog？', a: 'redo 崩溃恢复，undo 回滚/MVCC，binlog 复制。' },
        { q: '两阶段提交？', a: 'redo prepare → binlog → redo commit。' },
        { q: '主从复制？', a: 'dump → relay → SQL 线程回放。' },
        { q: '组提交？', a: '合并 fsync，降刷盘开销。' },
      ],
    },
  ],
  web: [
    {
      title: 'Web 基础五连问',
      levels: [
        { q: 'HTTP 缓存？', a: '强缓存 Cache-Control，协商缓存 ETag/Last-Modified。' },
        { q: 'DNS 解析？', a: '递归/迭代，浏览器/系统/ hosts 缓存。' },
        { q: 'WebSocket？', a: '握手升级，全双工，心跳重连。' },
        { q: 'CORS？', a: '预检 OPTIONS，Access-Control-* 头。' },
        { q: 'HTTP/2/3？', a: '多路复用；QUIC 解决 TCP 队头阻塞。' },
      ],
    },
  ],
  nginx: [
    {
      title: 'Nginx 五连问',
      levels: [
        { q: '为什么快？', a: '多进程 + epoll + 零拷贝。' },
        { q: '负载均衡？', a: '轮询/加权/ip_hash/least_conn。' },
        { q: '限流？', a: 'limit_req 漏桶 + limit_conn。' },
        { q: '缓存？', a: 'proxy_cache + TTL。' },
        { q: '与网关分工？', a: 'Nginx 入口，Gateway 业务路由。' },
      ],
    },
  ],
  perf: [
    {
      title: '性能优化五连问',
      levels: [
        { q: '先做什么？', a: '度量 P99/火焰图/链路。' },
        { q: '怎么定位？', a: 'JVM/DB/缓存/网络分层。' },
        { q: '接口慢？', a: '串行改并行、批量化、异步。' },
        { q: 'DB 慢？', a: '索引/慢查询/连接池。' },
        { q: '怎么验证？', a: '只改一个变量，压测复测。' },
      ],
    },
  ],
  arch: [
    {
      title: '计算机组成五连问',
      levels: [
        { q: '缓存行与伪共享？', a: '64B，填充/@Contended。' },
        { q: '流水线？', a: '取指/译码/执行/写回，分支预测失败清空。' },
        { q: 'MESI？', a: '四态缓存一致性。' },
        { q: '零拷贝？', a: 'sendfile/mmap 减少拷贝与切换。' },
        { q: '页表与 TLB？', a: '多级页表，TLB 缓存。' },
      ],
    },
  ],
  'algo-array': [
    {
      title: '数组与字符串五连问',
      levels: [
        { q: '双指针？', a: '有序求和/去重，左右收缩。' },
        { q: '滑动窗口？', a: '维护区间与计数。' },
        { q: '二分？', a: '左闭右开，找边界。' },
        { q: 'KMP？', a: 'next 数组失配跳转。' },
        { q: '前缀和？', a: '区间和 O(1)。' },
      ],
    },
  ],
  'algo-tree': [
    {
      title: '树与图五连问',
      levels: [
        { q: '遍历？', a: '前中后序 DFS，层序 BFS。' },
        { q: '并查集？', a: '路径压缩 + 按秩。' },
        { q: '最短路？', a: 'Dijkstra/Bellman-Ford/Floyd。' },
        { q: '最小生成树？', a: 'Kruskal/Prim。' },
        { q: '拓扑排序？', a: '入度队列，判环。' },
      ],
    },
  ],
  'algo-mass': [
    {
      title: '海量数据五连问',
      levels: [
        { q: '去重？', a: '布隆/分桶。' },
        { q: 'TopK？', a: '小顶堆/分桶。' },
        { q: '基数统计？', a: 'HyperLogLog。' },
        { q: '频率？', a: 'Count-Min Sketch。' },
        { q: '位运算？', a: 'n&(n-1)、异或。' },
      ],
    },
  ],
  ops: [
    {
      title: '可观测性五连问',
      levels: [
        { q: '三大支柱？', a: '指标/日志/链路。' },
        { q: '告警怎么设计？', a: '黄金信号 + 分级 + 可执行。' },
        { q: 'SLO？', a: 'SLI/目标/错误预算。' },
        { q: '链路追踪？', a: 'TraceId 透传 + OTel。' },
        { q: '排障顺序？', a: '先看指标再下钻日志/链路。' },
      ],
    },
  ],
  'arch-design': [
    {
      title: '架构设计五连问',
      levels: [
        { q: 'DDD 落地？', a: '事件风暴划上下文，聚合保一致。' },
        { q: '怎么拆服务？', a: '业务能力/数据/团队。' },
        { q: '中台？', a: '复用与耦合的取舍。' },
        { q: '多活？', a: '单元化 + 同步 + 调度。' },
        { q: '演进？', a: '绞杀者/防腐层/开关。' },
      ],
    },
  ],
  'ai-eng': [
    {
      title: 'AI 工程五连问',
      levels: [
        { q: 'Prompt 怎么组织？', a: '角色/任务/约束/示例/输出格式。' },
        { q: 'Function Calling？', a: '模型输出调用意图，宿主执行。' },
        { q: 'MCP？', a: '工具接入标准协议。' },
        { q: '向量库？', a: 'HNSW/过滤/混合检索。' },
        { q: '评测？', a: '黄金集 + 在线指标 + 回归门禁。' },
      ],
    },
  ],
  ha: [
    {
      title: '高可用五连问',
      levels: [
        { q: '高可用是什么？', a: '部分故障仍可服务，按 SLA 的 9 衡量。' },
        { q: '怎么做到？', a: '冗余 + 故障检测 + 自动切换 + 降级。' },
        { q: '熔断三态？', a: '关闭/打开/半开。' },
        { q: '限流算法？', a: '令牌桶/漏桶/滑动窗口。' },
        { q: 'RTO/RPO？', a: '恢复时间/恢复点目标。' },
      ],
    },
  ],
  os: [
    {
      title: '操作系统五连问',
      levels: [
        { q: '进程和线程？', a: '资源分配 vs 调度单位。' },
        { q: '虚拟内存？', a: '页表 + TLB + 缺页 + Swap。' },
        { q: 'IO 多路复用？', a: 'select/poll/epoll。' },
        { q: '零拷贝？', a: 'sendfile/mmap。' },
        { q: '死锁条件？', a: '互斥/持有等待/不可剥夺/循环等待。' },
      ],
    },
  ],
};
