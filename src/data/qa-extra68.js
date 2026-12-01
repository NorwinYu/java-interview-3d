export const QA_EXTRA68 = {
  'mysql-index': [
    {
      q: '子查询和 IN 怎么优化？',
      tag: '高频',
      a: 'MySQL 8.0 会把 IN/EXISTS 子查询转成半连接（semi-join），可选 FirstMatch、LooseScan、物化等策略；相关子查询可能退化成逐行执行。先 explain 看 select_type 是否 DEPENDENT，能改写成 JOIN 就改写，子查询关联列建索引，NOT IN 注意 NULL。',
      follow: [
        { q: '半连接和普通 JOIN 差别？', a: '半连接只判断存在、不放大外层行数；JOIN 可能产生重复行，需要 DISTINCT。' },
        { q: 'NOT IN 有什么坑？', a: '子查询结果含 NULL 时整体为 UNKNOWN，查不到数据；改 NOT EXISTS 或过滤 NULL。' },
        { q: '物化是什么？', a: '把子查询结果建成带索引的临时表，再与外层连接，适合非相关子查询。' },
      ],
    },
    {
      q: 'order by / group by 会用到临时表吗？',
      tag: '高频',
      a: '排序能走索引就不 filesort，否则用 sort buffer 内存排序，超出落磁盘；group by 在 8.0 不再隐式排序，但无合适索引时仍建内部临时表，超 tmp_table_size 转磁盘。explain 看 Using temporary / Using filesort，再调联合索引或缩小结果集。',
      follow: [
        { q: '怎么消掉 filesort？', a: '让 order by 的列顺序、方向与联合索引一致，且 where 走同一索引最左前缀。' },
        { q: '临时表什么时候转磁盘？', a: '超过 tmp_table_size 或含大 BLOB/TEXT 列时转磁盘，性能明显下降。' },
        { q: 'group by 还要 order by 吗？', a: '8.0 起不保证有序，需要顺序就显式写 order by。' },
      ],
    },
    {
      q: '索引统计信息为什么会不准？',
      tag: '进阶',
      a: 'InnoDB 默认只采样少量页估算基数，数据倾斜、频繁增删或统计过期时偏差大，优化器就可能选错索引。可开 innodb_stats_persistent 持久化、用 auto_recalc 控制更新时机，必要时 analyze table 或建直方图；但别指望统计永远准，先用 force index 验证再改 SQL/索引。',
      follow: [
        { q: '采样多少页？', a: '由 innodb_stats_persistent_sample_pages 控制，默认 20 页。' },
        { q: '什么时候自动更新？', a: '表数据变化超过约 10% 触发，或手动 analyze table。' },
        { q: '直方图解决什么？', a: '记录列值分布，改善倾斜列的选择性估算。' },
      ],
    },
    {
      q: 'pt-osc 和 gh-ost 失败恢复有什么区别？',
      tag: '进阶',
      a: 'pt-osc 失败会留下影子表与触发器，需要手工清理后再重跑，残留触发器会导致重复写；gh-ost 有状态表，可安全退出/重跑，失败一般不动原表。两者切换后回滚都靠 RENAME；gh-ost 的断点与限流信息更完整，恢复更可控。',
      follow: [
        { q: 'pt-osc 残留什么？', a: '_new 表、触发器、旧表。' },
        { q: 'gh-ost 怎么恢复？', a: '状态表记录进度，可重跑或清理。' },
        { q: '切换后失败呢？', a: '反向 RENAME，补切后增量。' },
      ],
    },
    {
      q: 'pt-osc 期间 GTID 跳事务有什么风险？',
      tag: '进阶',
      a: '跳事务会让从库少执行一段变更：如果跳过的是影子表/触发器相关 DDL 或增量，切换后数据可能缺列/缺行，校验才发现。GTID 环境应避免手工跳，冲突先修数据；必须跳时记录 GTID、限定范围，跳完用 checksum 对账再切换。',
      follow: [
        { q: '跳了会怎样？', a: '从库与主库数据/结构不一致。' },
        { q: '怎么补救？', a: '重做从库或按 GTID 补数据。' },
        { q: '怎么防？', a: '先修冲突，别用跳过当常规操作。' },
      ],
    },
    {
      q: 'pt-osc 和 gh-ost 在 GTID 下切换有什么区别？',
      tag: '进阶',
      a: '两者都靠 RENAME 切换，GTID 都由主库写入自然产生，不需要手工改位点；差别在增量方式：pt-osc 触发器写原表、gh-ost 读 binlog 写影子表。GTID 环境下都要确认从库追平切换点与 DDL；gh-ost 切换更原子、可暂停，pt-osc 触发器残留风险更高。',
      follow: [
        { q: '切换会新增 GTID 吗？', a: 'RENAME 是 DDL，会记 binlog。' },
        { q: '从库要停吗？', a: '不用，追平即可。' },
        { q: '哪个更安全？', a: 'gh-ost 无触发器，通常更稳。' },
      ],
    },
    {
      q: 'pt-osc 切换后 GTID 位点要怎么处理？',
      tag: '进阶',
      a: '切换只是 RENAME，不产生额外事务，GTID 由原表写入自然递增，从库照常追；不需要手工改位点。要确认从库已追平切换点、旧表/触发器清理产生的 DDL 也同步到从库；若用 GTID 跳事务，谨慎评估。',
      follow: [
        { q: '要重新 CHANGE MASTER 吗？', a: '不用，复制链路不变。' },
        { q: '切换 DDL 会同步吗？', a: '会，RENAME/TRIGGER 都进 binlog。' },
        { q: '怎么确认追平？', a: '对比 GTID 与延迟，抽样校验。' },
      ],
    },
    {
      q: 'pt-osc 对 binlog 格式有要求吗？',
      tag: '进阶',
      a: '推荐 ROW：触发器同步增量在 ROW 下按行复制，主从一致；STATEMENT 下触发器/不确定函数可能主从不一致，pt-osc 官方也建议 ROW。另需 binlog_row_image=FULL 才能拿到完整行，GTID 环境要保证从库能追；切换前确认 binlog 未过期、从库无延迟。',
      follow: [
        { q: 'STATEMENT 能用吗？', a: '能用但不安全，主从可能不一致。' },
        { q: '为什么要 FULL？', a: '缺列镜像时增量同步会丢字段。' },
        { q: '和 GTID 冲突吗？', a: '不冲突，但切换后位点要能对上。' },
      ],
    },
    {
      q: 'pt-osc 怎么控制主从延迟？',
      tag: '进阶',
      a: 'pt-osc 拷贝和触发器写入都会打主库并传到从库：用 --chunk-size/--chunk-time 减小批次、--max-lag 到阈值自动暂停、--check-interval 控制检查频率；从库延迟高时暂停或限速，低峰执行。延迟持续涨先看大事务/触发器放大，再决定停。',
      follow: [
        { q: 'max-lag 怎么设？', a: '按业务容忍度，如 1–5 秒。' },
        { q: '触发器放大多少？', a: '每条写多一次触发器，写入翻倍。' },
        { q: '能只读不写吗？', a: '不能，先停 pt-osc 再评估。' },
      ],
    },
    {
      q: 'pt-osc 失败或中断怎么回滚？',
      tag: '进阶',
      a: 'pt-osc 未切换前原表不动，失败只需清理影子表与触发器；已切换则把新旧表名改回，并删触发器、核对增量是否追平。中断后先看进程与残留触发器，避免双写；回滚后校验行数/checksum，再决定重跑。',
      follow: [
        { q: '影子表要删吗？', a: '要，清理 _new 表与触发器。' },
        { q: '切换后怎么回滚？', a: '反向 RENAME，再补切后增量。' },
        { q: '怎么防残留？', a: '检查 show triggers 与进程。' },
      ],
    },
    {
      q: 'pt-osc 切换和触发器清理怎么做？',
      tag: '进阶',
      a: 'pt-osc 在增量追平后做 RENAME 切换：先确认延迟与负载、暂停写入瞬间、原子改名，再删旧表与触发器；切换前检查触发器是否还在、有无重复行/冲突。失败可回滚改名，触发器残留会导致写入重复，务必清理并核对数据。',
      follow: [
        { q: '切换会锁表吗？', a: 'RENAME 短暂元数据锁，很快。' },
        { q: '触发器什么时候删？', a: '切换后立即删，避免双写。' },
        { q: '怎么校验？', a: '行数/checksum、抽样与业务对账。' },
      ],
    },
    {
      q: 'pt-osc 遇到已有触发器/外键怎么办？',
      tag: '进阶',
      a: 'pt-osc 要在原表建 AFTER INSERT/UPDATE/DELETE 触发器同步增量，表上已有触发器会冲突，需先删或改用 gh-ost；外键、无主键/唯一键也会限制。触发器期间写入放大，切换前要检查触发器是否还在、数据是否追平。',
      follow: [
        { q: '已有触发器能保留吗？', a: '不能共存，先备份定义再删。' },
        { q: '无主键能用吗？', a: 'pt-osc 要求有主键/唯一键。' },
        { q: '怎么替代？', a: '改 gh-ost 读 binlog，无触发器。' },
      ],
    },
    {
      q: 'gh-ost 迁移时怎么限流和暂停？',
      tag: '高频',
      a: 'gh-ost 提供 --max-load/--critical-load（按 Threads_running 等）、--max-lag-millis 控复制延迟，超阈值自动暂停；运行时可在交互终端 pause/resume/status，或用 --throttle-file 由外部脚本控制。迁移中盯主库负载、从库延迟与影子表大小，别只开跑不管。',
      follow: [
        { q: '超阈值会怎样？', a: '自动暂停拷贝，等指标恢复继续。' },
        { q: '怎么手动停？', a: '交互终端 pause，或发 SIGTERM 安全退出。' },
        { q: '看什么指标？', a: 'Threads_running、复制延迟、磁盘与负载。' },
      ],
    },
    {
      q: 'gh-ost 的 cut-over 怎么做？',
      tag: '进阶',
      a: 'gh-ost 先建影子表、拷数据、追 binlog，最后用 LOCK TABLES 短暂锁原表，原子 RENAME 新旧表完成切换；cut-over 需拿到锁，遇到长事务/未提交会话会重试等待。可设 --cut-over-lock-timeout-seconds、--max-load 控制；失败会保留原表并回滚，不丢数据。',
      follow: [
        { q: 'cut-over 会锁多久？', a: '很短，几十毫秒级，但等锁可能很久。' },
        { q: '失败了怎么办？', a: 'gh-ost 退出，原表不动，排查锁后重跑。' },
        { q: '怎么降低影响？', a: '低峰、清长事务、调 max-load 与超时。' },
      ],
    },
    {
      q: '直方图能替代索引吗？',
      tag: '进阶',
      a: '不能。直方图只改善优化器对列值分布的估算（选索引/连接顺序），不减少扫描行数、不提供有序访问；索引能直接定位与覆盖。倾斜的非索引列可建直方图辅助选路，真正要加速过滤/排序还是建合适索引，两者可配合。',
      follow: [
        { q: '什么时候直方图有用？', a: '非索引列、分布倾斜、优化器估错。' },
        { q: '能加速范围查询吗？', a: '只影响计划选择，不直接加速。' },
        { q: '维护成本？', a: '统计更新有开销，列别建太多。' },
      ],
    },
    {
      q: 'ALGORITHM=INSTANT 支持哪些操作？',
      tag: '进阶',
      a: '8.0 的 INSTANT 主要支持末尾加列、改列默认值、索引可见性切换；8.0.29 起部分任意位置加列/删列也走 INSTANT，但有行格式与表条件。改列类型、字符集、加全文索引等仍要 INPLACE/COPY；执行前用 ALGORITHM=INSTANT 试，失败会直接报错而不是偷偷重建。',
      follow: [
        { q: '怎么确认走了 INSTANT？', a: 'DDL 秒回，warnings/性能模式无拷贝。' },
        { q: '失败会怎样？', a: '指定 ALGORITHM 不支持就报错，不会降级执行。' },
        { q: '有空间代价吗？', a: '会留旧行版本，需 OPTIMIZE 整理。' },
      ],
    },
    {
      q: '直方图怎么建、怎么维护？',
      tag: '进阶',
      a: 'ANALYZE TABLE t UPDATE HISTOGRAM ON col WITH 100 BUCKETS 建，DROP HISTOGRAM 删；适合非索引列且数据倾斜的等值/范围估算，能改善优化器选路。统计随数据变化过期，要定期更新；总线数别太多，维护有成本，建完用 EXPLAIN 对比 rows 验证。',
      follow: [
        { q: '哪些列适合？', a: '非索引、过滤性强且分布倾斜的列。' },
        { q: '多久更新？', a: '数据变化大时，随统计信息一起更新。' },
        { q: '会和索引冲突吗？', a: '不冲突，直方图只影响估算。' },
      ],
    },
    {
      q: 'schema_unused_indexes 的统计周期怎么定？',
      tag: '高频',
      a: '它基于 performance_schema 的索引使用计数，实例重启会清零，所以至少覆盖一个完整业务周期（如月/季度），并避开重启后刚采集的窗口；只读库/报表库的索引可能长期不用但有查询依赖，删前查慢日志与备份恢复场景，别只看 unused。',
      follow: [
        { q: '重启清零怎么办？', a: '采集周期跨重启，或持久化监控历史。' },
        { q: 'unused 能全删吗？', a: '不能，可能服务低频查询/恢复。' },
        { q: '怎么确认安全？', a: '结合慢日志、业务确认与灰度删除。' },
      ],
    },
    {
      q: '冗余索引怎么找、怎么删？',
      tag: '高频',
      a: '用 sys.schema_redundant_indexes 找前缀重叠（(a,b) 与 (a)），sys.schema_unused_indexes 找从未使用；删除前确认慢查询/报表不依赖，用 ALTER TABLE DROP INDEX 在线删（8.0 INPLACE），低峰执行并观察回归，别一次删太多。',
      follow: [
        { q: '前缀重叠一定冗余？', a: '多数是，(a) 被 (a,b) 覆盖；排序/覆盖列不同要细看。' },
        { q: 'unused 能直接删？', a: '统计周期要够长，覆盖完整业务周期。' },
        { q: '删索引会锁吗？', a: '8.0 在线 DDL，仍要低峰并盯延迟。' },
      ],
    },
    {
      q: '索引上线后怎么验收效果？',
      tag: '高频',
      a: '对比上线前后同一 SQL 的 EXPLAIN（key/rows/Extra）、扫描行数、P95/P99 与 DB CPU/IO；观察写入延迟与索引大小，确认没有拖慢写入；跑回归与慢日志对比。无效或重复索引及时下线，避免只加不删。',
      follow: [
        { q: 'rows 变小就一定快？', a: '不一定，回表多/结果集大仍慢，看实际耗时。' },
        { q: '写入变慢怎么办？', a: '评估索引必要性，合并或删低效索引。' },
        { q: '怎么找冗余索引？', a: '前缀重叠的联合索引，用 sys.schema_redundant_indexes。' },
      ],
    },
    {
      q: '慢查询治理的闭环怎么跑？',
      tag: '高频',
      a: '发现：慢日志 + digest 按总耗时排；归因：EXPLAIN/ANALYZE、索引与统计、锁等待、数据量；优化：改 SQL/加索引/拆查询/归档；验证：对比 P99、扫描行数、DB 负载；防回归：加监控基线与 SQL 评审，把典型问题写进规范。',
      follow: [
        { q: '先治哪类？', a: '总耗时占比最高的模板，不是单次最慢。' },
        { q: '加索引就完了？', a: '要看回表、写入成本与区分度，可能反变慢。' },
        { q: '怎么防回归？', a: 'SQL 评审 + 慢查询告警 + 压测基线。' },
      ],
    },
    {
      q: 'long_query_time 设多少合适？',
      tag: '高频',
      a: '默认 10s 太宽，一般按业务 SLA 设 0.1–1s：先设 0 抓一段全量摸清分布（开销大，只在低峰短开），再按 P99 与慢日志量定阈值。log_slow_admin_statements、log_queries_not_using_indexes 要谨慎，后者会刷爆日志；用 pt-query-digest 聚合后再优化。',
      follow: [
        { q: '设 0 会怎样？', a: '记录所有 SQL，IO/磁盘暴涨，只能短时开。' },
        { q: '阈值越小越好？', a: '不是，日志量、采集开销与噪声都会上升。' },
        { q: '还要开什么？', a: 'log_slow_extra 拿扫描行数/临时表等字段。' },
      ],
    },
    {
      q: '在线加索引失败了怎么回滚？',
      tag: '高频',
      a: 'Online DDL 失败或中断时，InnoDB 会回滚临时文件与变更，一般不需要手工回滚；但大表回滚可能很久、期间占磁盘与 IO。先看 error log 与 performance_schema 的 stage，确认是锁等待、磁盘满还是复制延迟超限。失败后清理临时表空间，评估改用 gh-ost/pt-osc 重试。',
      follow: [
        { q: '会留下半个索引吗？', a: '不会，原子 DDL/INPLACE 失败会回滚，元数据不提交。' },
        { q: '为什么回滚慢？', a: '要撤销已写的索引页，大表可能几十分钟。' },
        { q: '失败了怎么重试？', a: '先查磁盘/锁/延迟，低峰重试或换工具。' },
      ],
    },
    {
      q: '主从延迟时业务侧怎么兜底？',
      tag: '高频',
      a: '关键写后读走主库或按延迟阈值路由，超阈值降级读主；非关键读允许旧数据但要设上限，配合本地缓存/异步刷新。中间件暴露延迟指标，业务做超时与兜底开关，别让读从库的请求无限等；延迟持续升高先查大事务与从库压力。',
      follow: [
        { q: '怎么知道延迟？', a: 'pt-heartbeat 或中间件采集，别只信 SBM。' },
        { q: '降级读主会打挂主库吗？', a: '要限流与熔断，避免延迟时全量切主。' },
        { q: '缓存能兜吗？', a: '能挡一部分，但一致性要求高的仍要读主。' },
      ],
    },
    {
      q: 'EXPLAIN ANALYZE 和 EXPLAIN 有什么区别？',
      tag: '必考',
      a: 'EXPLAIN 只给优化器估算的计划（rows/cost 是估计值），EXPLAIN ANALYZE 会真正执行并返回实际耗时、实际行数、loops 和 buffers，能看出估算偏差。8.0.18+ 支持；对 DML 要包在事务里回滚，或只分析 SELECT，避免真实写入。',
      follow: [
        { q: '为什么实际行数差很多？', a: '统计信息过期/数据倾斜，估算偏差导致选错索引或连接顺序。' },
        { q: 'loops 是什么？', a: '该节点被执行的次数，总耗时≈单次×loops。' },
        { q: '能看 IO 吗？', a: 'buffers 显示读了多少页、命中多少。' },
      ],
    },
    {
      q: 'optimizer trace 怎么用来查选错索引？',
      tag: '进阶',
      a: '会话里 SET optimizer_trace="enabled=on"，执行 SQL 后查 information_schema.OPTIMIZER_TRACE 的 JSON，看 considered_access_paths 里每条路径的 rows/cost 与最终选择原因；分析完关闭。它能解释「为什么没走索引」，但输出大，只对单条 SQL 开。',
      follow: [
        { q: '看哪几个字段？', a: 'rows_examined_per_scan、cost、chosen，以及 causes_not_chosen。' },
        { q: '和 explain 区别？', a: 'explain 是结果，trace 是优化器内部决策过程。' },
        { q: '生产能开吗？', a: '单会话开、用完关，JSON 可能很大。' },
      ],
    },
    {
      q: '为什么单表 2000 万行是个坎？',
      tag: '高频',
      a: '按 16KB 页、每行约 1KB 估算，三层 B+ 树大约能放 2000 万行，再多就多一次磁盘 IO，所以 2000 万是经验阈值不是硬限制。是否分表还要看行宽、索引数量、热数据比例和查询模式，宽表或大字段可能几百万就该拆。',
      follow: [
        { q: '三层怎么算出来？', a: '非叶页存主键+页号约 1K 个，两层约百万级页，叶页每页十几行，合计约 2000 万。' },
        { q: '超过一定慢吗？', a: '不一定，命中缓存和覆盖索引仍快，瓶颈常在回表、随机 IO 和维护索引。' },
        { q: '什么时候必须拆？', a: '写入/DDL/备份恢复成为瓶颈，或热数据远超内存时。' },
      ],
    },
  ],
  'mysql-kernel': [
    {
      q: 'utf8mb4 和 utf8 有什么区别？',
      tag: '必考',
      a: 'MySQL 的 utf8 实际最多 3 字节，存不了 emoji 和部分生僻字；utf8mb4 是完整 4 字节 UTF-8。建库表默认用 utf8mb4 + utf8mb4_0900_ai_ci，连接也要 set names utf8mb4，否则索引比较和长度计算仍可能按旧字符集出错。',
      follow: [
        { q: '为什么索引会失效？', a: '连接字符集与列不一致会发生隐式转换，索引可能用不上。' },
        { q: 'varchar 长度怎么算？', a: '按字符算，utf8mb4 下每字符最多 4 字节，索引长度按字节计算。' },
        { q: '排序规则影响什么？', a: '比较、排序、唯一性判断都受影响，大小写敏感要选对 collation。' },
      ],
    },
    {
      q: 'DDL 为什么会被 MDL 卡住？',
      tag: '高频',
      a: 'DDL 要拿 MDL 排他锁，之前未提交的事务持有 MDL 读锁时 DDL 就排队；更糟的是它排在后面，新查询又排它后面，整表读写被堵。排查看 performance_schema.metadata_locks 和 processlist 的 Waiting for table metadata lock，先找长事务/未提交会话再 kill，别硬等。',
      follow: [
        { q: 'MDL 什么时候释放？', a: '事务提交或回滚时释放，不是语句结束就放。' },
        { q: 'online DDL 还要 MDL 吗？', a: '开始和结束仍要短暂排他，长事务照样会卡住。' },
        { q: '怎么避免？', a: 'DDL 前查长事务、设 lock_wait_timeout，低峰执行。' },
      ],
    },
    {
      q: 'MGR（组复制）和主从复制怎么选？',
      tag: '进阶',
      a: 'MGR 基于 Paxos 组通信，多数派确认才提交，支持单主/多主、自动选主与成员加入，强一致但写入受最慢节点和网络影响；传统主从异步/半同步更简单、吞吐高，但切换可能丢数据。一致性要求高的选 MGR，普通业务主从 + 切换工具足够。',
      follow: [
        { q: '多数派怎么算？', a: '超过一半成员确认，3 节点容忍 1 台故障。' },
        { q: '多主有什么坑？', a: '写冲突靠认证检测，热点行冲突会回滚，规模别太大。' },
        { q: '切换要人工吗？', a: '单主模式自动选主，但 VIP/代理层要配合切换。' },
      ],
    },
    {
      q: '为什么建议列尽量 NOT NULL？',
      tag: '高频',
      a: 'NULL 参与三值逻辑：=、<、NOT IN 遇到 NULL 结果都是 UNKNOWN，容易查不到数据；统计信息和索引选择也更差，唯一索引还允许多个 NULL。可空列每行多 1 bit 空值位图，能不给默认值就别留 NULL，用 0/空串等业务默认值。',
      follow: [
        { q: 'NULL 占空间吗？', a: '每行空值位图占 1 bit/可空列，另有对齐开销。' },
        { q: 'COUNT 会算 NULL 吗？', a: 'COUNT(*) 算行，COUNT(col) 跳过 NULL。' },
        { q: '唯一索引允许多个 NULL？', a: '是，NULL 不等于 NULL，唯一约束对 NULL 不生效。' },
      ],
    },
    {
      q: 'Doublewrite 解决什么问题？',
      tag: '必考',
      a: '防止页断裂：16KB 页写到一半掉电，磁盘上就是坏页，redo 也救不了（redo 是页内偏移修改）。InnoDB 先把页顺序写到 doublewrite 区并落盘，再写数据文件；崩溃恢复时用完整副本修复坏页。代价是多一次顺序写，8.0 用独立 dblwr 文件并可并行。',
      follow: [
        { q: '为什么 redo 修不了？', a: 'redo 记录页内修改，页本身坏了就无处可写。' },
        { q: '能关吗？', a: '能，但掉电有坏页风险，只有可重建的从库/测试可关。' },
        { q: '和 binlog 区别？', a: 'doublewrite 保页完整，binlog 用于复制和逻辑恢复。' },
      ],
    },
    {
      q: 'Change Buffer 是什么？',
      tag: '高频',
      a: '对非唯一二级索引的写操作，如果目标页不在 Buffer Pool，InnoDB 先把变更记到 change buffer，等页被读入时再 merge，避免一次随机读。唯一索引要判重必须读页，所以用不上；写多读少收益大，merge 发生在页读取、后台线程和刷脏时。',
      follow: [
        { q: '唯一索引为什么不行？', a: '插入要读页判断唯一性，必须把页载入。' },
        { q: '会丢吗？', a: 'change buffer 持久化在系统表空间，崩溃可恢复。' },
        { q: '什么时候调小？', a: '写少读多或 SSD 随机读很快时可调小，减少 merge 开销。' },
      ],
    },
    {
      q: 'Buffer Pool 命中率怎么排查？',
      tag: '高频',
      a: '命中率 = 1 - Innodb_buffer_pool_reads / read_requests，低于 95% 要查：实例刚启动缓存冷、大表全表扫描污染 LRU、索引缺失导致大量回表、pool 太小。看 show engine innodb status 的 free/buffers 与脏页比例，再决定调大 pool、优化 SQL 或调分代 LRU。',
      follow: [
        { q: '命中率高就没事吗？', a: '不一定，全表扫描也可能高命中但扫了大量页，要看扫描行数。' },
        { q: '冷启动怎么办？', a: '预热热数据，或开 buffer pool dump/load 在重启后恢复。' },
        { q: 'pool 设多大？', a: '一般给物理内存 50%–70%，留够系统和连接开销。' },
      ],
    },
    {
      q: '半同步的 after_sync 和 after_commit 有什么区别？',
      tag: '进阶',
      a: 'after_commit 是主库提交后等从库 ACK，主库已提交但可能没传到从库，切换会丢；after_sync 是先等至少一个从库收到并落 relay log 再提交，切换不丢已提交事务。MySQL 5.7+ 默认 after_sync，代价是每次提交多一个网络 RTT，超时会退化为异步。',
      follow: [
        { q: '超时怎么降级？', a: 'rpl_semi_sync_master_timeout 到期退回异步，恢复后自动切回。' },
        { q: '为什么还可能丢？', a: '降级/异步期间主库宕机；after_sync 只保证收到，不保证从库已执行。' },
        { q: '和 MGR 比？', a: 'MGR 多数派提交、抗脑裂更强；半同步只要求一个 ACK。' },
      ],
    },
    {
      q: '复制过滤和多源复制怎么用？',
      tag: '进阶',
      a: '过滤用 replicate-do-db/table、replicate-ignore-* 或 binlog-do-db 控制同步范围，但过滤在从库 SQL 线程执行，ROW 格式按表过滤更可靠，而且会让从库缺数据、切换后不完整。多源复制用 FOR CHANNEL 起多个 channel 把多个主库汇到一个从库，注意主键冲突与 GTID 兼容。',
      follow: [
        { q: '过滤有什么坑？', a: '从库数据不完整，切换后缺库表；STATEMENT 下跨库语句易误判。' },
        { q: '多源怎么防冲突？', a: '各主库写不同库/表，或加实例前缀，避免自增主键撞。' },
        { q: '什么时候用？', a: '汇总多业务库做报表/归档，不建议核心链路。' },
      ],
    },
    {
      q: 'binlog 太多把磁盘写满了怎么办？',
      tag: '高频',
      a: '先确认从库/备份是否还依赖这些 binlog，再 PURGE BINARY LOGS TO/BEFORE 或设 binlog_expire_logs_seconds 自动清理；从库未拉取的日志删了会断复制、只能重做全量。长期看限制保留时长、监控磁盘水位、把 binlog 和大文件分盘。',
      follow: [
        { q: '能直接 rm 吗？', a: '不能，rm 后索引不一致，要用 PURGE 并更新 index。' },
        { q: '保留多久？', a: '覆盖备份周期和最长从库断连时间，常见 3–7 天。' },
        { q: '怎么预防？', a: '磁盘水位告警、限流大事务、binlog 单独磁盘。' },
      ],
    },
    {
      q: 'GTID 模式下复制出错怎么跳过事务？',
      tag: '进阶',
      a: 'GTID 模式不能再用 sql_slave_skip_counter，要先 STOP SLAVE，把出错事务的 GTID 用 SET GTID_NEXT=... 注入一个空事务提交，再 SET GTID_NEXT=AUTOMATIC 并 START SLAVE。跳之前确认冲突可忽略，跳完校验主从一致，否则不如重做从库。',
      follow: [
        { q: '为什么不能 skip counter？', a: 'GTID 模式按事务 ID 定位，计数器会破坏 GTID 集合。' },
        { q: '空事务怎么提交？', a: "SET GTID_NEXT='uuid:n'；BEGIN; COMMIT; 再恢复 AUTOMATIC。" },
        { q: '跳完怎么校验？', a: '对比 checksum/行数，或 pt-table-checksum 找差异。' },
      ],
    },
    {
      q: 'undo 和 purge 的监控看哪些指标？',
      tag: '高频',
      a: '核心看 history list length（未 purge 版本数）是否持续上涨、undo 表空间文件大小与 autoextend 次数、purge 线程是否滞后；8.0 可查 INNODB_METRICS 的 purge 计数。配合 innodb_trx 找最老事务，先治长事务再谈调参。',
      follow: [
        { q: '指标在哪看？', a: 'show engine innodb status 的 TRANSACTIONS 段有 history list。' },
        { q: '涨到多少要处理？', a: '看趋势与磁盘，持续涨且 undo 文件扩张就处理。' },
        { q: '怎么验证 purge 追上？', a: 'history list 回落、undo 可 truncate。' },
      ],
    },
    {
      q: 'MySQL 还有哪些存储引擎？',
      tag: '高频',
      a: '除 InnoDB 外常见：MyISAM（表锁、无事务、count 快，只读/归档）、MEMORY（内存表、重启丢、适合临时小表）、ARCHIVE（高压缩、只支持插入/查询，做日志归档）、CSV（文本交换）、BLACKHOLE（只写 binlog 不存数据，做复制中继）、NDB（集群版）。新项目默认 InnoDB。',
      follow: [
        { q: 'MEMORY 能当缓存吗？', a: '可以但重启丢、表锁，生产缓存还是用 Redis。' },
        { q: 'ARCHIVE 能更新吗？', a: '不能，只支持 INSERT/SELECT。' },
        { q: 'BLACKHOLE 用在哪？', a: '复制中继/审计，写入即丢。' },
      ],
    },
    {
      q: 'MySQL 查询缓存为什么被移除？',
      tag: '高频',
      a: '查询缓存要求 SQL 文本完全一致，任何写操作都会让相关表缓存全部失效，命中率低、维护开销大，还会用全局锁串行化，高并发下反而拖慢。8.0 彻底移除，改用 Buffer Pool、应用层缓存/Redis；别再背 5.7 的 query_cache 参数。',
      follow: [
        { q: '5.7 能开吗？', a: '能但不建议，写多的库命中率极低。' },
        { q: '为什么命中率低？', a: 'SQL 文本/库表/函数任何差异都不命中。' },
        { q: '替代方案？', a: 'Buffer Pool + Redis/本地缓存。' },
      ],
    },
    {
      q: 'InnoDB 的内存结构有哪些？',
      tag: '高频',
      a: '核心是 Buffer Pool（缓存数据/索引页），另有 change buffer（非唯一二级索引写缓冲）、log buffer（redo 先写这里再刷盘）、自适应哈希索引 AHI，以及连接/排序/临时表等会话内存。Buffer Pool 通常占 50%–70% 物理内存，其余按并发与写入量分配。',
      follow: [
        { q: 'change buffer 存哪？', a: '系统表空间，持久化，崩溃可恢复。' },
        { q: 'log buffer 多大？', a: '默认 16MB，大事务可调但别过大。' },
        { q: '会话内存有哪些？', a: 'sort/join/tmp buffer 按连接分配。' },
      ],
    },
    {
      q: 'MySQL 8.0 有哪些关键新特性？',
      tag: '高频',
      a: '数据字典事务化、原子 DDL、CTE/窗口函数、降序与函数索引、直方图、Hash Join、Instant 加列、资源组、Clone 插件、角色与 caching_sha2_password、默认 utf8mb4。面试按「SQL 能力 / DDL / 优化器 / 运维」四类各挑一两个讲。',
      follow: [
        { q: '最常被问哪个？', a: '窗口函数、CTE、Hash Join、Instant DDL。' },
        { q: '升级注意？', a: '认证插件、保留字、字符集与工具兼容。' },
        { q: '和 5.7 最大区别？', a: '数据字典与原子 DDL，DDL 更安全。' },
      ],
    },
    {
      q: 'InnoDB 的预读机制是什么？',
      tag: '进阶',
      a: '线性预读：一个区（64 页）内顺序访问达到阈值（innodb_read_ahead_threshold，默认 56）就预读下一个区；随机预读：缓冲池中同区页达到一定数量时预读整区。预读能减少随机 I/O，但顺序扫描大表会挤占缓存，需结合 LRU 分代评估。',
      follow: [
        { q: '预读一定有益吗？', a: '顺序/范围扫描有益，随机点查反而浪费。' },
        { q: '怎么关？', a: '调大阈值或关随机预读，观察命中率。' },
        { q: '什么是预读失效？', a: '预读进 old 区，没被访问就淘汰。' },
      ],
    },
    {
      q: '半一致性读是什么？',
      tag: '进阶',
      a: 'RC 下 UPDATE 的优化：扫到已被别的事务锁住的行，先读它最新已提交版本判断 WHERE 是否匹配，不匹配就直接跳过、不等锁；匹配才排队。能显著减少锁等待，但只对 RC 生效，RR 下没有这个优化。',
      follow: [
        { q: '为什么只 RC 有？', a: 'RC 每条语句读最新提交版本，语义允许。' },
        { q: '会读到脏数据吗？', a: '不会，只读已提交版本。' },
        { q: '和 MVCC 关系？', a: '借快照判断，但更新仍走当前读加锁。' },
      ],
    },
    {
      q: 'LSN 是什么？',
      tag: '进阶',
      a: 'Log Sequence Number，redo 日志的全局递增字节偏移，标记每条日志位置。关键三个：当前写入 LSN、已刷盘 LSN、checkpoint LSN；崩溃恢复从 checkpoint 开始重放，LSN 差也用于判断主从/备份一致性。',
      follow: [
        { q: '怎么看 LSN？', a: 'show engine innodb status 的 LOG 段。' },
        { q: 'checkpoint 有什么用？', a: '标记此前脏页已刷盘，redo 可覆盖。' },
        { q: 'LSN 会回绕吗？', a: '8.0 用 64 位，实际不会回绕。' },
      ],
    },
    {
      q: 'InnoDB 会锁升级吗？',
      tag: '高频',
      a: '不会。InnoDB 没有「行锁超过阈值升级表锁」的机制，行锁按索引记录逐个加，数量没有硬上限，内存不够时报错而不是升级。所谓「锁全表」通常是无索引导致扫描所有行都加锁，不是升级；对比 SQL Server 有锁升级。',
      follow: [
        { q: '行锁太多会怎样？', a: '占内存、变慢，不会自动升级。' },
        { q: '为什么说无索引锁全表？', a: '扫描到的每一行都加锁。' },
        { q: '怎么减少行锁？', a: '走索引、缩事务、分批。' },
      ],
    },
    {
      q: 'MDL 已经把表堵住了怎么止损？',
      tag: '高频',
      a: '先查 performance_schema.metadata_locks 与 processlist，找到持有 MDL 读锁的长事务，以及排队等写锁的 DDL；优先 kill 长事务（或 DDL），让队列散开。DDL 排在前面时，后面所有查询都在等它，kill DDL 往往比 kill 大量查询更快；事后补 lock_wait_timeout 与低峰发布。',
      follow: [
        { q: '先 kill 谁？', a: '持锁长事务或排队 DDL，看谁在队首。' },
        { q: '能 kill 等待的查询吗？', a: '能但治标，DDL 还在还会继续堵。' },
        { q: '怎么防？', a: 'DDL 设 lock_wait_timeout，先查长事务。' },
      ],
    },
    {
      q: 'DDL 等 MDL 怎么控制时长？',
      tag: '高频',
      a: '8.0 支持 ALTER TABLE ... WAIT n / NOWAIT 控制等 MDL 的秒数，拿不到锁就快速失败而不是排队；会话级 lock_wait_timeout 对 MDL 也生效。DDL 前查长事务与未提交会话，低峰执行，失败重试；别让 DDL 无限排队把后续查询全堵住。',
      follow: [
        { q: 'NOWAIT 有什么用？', a: '拿不到锁立即报错，避免雪崩。' },
        { q: '和 lock_wait_timeout 关系？', a: 'WAIT 子句优先，否则用会话超时。' },
        { q: '失败了怎么办？', a: '清长事务后重试，或换 gh-ost。' },
      ],
    },
    {
      q: 'MySQL 8.0 能原地降级吗？',
      tag: '高频',
      a: '不支持跨大版本原地降级；同大版本小版本降级也要求未使用新特性，官方建议逻辑备份恢复到旧版本。通用做法：升级前全量备份+记录 GTID，回滚时用旧版本实例恢复备份再重放 binlog；应用要兼容新旧字段，别依赖 8.0 新语法。',
      follow: [
        { q: '能直接换二进制吗？', a: '大版本不行，数据字典不兼容。' },
        { q: '回滚最快方式？', a: '升级前备份+旧实例，切回流量。' },
        { q: '怎么降低风险？', a: '先升从库、灰度读、双写/校验再切主。' },
      ],
    },
    {
      q: 'MySQL 的 IO 限流怎么做？',
      tag: '高频',
      a: '资源组只限 CPU，IO 要靠系统层：容器用 cgroup v2 io.max 限 IOPS/带宽，云盘看 IOPS 配额；库内用大事务分批、备库并行/限速、控制 binlog 传输。别用 innodb_io_capacity 当限流，它是刷脏能力不是上限。',
      follow: [
        { q: '能限单条 SQL 的 IO 吗？', a: '不能，只能靠 SQL 优化/分批。' },
        { q: '备库限流怎么做？', a: '并行复制参数 + 批次大小 + 限速工具。' },
        { q: '云盘注意什么？', a: 'IOPS/吞吐配额与突发额度，压测确认。' },
      ],
    },
    {
      q: 'MySQL 资源组怎么用？',
      tag: '进阶',
      a: '8.0 支持资源组：CREATE RESOURCE GROUP rg TYPE=USER VCPU=0-3 THREAD_PRIORITY=10，把线程 SET RESOURCE GROUP rg 绑定，限制备份/报表/批处理抢 CPU。需要 CAP_SYS_NICE 或 root，绑定只对之后执行的线程生效；先小范围验证再推广。',
      follow: [
        { q: '能限 IO 吗？', a: '资源组主要限 CPU/优先级，IO 要靠 cgroup/限流。' },
        { q: '对已有连接生效吗？', a: '要重新 SET RESOURCE GROUP 或重连。' },
        { q: '有什么风险？', a: '绑错核/优先级过低会拖慢业务，先灰度。' },
      ],
    },
    {
      q: 'MySQL 有并行查询吗？',
      tag: '高频',
      a: '8.0 没有通用并行查询，并行主要在 DDL（innodb_parallel_read_threads）和复制 worker；单条大查询仍单线程。想加速大查询用覆盖索引、分区裁剪、预聚合/汇总表、读写分离或数仓；别指望调参数开并行。',
      follow: [
        { q: '哪些能并行？', a: '并行 DDL、复制回放、部分扫描类操作。' },
        { q: '大查询怎么优化？', a: '减少扫描/回表，拆分或预计算。' },
        { q: '有并行 hint 吗？', a: '有并行读 hint，但仅限特定场景。' },
      ],
    },
    {
      q: '主从切换演练怎么做？',
      tag: '高频',
      a: '演练前确认复制延迟为 0、GTID 一致、应用支持重连；步骤：主库设 read_only → 等从库追平 → 提升新主并关只读 → 切 VIP/域名 → 旧主降为从库 → 校验数据与写入；准备回滚（反向切换）并记录 RTO。每季度至少一次。',
      follow: [
        { q: '怎么保证不丢数据？', a: '切换前追平 + 半同步/WAIT，留停止写入窗口。' },
        { q: '应用要改什么？', a: '连接串/VIP、重试、只读错误处理。' },
        { q: '怎么回滚？', a: '反向切换，旧主数据可能落后要重建。' },
      ],
    },
    {
      q: 'EXPLAIN FOR CONNECTION 怎么用？',
      tag: '高频',
      a: '拿到 processlist 里的连接 ID，执行 EXPLAIN FOR CONNECTION <id> 就能看正在跑的那条 SQL 的执行计划，不用复制 SQL；8.0 还支持 EXPLAIN ANALYZE FOR CONNECTION。用来诊断线上慢查询/锁等待时到底走了什么索引，需 PROCESS 权限。',
      follow: [
        { q: '看不到计划？', a: 'SQL 已结束或权限不足，ID 要实时拿。' },
        { q: '和 EXPLAIN 区别？', a: '直接针对运行中语句，避免参数/环境不一致。' },
        { q: '能看锁吗？', a: '结合 data_locks 与 processlist 一起看。' },
      ],
    },
    {
      q: 'P_S 里怎么查连接属性与线程？',
      tag: '高频',
      a: 'session_connect_attrs 记录客户端连接时上报的属性（_pid、_platform、program_name、自定义），用来定位是哪个应用/实例；threads 表给线程 ID、类型、OS 线程、当前 SQL；再 join processlist 看状态。连接属性需客户端支持（JDBC 可加 connectionAttributes）。',
      follow: [
        { q: '怎么关联 SQL？', a: 'threads 的 PROCESSLIST_ID 关联 processlist。' },
        { q: '属性为空？', a: '客户端没上报，或版本不支持。' },
        { q: '能看历史吗？', a: 'session_connect_attrs 是当前连接，断开即消失。' },
      ],
    },
    {
      q: 'P_S 里复制配置表有哪些？',
      tag: '高频',
      a: 'replication_connection_configuration 给源地址/端口/账号/SSL/auto_position；replication_applier_configuration 给 worker 数；replication_applier_filters 给 DO/IGNORE 规则。展示运行时配置，和配置文件对照能发现动态修改未落盘。',
      follow: [
        { q: '和 SHOW 区别？', a: 'P_S 表结构化、可 join，SHOW 是文本。' },
        { q: '过滤在哪看？', a: 'replication_applier_filters。' },
        { q: '能改吗？', a: '只读，改配置用 CHANGE REPLICATION 或配置文件。' },
      ],
    },
    {
      q: '数据库变更怎么发布才稳？',
      tag: '高频',
      a: 'DDL/SQL 走评审：评估锁、执行计划、数据量与回滚；大表用 Online DDL/gh-ost，低峰分批限速；先灰度到从库/影子库验证，再切主；准备回滚 SQL 与备份，发布后盯主从延迟、锁等待、慢查询与错误日志。',
      follow: [
        { q: '为什么先灰度从库？', a: '真实数据验证兼容/性能，不影响主库。' },
        { q: '回滚怎么准备？', a: '反向 DDL、备份、双写/开关，先小流量。' },
        { q: '发布后盯什么？', a: '延迟、锁等待、慢查询、错误率与业务指标。' },
      ],
    },
    {
      q: 'CHANGE REPLICATION FILTER 怎么用？',
      tag: '进阶',
      a: '它运行时动态改复制过滤，不用重启：CHANGE REPLICATION FILTER REPLICATE_DO_DB=(db1) 等，需先 STOP REPLICA 再 START；过滤只影响之后的 binlog，已有数据不会自动补齐，切换/备份前要评估一致性，ROW 格式按表更可靠。',
      follow: [
        { q: '要重启吗？', a: '不用，改完重启复制线程即可。' },
        { q: '已有数据会补吗？', a: '不会，只影响后续事件。' },
        { q: '和配置文件比？', a: '动态改优先，重启后以配置为准，需同步写配置。' },
      ],
    },
    {
      q: 'MySQL 8.0 升级检查清单有哪些？',
      tag: '高频',
      a: '升级前：全量备份+可回滚、跑 mysqlsh 的 checkForServerUpgrade 检查保留字/认证插件/参数移除；确认 utf8mb4、GTID 兼容、备份工具支持；升级后跑功能与性能回归，观察错误日志与慢查询。8.0 默认 caching_sha2_password，老客户端要升级驱动。',
      follow: [
        { q: '最大坑是什么？', a: '认证插件与保留字，驱动/DDL 可能直接失败。' },
        { q: '怎么回滚？', a: '备份+旧版本二进制，先小流量验证。' },
        { q: '从库先升还是主库？', a: '先升从库验证再切主，版本倒挂有限制。' },
      ],
    },
    {
      q: 'RESET REPLICA 重建复制怎么做？',
      tag: '高频',
      a: '从库 STOP REPLICA；RESET REPLICA ALL 清连接元数据与 relay log；再 CHANGE REPLICATION SOURCE TO SOURCE_HOST...、SOURCE_AUTO_POSITION=1 后 START REPLICA。重建前确认 GTID/位点来源，避免重复执行；从库保持 read_only。',
      follow: [
        { q: 'RESET 会删数据吗？', a: '不删业务数据，清复制配置与 relay log。' },
        { q: 'ALL 和不带 ALL？', a: 'ALL 清所有 channel，不带只清当前。' },
        { q: '重建后怎么校验？', a: '看两个 Running=Yes、GTID 追平与抽样数据。' },
      ],
    },
    {
      q: 'P_S 里 worker 延迟怎么读？',
      tag: '高频',
      a: 'replication_applier_status_by_worker 给每个 worker 的 APPLYING_TRANSACTION 与 START_APPLY_TIMESTAMP；用当前时间减开始时间估卡了多久，对比 coordinator 的 LAST_PROCESSED_TRANSACTION 看分发是否堵，比总延迟更能定位到 worker。',
      follow: [
        { q: 'worker 卡住看什么？', a: 'APPLYING_TRANSACTION 长时间不变。' },
        { q: 'coordinator 堵呢？', a: 'LAST_PROCESSED_TRANSACTION 不前进，worker 空闲。' },
        { q: '怎么处理？', a: '看该事务是否大事务/热点行，调并行或拆事务。' },
      ],
    },
    {
      q: 'START TRANSACTION WITH CONSISTENT SNAPSHOT 是什么？',
      tag: '高频',
      a: '它在 RR 下开事务并立即建立一致性快照，后续读看到同一时间点，不会因为第一条 SELECT 才建快照；备份工具用它保证全库一致（只对 InnoDB 有效）。mysqldump --single-transaction 内部就是这类逻辑，配合 --master-data 记位点。',
      follow: [
        { q: '和普通 BEGIN 区别？', a: '普通 BEGIN 延迟到第一条一致性读才建快照。' },
        { q: 'MyISAM 呢？', a: '不支持事务，仍要 FTWRL 或停写。' },
        { q: '备份还要什么？', a: '记录 binlog 位点/GTID，才能 PITR。' },
      ],
    },
    {
      q: 'sys 和 performance_schema 什么关系？',
      tag: '高频',
      a: 'sys 是建立在 performance_schema 之上的视图库，把原始表加工成易读汇总（如 statements_summary、innodb_lock_waits），多数场景直接查 sys 更快；要下钻到线程/事件/文件粒度时再查 performance_schema 原表。sys 视图本身有计算开销，高频采集注意成本。',
      follow: [
        { q: 'sys 会存储数据吗？', a: '不存，只是视图，数据仍在 P_S 内存表。' },
        { q: '为什么查 sys 更慢？', a: '视图要聚合/排序，复杂查询成本更高。' },
        { q: 'P_S 数据保留多久？', a: '内存表，重启清空，按配置裁剪。' },
      ],
    },
    {
      q: 'wait/io 事件怎么定位磁盘瓶颈？',
      tag: '高频',
      a: '看 events_waits_summary_global_by_event_name 里 wait/io/file/innodb/* 的 total_latency 与 count，算平均 IO 延迟；结合 sys.io_global_by_file_by_latency 找具体文件。平均延迟高、count 低多是盘慢；count 高是扫描太多。',
      follow: [
        { q: '平均延迟多少算高？', a: 'HDD 数 ms、SSD 亚 ms，明显高于基线就查。' },
        { q: 'fsync 看哪个？', a: 'wait/io/file/innodb/innodb_log_file 或 data_file。' },
        { q: '和 iostat 怎么配？', a: 'P_S 看 MySQL 内部，iostat 看系统盘，两边对照。' },
      ],
    },
    {
      q: 'SHOW ENGINE INNODB STATUS 各段看什么？',
      tag: '高频',
      a: 'SEMAPHORES 看锁/信号量争用，TRANSACTIONS 看活跃事务、history list 与锁等待，FILE I/O 看读写与 fsync，BUFFER POOL AND MEMORY 看命中率与脏页，LOG 看 checkpoint 与序列号，LATEST DETECTED DEADLOCK 看最近死锁。一次输出很长，按问题只读对应段。',
      follow: [
        { q: 'history list 在哪段？', a: 'TRANSACTIONS 段，未 purge 版本数。' },
        { q: 'checkpoint 看什么？', a: 'LOG 段的 sequence number 与 last checkpoint 差。' },
        { q: '多久会重置？', a: '输出是环形缓冲，旧信息会被覆盖。' },
      ],
    },
    {
      q: '主从断开/磁盘满/连接打满先做什么？',
      tag: '高频',
      a: '主从断开：看 IO/SQL 线程与 Last_Error，先修网络/权限/GTID 再决定跳过或重建；磁盘满：先 PURGE 大 binlog、清临时文件，再查大表与大事务，别直接 rm 数据文件；连接打满：定位 Sleep 长连接/泄漏，临时调大 max_connections 并 kill 异常会话。先止损再根因。',
      follow: [
        { q: '磁盘满能删 binlog 吗？', a: '用 PURGE BINARY LOGS，别 rm；确认从库/备份不依赖。' },
        { q: '连接打满怎么临时救？', a: 'kill sleep 长连接、调大上限，再改连接池。' },
        { q: '主从断开先修哪？', a: '网络/账号/GTID 位点，数据冲突才考虑跳过。' },
      ],
    },
    {
      q: 'information_schema 常用表有哪些？',
      tag: '高频',
      a: 'innodb_trx 看事务与长事务，data_locks 看锁，processlist 看会话，tables 看表大小/行数，statistics 看索引基数，innodb_temp_table_info 看临时表，OPTIMIZER_TRACE 看优化器。8.0 用 data_locks 替代旧 innodb_locks。',
      follow: [
        { q: '表大小准吗？', a: 'tables 是估算值，精确要统计文件或汇总。' },
        { q: '索引基数用在哪？', a: '判断选择性，基数低说明区分度差。' },
        { q: '8.0 锁表变了？', a: 'data_locks/data_lock_waits，旧表已移除。' },
      ],
    },
    {
      q: 'buffer pool 怎么做 dump/load 预热？',
      tag: '高频',
      a: 'innodb_buffer_pool_dump_at_shutdown 与 load_at_startup 让正常关库时导出热页列表、启动后异步加载，缩短冷启动；dump_pct 控制只 dump 最热部分。崩溃重启不一定 dump，可 SET GLOBAL innodb_buffer_pool_dump_now=ON 手动导出。',
      follow: [
        { q: 'load 会阻塞启动吗？', a: '异步加载，启动可接连接，但前期命中率低。' },
        { q: 'dump_pct 怎么设？', a: '内存小于数据量时只 dump 热页，避免加载太慢。' },
        { q: '和 select 预热比？', a: 'dump/load 更精准省 IO，select 预热会污染 LRU。' },
      ],
    },
    {
      q: 'performance_schema 怎么查内存和 IO？',
      tag: '高频',
      a: '内存看 sys.memory_global_by_current_bytes 的总量与线程明细；IO 看 sys.io_global_by_file_by_latency 与 file_summary_by_instance 的读写次数和延迟。按延迟排序找大头，再对照 iostat 与慢日志判断是 SQL 还是硬件。',
      follow: [
        { q: '看线程内存怎么排？', a: 'memory_summary_by_thread_by_event_name 按 current/alloc 排序。' },
        { q: 'file_summary 能看哪些文件？', a: 'ibd、redo、binlog、临时文件的 IO 次数与延迟。' },
        { q: '开销大吗？', a: '相关 instrument 要开，按需短开避免常驻。' },
      ],
    },
    {
      q: 'MySQL 监控告警清单有哪些？',
      tag: '高频',
      a: '连接：Threads_connected 接近 max_connections、Threads_running 突增；复制：延迟、IO/SQL 线程非 Yes、GTID 差扩大；SQL：慢查询数、全表扫描、临时表落盘；InnoDB：脏页比例、history list、锁等待；系统：磁盘水位、IO await、CPU。每项配阈值与处置手册。',
      follow: [
        { q: '先告警哪几个？', a: '连接、复制中断、磁盘满、主从延迟、慢查询突增。' },
        { q: '阈值怎么定？', a: '基于基线 + 余量，连续周期满足再报。' },
        { q: '告警后做什么？', a: '按手册定位，先止损再根因，留复盘。' },
      ],
    },
    {
      q: 'MySQL 容量怎么估算？',
      tag: '高频',
      a: '按峰值 QPS/TPS、平均行宽与索引数估数据量，buffer pool 覆盖热数据；连接数按 QPS×RT 估并留余量；磁盘算数据+索引+binlog+undo+临时空间，按年增长留 30% 余量。压测验证单机上限，再决定升配、读写分离还是分片。',
      follow: [
        { q: 'buffer pool 要多大？', a: '覆盖热数据即可，一般物理内存 50%–70%。' },
        { q: '磁盘怎么估？', a: '行宽×行数×（1+索引膨胀）+ binlog/undo/临时。' },
        { q: '先升配还是分片？', a: '先优化 SQL/索引，再升配，最后分片。' },
      ],
    },
    {
      q: '死锁日志怎么读？',
      tag: '高频',
      a: '看 LATEST DETECTED DEADLOCK 段：两个 TRANSACTION 各持有哪些行锁（HELD）与等待什么（WAITING），结合索引与主键值判断加锁顺序；末尾说明回滚了哪个事务。常见根因是不同顺序更新多行、缺索引导致范围锁。复现后用统一顺序、缩事务、补索引解决。',
      follow: [
        { q: '哪个事务被回滚？', a: 'InnoDB 选代价小的回滚，日志末尾会写。' },
        { q: '为什么缺索引会死锁？', a: '范围扫描锁更多行/间隙，交叉等待概率高。' },
        { q: '怎么复现？', a: '按日志顺序开两个会话手动执行。' },
      ],
    },
    {
      q: 'innodb_lock_wait_timeout 怎么设？',
      tag: '高频',
      a: '默认 50 秒，指等行锁的超时；应小于上游 RPC/HTTP 超时（如 3–10 秒），否则请求早就断了事务还挂着。设太短会频繁回滚重试、放大失败；设太长会占连接。配合应用重试与幂等，并监控超时次数与锁等待时间，再按业务调整。',
      follow: [
        { q: '超时会怎样？', a: '报 Lock wait timeout exceeded，语句回滚、事务可回滚。' },
        { q: '和死锁区别？', a: '死锁是环、主动回滚一方；超时是等不到锁。' },
        { q: '调小有什么风险？', a: '正常排队被误杀，重试风暴。' },
      ],
    },
    {
      q: 'innodb_deadlock_detect 要关吗？',
      tag: '进阶',
      a: '默认开，InnoDB 主动检测环并回滚代价小的事务；高并发热点行时检测开销可能明显，可关掉改为等 innodb_lock_wait_timeout 超时，但会长时间挂住、吞吐更差。除非压测确认检测是瓶颈，否则别关；先优化加锁顺序、缩短事务、拆热点行。',
      follow: [
        { q: '关了会怎样？', a: '死锁不主动解，只能等超时回滚，连接被占住。' },
        { q: '怎么确认是瓶颈？', a: '压测对比开关前后 QPS/延迟与 CPU。' },
        { q: '更好的做法？', a: '统一加锁顺序、走索引、小事务、热点分段。' },
      ],
    },
    {
      q: 'performance_schema 里怎么看复制状态？',
      tag: '高频',
      a: 'replication_connection_status 看 IO 线程与源地址；replication_applier_status_by_worker 看每个 worker 的事务/GTID/延迟，能定位卡在哪个 worker；coordinator 表看协调线程。比 SHOW REPLICA STATUS 更细，适合并行复制排查。',
      follow: [
        { q: '怎么定位卡住的 worker？', a: '看 worker 的 GTID 与状态，找长时间不变的。' },
        { q: '和 SHOW 区别？', a: 'P_S 按线程/worker 展示，SHOW 是汇总。' },
        { q: '要开什么？', a: '默认可用，部分 instrument 需开启。' },
      ],
    },
    {
      q: '8.0.23 的 SOURCE/REPLICA 术语改了什么？',
      tag: '进阶',
      a: '把 MASTER/SLAVE 改为 SOURCE/REPLICA：CHANGE REPLICATION SOURCE TO、SOURCE_HOST/SOURCE_PORT、START REPLICA、SHOW REPLICA STATUS；旧语法仍兼容但会告警。迁移时注意脚本、监控与中间件仍抓 Slave_IO_Running 等字段，需同步改或做字段兼容。',
      follow: [
        { q: '旧命令还能用吗？', a: '能，8.0 保留别名，但新代码应写 SOURCE/REPLICA。' },
        { q: '字段名变了吗？', a: 'SHOW REPLICA STATUS 仍输出 Slave_* 列名，兼容旧监控。' },
        { q: '工具要改吗？', a: '备份/切换脚本里写死 MASTER 的要改。' },
      ],
    },
    {
      q: 'binlog_transaction_compression 怎么选？',
      tag: '进阶',
      a: '8.0.20+ 可按事务压缩 binlog（zstd），省磁盘与主从带宽，代价是主库压缩、从库解压的 CPU；高写入、网络贵的场景收益明显，CPU 紧张或小事务多则可能得不偿失。开启后监控压缩率、从库回放延迟与 CPU，别只看文件变小。',
      follow: [
        { q: '压缩影响复制吗？', a: '从库要解压，回放 CPU 升高，延迟可能变大。' },
        { q: '所有事务都压？', a: '是，按事务整体压缩，小事务压缩率低。' },
        { q: '怎么验证？', a: '对比 binlog 字节数、网络发送与从库 CPU/延迟。' },
      ],
    },
    {
      q: 'WRITESET 并行复制是什么？',
      tag: '进阶',
      a: '8.0 默认 binlog_transaction_dependency_tracking=WRITESET：主库记录每个事务修改行的哈希（主键/唯一键），从库据此判断事务间是否冲突，无冲突就并行回放，比按库并行更细。写热点主键仍会串行；需 binlog_row_image=FULL 与唯一键信息，跨版本切换注意兼容。',
      follow: [
        { q: '和按库并行比？', a: 'WRITESET 按行冲突，单库多表也能并行。' },
        { q: '什么情况退化？', a: '大量更新同一行/同一唯一键，冲突多只能串行。' },
        { q: '怎么确认生效？', a: '看 applier 依赖信息，或对比回放延迟。' },
      ],
    },
    {
      q: 'purge 跟不上会怎样，怎么调？',
      tag: '高频',
      a: 'purge 负责清理 undo 旧版本和删除标记的记录；跟不上时 history list length 持续上涨、undo 膨胀、查询变慢。根因常是长事务/大查询占着最老 ReadView，先解决它们，再调 innodb_purge_threads（4–8）与 purge batch size；别只加线程，长事务不结束永远清不掉。',
      follow: [
        { q: 'history list length 多少算高？', a: '持续上涨就是问题，绝对值因写入量而异。' },
        { q: 'purge 线程越多越好？', a: '不是，受 CPU 与 IO 限制，4–8 足够。' },
        { q: '怎么确认是长事务？', a: 'innodb_trx 按 trx_started 排序，找最老的。' },
      ],
    },
    {
      q: 'undo 表空间怎么截断回收？',
      tag: '进阶',
      a: '8.0 可让 InnoDB 在线 truncate 独立 undo 表空间：innodb_undo_log_truncate=ON，并保证至少两个 undo 表空间轮换；purge 追上最老事务后文件缩到 10MB 左右。若 undo 在 ibdata1（老版本/共享表空间）只能重建；截断前先解决长事务，否则永远等不到。',
      follow: [
        { q: '为什么需要两个 undo 表空间？', a: '一个截断时另一个继续服务，不能只有一个。' },
        { q: '截断会阻塞吗？', a: '会短暂停顿，低峰做并观察 undo 大小与 purge 进度。' },
        { q: 'undo 还涨怎么办？', a: '先 kill 长事务/大查询，再看 purge 线程。' },
      ],
    },
    {
      q: '删了大量数据后表空间怎么回收？',
      tag: '高频',
      a: 'InnoDB 删行只标记删除，空间留给后续插入，文件不会自动变小；要回收用 OPTIMIZE TABLE 或 ALTER TABLE ... ENGINE=InnoDB 重建（会锁/拷贝，Online DDL 可减锁），或先导出再导入。独立表空间 .ibd 可收缩，共享表空间只能整体重建；操作前确认磁盘余量与主从延迟。',
      follow: [
        { q: '为什么文件没变小？', a: '页内空洞仍属该表，删除不归还 OS。' },
        { q: 'OPTIMIZE 会锁表吗？', a: '老版本会，8.0 走 Online DDL 但仍耗 IO。' },
        { q: '生产怎么做？', a: '低峰、限速、分批，或 gh-ost 重建。' },
      ],
    },
    {
      q: 'ibtmp1 为什么会暴涨？',
      tag: '高频',
      a: '它是全局临时表空间，磁盘临时表（大排序、group by、临时结果集）都写这里；复杂查询/大事务会把它撑大，且默认不自动缩回。查 information_schema.INNODB_TEMP_TABLE_INFO 找会话，优化 SQL 或分批，重启可释放；可设 innodb_temp_data_file_path 限制上限。',
      follow: [
        { q: '和 tmp_table_size 关系？', a: '内存临时表超限才落磁盘，落到 ibtmp1。' },
        { q: '能在线缩吗？', a: '不能，需重启；先限制大小防再涨。' },
        { q: '怎么定位 SQL？', a: '看临时表信息与慢日志里的 Using temporary。' },
      ],
    },
    {
      q: 'innodb_flush_log_at_trx_commit=2 能省什么，会丢什么？',
      tag: '高频',
      a: '=1 每次提交都 fsync redo，最安全；=2 只写 OS cache、每秒刷盘，崩溃可能丢约 1 秒已提交事务（宕机不丢、OS 崩溃才丢），但提交延迟明显下降。sync_binlog=N 同理，N 越大丢的 binlog 越多。可重建的从库/导入场景可放宽，主库核心交易保持双一。',
      follow: [
        { q: '=0 和 =2 区别？', a: '=0 连每秒刷盘都不保证，丢得更多。' },
        { q: '从库能放宽吗？', a: '能，从库可重做；但切换成主前要改回。' },
        { q: '怎么取舍？', a: '按可容忍丢多少秒与恢复方式定，别只看 QPS。' },
      ],
    },
    {
      q: 'innodb_buffer_pool_instances 怎么设？',
      tag: '进阶',
      a: '把 buffer pool 切成多个实例，每个有独立锁和 LRU，减少高并发下的争用；每个实例建议 ≥1GB，总量够大才拆（如 8–16GB 配 4–8 个）。拆太小会碎片化、命中率下降；8.0 默认按大小自动选，改完观察命中率与等待。',
      follow: [
        { q: '拆越多越好吗？', a: '不是，每实例至少 1GB，否则管理开销变大。' },
        { q: '怎么验证效果？', a: '看 buffer pool 命中率与 mutex/semaphore 等待。' },
        { q: '和 NUMA 有关吗？', a: '有关，跨 NUMA 访问内存更慢，可配合绑核。' },
      ],
    },
    {
      q: 'innodb_flush_neighbors 该怎么设？',
      tag: '进阶',
      a: '刷脏时是否顺带刷相邻页：HDD 设 1/2 把随机写合并成顺序写，SSD 设 0 避免多刷无用页、降低写放大。8.0 默认 0；云盘/NVMe 也用 0。它只影响刷脏 IO 合并，不改变 checkpoint 逻辑，改完用压测看写入延迟与 IOPS。',
      follow: [
        { q: '为什么 HDD 要开？', a: '机械盘随机写贵，合并相邻页能减少寻道。' },
        { q: 'SSD 开了会怎样？', a: '多刷脏页、写放大，寿命和延迟都吃亏。' },
        { q: '还要配什么？', a: '和 io_capacity、脏页比例一起调。' },
      ],
    },
    {
      q: 'innodb_io_capacity 怎么调？',
      tag: '进阶',
      a: '它告诉 InnoDB 后台刷脏和合并插入缓冲的 IO 能力：HDD 约 200，SSD 从 1000–2000 起，NVMe 可更高；io_capacity_max 是突发上限。调太小脏页堆积、checkpoint 追不上；调太大挤占业务 IO。结合脏页比例、await 与 iostat 逐步调，别一次拉满。',
      follow: [
        { q: '和脏页比例什么关系？', a: '脏页超阈值会加速刷，容量不足时刷不过来就抖。' },
        { q: 'SSD 一定调大？', a: '看实际 IOPS 与延迟，云盘还要看配额。' },
        { q: '怎么验证？', a: '压测观察写入延迟、脏页与 checkpoint age。' },
      ],
    },
    {
      q: 'sys 里哪些视图看 IO 和锁等待？',
      tag: '高频',
      a: 'IO 看 io_global_by_file_by_latency 与 io_global_by_wait_by_latency；锁看 innodb_lock_waits；SQL 看 statements_summary。先按总延迟排序，再结合 iostat 判断瓶颈，别只盯 CPU。',
      follow: [
        { q: '和 iostat 什么关系？', a: 'sys 是 MySQL 内部等待，iostat 是系统盘，两边对照。' },
        { q: 'latency 高但 IOPS 低？', a: '可能是单次 IO 大或盘慢，看 await 与队列。' },
        { q: '锁等待也看 sys？', a: '对，innodb_lock_waits 直接给 blocking/waiting。' },
      ],
    },
    {
      q: '锁等待怎么一步步定位阻塞源？',
      tag: '必考',
      a: '先 sys.innodb_lock_waits 找 waiting 与 blocking 的 trx_id，再 join innodb_trx 看状态、SQL 和等待时长；接着查 performance_schema.data_locks 看锁类型（记录/间隙）与索引，最后 kill 阻塞源或优化其 SQL。别只看等待者，根因常在长事务或未提交会话。',
      follow: [
        { q: 'blocking 是会话还是事务？', a: 'trx_id 对应事务，一个会话可能有多个事务。' },
        { q: 'kill 谁？', a: 'kill 阻塞源连接，或 kill 等待者的查询；先评估回滚代价。' },
        { q: '怎么防？', a: '短事务、走索引、统一加锁顺序、设 lock_wait_timeout。' },
      ],
    },
    {
      q: 'PITR 恢复到一半失败怎么排查？',
      tag: '高频',
      a: '先确认全量备份覆盖目标时间点、binlog 从备份位点到目标点连续；binlog 缺失就回退到最近可用点，别硬跳。恢复用 mysqlbinlog 按 --stop-datetime/--stop-position 重放到新实例，GTID 冲突用 gtid_purged 对齐，完成后校验关键表再切。',
      follow: [
        { q: 'binlog 缺一段怎么办？', a: '只能恢复到缺口前，或从备份/从库补齐。' },
        { q: 'GTID 冲突？', a: '重置目标实例 gtid_executed，或 set gtid_purged 对齐备份点。' },
        { q: '怎么验证？', a: '对比关键表行数/checksum 与业务时间点。' },
      ],
    },
    {
      q: 'MySQL 的 XA 事务怎么用，有什么坑？',
      tag: '进阶',
      a: 'XA START xid → 业务 SQL → XA END → XA PREPARE → XA COMMIT/ROLLBACK；prepare 后崩溃会留下悬疑事务，需 XA RECOVER 后提交或回滚。坑是 prepare 阶段持锁久、binlog 与引擎两阶段提交叠加、跨库协调者单点；短事务可用，长链路更推荐 TCC/消息。',
      follow: [
        { q: '悬疑事务怎么处理？', a: 'XA RECOVER 列出，确认后 XA COMMIT/ROLLBACK。' },
        { q: '为什么锁很久？', a: 'prepare 后行锁不释放，直到 commit/rollback。' },
        { q: '和 binlog 两阶段什么关系？', a: 'XA 在存储引擎层，binlog 还有自己的 prepare/commit。' },
      ],
    },
    {
      q: '逻辑备份和物理备份怎么选？',
      tag: '必考',
      a: 'mysqldump 逻辑备份可读、跨版本/跨平台，但慢、恢复要重放 SQL，适合小库和单表；xtrabackup/Clone 物理备份快、恢复快，适合大库全量，但版本/平台要匹配。生产常用物理全量 + binlog 增量做 PITR，逻辑备份做补充和单表恢复。',
      follow: [
        { q: 'mysqldump 怎么保证一致性？', a: '--single-transaction（InnoDB）+ --master-data=2 记录位点。' },
        { q: '物理备份能跨版本吗？', a: '一般不能，主版本要一致，逻辑备份更灵活。' },
        { q: '备份要加密吗？', a: '要，尤其对象存储，传输和落盘都加密。' },
      ],
    },
    {
      q: '从库坏了怎么重建？',
      tag: '高频',
      a: '用最近全量备份恢复到新实例，配好 server_id 与 GTID，CHANGE MASTER TO MASTER_AUTO_POSITION=1 后 START SLAVE 追平；或直接 Clone/xtrabackup 从主库拉一份。重建期间从库设 read_only，追平后校验延迟与数据，再切流量。',
      follow: [
        { q: '需要停主库吗？', a: '不用，物理备份/Clone 都是在线一致性快照。' },
        { q: 'GTID 怎么对上？', a: '备份里带 gtid_executed，起库后自动从该点追。' },
        { q: '追平前能读吗？', a: '能，但数据旧，别切生产读流量。' },
      ],
    },
    {
      q: '备份怎么校验才靠谱？',
      tag: '高频',
      a: '定期做恢复演练：把备份恢复到影子实例，跑 checksum/行数对比与关键查询；检查 binlog 连续性（能否 PITR 到目标点）、备份文件大小与校验和；记录 RTO/RPO。只备份不恢复等于没备份，演练频率按业务等级定。',
      follow: [
        { q: '怎么对比数据？', a: 'pt-table-checksum 或按表 checksum/行数抽样。' },
        { q: 'binlog 也要备吗？', a: '要，PITR 依赖全量+binlog，缺一段就恢复不了。' },
        { q: '多久演练一次？', a: '核心业务至少季度，变更后加一次。' },
      ],
    },
    {
      q: 'pt-query-digest 的输出怎么读？',
      tag: '高频',
      a: '先看 Profile 表按总耗时排序，找占比最高的 SQL；再看每条 SQL 的 p95/p99、样本数、平均锁等待和扫描行数，别只看单次最慢。慢日志要设 long_query_time 并开 log_slow_extra，采样周期覆盖业务高峰，分析完对比优化前后同一指纹的指标。',
      follow: [
        { q: '为什么按总耗时排？', a: '高频小慢 SQL 的总影响常比偶发大 SQL 更大。' },
        { q: '指纹是什么？', a: '把常量归一化后的 SQL 模板，同一模板聚合统计。' },
        { q: '采样多久？', a: '至少覆盖一个完整高峰，太短会漏掉周期性慢查询。' },
      ],
    },
    {
      q: 'performance_schema 怎么定位慢 SQL 和锁等待？',
      tag: '高频',
      a: '用 sys.statements_summary 按总/平均延迟找 SQL，statement_analysis 看全表扫描与临时表；锁等待查 sys.innodb_lock_waits 与 data_locks 拼阻塞链；内存看 memory_global_by_current_bytes。按需开 consumer，别全量常开高精度采集。',
      follow: [
        { q: '和慢日志区别？', a: '慢日志只记超阈值 SQL；performance_schema 实时聚合，能看到未超阈值的慢。' },
        { q: '锁等待怎么串？', a: 'data_locks 的 blocking 关系 + innodb_trx 拼阻塞链。' },
        { q: '能一直开吗？', a: '可以，但高精度 instrument 有开销，按需开。' },
      ],
    },
    {
      q: 'mysqlbinlog 怎么解析 binlog，能闪回吗？',
      tag: '进阶',
      a: 'ROW 格式用 mysqlbinlog -v -v 把行事件解成伪 SQL，按 --start-datetime/--stop-position 过滤；远程解析加 --read-from-remote-server。闪回用 binlog2sql/flashback 生成反向 SQL，前提是 ROW + FULL 镜像；DDL 无法闪回，只能重建。',
      follow: [
        { q: '为什么 -v 两次？', a: '第一次解事件，第二次把行镜像转成可读 SQL。' },
        { q: '闪回安全吗？', a: '要确认无新写入、按主键逆序执行，先备份。' },
        { q: 'STATEMENT 格式呢？', a: '只能看到原始 SQL，无法精确反向。' },
      ],
    },
    {
      q: 'MySQL 8.0 的 Clone 插件怎么用？',
      tag: '进阶',
      a: 'Clone 插件做物理克隆：本地或远程把 InnoDB 数据页直接拷到目标实例，不用逻辑导出，速度快，适合加从库/扩容；克隆期间源库可继续写，目标是某个一致性快照点。用 CLONE LOCAL DATA DIRECTORY 或远程克隆，完成后起实例并指向同一 GTID。',
      follow: [
        { q: '和 xtrabackup 区别？', a: 'Clone 是官方在线物理拷贝；xtrabackup 更成熟、支持增量。' },
        { q: '克隆要停写吗？', a: '不用，但会记录一致性位点，目标从此位点追。' },
        { q: '权限要求？', a: 'BACKUP_ADMIN，远程还需 CLONE_ADMIN 与网络放通。' },
      ],
    },
    {
      q: 'MySQL 高可用方案怎么选？',
      tag: '高频',
      a: '传统主从 + Orchestrator/MHA 做故障检测与切换，配 VIP/ProxySQL 让客户端无感；MGR 自带多数派选主与强一致，但写入受最慢节点影响；云上直接用 RDS 多可用区。选型看一致性要求、切换 RTO 与团队运维能力，切完还要防旧主双写。',
      follow: [
        { q: 'MHA 和 Orchestrator 区别？', a: 'MHA 老、脚本化；Orchestrator 有拓扑可视化与自动恢复。' },
        { q: 'VIP 怎么漂？', a: '切换时把 VIP 绑到新主，或用代理层健康检查。' },
        { q: '怎么防双写？', a: '旧主设 read_only/super_read_only，fencing 或断网络。' },
      ],
    },
    {
      q: '自增主键为什么会有空洞？',
      tag: '高频',
      a: '自增分配在事务提交前就发生，回滚不会归还；唯一键冲突、INSERT ... SELECT/批量插入预申请、innodb_autoinc_lock_mode=2 的批量分配也会跳号。空洞一般不影响性能，但 ID 用完后会溢出，别用自增值做业务连续编号。',
      follow: [
        { q: '回滚会还 ID 吗？', a: '不会，分配即消耗，回滚不回收。' },
        { q: '批量插入为什么跳？', a: '按数量预申请一段，多余的就浪费了。' },
        { q: '要连续编号怎么办？', a: '另建序列表或用业务编号，别依赖自增。' },
      ],
    },
    {
      q: 'relay log 和复制线程状态怎么读？',
      tag: '高频',
      a: 'IO 线程拉主库 binlog 写 relay log，SQL 线程回放；show slave status 看两个 Running 是否双 Yes，Last_IO_Error/Last_SQL_Error 定位断点，Retrieved/Executed_Gtid_Set 看拉取与执行差。relay_log_recovery=ON 崩溃后自动重拉未执行日志。',
      follow: [
        { q: 'SQL 线程停了怎么办？', a: '看 Last_SQL_Error，主键冲突/表不存在先修数据再跳过或重做。' },
        { q: 'relay log 会自动清理吗？', a: '会，按 relay_log_purge 在 SQL 线程执行完后删。' },
        { q: 'IO 线程连不上？', a: '查网络、账号权限、server_id 冲突与主库 binlog 是否被删。' },
      ],
    },
    {
      q: 'seconds_behind_master 为什么不准？',
      tag: '高频',
      a: 'SBM 靠从库当前时间与正在回放事件的时间戳差，主库长时间无写入时会停在旧值、大事务回放时又跳变，不能反映真实延迟。用 pt-heartbeat 写心跳表算端到端延迟，或对比 GTID/位点与主库写入；并行复制下还要看 worker 队列与 relay log 积压。',
      follow: [
        { q: '主库没写入 SBM 显示什么？', a: '停在最后一个事件的时间差，可能 0 也可能很大，不可信。' },
        { q: 'pt-heartbeat 原理？', a: '主库定时写时间戳，从库算与当前时间差，得到真实延迟。' },
        { q: '并行复制怎么调？', a: '看 slave_parallel_workers 与等待队列，按组提交/逻辑时钟调。' },
      ],
    },
    {
      q: 'MySQL 内存占用高怎么排查？',
      tag: '高频',
      a: '先看 buffer pool 实际占用（innodb_buffer_pool_size 是最大头），再看连接数与会话缓冲（sort_buffer、join_buffer 按会话乘连接数），以及 performance_schema 的 memory summary 定位模块。别只看 RSS 就重启，先确认是缓存还是泄漏。',
      follow: [
        { q: 'buffer pool 设太大？', a: '超过物理内存会 swap，RSS 涨但性能崩。' },
        { q: '连接多内存涨？', a: '每连接排序/临时表缓冲叠加，限制 max_connections 与单会话缓冲。' },
        { q: '怎么定位模块？', a: 'sys.memory_global_by_current_bytes 看当前分配。' },
      ],
    },
    {
      q: '大事务有什么危害，怎么处理？',
      tag: '必考',
      a: '大事务长时间持锁、阻塞 DDL 和其他事务，undo 不能 purge 导致膨胀，binlog 一次写入巨大、主从延迟陡增，回滚也可能很久，还会撑大 redo 和临时空间。拆成小批次（按主键分页）、缩短事务内远程调用、控制单事务行数，监控 innodb_trx 的 trx_rows_modified。',
      follow: [
        { q: '怎么发现大事务？', a: 'information_schema.innodb_trx 按 trx_rows_modified 或时长排序。' },
        { q: '为什么主从延迟？', a: '从库回放一个大事务期间看不到进度，延迟陡增。' },
        { q: '怎么拆？', a: '按主键范围分批，每批提交，记录断点续跑。' },
      ],
    },
    {
      q: 'InnoDB 有哪些表空间？',
      tag: '进阶',
      a: '系统表空间 ibdata1（数据字典、change buffer、早期 undo）、每表一个 .ibd 的独立表空间、undo 表空间、redo log 文件、临时表空间；8.0 数据字典进 mysql.ibd。独立表空间便于回收和迁移，大表用 file-per-table，共享表空间则碎片难回收。',
      follow: [
        { q: '删表后空间会释放吗？', a: '独立表空间删表即释放；共享表空间要重建才回收。' },
        { q: 'undo 能单独放吗？', a: '能，innodb_undo_directory 指定，便于监控和限制大小。' },
        { q: 'redo 是表空间吗？', a: '是独立日志文件，8.0 放在 #innodb_redo 目录。' },
      ],
    },
    {
      q: '自适应哈希索引是什么？',
      tag: '进阶',
      a: 'InnoDB 会为频繁等值查询的索引页在内存里建自适应哈希（AHI），把 B+ 树查找降到 O(1)；由 innodb_adaptive_hash_index 控制，默认开。高并发范围查询或热点冲突时维护成本可能大于收益，可按业务关闭并压测对比。',
      follow: [
        { q: '和显式哈希索引区别？', a: 'AHI 是 InnoDB 内存中自动维护的；显式 HASH 索引只有 MEMORY 引擎支持。' },
        { q: '怎么判断该关？', a: '看 AHI 命中率与 semaphore waits，压测对比开关前后 QPS。' },
        { q: '为什么范围查询不适用？', a: '哈希只支持等值，范围还要回 B+ 树。' },
      ],
    },
    {
      q: 'redo log 该开多大？',
      tag: '高频',
      a: 'redo 是循环写：太小会频繁触发 checkpoint 刷脏，写入抖动；太大崩溃恢复要重放更久，且刷脏更集中。8.0 用 innodb_redo_log_capacity 统一设置，常见 1–4GB，按写入峰值和恢复时间目标调，观察 checkpoint 差距和脏页比例再定。',
      follow: [
        { q: '太小有什么现象？', a: 'checkpoint 频繁、脏页刷不及，写入周期性卡顿。' },
        { q: '太大呢？', a: '恢复慢，刷脏可能集中成尖峰。' },
        { q: '怎么观察？', a: '看脏页比例、checkpoint age 和刷脏线程状态。' },
      ],
    },
    {
      q: 'InnoDB 的数据页里有什么？',
      tag: '进阶',
      a: '16KB 页包含 File Header、页头页尾、页目录（槽数组，二分定位记录）、按主键有序的用户记录单链表、空闲空间，以及页内最大/最小记录和 undo 信息。非叶页只存键和子页号，叶页存完整行，页目录让页内查找是二分而不是遍历。',
      follow: [
        { q: '页目录怎么加速？', a: '每 4~8 条记录一个槽，先二分槽再在槽内顺序找。' },
        { q: '为什么记录要按主键有序？', a: '页内有序，范围扫描和页分裂才有依据。' },
        { q: '非叶页存什么？', a: '只存键值和子页号，一页能放更多键，树更矮。' },
      ],
    },
    {
      q: 'undo 表空间为什么会膨胀？',
      tag: '高频',
      a: 'undo 保存旧版本供 MVCC 和回滚，purge 线程按最老活跃 ReadView 清理；长事务或大查询一直占着旧快照，undo 就回收不掉，表空间持续上涨。监控 history list length，拆小事务、及时提交，必要时开 innodb_undo_log_truncate 收缩。',
      follow: [
        { q: 'history list length 说明什么？', a: '未 purge 的 undo 版本数，持续上涨通常意味着有长事务或大事务。' },
        { q: 'undo 能自动收缩吗？', a: '8.0 可开 undo 表空间 truncate，但前提是没有事务再引用这些版本。' },
        { q: 'undo 和 redo 的区别？', a: 'undo 是逻辑旧值，用于回滚和 MVCC；redo 是物理页修改，用于崩溃恢复。' },
      ],
    },
    {
      q: 'binlog_row_image 和 binlog 压缩怎么配？',
      tag: '进阶',
      a: 'ROW 格式下 binlog_row_image 默认 FULL 记录前后镜像，minimal 只记被改列，日志更小但部分闪回/审计工具依赖全镜像；noblob 不记未改的 BLOB/TEXT。8.0 可开 binlog_transaction_compression 按事务压缩，省带宽但增加主从 CPU。',
      follow: [
        { q: 'minimal 有什么风险？', a: '缺少完整前镜像，闪回和审计工具可能还原不了，主从也要一致配置。' },
        { q: '压缩会影响延迟吗？', a: '压缩和解压都耗 CPU，高并发写入要先压测，别盲目开。' },
        { q: '怎么验证效果？', a: '对比压缩前后 binlog 文件增长、网络发送字节和从库回放延迟。' },
      ],
    },
  ],
  'db-adv': [
    {
      q: 'MySQL 怎么存 IP 地址？',
      tag: '高频',
      a: 'IPv4 用 INT UNSIGNED 存，写入 INET_ATON、读出 INET_NTOA，4 字节且可范围比较；IPv6 用 VARBINARY(16) 配 INET6_ATON/INET6_NTOA。别用 VARCHAR(15) 存字符串，占空间且范围查询/索引效率差。',
      follow: [
        { q: '为什么用无符号？', a: 'IP 最高位可能为 1，有符号 INT 会溢出。' },
        { q: '怎么查某网段？', a: '转成整数区间 BETWEEN，或按掩码算起止。' },
        { q: 'IPv4 和 IPv6 混存？', a: '统一 VARBINARY(16)，IPv4 映射为 IPv6 或加类型列。' },
      ],
    },
  ],
  'dist-theory': [
    {
      q: '一致性模型有哪些？',
      tag: '必考',
      a: '从强到弱：线性一致（像单机，实时全序）、顺序一致（有全序但不要求实时）、因果一致（只保因果，并发可不同）、最终一致（停止写入后收敛）。工程上还有会话保证：读己之写、单调读、单调写。注意可串行化 ≠ 线性一致：前者管多对象事务，后者管单对象实时序。',
      follow: [
        { q: '线性一致代价？', a: '写要多数派确认，跨地域延迟=RTT，分区时少数派拒写。' },
        { q: '因果一致怎么实现？', a: '向量时钟/版本向量，只等依赖的写。' },
        { q: '最终一致会错吗？', a: '会，LWW 冲突可能丢写，收敛到错值。' },
      ],
    },
    {
      q: '逻辑时钟有哪些？',
      tag: '高频',
      a: 'Lamport 时钟：本地计数，收消息取 max+1，只能定序不能判并发；向量时钟：每节点一维，可判先后与并发，用于冲突检测，代价随节点数增长；HLC：物理时间+逻辑计数，接近真实时间且保因果；TrueTime：GPS+原子钟给不确定区间，提交等区间过去，Spanner 用它做外部一致。',
      follow: [
        { q: '为什么不能用物理时钟？', a: '时钟漂移/回拨，LWW 会静默丢写。' },
        { q: '向量时钟缺点？', a: '向量随节点数增长，需压缩变体。' },
        { q: 'HLC 用在哪？', a: 'CockroachDB、MongoDB。' },
      ],
    },
  ],
  kafka: [
    {
      q: 'KRaft 是什么，为什么 4.0 去掉 ZooKeeper？',
      tag: '进阶',
      a: 'KRaft 用 Raft 共识的 controller quorum 管理元数据，元数据以日志形式存在 __cluster_metadata，broker 顺序消费；替代 ZooKeeper 后少一套系统、元数据传播更快、支持百万级分区、故障恢复从 snapshot 秒级完成。Kafka 4.0 已移除 ZK，只能从 3.x 桥接迁移。',
      follow: [
        { q: 'ZK 模式有什么问题？', a: '元数据两处存储、watch 惊群、分区上限低、运维两套。' },
        { q: '迁移怎么做？', a: '3.x 桥接：先起 controller，再逐台切 broker。' },
        { q: '4.0 能直降吗？', a: '不能，需从 3.x 桥接，且不可回 ZK。' },
      ],
    },
  ],
  'design-adv': [
    {
      q: '预扣库存怎么对账？',
      tag: '必考',
      a: '三层：数量对账（Redis 余额 vs DB 初始库存-已扣流水）、流水对账（订单/支付 vs 扣减记录，查重复与缺失）、金额对账（订单金额 vs 支付金额）。差异按「以 DB 为准」修正 Redis，重复扣退款、漏扣补单；每层配阈值告警与自动修复开关。',
      follow: [
        { q: '多久跑一次？', a: '数量分钟级，流水小时级，金额天级。' },
        { q: '差异怎么修？', a: 'DB 为准回写 Redis，业务差异走退款/补单。' },
        { q: '怎么防重复？', a: 'order_id 唯一键 + 幂等表。' },
      ],
    },
    {
      q: '预扣库存和异步落库怎么保证一致？',
      tag: '必考',
      a: '预扣只是额度，最终以 DB 为准：扣 Redis（Lua 原子）→ 本地消息表/事务消息保证 MQ 必达 → 消费按 order_id 幂等落库 → 超时未支付回补 → 定时对账修正 Redis。任一环失败都靠「重试 + 幂等 + 对账」兜底，不能靠单次调用成功。',
      follow: [
        { q: '消息丢了怎么办？', a: '本地消息表定时补发，或事务消息回查。' },
        { q: '重复消费呢？', a: 'order_id 唯一键 + 幂等表。' },
        { q: 'Redis 挂了？', a: '降级走 DB CAS，或暂停秒杀。' },
      ],
    },
    {
      q: '库存扣减四种方案怎么选？',
      tag: '必考',
      a: 'FOR UPDATE 最简单但锁整个事务，适合低频；CAS（UPDATE ... WHERE stock>=n）锁只持有一条语句，通用首选；分布式锁适合跨资源互斥，锁超时会超卖；Redis 预扣 + MQ 适合秒杀，最终一致要对账。按并发量与一致性要求选，别一上来就预扣。',
      follow: [
        { q: 'CAS 热点行怎么办？', a: '库存分桶，把冲突分散到多行。' },
        { q: '分布式锁为什么可能超卖？', a: '锁过期/主从切换丢锁，临界区重叠。' },
        { q: '预扣怎么防超卖？', a: 'Lua 原子扣减 + 不超卖条件 + 对账。' },
      ],
    },
  ],
  redis: [
    {
      q: '用 Redis 做分布式限流怎么做？',
      tag: '高频',
      a: '用 Lua 把「读计数 + 判断 + 写回 + 设过期」做成原子操作：固定窗口 INCR+EXPIRE，滑动窗口用 ZSET 按时间戳清理，令牌桶按时间差补令牌。key 带用户/接口维度，集群下同维度 key 加 hash tag 保证同槽，脚本只操作单 key。',
      follow: [
        { q: '固定窗口有什么问题？', a: '窗口边界会放过 2 倍突发，滑动窗口或令牌桶更平滑。' },
        { q: '为什么用 Lua？', a: 'MULTI 不能读结果做判断，Lua 能原子地读改写。' },
        { q: '集群注意什么？', a: '脚本里的 key 必须同槽，用 hash tag 固定，避免大 key 和热点。' },
      ],
    },
    {
      q: 'Redis 客户端超时和重试怎么配？',
      tag: '高频',
      a: '命令超时要大于 P99 但别太长（如 200–500ms），连接超时单独设；重试只对幂等读和连接失败做，写命令盲目重试会重复扣减。用 Lettuce/Jedis 的 timeout + 有限重试 + 熔断，配合连接池最大等待时间，避免超时线程堆积把上游拖垮。',
      follow: [
        { q: '超时设太短会怎样？', a: '正常慢命令被误判失败，重试放大流量。' },
        { q: '哪些命令能重试？', a: 'GET 等读操作幂等；INCR、扣库存要业务幂等键。' },
        { q: '重试几次合适？', a: '1–2 次并加退避，超过就快速失败降级。' },
      ],
    },
    {
      q: 'Redis 怎么实现延时任务？',
      tag: '必考',
      a: '常用 ZSET：score 存到期时间戳，业务侧轮询 ZRANGEBYSCORE 取到期成员，用 Lua 原子删除并投递，多实例靠 ZREM 返回值或锁防重复。量大可用 Stream/消息队列的延时消息，或 Redisson 的 RDelayedQueue；注意轮询间隔、积压和大 key 拆分。',
      follow: [
        { q: '为什么不用定时扫表？', a: '数据量大、精度差、DB 压力大。' },
        { q: '怎么防重复消费？', a: 'ZREM 成功才处理，或加业务幂等键。' },
        { q: '精度怎么保证？', a: '轮询间隔决定精度，按业务选 100ms–1s，别太密。' },
      ],
    },
    {
      q: 'Redis 除了缓存还能做什么？',
      tag: '高频',
      a: '分布式锁（SET NX + 过期/Redisson）、排行榜（ZSET）、计数器与限流（INCR/Lua）、签到（Bitmap）、UV 估算（HyperLogLog）、消息（Stream/Pub-Sub）、延时任务（ZSET）、GEO 附近的人、会话共享；选型看数据结构与一致性要求，别把它当唯一存储。',
      follow: [
        { q: '排行榜怎么做？', a: 'ZADD 分数，ZREVRANGE 取 TopN，同分按时间戳。' },
        { q: '签到怎么省内存？', a: 'Bitmap 按用户+月份建 key，SETBIT 当天。' },
        { q: '能当数据库吗？', a: '内存成本高、持久化有丢数据风险，只做缓存/加速。' },
      ],
    },
    {
      q: 'String 还是 Hash 存对象更好？',
      tag: '高频',
      a: '整体读写、序列化一次用 String 更省（一次编解码、内存连续）；要按字段更新、部分读取或用字段维度，用 Hash。Hash 在字段少且短时用 listpack 编码很省内存，字段多或值大转 hashtable 后开销上升，按访问模式选。',
      follow: [
        { q: '对象很小呢？', a: 'String 存 JSON 更省 key 开销，一次取全量。' },
        { q: 'Hash 能单独过期吗？', a: '不能，过期只能按 key；字段级 TTL 要拆 key 或用 ZSET 记录。' },
        { q: 'Hash 什么时候转编码？', a: '超过 hash-max-listpack-entries/value 阈值转 hashtable。' },
      ],
    },
    {
      q: 'Bitmap 适合什么场景，怎么用？',
      tag: '必考',
      a: '适合布尔型、ID 连续的统计：签到 SETBIT uid offset 1，BITCOUNT 算活跃数，BITOP 做多日聚合；一个 bit 一个状态，1 亿用户约 12MB。offset 稀疏会浪费内存，ID 不连续先映射，超大 offset 分片或改用 HLL/集合。',
      follow: [
        { q: '签到怎么建 key？', a: '按用户+月份，offset 用日期，BITCOUNT 算当月天数。' },
        { q: '活跃用户怎么算？', a: '每日一个 Bitmap，BITOP OR 合并周/月活跃。' },
        { q: '和 Set 比？', a: 'Bitmap 省内存但要求 ID 稠密；Set 灵活但元素多时内存大。' },
      ],
    },
    {
      q: 'CLUSTER RESET 和槽迁移失败怎么处理？',
      tag: '进阶',
      a: 'RESET 分 soft/hard：soft 清槽与节点状态、保留节点 ID；hard 连 ID 一起重置，必须空节点且无槽。迁移中断时用 CLUSTER SETSLOT <slot> STABLE 清迁移标记，再 CLUSTER NODES 确认归属；卡住的槽可 CLUSTER SETSLOT ... NODE 强制指回。',
      follow: [
        { q: 'hard reset 什么时候用？', a: '节点要换角色/重新加入时，先确保没有槽和数据。' },
        { q: '迁移卡住什么现象？', a: '槽长期 MIGRATING/IMPORTING，客户端反复 ASK。' },
        { q: '能直接删 nodes.conf 吗？', a: '不能，会丢集群元数据，用 RESET 或重建。' },
      ],
    },
    {
      q: 'OBJECT FREQ 和 LFU 衰减怎么调？',
      tag: '进阶',
      a: 'OBJECT FREQ 读 key 的 LFU 8 位计数，需 maxmemory-policy 为 LFU 才有意义；计数随访问增长但会按 lfu-decay-time（分钟）衰减，lfu-log-factor 控制增长难度。热 key 判定用 FREQ 结合空闲时间，别只看计数；调参后在高峰观察淘汰命中与热 key 分布。',
      follow: [
        { q: '计数最大多少？', a: '8 位，0–255，越大越热。' },
        { q: 'decay-time 怎么设？', a: '默认 1 分钟减一，按访问周期调，太长会记住旧热 key。' },
        { q: '和 --hotkeys 关系？', a: '--hotkeys 就是按这个计数排序采样。' },
      ],
    },
    {
      q: 'Redis 怎么开启 TLS 加密传输？',
      tag: '进阶',
      a: '编译/发行版需带 TLS，配 tls-port、tls-cert-file/key/ca-cert，客户端用 redis-cli --tls；主从与 cluster bus 也要 tls-replication/tls-cluster yes，否则混用会连不上。TLS 有握手与加解密开销，压测 QPS 会降，内网也建议开以防抓包。',
      follow: [
        { q: '能同时开普通端口吗？', a: '能，port 与 tls-port 可并存；安全上建议只留 TLS。' },
        { q: '证书怎么轮换？', a: '支持热加载，替换文件后 CONFIG SET 或重启。' },
        { q: '性能影响多大？', a: '握手成本高、长连接摊薄；吞吐下降与 CPU 相关。' },
      ],
    },
    {
      q: 'redis-cli --hotkeys 为什么没结果？',
      tag: '高频',
      a: '它依赖 LFU 计数，maxmemory-policy 必须是 allkeys-lfu/volatile-lfu 才有意义；默认 LRU 下 hotkeys 不执行或结果不可靠。加 --hotkeys 采样扫描，样本少会漏；生产也可用 MONITOR 短时抽样（开销大）、代理层统计或本地缓存命中率反推。',
      follow: [
        { q: 'LRU 能看热 key 吗？', a: '不能，--hotkeys 需要 LFU 的频率计数。' },
        { q: '为什么不能扫全量？', a: '--hotkeys 也遍历 key，O(N) 且有采样误差。' },
        { q: '更稳的做法？', a: '代理/客户端埋点统计，或热点探测组件。' },
      ],
    },
    {
      q: 'CLUSTER COUNTKEYSINSLOT 和 MIGRATE 怎么配合？',
      tag: '进阶',
      a: '迁移前用 CLUSTER COUNTKEYSINSLOT 看槽内 key 数，GETKEYSINSLOT 批量取 key，再用 MIGRATE 搬到目标，最后 SETSLOT ... NODE 转移归属。大 key 单次 MIGRATE 会阻塞，先拆或低峰；迁移中源标 MIGRATING、目标 IMPORTING，客户端收 ASK。',
      follow: [
        { q: '一次能取多少 key？', a: 'GETKEYSINSLOT 的 count 控制，别太大避免阻塞。' },
        { q: 'MIGRATE 会删源 key 吗？', a: '默认搬完删源，加 COPY 保留。' },
        { q: '失败怎么查？', a: '看迁移标记与 --cluster check，必要时 SETSLOT STABLE。' },
      ],
    },
    {
      q: 'COMMAND INFO 和 COMMAND DOCS 怎么用？',
      tag: '进阶',
      a: 'COMMAND INFO <cmd> 返回 arity、flags、first/last key、step 与版本，用来判断能否在集群安全执行、key 位置和参数个数；COMMAND DOCS 给参数说明与复杂度。客户端/代理可用它动态生成命令表；升级前对比版本确认新命令是否可用。',
      follow: [
        { q: 'first/last key 用在哪？', a: '集群计算 key 槽、代理拆分多 key 命令。' },
        { q: 'arity 负数什么意思？', a: '至少 N 个参数（含命令名）。' },
        { q: '和 COMMAND COUNT？', a: 'COUNT 只看数量，INFO 看单命令细节。' },
      ],
    },
    {
      q: 'INFO server 里看什么？',
      tag: '高频',
      a: 'redis_version 判断特性/升级，redis_mode 区分 standalone/sentinel/cluster，uptime_in_days 看稳定性，tcp_port、config_file、executable 确认实例与配置来源，run_id 用于复制/哨兵身份。巡检时先确认版本与角色，再排查其它指标。',
      follow: [
        { q: 'run_id 有什么用？', a: '实例唯一标识，复制与哨兵判断是否同一节点。' },
        { q: 'config_file 为空？', a: '可能启动时未指定配置文件，参数来自命令行/默认。' },
        { q: '升级前看什么？', a: '版本、模块、持久化格式与客户端兼容。' },
      ],
    },
    {
      q: 'INFO memory 和 INFO persistence 看哪些字段？',
      tag: '高频',
      a: 'memory 看 used_memory、rss、fragmentation_ratio、maxmemory 与 policy；persistence 看 rdb_last_bgsave_status、aof_last_bgrewrite_status、aof_last_write_status，任何 err 先处理，否则恢复点不可信。',
      follow: [
        { q: 'fragmentation 多少算高？', a: '>1.5 关注，>2 考虑整理或重启。' },
        { q: 'rdb_changes 是什么？', a: '距上次成功快照的写次数，持续涨说明快照没成功。' },
        { q: 'aof_last_write_status err？', a: '磁盘满/权限问题，AOF 写失败会拒绝写。' },
      ],
    },
    {
      q: 'INFO clients 和 INFO replication 的关键字段？',
      tag: '高频',
      a: 'clients 看 connected_clients、blocked_clients、client_recent_max_* 缓冲；replication 看 role、connected_slaves、master_link_status、master_repl_offset 与 slave_repl_offset 差值。差值持续扩大就是从库追不上。',
      follow: [
        { q: 'blocked_clients 高说明什么？', a: '大量 BLPOP/BRPOP 在等，正常也可能，看业务。' },
        { q: 'buffer 看哪个？', a: 'recent_max_* 是近期峰值，配合 client list 的 obl/omem。' },
        { q: 'offset 差怎么算延迟？', a: '字节差/写入速率≈秒数，精确用 pt-heartbeat。' },
      ],
    },
    {
      q: 'INFO keyspace 和 INFO stats 看哪些指标？',
      tag: '高频',
      a: 'keyspace 给每个 db 的 keys/expires/avg_ttl，判断过期比例与数据量；stats 看 keyspace_hits/misses（命中率）、expired_keys/evicted_keys、rejected_connections。命中率骤降或 evicted 突增通常是容量或热 key 问题。',
      follow: [
        { q: '命中率怎么算？', a: 'hits/(hits+misses)，缓存场景一般看 90%+。' },
        { q: 'evicted 高说明什么？', a: '内存不够，淘汰在丢数据，要扩容或治理。' },
        { q: 'expired 高呢？', a: '过期 key 多，注意集中过期与内存释放。' },
      ],
    },
    {
      q: 'INFO commandstats 和 LATENCY HISTORY 怎么用？',
      tag: '高频',
      a: 'commandstats 给每个命令的 calls/usec/usec_per_call，能看出谁吃 CPU、平均是否变慢；LATENCY HISTORY <event> 给事件的时间序列，配 LATENCY RESET 定位毛刺。slowlog 只记超阈值命令，这两个更适合看整体趋势与偶发尖刺，只保留近期数据。',
      follow: [
        { q: '和 slowlog 区别？', a: 'slowlog 记慢命令明细；commandstats 是聚合统计。' },
        { q: 'latency 有哪些事件？', a: 'command、fork、aof-fsync、expire-cycle 等。' },
        { q: '会一直累积吗？', a: 'LATENCY HISTORY 保留近期采样，需定期 RESET。' },
      ],
    },
    {
      q: 'MEMORY STATS 的分项怎么看？',
      tag: '高频',
      a: 'used_memory 是分配器统计的数据+开销，dataset.bytes 是数据集本身，overhead 含 key 元数据、robj、连接缓冲；peak.allocated 是历史峰值，fragmentation 是 rss 与 used 的比。结合 clients.normal、replication.backlog、aof.buffer 看谁在涨。',
      follow: [
        { q: 'dataset 和 used 差在哪？', a: 'used 含元数据、缓冲、复制 backlog 等开销。' },
        { q: 'backlog 也会占内存？', a: '会，repl-backlog-size 是固定预留的大块。' },
        { q: '怎么看单 key？', a: 'MEMORY USAGE key [SAMPLES n] 估算。' },
      ],
    },
    {
      q: 'Redis 监控告警阈值怎么定？',
      tag: '高频',
      a: '按业务基线定：内存看 used_memory/maxmemory（如 80% 预警、90% 告警）、碎片率 1.5、连接数 80% maxclients、evicted_keys 突增、rejected_connections>0、主从 offset 差持续扩大、latency p99 与 slowlog。阈值先用基线 + 20% 余量，再随容量调整。',
      follow: [
        { q: '为什么不用固定值？', a: '实例规格/业务不同，固定值误报或漏报。' },
        { q: '优先告警哪些？', a: '内存、连接、复制延迟、拒绝连接、延迟毛刺。' },
        { q: '怎么减少误报？', a: '连续多个周期满足再告警，配趋势与同比。' },
      ],
    },
    {
      q: 'redis-cli --cluster rebalance 怎么用？',
      tag: '进阶',
      a: '它按各节点 key/槽数量自动把槽从多的一方挪到少的一方，支持 --cluster-weight 指定权重、--cluster-threshold 控制触发阈值、--cluster-use-empty-masters 使用空主节点；本质是批量 reshard，会触发 ASK 与大 key 阻塞，务必低峰、限流并先 check。',
      follow: [
        { q: '和 reshard 区别？', a: 'rebalance 自动算分配，reshard 手工指定。' },
        { q: '权重怎么用？', a: '新机器权重高就多分槽，按容量设。' },
        { q: '会丢 key 吗？', a: '正常不会，迁移失败要 SETSLOT STABLE 修复。' },
      ],
    },
    {
      q: 'redis-cli --cluster import 怎么用？',
      tag: '进阶',
      a: '它把单机/另一个集群的 key 迁进目标集群：redis-cli --cluster import host:port --cluster-from <源> --cluster-copy/--cluster-replace，按 key 算槽后 MIGRATE。源端大 key 会阻塞、TTL 会保留；迁移前估算数据量与带宽，低峰分批，迁完核对 key 数与抽样值。',
      follow: [
        { q: 'copy 和 replace 区别？', a: 'copy 保留源 key，replace 覆盖目标同名。' },
        { q: '支持跨版本吗？', a: '一般可以，但命令兼容与编码要测。' },
        { q: '和 reshard 区别？', a: 'reshard 挪槽，import 搬 key 数据。' },
      ],
    },
    {
      q: '集群扩容时新节点怎么加入？',
      tag: '进阶',
      a: '先启动空节点、CLUSTER MEET 让集群认识它，再 reshard 把部分槽迁到新节点（主节点），需要副本就 CLUSTER REPLICATE 挂到它下面；加完 --cluster check 确认 16384 槽覆盖、新节点 role 与 slots 正确。扩容要低峰、限流，避免大 key 迁移阻塞。',
      follow: [
        { q: 'MEET 后多久可见？', a: '几秒内 gossip 传播，CLUSTER NODES 能看到 connected。' },
        { q: '新节点要空吗？', a: '是，有数据或旧集群配置会拒绝加入。' },
        { q: '副本怎么加？', a: '新节点 MEET 后 CLUSTER REPLICATE <master-id>。' },
      ],
    },
    {
      q: 'redis-cli --cluster check 的输出看什么？',
      tag: '高频',
      a: '重点看槽覆盖是否 16384、是否有 open slot、迁移残留（migrating/importing）、各主从复制关系与 fail 节点；末尾会给修复建议（reshard/fix）。退出码非 0 或出现 [ERR] 要处理；它只读诊断，不改集群。',
      follow: [
        { q: 'open slot 是什么？', a: '槽没有明确归属，客户端访问会报 CLUSTERDOWN。' },
        { q: 'check 会改数据吗？', a: '不会，只诊断；修复用 fix/reshard。' },
        { q: '多久跑一次？', a: '变更后跑，日常巡检可定时。' },
      ],
    },
    {
      q: 'MEMORY PURGE 和 activedefrag 有什么区别？',
      tag: '进阶',
      a: 'MEMORY PURGE 让 jemalloc 把空闲页还给 OS，降低 RSS，但会带来停顿且不整理碎片；activedefrag 在线搬移对象、合并碎片，持续但可配阈值与 CPU 上限。碎片率高先看 mem_fragmentation_ratio，能停就重启最彻底；不能停用 activedefrag，PURGE 只解决 RSS 不降。',
      follow: [
        { q: 'PURGE 会阻塞吗？', a: '会短暂占用主线程，低峰执行。' },
        { q: 'activedefrag 怎么开？', a: 'activedefrag yes + active-defrag-threshold-lower/upper。' },
        { q: '碎片多少算高？', a: 'ratio > 1.5 关注，> 2 考虑整理。' },
      ],
    },
    {
      q: 'HGETEX 怎么给字段续期？',
      tag: '进阶',
      a: 'HGETEX key [EX s|PX ms|EXAT|PXAT] FIELDS n f... 读取字段并同时设置/刷新过期时间，原子完成「读+续期」；适合会话滑动过期、验证码重发。与 HSETEX 区别是它只读不写值；字段不存在时返回 nil，不会创建。',
      follow: [
        { q: '能只读不续期吗？', a: '不带过期参数就是纯读。' },
        { q: '和 EXPIRE 区别？', a: 'EXPIRE 改整个 key，HGETEX 改字段。' },
        { q: '会创建字段吗？', a: '不会，只读已有字段。' },
      ],
    },
    {
      q: 'HGETDEL 怎么做一次性 token？',
      tag: '进阶',
      a: 'HGETDEL key FIELDS n field... 原子地读字段并删除，适合一次性 token/验证码：读到即失效，避免 GET+DEL 的竞态。和 GETDEL 类似但作用于 hash 字段；删除后 key 为空会自动删除。失败重试拿不到值，业务要按“已消费”处理。',
      follow: [
        { q: '和 GETDEL 区别？', a: 'GETDEL 针对整个 string key，HGETDEL 针对字段。' },
        { q: '并发安全吗？', a: '单命令原子，只有一个客户端能读到。' },
        { q: 'key 会消失吗？', a: '字段删空后 hash key 自动删除。' },
      ],
    },
    {
      q: 'HSETEX 和 HGETEX 怎么用？',
      tag: '进阶',
      a: '8.0 新增：HSETEX key [FNX|FXX] [EX s|PX ms|EXAT|PXAT] FIELDS n f v... 一次写入多个字段并设字段 TTL；HGETEX 读字段并顺带刷新/设置过期；HGETDEL 读后删除。适合会话/购物车单字段续期，减少多次往返与 Lua。参数与 HEXPIRE 一致，注意版本。',
      follow: [
        { q: 'FNX/FXX 是什么？', a: '仅不存在/仅存在时设置，类似 SET NX/XX。' },
        { q: '和 HSET+HEXPIRE 比？', a: '原子且少一次往返，批量更省。' },
        { q: 'HGETDEL 用途？', a: '读一次性 token 并删除。' },
      ],
    },
    {
      q: 'HEXPIRE 的字段 TTL 会随 DUMP 保留吗？',
      tag: '进阶',
      a: '7.4 的 DUMP/RESTORE 走 RDB 编码 v11，字段 TTL 会随序列化保留；RESTORE 时字段过期时间按绝对时间还原，仍受 ABSTTL 语义影响。跨到低版本会因 RDB 格式不兼容失败；MIGRATE 同样按编码搬，迁完用 HTTL 抽查。',
      follow: [
        { q: '会重置 TTL 吗？', a: '不会，按原绝对时间还原。' },
        { q: '低版本能恢复吗？', a: '不能，v11 不兼容。' },
        { q: '怎么校验？', a: 'HTTL 抽样对比迁移前后。' },
      ],
    },
    {
      q: 'HEXPIRE 在集群和副本上怎么表现？',
      tag: '进阶',
      a: '字段过期按 key 所在节点处理，集群里同一个 hash 的字段都在同槽，不存在跨节点字段 TTL；副本不主动删过期字段，等主库的 HDEL/过期删除同步，读副本时行为与 key 过期类似。迁移/DUMP 时字段 TTL 随 RDB 编码保留，但跨版本要 v11 支持。',
      follow: [
        { q: '副本会返回过期字段吗？', a: '读时按过期时间屏蔽，等主库删。' },
        { q: '迁移会丢 TTL 吗？', a: '7.4 的 RDB 编码带字段 TTL，版本要支持。' },
        { q: '集群要特殊配置吗？', a: '不用，按 key 槽处理。' },
      ],
    },
    {
      q: 'hash 字段过期有什么限制和开销？',
      tag: '进阶',
      a: '字段 TTL 是 7.4 新特性：每个带过期字段要额外元数据，字段多时内存明显上涨；RDB 格式变了，旧版本/部分工具不兼容；过期清理是惰性+定期，读 hash 时可能先删；集群/副本按主库驱动。大 hash 上批量设 TTL 要分批，别一次扫全量。',
      follow: [
        { q: '能降级吗？', a: 'RDB v11 旧版读不了，先导出或升级。' },
        { q: '内存涨多少？', a: '按带 TTL 字段数量估算，字段多要评估。' },
        { q: '副本会自己过期吗？', a: '不，等主库删除同步。' },
      ],
    },
    {
      q: 'Redis 内存淘汰为什么是近似 LRU？',
      tag: '高频',
      a: '精确 LRU 要给所有 key 维护链表，内存与并发成本高；Redis 每个 key 只记 24 位时钟，淘汰时随机采样 maxmemory-samples（默认 5）个 key，挑最久未用的淘汰，并维护淘汰池提高精度。采样越大越接近真 LRU，但 CPU 更高。',
      follow: [
        { q: '和真 LRU 差多少？', a: '5 个采样约接近，10 个更准。' },
        { q: 'LFU 呢？', a: '按访问频率计数，适合热点稳定场景。' },
        { q: '怎么调？', a: 'maxmemory-samples 调大，压测 CPU 与命中率。' },
      ],
    },
    {
      q: 'Redis 7.4 的 hash 字段过期怎么用？',
      tag: '进阶',
      a: '7.4 支持给单个 hash 字段设 TTL：HEXPIRE key seconds FIELDS n field...，配套 HPEXPIRE/HEXPIREAT/HTTL/HPERSIST；过期字段自动删除，INFO keyspace 有 subexpiry 统计。适合会话/购物车单字段过期，但会增加内存与 RDB 格式变化，降级前要评估。',
      follow: [
        { q: '和 key 过期区别？', a: '字段级 TTL，不影响整个 key。' },
        { q: '怎么查剩余时间？', a: 'HTTL/HPEXPIRETIME 按字段返回。' },
        { q: '能取消吗？', a: 'HPERSIST 移除字段过期。' },
      ],
    },
    {
      q: 'Redis 7.2 有哪些值得讲的变化？',
      tag: '进阶',
      a: '7.2 新增 WAITAOF（等 AOF fsync 到盘）；ZRANK/ZREVRANK 支持 WITHSCORE；CLIENT SETINFO/NO-TOUCH；RDB 升到 v11 与旧版不兼容；小 list/set 内存优化；WAIT 改为等最后一次写而非最后一条命令。升级前注意 RDB 兼容与 WAIT 语义变化。',
      follow: [
        { q: 'RDB v11 影响什么？', a: '7.2 写的 RDB 旧版本读不了，降级要先导出。' },
        { q: 'WAIT 语义变了吗？', a: '等最后一次写命令的 offset，不再等只读命令。' },
        { q: '生产升级注意？', a: '先从库验证，确认客户端/工具兼容。' },
      ],
    },
    {
      q: 'Redis 8.0 升级要注意什么？',
      tag: '进阶',
      a: '8.0 支持从 7.x 及 Redis Stack 7.2/7.4 通过复制或持久化升级；Stack 能力（搜索/JSON/时序/概率结构）已内置，不用再装模块；许可证改为三选一，商用先确认合规；新 IO 线程与 ACL 分类要复核配置与客户端。先升从库验证，再切主。',
      follow: [
        { q: '还能用旧模块吗？', a: '内置替代，避免重复加载冲突。' },
        { q: '客户端要改吗？', a: '确认命令/协议兼容，压测新 IO 线程。' },
        { q: '回滚怎么准备？', a: '升级前备份与旧二进制，验证 RDB 兼容。' },
      ],
    },
    {
      q: 'Redis 8.0 有哪些大变化？',
      tag: '进阶',
      a: '8.0 把 Redis Stack 能力内置：Query Engine、JSON、TimeSeries、概率数据结构与 Vector set；新增 HGETDEL/HGETEX/HSETEX；新 IO 线程提升多核吞吐，复制机制改进；许可证改为 RSALv2/SSPLv1/AGPLv3 三选一。升级注意模块与客户端兼容。',
      follow: [
        { q: '还要装 RedisJSON 吗？', a: '不用，8.0 已内置。' },
        { q: 'IO 线程怎么开？', a: 'io-threads 配置，按核数调。' },
        { q: '许可证要注意？', a: '商用前确认 AGPL/RSAL 合规。' },
      ],
    },
    {
      q: 'Redis 7.4 的 RDB 兼容升级路径怎么走？',
      tag: '进阶',
      a: '7.4 的 RDB v11 旧版本读不了：升级先从从库开始，确认客户端/工具兼容，保留 7.2 备份；降级只能导出逻辑数据或回到升级前备份，不能直接让旧版本加载新 RDB。混合版本期间避免新特性写入，切换完成再开 HEXPIRE 等。',
      follow: [
        { q: '能直接降级吗？', a: '不能，旧版不认 v11。' },
        { q: '升级顺序？', a: '从库→主库，逐台验证。' },
        { q: '回滚怎么准备？', a: '升级前 RDB/逻辑备份 + 旧二进制。' },
      ],
    },
    {
      q: 'Redis 持久化参数怎么压测？',
      tag: '进阶',
      a: '固定数据集与写入模型，分别测 appendfsync always/everysec/no、AOF 重写开/关、RDB bgsave 期间的 P99 与吞吐；记录 fork 耗时、磁盘 await、AOF 文件增长与恢复时间。压测要覆盖重写窗口与 WAITAOF 等待，别只测稳态 QPS。',
      follow: [
        { q: '看哪些指标？', a: 'P99、fork 耗时、磁盘 await、AOF 大小。' },
        { q: '怎么模拟重写？', a: '调低 auto-aof-rewrite 阈值触发。' },
        { q: '结果怎么用？', a: '按 RPO/RTO 选参数，留容量余量。' },
      ],
    },
    {
      q: 'AOF 重写时 WAITAOF 会怎样？',
      tag: '进阶',
      a: '重写期间主线程仍往旧 AOF 追加并 fsync，WAITAOF 等的是当前 AOF 落盘；若开了 no-appendfsync-on-rewrite，重写窗口内暂停 fsync，WAITAOF 可能超时或达标数不足。高写入时磁盘争用也会拉长等待；重写期间别把 WAITAOF 当强保证，按返回值和业务超时处理。',
      follow: [
        { q: 'no-appendfsync 影响谁？', a: '重写期间暂停 fsync，WAITAOF 等不到。' },
        { q: '重写会阻塞吗？', a: 'fork/COW 与磁盘 IO 可能造成延迟尖刺。' },
        { q: '怎么降低影响？', a: '低峰重写、SSD、调 auto-aof-rewrite 阈值。' },
      ],
    },
    {
      q: 'WAITAOF 能保证故障不丢数据吗？',
      tag: '进阶',
      a: '不能绝对保证。WAITAOF 只确认本地/副本在命令返回时已 fsync 到 AOF；若之后主库崩溃且副本未提升、或副本 AOF 损坏，仍可能丢。它缩小窗口但不等于事务提交语义；要配合多副本、appendfsync always、切换时选 offset 最大的副本。',
      follow: [
        { q: '返回达标就安全？', a: '只代表当时落盘，后续故障仍可能丢。' },
        { q: '切换选哪个副本？', a: 'offset 最大、复制最完整的。' },
        { q: '和 MySQL 半同步比？', a: '类似确认机制，但无事务回滚语义。' },
      ],
    },
    {
      q: 'WAITAOF 和 AOF 配置怎么配合？',
      tag: '进阶',
      a: 'WAITAOF 要本地/副本真的 fsync 到 AOF：本地需 appendonly yes，副本也要开 AOF；appendfsync always 才每次落盘，everysec 下 WAITAOF 可能等到下一次刷盘。高写入时 always 性能掉得厉害，按 RPO 选；返回未达标数就表示没等到，别当成功。',
      follow: [
        { q: 'everysec 能等到达标吗？', a: '能，但最多等 1 秒刷盘点，延迟高。' },
        { q: '副本没开 AOF？', a: '副本计数不达标，返回实际值。' },
        { q: '性能影响大吗？', a: 'always 每次写等盘，吞吐明显下降。' },
      ],
    },
    {
      q: 'WAITAOF 是什么？',
      tag: '进阶',
      a: 'Redis 7.2 的命令：WAITAOF numlocal numreplicas timeout 等本地 AOF 与指定数量副本把写 fsync 到盘，返回实际达标数；用于确认持久化，比 WAIT 更严格（WAIT 只等内存收到）。需开 AOF，副本也要开；超时返回未达标数量，业务要判断是否继续。',
      follow: [
        { q: '和 WAIT 区别？', a: 'WAIT 等副本收到，WAITAOF 等落盘。' },
        { q: '没开 AOF 会怎样？', a: '本地数不达标，命令仍返回实际值。' },
        { q: '能保证不丢吗？', a: '多副本+fsync 才接近，仍有故障窗口。' },
      ],
    },
    {
      q: 'Redis 7.0 怎么把主库主动交给副本？',
      tag: '进阶',
      a: '用 FAILOVER TO host port [FORCE] [TIMEOUT ms]：原主先暂停写、等目标副本 offset 追平，再切换角色并恢复访问，适合单机/哨兵/计划内维护。FORCE 用于原主已不可达；TIMEOUT 到期放弃。切前确认副本同步状态，切后旧主降为副本并重配复制。',
      follow: [
        { q: '和集群切换区别？', a: '集群用 CLUSTER FAILOVER，走槽与节点元数据。' },
        { q: '会丢数据吗？', a: '正常追平不丢，FORCE 可能丢。' },
        { q: '切完旧主怎样？', a: '降为副本，需重新配置复制。' },
      ],
    },
    {
      q: 'CLIENT UNBLOCK 怎么用？',
      tag: '进阶',
      a: 'CLIENT UNBLOCK <id> [TIMEOUT|ERROR] 让正在 BLPOP/BRPOP/WAIT 等阻塞命令的连接提前返回：TIMEOUT 返回 nil 像超时，ERROR 返回 -UNBLOCKED 错误。用于下线客户端/排障时释放阻塞连接，先 CLIENT LIST 找 blocked 的 id；不作用于普通命令。',
      follow: [
        { q: '和 CLIENT KILL 区别？', a: 'UNBLOCK 只解阻塞，不断连接。' },
        { q: '对普通命令有效吗？', a: '无效，只针对阻塞类命令。' },
        { q: '怎么找阻塞连接？', a: 'CLIENT LIST 里看 cmd=blpop 与 blocked。' },
      ],
    },
    {
      q: '客户端缓存失效不生效怎么排查？',
      tag: '进阶',
      a: '按链路查：CLIENT TRACKINGINFO 看 flags 是否 on、redirect 是否指向存活连接、prefix 是否匹配；再确认客户端支持 RESP3、是否处理 push 消息；最后看 key 是否真被写、是否在 tracking 范围。broken_redirect 说明通知通道断了，重建连接并重新 TRACKING。',
      follow: [
        { q: 'flags 没有 on？', a: '没开 tracking，或连接被重置。' },
        { q: 'prefix 不匹配？', a: 'BCAST 下按前缀失效，检查 PREFIX 配置。' },
        { q: '收到 push 但缓存没清？', a: '客户端 bug，检查 push 处理与本地缓存键。' },
      ],
    },
    {
      q: 'CLIENT TRACKING 怎么用？',
      tag: '进阶',
      a: 'RESP3 客户端缓存：CLIENT TRACKING ON 后，客户端缓存读过的 key，key 被改时 Redis 通过 push 发失效通知；OPTIN/OPTOUT 控制哪些 key 参与，BCAST 广播模式适合前缀订阅，REDIRECT 把通知转到另一连接。要客户端支持 RESP3 并处理 invalidation。',
      follow: [
        { q: '默认模式是什么？', a: '默认只跟踪读过的 key，改时通知。' },
        { q: 'BCAST 什么时候用？', a: '不知道会读哪些 key，或按前缀批量。' },
        { q: '会丢通知吗？', a: '断连期间会丢，重连要重建缓存。' },
      ],
    },
    {
      q: 'RESTORE 的 ABSTTL 和 IDLETIME 怎么用？',
      tag: '进阶',
      a: 'RESTORE ... ABSTTL 让 TTL 参数变成绝对过期时间戳（毫秒），迁移时能保留原过期点而不是重新计时；IDLETIME 设置空闲时间，配合 LFU/LRU 统计。DUMP 不含 TTL，跨实例迁移要先 PTTL 再带 ABSTTL 恢复，否则 TTL 会丢或重置。',
      follow: [
        { q: '不加 ABSTTL 会怎样？', a: 'TTL 从恢复时重新计时。' },
        { q: 'IDLETIME 干什么？', a: '标记空闲时长，影响淘汰判断。' },
        { q: '迁移怎么保 TTL？', a: '读 PTTL，用绝对时间 + ABSTTL。' },
      ],
    },
    {
      q: 'MIGRATE 的参数怎么用？',
      tag: '进阶',
      a: 'MIGRATE host port key db timeout [COPY] [REPLACE] [AUTH pass|AUTH2 user pass] [KEYS k1 k2]；默认搬完删源，COPY 保留，REPLACE 覆盖目标同名，KEYS 批量但会阻塞。单 key 原子，批量中途失败可能部分成功，要校验后重试；集群内用 ASK 流程，别手工乱搬。',
      follow: [
        { q: 'COPY 和 REPLACE 区别？', a: 'COPY 保留源，REPLACE 覆盖目标。' },
        { q: '批量失败怎么办？', a: '逐 key 校验，幂等重试，记录已迁列表。' },
        { q: '会阻塞吗？', a: '大 key/批量会，低峰并控制 KEYS 数量。' },
      ],
    },
    {
      q: 'DUMP 和 RESTORE 怎么用？',
      tag: '进阶',
      a: 'DUMP key 返回序列化值（含 RDB 编码与校验），RESTORE key ttl value [REPLACE] 反序列化写入，ttl 单位毫秒；适合小批量搬 key/备份单 key，跨版本可能不兼容。MIGRATE 内部就是 DUMP+RESTORE，批量迁移用 MIGRATE 或集群工具更稳。',
      follow: [
        { q: 'TTL 会保留吗？', a: 'DUMP 不含 TTL，RESTORE 要显式传。' },
        { q: '能跨版本吗？', a: '高版本 DUMP 低版本可能失败。' },
        { q: '大 key 能搬吗？', a: '会阻塞，拆小或低峰。' },
      ],
    },
    {
      q: 'CLUSTER MYID 和 CLUSTER LINKS 怎么用？',
      tag: '进阶',
      a: 'MYID 返回本节点 ID，脚本/巡检确认身份用；LINKS 返回 Cluster 总线连接的方向、节点、创建时间与收发统计，用来判断节点间链路是否正常、是否有单向连接。巡检时和 CLUSTER NODES 的 connected 状态对照，异常先查网络/防火墙与 cluster-port。',
      follow: [
        { q: 'node-id 和 run_id 一样吗？', a: '不一样，node-id 是集群身份，run_id 是实例身份。' },
        { q: 'LINKS 为空说明什么？', a: '可能没连上任何节点，或版本不支持。' },
        { q: 'cluster-port 是什么？', a: '集群总线端口，默认 16379。' },
      ],
    },
    {
      q: 'CLUSTER COUNT-FAILURE-REPORTS 是什么？',
      tag: '进阶',
      a: '返回某节点被其它主节点标记 PFAIL 的报告数；达到多数派（N/2+1）才升级为 FAIL 触发 failover。报告数高说明网络分区、节点失联或严重延迟；先查 CLUSTER NODES 的 fail?、ping/pong 与节点负载，别急着 failover。',
      follow: [
        { q: 'PFAIL 和 FAIL 区别？', a: 'PFAIL 是本节点判断，FAIL 是多数派确认。' },
        { q: '报告数多少会 fail？', a: '超过一半主节点报告。' },
        { q: '怎么排查？', a: '查网络、节点 CPU/阻塞、cluster-node-timeout。' },
      ],
    },
    {
      q: 'CLUSTER BUMPEPOCH 和 CLUSTER SLAVES 怎么理解？',
      tag: '进阶',
      a: 'BUMPEPOCH 把节点 config epoch 直接加一，用于配置冲突时强制让本节点版本最高，可能覆盖其它节点槽配置，操作前先 CLUSTER NODES 确认；CLUSTER SLAVES 是旧命令，7.0 起改用 CLUSTER REPLICAS，返回结构类似，脚本要兼容。',
      follow: [
        { q: 'BUMPEPOCH 有风险吗？', a: '有，可能让错误配置胜出，先确认槽归属。' },
        { q: 'SLAVES 还能用吗？', a: '能但弃用，建议 REPLICAS。' },
        { q: 'epoch 什么时候需要？', a: '节点配置脑裂/反复覆盖时。' },
      ],
    },
    {
      q: 'CLUSTER ADDSLOTS 和 DELSLOTS 怎么用？',
      tag: '进阶',
      a: '手动把槽分配给节点：ADDSLOTS 1 2 3 或区间，要求槽未分配；DELSLOTS 释放槽（先确保无 key 或已迁移）。新集群搭槽、修复 open slot 时用，日常扩缩容优先 reshard/rebalance；槽冲突会报错，操作后 CLUSTER INFO 确认 assigned=16384。',
      follow: [
        { q: '能直接删有 key 的槽？', a: '不能，先迁走 key，否则数据不可达。' },
        { q: '和 reshard 区别？', a: 'ADDSLOTS 只改归属，不搬数据。' },
        { q: '槽已分配怎么办？', a: '先 DELSLOTS 或从原节点迁走，不能重复分配。' },
      ],
    },
    {
      q: 'CLUSTER SET-CONFIG-EPOCH 是干什么的？',
      tag: '进阶',
      a: '它是节点的配置版本号，冲突时大的胜出。新节点默认 epoch 0，批量加入旧集群可能因 epoch 落后被忽略或产生配置冲突；在 CLUSTER MEET 前给每个新节点 SET-CONFIG-EPOCH 一个唯一递增值（如按加入顺序），可避免互相覆盖槽配置。',
      follow: [
        { q: 'epoch 冲突会怎样？', a: '配置反复覆盖，槽归属不稳定。' },
        { q: '什么时候设？', a: '新节点 MEET 之前，设唯一值。' },
        { q: '能随便改大吗？', a: '不要夸张大，保持集群内单调即可。' },
      ],
    },
    {
      q: 'LATENCY DOCTOR 能看出什么？',
      tag: '高频',
      a: '它把 LATENCY HISTORY 的采样汇总成可读诊断：哪些事件（command、fork、aof-fsync、expire-cycle）出现尖刺、峰值与时间，并给可能原因建议。先 LATENCY RESET 再跑一段时间更准；它只看近期、不替代 slowlog，定位后仍要查命令/磁盘/大 key。',
      follow: [
        { q: '和 LATENCY HISTORY 区别？', a: 'HISTORY 是原始时间序列，DOCTOR 是汇总建议。' },
        { q: '为什么要先 RESET？', a: '清掉旧尖刺，避免历史噪声干扰判断。' },
        { q: '能自动修复吗？', a: '不能，只诊断，处理还要靠人。' },
      ],
    },
    {
      q: 'Redis 持久化恢复演练怎么做？',
      tag: '高频',
      a: '定期用备份的 RDB/AOF 在隔离实例恢复，记录恢复耗时与完整性：AOF 重放时间、RDB 加载时间、key 数与抽样值、TTL 是否正确；再模拟文件损坏走 redis-check-aof/rdb。演练要覆盖主从全量重建与 PITR 边界，别只在测试环境放一份备份。',
      follow: [
        { q: '怎么核对数据？', a: '对比 key 数、抽样 value、TTL 与关键业务 key。' },
        { q: '恢复时间怎么估？', a: '按数据量与磁盘/CPU 压测，留安全余量。' },
        { q: '多久演练一次？', a: '核心业务季度，改持久化参数后加一次。' },
      ],
    },
    {
      q: 'CLIENT NO-EVICT 和 NO-TOUCH 怎么用？',
      tag: '进阶',
      a: 'NO-EVICT on 让当前连接在 maxmemory 淘汰时不被踢（适合监控/管理连接），NO-TOUCH on 让本连接的命令不更新 key 的 LRU/LFU（适合批量扫描，避免把冷 key 洗热）。都是 6.2+ 的连接级开关，用完关掉；CLIENT UNPAUSE 解除之前的 PAUSE。',
      follow: [
        { q: 'NO-EVICT 保护什么？', a: '保护连接不被淘汰，不是保护 key 数据。' },
        { q: 'NO-TOUCH 用在哪？', a: '离线扫描/导出时避免污染热数据统计。' },
        { q: 'UNPAUSE 干什么？', a: '提前结束 CLIENT PAUSE，恢复命令处理。' },
      ],
    },
    {
      q: 'CLIENT PAUSE 是干什么的，切换时怎么用？',
      tag: '高频',
      a: '它让 Redis 暂停处理客户端命令一段时间：PAUSE WRITE 只停写、PAUSE ALL 连读一起停，避免故障切换/升级期间把写丢在旧主。常配合 CLUSTER FAILOVER 或主从切换，在切前短暂 pause，让副本追平再切，减少丢数据；时间要短，避免业务超时。',
      follow: [
        { q: '和 WAIT 区别？', a: 'PAUSE 暂停客户端，WAIT 等副本确认。' },
        { q: '暂停期间请求会怎样？', a: '连接不丢，命令排队，超时由客户端控制。' },
        { q: 'PAUSE 会持久化吗？', a: '不会，重启即失效，仅当前实例。' },
      ],
    },
    {
      q: 'CLIENT LIST 和 CLIENT KILL 怎么排查连接？',
      tag: '高频',
      a: 'CLIENT LIST 看 addr/id/age/idle/flags/obl/omem，按 idle 找泄漏、按 obl 找慢消费者、按 type 区分 normal/pubsub/replica；CLIENT KILL 支持 ID、ADDR、TYPE、SKIPME 过滤。kill 前确认不是复制/订阅连接，避免误伤。',
      follow: [
        { q: 'idle 大就是泄漏吗？', a: '不一定，连接池空闲正常，结合连接数趋势看。' },
        { q: '怎么批量杀？', a: 'CLIENT KILL TYPE normal SKIPME yes，谨慎使用。' },
        { q: 'obl 高说明什么？', a: '输出缓冲积压，客户端消费慢或 value 太大。' },
      ],
    },
    {
      q: 'CLUSTER INFO 的字段怎么读？',
      tag: '高频',
      a: 'cluster_state:ok 表示槽全可用；cluster_slots_assigned/ok/pf 分别是已分配、可用、失败槽数，assigned 必须 16384；known_nodes/size 是节点/主节点数；cluster_epoch 越大配置越新。state 不是 ok 时先看 slots 与 nodes，再决定 fix/failover。',
      follow: [
        { q: 'slots_pf 是什么？', a: 'fail 状态主节点负责的槽，通常要等 failover 补上。' },
        { q: 'known_nodes 多少正常？', a: '等于集群总节点数，少了说明握手失败。' },
        { q: 'epoch 有什么用？', a: '版本号，越大越新，冲突时用来收敛。' },
      ],
    },
    {
      q: 'redis-cli --cluster fix 能修什么？',
      tag: '进阶',
      a: 'fix 会检测并修复槽覆盖异常：未分配的槽、处于 migrating/importing 的残留标记、open slot 等，让集群回到 16384 槽闭合状态；它不改业务数据，也不解决节点宕机。修前先 --cluster check 看报告并备份配置，修后复核 cluster_state 与槽分布。',
      follow: [
        { q: '会丢数据吗？', a: '只动槽元数据，不删 key；但迁移残留可能需人工确认。' },
        { q: '什么时候用？', a: '扩容/迁移中断后槽状态不一致，或 open slot 报错。' },
        { q: '和 check 区别？', a: 'check 只诊断，fix 会实际写元数据修复。' },
      ],
    },
    {
      q: 'redis-cli --cluster reshard 怎么操作？',
      tag: '高频',
      a: '运行 redis-cli --cluster reshard <host:port>，按提示填目标节点 ID、槽数和来源节点，确认后开始迁移；可加 --cluster-from/to/slots/yes 非交互执行。迁移中客户端收 ASK、大 key 会阻塞，建议限流、低峰做，完成后 --cluster check 确认 16384 槽覆盖。',
      follow: [
        { q: '迁移会丢 key 吗？', a: '正常不会，MIGRATE 成功后删源；失败留标记要 SETSLOT STABLE。' },
        { q: '大 key 有什么影响？', a: '单 key 迁移阻塞源/目标，先拆或低峰操作。' },
        { q: '怎么限速？', a: '用 --cluster-pipeline 与分批槽，观察延迟。' },
      ],
    },
    {
      q: 'AOF 重写时 fsync 会阻塞吗？',
      tag: '进阶',
      a: '主线程每次 write 后按 appendfsync 策略 fsync；AOF 重写子进程大量写盘，磁盘 IO 紧张时主线程 fsync 可能被拖住，出现延迟尖刺。可设 no-appendfsync-on-rewrite yes 在重写期间暂停 fsync（代价是宕机丢更多），或换低延迟 SSD、错峰重写。',
      follow: [
        { q: 'everysec 到底丢多少？', a: '最多约 1 秒未 fsync 的数据；always 不丢但每次写都等盘。' },
        { q: '重写期间丢数据风险？', a: '暂停 fsync 时可能丢整个重写窗口的写，谨慎开。' },
        { q: '怎么发现？', a: '看 LATENCY 的 aof-fsync-always/aof-write 事件与磁盘 await。' },
      ],
    },
    {
      q: 'CLUSTER NODES 的输出每列怎么读？',
      tag: '高频',
      a: '格式为 node-id、ip:port@cport、flags、master、epoch、link-state、槽区间；flags 里 myself/master/slave/fail?/noaddr 判断角色与状态，connected 才通；槽区间是负责范围，[slot->-id] 是迁移中。用 --cluster check 看聚合结果。',
      follow: [
        { q: 'fail? 和 fail 区别？', a: 'fail? 是疑似下线，fail 是多数派确认。' },
        { q: 'migrating 怎么标？', a: '槽后带 [slot->-nodeid]，表示迁出中。' },
        { q: 'epoch 干什么？', a: '配置版本号，越大越新，用于冲突收敛。' },
      ],
    },
    {
      q: 'RESP 协议是什么？RESP3 有什么变化？',
      tag: '进阶',
      a: 'RESP 是 Redis 客户端协议：简单字符串 +、错误 -、整数 :、批量 $、数组 *；客户端按前缀解析，管道就是多条命令连发再按序读回复。RESP3 增加 map/set/double/boolean 与 push 类型，支持客户端缓存失效推送，语义更贴近数据结构。',
      follow: [
        { q: '为什么协议简单重要？', a: '解析成本低、跨语言实现容易，是 Redis 快的一部分。' },
        { q: 'RESP2 数组和 RESP3 map 区别？', a: '数组无字段名，map 带键值对，客户端可直接映射。' },
        { q: 'push 类型用在哪？', a: '客户端缓存失效通知、Pub/Sub 消息。' },
      ],
    },
    {
      q: 'Redis 从库怎么重建？',
      tag: '高频',
      a: '新实例配好 replicaof（或 REPLICAOF host port），会清空本地数据并全量同步主库 RDB，再增量追；重建前确认主库 backlog 够、网络与内存余量，完成后 info replication 看 offset 追平、role 正确。别在旧从库上直接改配置硬切。',
      follow: [
        { q: '会清空本地数据吗？', a: '会，全量同步前清空，别在有数据的实例上直接挂。' },
        { q: '怎么确认追平？', a: 'master_link_status up，offset 差接近 0。' },
        { q: '重建期间影响主库吗？', a: 'fork 与带宽有开销，错峰并限速。' },
      ],
    },
    {
      q: 'Redis 的 MEMORY DOCTOR 能看出什么？',
      tag: '高频',
      a: 'MEMORY DOCTOR 给诊断建议：碎片率高、峰值与当前差、淘汰/交换、复制缓冲或客户端缓冲异常等。配合 MEMORY STATS 看分配明细、MEMORY USAGE key 看单 key 开销、--bigkeys 找大 key；它只是建议，最终要结合 used_memory_rss 与业务增长判断。',
      follow: [
        { q: '碎片率高会提示什么？', a: '建议 activedefrag 或重启整理。' },
        { q: 'peak 有什么用？', a: '看历史峰值，判断 maxmemory 是否留够余量。' },
        { q: '和 info memory 区别？', a: 'DOCTOR 是结论式建议，info 是原始指标。' },
      ],
    },
    {
      q: 'Redis 客户端缓冲区为什么会把内存撑爆？',
      tag: '高频',
      a: '每个连接都有输入/输出缓冲，慢客户端、大 value、Pub/Sub 或复制从库消费慢时，输出缓冲在 server 端越积越多；client-output-buffer-limit 超限会强制断开（normal/replica/pubsub 分开配）。用 client list 看 obl/omem，治本是拆大 key、限流慢消费者、调小 limit。',
      follow: [
        { q: '断开是好事吗？', a: '是保护，避免一个慢客户端拖垮整个实例。' },
        { q: '复制缓冲也受它管？', a: 'replica 类 limit 管从库，主库还会另算 repl backlog。' },
        { q: '怎么定位？', a: 'client list 的 obl/omem 排序，结合 slowlog 与大 key。' },
      ],
    },
    {
      q: 'Lua 脚本在集群和主从下有什么坑？',
      tag: '进阶',
      a: '脚本默认按效果复制（effects replication），Redis 5+ 把写命令传播给从库/AOF，避免随机命令主从不一致；但脚本里用 TIME/RANDOMKEY 仍可能不一致，应改为参数传入。集群里脚本访问的 key 必须同槽，脚本缓存只在单节点有效，EVALSHA 可能 NOSCRIPT。',
      follow: [
        { q: '为什么用效果复制？', a: '旧版整段脚本复制，随机命令在从库会重跑出不同结果。' },
        { q: 'NOSCRIPT 怎么办？', a: '回退 EVAL 重新加载，或客户端缓存脚本。' },
        { q: '脚本能跨槽吗？', a: '不能，key 必须同槽，否则直接报错。' },
      ],
    },
    {
      q: '从库会自己删除过期 key 吗？',
      tag: '高频',
      a: '从库不主动过期，等主库的 DEL/UNLINK 同步过来才删，保证主从一致；但读从库时 Redis 会判断逻辑过期并返回 nil（3.2+），所以不会读到过期值。内存上过期 key 可能短暂占着，主库删除后从库才释放。',
      follow: [
        { q: '为什么从库不自己删？', a: '各自删会主从不一致，删除必须由主库驱动。' },
        { q: '会读到过期数据吗？', a: '不会，读时按过期时间屏蔽并返回空。' },
        { q: '内存不释放？', a: '等主库删除同步；主库删后从库跟着删。' },
      ],
    },
    {
      q: 'Redis 持久化文件损坏怎么恢复？',
      tag: '高频',
      a: '先停写并备份现场：AOF 用 redis-check-aof --fix 截掉损坏尾部，配 aof-load-truncated yes 可自动跳过；RDB 用 redis-check-rdb 校验，损坏通常只能丢弃该文件，从主库全量同步重建。恢复后核对 key 数与关键数据，别直接覆盖备份。',
      follow: [
        { q: 'AOF 修复会丢多少？', a: '只丢损坏点之后的命令，之前的可重放。' },
        { q: 'RDB 坏了能修吗？', a: '基本不能，只能从副本/备份重建。' },
        { q: '怎么预防？', a: '多副本、定期备份、监控 bgsave 与 AOF 重写状态。' },
      ],
    },
    {
      q: 'Redis Cluster 为什么只支持 db0？',
      tag: '高频',
      a: 'Cluster 按 key 做槽分片，多 db 会让同一个 key 在不同 db 落到不同节点、跨 db 操作和迁移都变复杂；官方直接限制只有 db0，SELECT 报错。多租户用 key 前缀或独立集群隔离，迁移时把 db1..n 的 key 加前缀搬过去。',
      follow: [
        { q: '单机多 db 有什么用？', a: '逻辑隔离，但共享内存和淘汰，生产也少用。' },
        { q: '怎么隔离业务？', a: 'key 前缀 + ACL/独立集群，别靠 db 编号。' },
        { q: '迁移注意什么？', a: '加前缀避免冲突，MIGRATE 按槽搬。' },
      ],
    },
    {
      q: 'CLUSTER FAILOVER 手动切换怎么用？',
      tag: '进阶',
      a: '在从节点执行 CLUSTER FAILOVER：默认先与主库做偏移同步，再让主库暂停写、从库接管，尽量不丢数据；TAKEOVER 不做协商、主库还活着时会双写丢数据，FORCE 用于主库失联。切完客户端处理 MOVED，旧主降为从库或 CLUSTER RESET 后重新加入。',
      follow: [
        { q: '默认会丢数据吗？', a: '会先同步偏移，通常不丢；主库失联时用 FORCE 可能丢。' },
        { q: 'TAKEOVER 什么时候用？', a: '主库彻底不可用且无法协商时，风险最高。' },
        { q: '切完旧主怎么办？', a: '降级为从库，或 CLUSTER RESET 后重新加入。' },
      ],
    },
    {
      q: 'Redis 全量同步失败怎么排查？',
      tag: '进阶',
      a: '看从库日志与 info replication：fork 失败多半是内存不足/overcommit 限制，RDB 传输失败看网络与 client-output-buffer-limit replica，磁盘复制失败看临时目录空间与权限。调大 repl-timeout、改用无盘复制、错峰重试，并确认主库 maxmemory 没把 fork 挤爆。',
      follow: [
        { q: 'fork 失败什么报错？', a: 'Can’t fork / Cannot allocate memory，查 overcommit 与内存余量。' },
        { q: '复制缓冲超限？', a: '从库消费慢导致主库积压，调大 limit 或排查从库卡顿。' },
        { q: '无盘复制怎么开？', a: 'repl-diskless-sync yes，省磁盘 IO 但要求网络稳定。' },
      ],
    },
    {
      q: 'Redis 复制风暴是什么？',
      tag: '进阶',
      a: '主库挂太多从库、或从库集中重连时，多个全量同步同时触发 fork + RDB 传输，CPU/内存/带宽被打满，复制越拖越慢。用级联复制分摊、错峰重启、调大 repl-backlog 减少全量、无盘复制省磁盘，并限制单主从库数量。',
      follow: [
        { q: '为什么会同时全量？', a: '从库重启/网络抖动同时断连，backlog 不够只能全量。' },
        { q: '级联复制注意什么？', a: '中间节点故障影响下游，延迟叠加，别链太深。' },
        { q: '怎么监控？', a: '看主库 fork 耗时、网络出口、多个从库 Master_Sync_in_progress。' },
      ],
    },
    {
      q: '从库怎么防止被误写？',
      tag: '高频',
      a: '从库设 read_only=ON 只允许超级用户写，super_read_only=ON 连超级用户也禁写；切换后新主必须显式关掉只读，否则业务写失败。ORM/中间件要把写路由到主库，别靠从库兜底，并监控 READONLY 错误。',
      follow: [
        { q: 'read_only 能防什么？', a: '防应用误写从库导致主从不一致，不防有 SUPER 权限的运维。' },
        { q: '切换时注意什么？', a: '新主关只读、旧主设只读，避免双写。' },
        { q: '从库能写临时表吗？', a: 'read_only 下仍可写临时表，super_read_only 也限制。' },
      ],
    },
    {
      q: 'Redis Cluster 网络分区会怎样？',
      tag: '进阶',
      a: '分区后少数派节点收不到多数主节点心跳，超过 cluster-node-timeout 会停止写并标记集群失效；多数派一侧可把从库提升为主继续服务。若旧主在分区期间仍接受写，恢复后会被降级并丢掉那段写，所以配 min-replicas-to-write 与 WAIT 降低窗口。',
      follow: [
        { q: '脑裂会丢数据吗？', a: '会，旧主分区期间接受的写，恢复后可能被覆盖。' },
        { q: '怎么减少？', a: 'min-replicas-to-write、WAIT、客户端重试到新主。' },
        { q: '和哨兵区别？', a: '哨兵是独立进程投票，Cluster 靠节点 gossip 与多数派。' },
      ],
    },
    {
      q: '读写分离后读到旧数据怎么办？',
      tag: '高频',
      a: 'Redis 从库复制是异步的，从库可能落后；强一致场景关键读写都走主库，或写后短时间内读主库（read-your-writes），再用 WAIT 让写同步到多个副本。普通缓存允许短暂旧值，但要监控从库 offset 差与延迟，别把从库当强一致读。',
      follow: [
        { q: 'WAIT 能保证强一致吗？', a: '只保证副本收到，不保证已执行，且会返回未达标副本数。' },
        { q: '从库延迟怎么看？', a: 'info replication 的 slave_repl_offset 与 master_repl_offset 差。' },
        { q: '缓存场景呢？', a: '允许最终一致，靠 TTL 和删除/订阅失效兜底。' },
      ],
    },
    {
      q: 'Redis 主从切换后客户端怎么感知？',
      tag: '高频',
      a: '哨兵/Cluster 会通知新主地址，客户端要订阅 +switch-master 或处理 MOVED/ASK，刷新连接池；切换瞬间旧主可能只读或拒绝写，需要把写失败当作可恢复错误重试。用支持哨兵的客户端（Lettuce/Jedis Sentinel 配置）并设合理重连与超时，避免一直用旧连接。',
      follow: [
        { q: '切换会丢数据吗？', a: '异步复制下旧主未同步的写会丢，WAIT/min-replicas 可降低。' },
        { q: '客户端怎么配？', a: '配 sentinel 地址列表与 master 名，别写死 IP。' },
        { q: '切换期间报什么错？', a: 'READONLY、连接断开或超时，重试到新主。' },
      ],
    },
    {
      q: 'Redis 的后台线程做什么？',
      tag: '高频',
      a: '主线程处理命令，bio 线程池异步做 close 文件、AOF fsync、lazyfree（UNLINK/FLUSHALL ASYNC 释放大对象）等耗时操作，避免阻塞事件循环；6.0 起网络 IO 也可多线程读写，但命令执行仍单线程。所以删除大 key 用 UNLINK 而不是 DEL。',
      follow: [
        { q: '为什么命令还是单线程？', a: '避免锁和上下文切换，纯内存操作本身很快。' },
        { q: 'lazyfree 怎么开？', a: 'lazyfree-lazy-eviction/expire/del 等参数按场景开。' },
        { q: '多线程 IO 改了什么？', a: '只并行读写 socket，解析和执行仍在主线程。' },
      ],
    },
    {
      q: 'Redis 内存持续上涨怎么排查？',
      tag: '高频',
      a: '先看 info memory：used_memory 与 used_memory_rss 差太大是碎片；再查 maxmemory 是否设置、淘汰策略是否生效、有没有大 key/热 key、client/output buffer 与复制缓冲；也可能是业务只写不删。用 --bigkeys、MEMORY USAGE、slowlog 定位后清理或拆分。',
      follow: [
        { q: 'rss 比 used 大很多？', a: '碎片率高，开 activedefrag 或重启/主从切换整理。' },
        { q: '没到 maxmemory 也涨？', a: '可能没设上限，或数据确实在涨，先查 key 数量与 TTL。' },
        { q: '输出缓冲是什么？', a: '慢客户端/大结果集导致 server 端积压，看 client list 的 obl/omem。' },
      ],
    },
    {
      q: '怎么诊断 Redis 复制偏移量？',
      tag: '进阶',
      a: 'info replication 看 master_repl_offset 与各从库 slave_repl_offset：差值是正在同步的字节，持续增长说明从库追不上；master_link_status down 要看 backlog。再查 repl-backlog-size 够不够、从库是否被慢查询/持久化卡住、网络是否抖动。',
      follow: [
        { q: 'offset 差多大算异常？', a: '看趋势，持续扩大就是异常；瞬时差与写入量有关。' },
        { q: 'backlog 不够会怎样？', a: '从库断连后无法增量续传，退化成全量同步。' },
        { q: '从库卡住怎么查？', a: 'slowlog、latency、rdb_bgsave_in_progress 与 CPU/磁盘。' },
      ],
    },
    {
      q: 'Redis 启动时怎么加载数据？',
      tag: '高频',
      a: '优先用 AOF（appendonly yes 时）重放，未开 AOF 才加载 RDB；AOF 损坏可用 redis-check-aof --fix 修复，RDB 用 redis-check-rdb 校验。加载期间拒绝外部请求，数据量大时启动慢；主从全量同步则不读本地文件，直接收主库 RDB。',
      follow: [
        { q: 'AOF 和 RDB 都在用哪个？', a: '开 AOF 就只加载 AOF；混合持久化时 AOF 里含 RDB 段。' },
        { q: '修复会丢数据吗？', a: '会丢损坏点之后的部分，修复前先备份原文件。' },
        { q: '为什么启动慢？', a: '重放命令 + 建索引，几十 GB 可能几分钟。' },
      ],
    },
    {
      q: '多 key 操作跨槽怎么办？',
      tag: '高频',
      a: 'Cluster 只保证同槽多 key 的原子操作，跨槽直接报 CROSSSLOT。办法是给相关 key 加相同 hash tag（如 {user:1}:name、{user:1}:age），让 CRC16 落在同一槽；或用 Lua 只碰同槽 key，跨槽拆成多次调用，别在集群里全量 SCAN。',
      follow: [
        { q: 'hash tag 怎么算？', a: '只对第一个 {} 内的内容做 CRC16，tag 要短且分布均匀。' },
        { q: 'Lua 能跨槽吗？', a: '不能，脚本访问的 key 必须同槽，否则直接报错。' },
        { q: '大 tag 有什么问题？', a: '同 tag 的 key 全落一个槽，容易形成热点，要控制 tag 粒度。' },
      ],
    },
    {
      q: 'Redis 连接数怎么管理？',
      tag: '高频',
      a: 'maxclients 限制总连接，超了拒绝新连接；客户端要配连接池（Lettuce/Jedis）和合理的 maxTotal/minIdle，别每次新建。服务端用 timeout 回收空闲连接、tcp-keepalive 探测死连接，并监控 connected_clients、rejected_connections，防止连接泄漏打满。',
      follow: [
        { q: '连接数打满有什么现象？', a: '新连接被拒、应用报连接超时，info clients 里 connected_clients 顶到上限。' },
        { q: '连接池越大越好吗？', a: '不是，过多连接增加内存和上下文切换，按 QPS×RT 估算再压测。' },
        { q: '怎么排查泄漏？', a: '看 client list 的 age/idle，结合应用里未关闭连接的代码路径。' },
      ],
    },
    {
      q: '全量同步为什么会阻塞？',
      tag: '进阶',
      a: '从库首次同步或 backlog 不够时触发全量：主库 fork 生成 RDB，期间写命令进复制缓冲，RDB 传完再回放。fork 有 COW 内存压力，传输占带宽，缓冲超 client-output-buffer-limit 会踢掉从库重来。可调大 repl-backlog、用无盘复制、错峰同步。',
      follow: [
        { q: 'repl-backlog 起什么作用？', a: '存最近写命令，从库短暂断连可增量续传，不够才退化成全量。' },
        { q: '无盘复制解决什么？', a: 'RDB 直接走 socket 不落盘，省磁盘 IO，但网络抖动更敏感。' },
        { q: '怎么判断正在全量？', a: '从库 Master_Sync_in_progress、主库日志和网络流量突增。' },
      ],
    },
    {
      q: 'Redis 7 的 sharded pub/sub 是什么？',
      tag: '进阶',
      a: '普通 Pub/Sub 在 Cluster 里靠节点间广播，消息会复制到所有节点；7.0 的 SSUBSCRIBE/SPUBLISH 按槽把频道分配到某个分片，只在该分片内传播，降低广播开销，适合大集群。客户端要支持 sharded 命令，扩缩容时注意槽迁移。',
      follow: [
        { q: '和普通 Pub/Sub 区别？', a: '普通频道全网广播，sharded 频道只在本槽所在分片传播。' },
        { q: '消息会丢吗？', a: '会，Pub/Sub 即发即弃，可靠消费还是用 Stream。' },
        { q: '频道名怎么设计？', a: '按业务 key 设计，让频道哈希均匀分布，避免热点槽。' },
      ],
    },
  ],
};
