/** G2 Spark / G3 Flink */
export const G2 = {
  id: 'spark', track: 'G', num: 'G2', title: 'Spark 核心',
  kicker: 'RDD · DAG · Shuffle', sub: '把计算拆成 DAG，再按宽窄依赖切 stage',
  scene: 'spark', status: 'ready', freq: '高频',
  altScenes: [{ id: 'sparkdag', label: 'DAG/stage' }],
  intuition: 'Spark 的题围绕三件事：<em>数据怎么抽象</em>（RDD/DataFrame）、<em>计算怎么切</em>（窄依赖并行、宽依赖 shuffle 切 stage）、<em>失败怎么恢复</em>（血缘重算 + checkpoint）。',
  numbers: [{v:'RDD',l:'不可变分布式集合'},{v:'DAG',l:'有向无环图'},{v:'2',l:'窄/宽依赖'},{v:'200',l:'默认 shuffle 分区'}],
  mechanism: [
    'RDD：不可变、可分区、可并行计算；只记录血缘（lineage），不存数据本身。',
    'DAG：action 触发时把 transformation 串成 DAG，按宽依赖切 stage，每个 stage 一批 task。',
    '窄依赖：父分区只被一个子分区使用（map/filter），可流水线；宽依赖：shuffle，需要落盘与网络传输。',
    'Shuffle：map 端写索引+数据文件，reduce 端拉取；分区数、序列化、combiner 决定性能。',
    '缓存与容错：cache/persist 存内存或磁盘；失败按血缘重算，长血缘用 checkpoint 截断。',
    'Spark SQL：Catalyst 优化器 + Tungsten 代码生成；DataFrame 比 RDD 更容易优化。',
    '资源：Driver 负责任务编排，Executor 跑 task；可跑 YARN/K8s/Standalone。',
    '数据倾斜：少数 key 数据量大，用加盐、两阶段聚合、broadcast join。',
  ],
  qa: [
    { q: 'RDD 是什么？有什么特点？', tag: '必答', a: '弹性分布式数据集：不可变、可分区、可并行；只存血缘不存数据，失败可重算；支持 cache/persist 与 checkpoint。', follow: [{ q: '和 DataFrame 区别？', a: 'DataFrame 有 schema，能走 Catalyst 优化。' }, { q: '弹性指什么？', a: '分区可增减、失败可恢复。' }] },
    { q: '宽依赖和窄依赖的区别？', tag: '必答', a: '窄依赖父分区只被一个子分区使用（map/filter），可流水线；宽依赖需要 shuffle（groupByKey/join），是 stage 的切分点。', follow: [{ q: '为什么要切 stage？', a: 'shuffle 要等上游全部写完。' }, { q: '哪个更容易恢复？', a: '窄依赖重算范围小。' }] },
    { q: 'Shuffle 怎么优化？', tag: '高频', a: '减少分区数、用 map-side combine（reduceByKey）、调序列化（Kryo）、避免 groupByKey、倾斜时加盐/两阶段聚合。', follow: [{ q: 'groupByKey 和 reduceByKey？', a: '后者先本地聚合，网络传输少。' }, { q: 'shuffle 文件在哪？', a: 'Executor 本地磁盘，由 BlockManager 管理。' }] },
  ],
  code: { label: 'WordCount 与宽窄依赖', src: `val rdd = sc.textFile("hdfs:///input")
  .flatMap(_.split(" "))      // 窄
  .map((_, 1))                // 窄
  .reduceByKey(_ + _)         // 宽：shuffle
  .filter(_._2 > 10)          // 窄
rdd.cache()
rdd.saveAsTextFile("hdfs:///out")` },
  traps: ['把 RDD 说成存数据', '认为所有 transformation 都立即执行（懒执行）', 'groupByKey 代替 reduceByKey'],
  links: [{ t: 'Spark · RDD Programming Guide', y: '3.5', url: 'https://spark.apache.org/docs/latest/rdd-programming-guide.html' }],
  quiz: [
    { q: '哪个是宽依赖？', options: ['map', 'filter', 'groupByKey', 'flatMap'], answer: 2, why: 'groupByKey 需要 shuffle。' },
    { q: 'RDD 的容错靠？', options: ['副本', '血缘重算', 'WAL', '快照'], answer: 1, why: 'lineage 重算，checkpoint 可截断。' },
    { q: 'Spark 的懒执行指？', options: ['action 才触发', '不执行', '只跑一个 task', '缓存后才执行'], answer: 0, why: 'transformation 只记录，action 触发 DAG。' },
  ],
};

export const G3 = {
  id: 'flink', track: 'G', num: 'G3', title: 'Flink 流处理',
  kicker: '事件时间 · 水位线 · Checkpoint', sub: '流是主角，批是流的特例',
  scene: 'flink', status: 'ready', freq: '高频',
  altScenes: [{ id: 'flinkck', label: 'Checkpoint' }],
  intuition: 'Flink 的题围绕三件事：<em>时间怎么定</em>（事件时间 + 水位线）、<em>状态怎么存</em>（状态后端 + checkpoint）、<em>一致性怎么保</em>（barrier 对齐 + 两阶段提交）。',
  numbers: [{v:'WM',l:'水位线'},{v:'CKPT',l:'检查点'},{v:'2PC',l:'端到端精确一次'},{v:'RocksDB',l:'大状态后端'}],
  mechanism: [
    '事件时间 vs 处理时间：事件时间按数据自带时间戳，处理时间按机器时间；水位线表示「小于该时间的数据已到齐」。',
    '窗口：滚动、滑动、会话；allowedLateness 处理迟到数据，sideOutput 收集超迟。',
    '状态：keyed state（Value/List/Map）与 operator state；状态后端用内存或 RocksDB。',
    'Checkpoint：JobManager 触发 barrier，算子对齐后快照状态到持久化存储，失败从最近 checkpoint 恢复。',
    '精确一次：checkpoint + 两阶段提交 sink（如 Kafka），端到端 exactly-once。',
    '背压：下游处理慢导致上游阻塞，Flink 用信用机制；看 checkpoint 时长与 busy 指标。',
    '维表 join：lookup join 实时查维表，或广播维表。',
    '反压与资源：并行度、slot、网络缓冲决定吞吐。',
  ],
  qa: [
    { q: '水位线是什么？', tag: '必答', a: '事件时间的进度标记，表示「时间戳 ≤ 水位线的数据已到齐」；用于触发窗口计算，迟到数据靠 allowedLateness/sideOutput 处理；多分区时水位线取最小，空闲分区要开 withIdleness，避免窗口不触发。', follow: [{ q: '水位线怎么生成？', a: '周期性或按元素生成。' }, { q: '乱序怎么办？', a: '设 out-of-orderness 延迟。' }] },
    { q: 'Checkpoint 的原理？', tag: '必答', a: 'JobManager 注入 barrier，算子收到后对齐（或非对齐）并快照本地状态到 HDFS/S3，完成后通知；失败从最近成功 checkpoint 恢复。', follow: [{ q: '对齐会阻塞吗？', a: '会，非对齐 checkpoint 可缓解。' }, { q: '和 savepoint 区别？', a: 'savepoint 手动、可迁移。' }] },
    { q: 'Flink 怎么做到端到端精确一次？', tag: '高频', a: 'source 可重放 + checkpoint 保存状态与位点 + 两阶段提交 sink（预提交到 checkpoint 完成再提交）。', follow: [{ q: 'sink 不支持 2PC？', a: '退化为至少一次，需幂等。' }, { q: 'barrier 对齐？', a: '保证快照一致。' }] },
  ],
  code: { label: '事件时间窗口', src: `// Flink 1.12 起事件时间就是默认，setStreamTimeCharacteristic 已废弃，无需再调
DataStream<Event> s = env.addSource(...)
  .assignTimestampsAndWatermarks(
     WatermarkStrategy.<Event>forBoundedOutOfOrderness(Duration.ofSeconds(5))
       .withTimestampAssigner((e, ts) -> e.ts));
s.keyBy(Event::getUid)
 .window(TumblingEventTimeWindows.of(Time.minutes(1)))
 .aggregate(new CountAgg(), new WindowResult());` },
  traps: ['混淆事件时间与处理时间', '以为 checkpoint 等于 exactly-once', '忽略背压与并行度'],
  links: [{ t: 'Flink · Docs', y: '1.19', url: 'https://nightlies.apache.org/flink/flink-docs-stable/' }],
  quiz: [
    { q: '水位线的作用？', options: ['限流', '表示事件时间进度', '做 checkpoint', '分区'], answer: 1, why: '触发窗口，表示数据到齐。' },
    { q: '端到端精确一次需要？', options: ['只有 checkpoint', '可重放 source + checkpoint + 2PC sink', '只有 2PC', '只有幂等'], answer: 1, why: '三者配合。' },
    { q: '背压通常看？', options: ['CPU', 'checkpoint 时长与 busy', '磁盘', '网络'], answer: 1, why: '反压会拖长 checkpoint。' },
  ],
};
