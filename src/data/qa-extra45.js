export const QA_EXTRA45 = {
  'mysql-index': [
    { q: '慢查询日志怎么开、怎么分析？', tag: '必考', a: 'slow_query_log=ON、long_query_time（线上 0.5–1s）、slow_query_log_file；分析用 mysqldumpslow -s t 按耗时排序，或 pt-query-digest 出 TOP SQL 的次数、总耗时、扫描行数占比。', follow: [{ q: '开了日志却没记录？', a: '阈值太大、log_output=TABLE 写进了 mysql.slow_log、或只改了文件名没开 slow_query_log。' }, { q: 'pt-query-digest 看什么？', a: '总耗时占比、调用次数、Rows_examined / Rows_sent 比例、锁等待时间。' }, { q: '线上一直开着吗？', a: '可以常开，但阈值别太低；日志量大时采样，或用 performance_schema 补充。' }] },
    { q: '慢日志定位到 SQL 之后怎么优化？', tag: '高频', a: 'EXPLAIN 看 type / key / rows / Extra；补联合索引减少回表、改写深分页、拆大事务、避免函数或隐式转换导致索引失效；优化后用 pt-query-digest 对比扫描行数与 P99。', follow: [{ q: 'Rows_examined 远大于 Rows_sent？', a: '索引选择性差或没走索引，先看执行计划。' }, { q: '怎么证明优化有效？', a: '压测对比 + 慢日志条数与耗时分布，别只看单条 EXPLAIN。' }] },
  ],
  'jvm-memory': [
    { q: 'OOM 时怎么自动留证据？', tag: '必考', a: '-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/data/dump 让 OOM 时自动 dump；再加 -XX:+ExitOnOutOfMemoryError 控制退出；结合 GC 日志判断是堆、Metaspace 还是直接内存。', follow: [{ q: 'dump 太大怎么办？', a: '限制目录并做清理策略；JDK 17+ 可用 -XX:HeapDumpGzipLevel 压缩。' }, { q: 'jhat 还能用吗？', a: 'JDK9 起移除，改用 MAT / VisualVM / jcmd。' }] },
  ],
  'redis': [
    { q: 'Redis 变慢了怎么查？', tag: '必考', a: '先 SLOWLOG GET 看超过 slowlog-log-slower-than 的命令；再 LATENCY DOCTOR / LATENCY HISTORY 看 fork、AOF、过期等事件；然后排大 key、热 key、swap 与网络。', follow: [{ q: 'SLOWLOG 为何漏掉慢请求？', a: '它只算命令执行时间，不含排队与网络；客户端 RT 高还要看连接池与网卡。' }, { q: '常见慢命令？', a: 'KEYS、HGETALL 大 hash、ZRANGE 大范围、DEL 大 key、FLUSHALL。' }] },
    { q: '大 key 怎么发现和治理？', tag: '高频', a: 'redis-cli --bigkeys 采样统计各类型最大 key；MEMORY USAGE key 看单键内存；治理靠拆分（hash 分桶）、压缩、过期、UNLINK 异步删除。', follow: [{ q: '--bigkeys 有什么坑？', a: '会 SCAN 全库，生产低峰跑；只给每类型最大，不给分布。' }, { q: 'redis-benchmark 能说明什么？', a: '测基线吞吐与延迟，用来对比配置/网络，不代表业务混合负载。' }] },
  ],
  'boot': [
    { q: 'spring.config.import 解决什么问题？', tag: '高频', a: 'Boot 2.4+ 用它显式导入额外配置（另一个 yml、configtree、vault/consul 等）；导入失败默认启动失败，可加 optional: 前缀；配合 spring.config.location 与 profile 文档。', follow: [{ q: '和 @PropertySource 区别？', a: '@PropertySource 只往 Environment 加属性；config.import 走 ConfigData API，支持 profile、占位符与配置中心。' }, { q: '多环境怎么组织？', a: 'application.yml 里用 spring.config.activate.on-profile 分段 + import，或直接 application-{profile}.yml。' }] },
    { q: '@ConfigurationProperties 的绑定规则和校验？', tag: '必考', a: '按前缀绑定，支持松散绑定（user-name / userName / USER_NAME）、List/Map/Duration/DataSize 与构造器绑定；@Validated + JSR-303 校验，绑定失败启动报错。', follow: [{ q: '和 @Value 区别？', a: '批量、类型安全、可校验、可 rebind；@Value 不支持松散绑定与复杂对象。' }, { q: '什么时候生效？', a: 'Bean 初始化时绑定；配合 @EnableConfigurationProperties 或 @ConfigurationPropertiesScan。' }] },
  ],
};
