export const QA_EXTRA55 = {
  'java-new': [
    { q: 'Java 8→21 的新特性怎么串起来讲？', tag: '高频', a: '语法：lambda/Stream、var、record、sealed、模式匹配、文本块；运行时：虚拟线程（结构化并发到 JDK 25 仍是预览，不能算进已转正特性）；模块化 JPMS。按「写得更少 → 跑得更快 → 结构更稳」串。', follow: [{ q: 'record 和 Lombok？', a: 'record 是不可变数据载体，编译期生成访问器；Lombok 是编译期插桩，二者可互补。' }, { q: '虚拟线程适合什么？', a: 'IO 密集高并发；CPU 密集无收益，注意 pinning。' }, { q: 'sealed 解决什么？', a: '限制继承体系，配合模式匹配做穷尽检查。' }] },
  ],
  'handwrite': [
    { q: '手写题怎么准备最有效？', tag: '必考', a: '按模板背 6 类：LRU/LFU、单例、线程池、生产者消费者、限流器、简易 Spring（IOC/AOP）。每类能手写核心数据结构 + 并发边界。', follow: [{ q: 'LRU 关键点？', a: 'HashMap + 双向链表，get/put O(1)，注意并发版加锁或分段。' }, { q: '单例线程安全？', a: '静态内部类或双重检查 + volatile。' }, { q: '手写线程池考什么？', a: '核心线程、队列、拒绝策略、关闭流程。' }] },
  ],
  'ds': [
    { q: '数据结构怎么按场景选？', tag: '高频', a: '查多改少用数组/哈希，频繁插删用链表，范围查询用树（B+树/跳表），TopK 用堆，去重/判存在用位图/布隆，图用邻接表。', follow: [{ q: '跳表和平衡树怎么选？', a: '跳表实现简单、并发友好；红黑树旋转多但内存紧凑。' }, { q: '布隆过滤器缺点？', a: '有假阳性、不能删除（计数布隆可删）。' }, { q: '堆适合什么？', a: 'TopK、定时器、优先队列。' }] },
  ],
  'spark': [
    { q: 'Spark 的宽窄依赖和 Shuffle 怎么讲？', tag: '高频', a: '窄依赖父分区只对应一个子分区（map/filter），宽依赖要 Shuffle（groupByKey/join）；Shuffle 落盘、网络传输是性能瓶颈，尽量预聚合（reduceByKey）和广播小表。', follow: [{ q: '为什么 groupByKey 差？', a: '不做 map 端聚合，全量 shuffle。' }, { q: '数据倾斜怎么办？', a: '加盐打散、广播 join、拆分热点 key。' }, { q: 'Stage 怎么切？', a: '遇宽依赖切 Stage，DAG 调度按 Stage 提交。' }] },
  ],
  'flink': [
    { q: 'Flink 的 Checkpoint 和 Exactly-Once 怎么实现？', tag: '高频', a: '基于 Chandy-Lamport 的屏障对齐做分布式快照，状态后端存 Checkpoint；Exactly-Once 靠 Checkpoint + 两阶段提交 Sink（如 Kafka 事务）。', follow: [{ q: 'Barrier 对齐是什么？', a: '等所有输入到齐再快照，保证一致性；非对齐可降延迟但状态更大。' }, { q: '反压怎么发现？', a: 'Web UI 反压指标、checkpoint 变慢、消费 lag。' }, { q: '端到端 EOS 条件？', a: 'Source 可重放 + 状态一致 + Sink 事务/幂等。' }] },
  ],
  'testing': [
    { q: '测试金字塔怎么落地？', tag: '高频', a: '大量单元测试（快、隔离）、适量集成测试（DB/MQ）、少量端到端；CI 里单测必过，集成测试按需，E2E 放夜间。', follow: [{ q: '单测怎么隔离依赖？', a: 'Mock/Stub，接口注入；避免连真实 DB。' }, { q: '覆盖率怎么看？', a: '看核心链路而非总行数，防止为覆盖率写空测试。' }, { q: '契约测试？', a: '服务间用 Pact/OpenAPI 校验，防联调才发现不兼容。' }] },
  ],
};
