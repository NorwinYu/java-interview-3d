export const QA_EXTRA46 = {
  'mysql-index': [
    { q: '窗口函数怎么用，和 GROUP BY 有什么区别？', tag: '高频', a: '窗口函数在保留明细行的同时做聚合/排名：ROW_NUMBER() / RANK() / DENSE_RANK() / SUM() OVER (PARTITION BY ... ORDER BY ...)；GROUP BY 会把多行折叠成一行。', follow: [{ q: '分组 TopN 怎么写？', a: 'ROW_NUMBER() OVER (PARTITION BY 组 ORDER BY 分数 DESC) 再外层筛 rn<=N。' }, { q: '去重取最新一条？', a: 'ROW_NUMBER() 按时间倒序编号取 1，或 GROUP BY 主键取 MAX(时间)。' }, { q: '性能要注意什么？', a: '窗口排序可能落临时表/文件排序，尽量让 ORDER BY 走索引。' }] },
    { q: '递归 CTE 怎么写，有哪些坑？', tag: '高频', a: 'WITH RECURSIVE cte AS (锚点查询 UNION ALL 递归部分) SELECT ...；必须有终止条件，受 cte_max_recursion_depth（默认 1000）限制。', follow: [{ q: '适合什么场景？', a: '树形/层级（部门、评论盖楼）、路径展开；替代临时表与存储过程。' }, { q: '和临时表比？', a: '可读性好、一条 SQL 完成；但复杂递归调试难，数据量大时仍可能落临时表。' }, { q: '死循环怎么办？', a: '确认递归条件收敛，必要时加深度/路径去重字段，并调低递归上限。' }] },
    { q: '不可见索引和降序索引分别解决什么？', tag: '高频', a: '不可见索引（INVISIBLE）让优化器忽略但继续维护，用于上线/下线索引前观察；降序索引在 8.0 才真正生效，让 ORDER BY a DESC, b ASC 走索引避免 filesort。', follow: [{ q: '为什么先不可见再删？', a: '观察期内如果仍有查询依赖它，可随时改回可见，避免直接 DROP 造成事故。' }, { q: '降序索引 5.7 能用吗？', a: '5.7 语法接受但忽略 DESC，实际仍升序；8.0 才按声明建。' }, { q: '怎么确认索引被用？', a: 'EXPLAIN 看 key 与 Extra，或 performance_schema 的索引使用统计。' }] },
    { q: 'Hash Join 什么时候出现？', tag: '进阶', a: '8.0.18+ 等值连接且没有可用索引时，优化器选 Hash Join：小表建哈希表、大表探测，EXPLAIN Extra 显示 Using join buffer (hash join)。', follow: [{ q: '和 BNL 区别？', a: 'BNL 是块嵌套循环（多次扫描），Hash Join 用哈希探测，等值场景更快。' }, { q: '有索引还会用吗？', a: '通常走 NLJ；Hash Join 多用于无索引或索引选择差的等值连接。' }, { q: '内存不够？', a: '受 join_buffer_size 影响，可能落磁盘临时文件。' }] },
  ],
  'kafka': [
    { q: 'kafka-topics 常用命令有哪些？', tag: '高频', a: '--bootstrap-server 指定集群；--create --topic t --partitions 6 --replication-factor 3；--describe 看分区/副本/ISR；--alter --partitions 扩分区；--delete 删除（需 delete.topic.enable）。', follow: [{ q: '扩分区有什么影响？', a: '已有消息不重排，按 key 的顺序只在单分区内保证；扩分区后 key 的路由会变。' }, { q: '副本怎么调整？', a: '用 --reassign-partitions 或 kafka-reassign-partitions.sh 生成迁移计划。' }, { q: '删除是立即的吗？', a: '标记删除后异步清理，磁盘占用不会立刻下降。' }] },
    { q: '消费组位点怎么查、怎么重置？', tag: '高频', a: 'kafka-consumer-groups --describe --group g 看 CURRENT-OFFSET / LOG-END-OFFSET / LAG；--reset-offsets --to-earliest/--to-latest/--to-datetime ... --execute 重置，执行前必须停掉消费者。', follow: [{ q: 'LAG 一直涨？', a: '消费者处理慢或分区数不够：加消费者（≤分区数）、扩分区、优化下游。' }, { q: '位点存在哪？', a: '__consumer_offsets 内部主题，按 group + partition 存。' }, { q: '重置失败报错？', a: '消费者还在跑（需先停），或 group 状态不是 Empty。' }] },
  ],
  'jvm-adv': [
    { q: 'JFR 怎么开、能看什么？', tag: '高频', a: 'jcmd <pid> JFR.start duration=60s filename=a.jfr，之后 JFR.dump / JFR.stop；事件覆盖 CPU 采样、对象分配、锁竞争、IO、GC，默认开销低可生产常开。', follow: [{ q: '和 async-profiler 区别？', a: 'JFR 是 JVM 内置事件框架，开销更低、事件全；async-profiler 采样更细、火焰图更直观。' }, { q: '文件怎么分析？', a: 'JMC 图形化看热点与延迟，或 jfr print --events 输出。' }, { q: '会影响性能吗？', a: '默认配置 <1%，但高频事件（分配采样）要控制采样率。' }] },
    { q: 'JMX 指标怎么接到监控？', tag: '高频', a: 'JVM 通过 MBean 暴露 GC、内存、线程、连接池等指标；用 jmx_exporter 抓取转 Prometheus，或 Spring Boot Actuator + micrometer 直接暴露 /actuator/prometheus。', follow: [{ q: '要看哪些 MBean？', a: 'GarbageCollector、MemoryPool、Threading、ClassLoading，以及 HikariCP 的池指标。' }, { q: 'jconsole 和 jmx_exporter 区别？', a: 'jconsole 人工看，jmx_exporter 持续采集给监控系统。' }, { q: 'Grafana 面板看什么？', a: 'GC 耗时/频率、堆与非堆、线程数、连接池 active/pending、P99 延迟。' }] },
  ],
  'ops': [
    { q: 'Prometheus + Grafana 告警怎么落地？', tag: '高频', a: '应用暴露 /actuator/prometheus 或 jmx_exporter；Prometheus 抓取并按 recording/alerting rule 计算；Alertmanager 分组、抑制、静默；Grafana 做面板与 SLO 看板。', follow: [{ q: '告警太多怎么办？', a: '分级（P0/P1）、按 SLO 燃烧率告警、合并同源告警并抑制。' }, { q: '面板怎么设计？', a: '先看黄金信号（延迟/流量/错误/饱和度），再下钻到实例与依赖。' }] },
  ],
};
