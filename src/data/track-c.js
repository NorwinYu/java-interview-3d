/** 轨道 C · 数据 */

export const C1 = {
  id: 'mysql-index',
  track: 'C',
  num: 'C1',
  title: 'MySQL 索引与 B+ 树',
  kicker: 'InnoDB · 聚簇索引 · 回表',
  sub: '一次回表 = 多一次 B+ 树下降',
  scene: 'btree',
  altScenes: [{ id: 'btree', label: 'B+树分裂' }, { id: 'icp', label: '索引下推' }, { id: 'optimizer', label: '索引选择' }, { id: 'mergeidx', label: '索引合并' }, { id: 'coveridx', label: '覆盖索引' }, { id: 'explain', label: '执行计划' }, { id: 'idxtypes', label: '索引类型' }, { id: 'explainplan', label: 'explain 字段' }, { id: 'slowlog', label: '慢日志' }, { id: 'mysql8', label: 'MySQL 8.0' }],
  status: 'ready',
  freq: '必考',
  intuition:
    'InnoDB 的索引是一棵<em>矮胖</em>的 B+ 树：非叶子节点只放键和指针，叶子存数据并用双向链表串起来。三层就能装两千万行，所以一次查询通常只要 3 次磁盘 IO；二级索引的叶子只存主键，想拿整行就得多走一次聚簇索引——这就是回表。',
  numbers: [
    { v: '16KB', l: 'InnoDB 页' },
    { v: '3 层', l: '≈ 2000 万行' },
    { v: '2 次', l: '回表的 B+ 树下降' },
    { v: '5.6', l: '索引下推 ICP' },
  ],
  mechanism: [
    'B+ 树：非叶子只存键值 + 页指针，叶子存数据且按主键有序、双向链表相连，所以范围查询只需顺着链表扫。',
    '聚簇索引（主键）：叶子节点存整行数据，一张表只有一个；没有主键时 InnoDB 用第一个非空唯一索引，再没有就生成 6 字节 row_id。',
    '二级索引：叶子存「索引列 + 主键」，查完整行要拿主键回聚簇索引再查一次（回表）。',
    '覆盖索引：查询的列全在二级索引里，不需要回表，<code>Extra</code> 显示 <code>Using index</code>。',
    '最左前缀：联合索引 (a,b,c) 按 a→b→c 排序，查询必须从 a 开始连续匹配；范围查询会中断后续列的使用。',
    '索引下推（ICP，MySQL 5.6）：把 WHERE 中能用索引列判断的条件下推到存储引擎层，减少回表次数，<code>Extra</code> 显示 <code>Using index condition</code>。',
    '索引失效：列上做函数/运算、隐式类型转换、<code>like "%x"</code>、<code>or</code> 连接无索引列、<code>!=</code> / <code>not in</code>（视区分度）、区分度太低。',
    'explain 看三列：<code>type</code>（system &gt; const &gt; eq_ref &gt; ref &gt; range &gt; index &gt; ALL）、<code>rows</code>（预估扫描行数）、<code>Extra</code>（Using index / filesort / temporary）。',
    '主键选择：自增 bigint，避免 UUID——随机主键会导致页分裂、页利用率低，二级索引也会膨胀（每个叶子都要存 16 字节主键）。',
    '分库分表：垂直拆分按业务，水平拆分按分片键；注意跨库 join、跨分页、分布式事务、全局 ID 四个问题。',
  ],
  qa: [
    {
      q: '为什么 MySQL 用 B+ 树而不是 B 树、红黑树或哈希？',
      tag: '必答',
      a: '索引存在磁盘上，评价标准是「一次查询要几次磁盘 IO」。红黑树太高（百万数据约 20 层），每层一次 IO；B 树非叶子也存数据，同样大小能放的键更少、树更高，且范围查询要中序遍历；哈希只能等值查询，不支持范围、排序和最左前缀。B+ 树非叶子只存键，扇出大、树矮（3 层约 2000 万行），叶子链表让范围查询变成顺序扫描。',
      follow: [
        { q: '为什么三层就能存 2000 万？', a: '假设主键 bigint 8B、页指针 6B，一页 16KB 能放约 1170 个键；叶子一页按每行 1KB 算约 16 行；1170 × 1170 × 16 ≈ 2190 万。' },
        { q: 'B 树和 B+ 树的区别？', a: 'B 树每个节点都存数据，B+ 树只有叶子存数据；B+ 树叶子有链表，范围查询更友好；B+ 树每次查询都走到叶子，IO 次数稳定。' },
      ],
    },
    {
      q: '什么是回表？怎么避免？',
      tag: '必答',
      a: '二级索引的叶子只存主键，查询需要其他列时，得拿主键再去聚簇索引查一次，这就是回表，多一次 B+ 树下降（可能多几次 IO）。避免方式：建覆盖索引，把要查的列都放进索引；或者用索引下推减少回表次数。',
      follow: [
        { q: '为什么 select * 不好？', a: '几乎必然回表，而且可能让优化器放弃覆盖索引；网络传输和内存占用也更大。' },
        { q: '索引下推是怎么减少回表的？', a: '没有 ICP 时，存储引擎按索引条件取到主键就回表，再由 Server 层过滤；有 ICP 时，把能在索引上判断的条件下推，先过滤掉不满足的行，只对剩下的回表。' },
      ],
    },
    {
      q: '哪些情况会导致索引失效？',
      tag: '高频',
      a: '列上做函数或运算（<code>where date(create_time) = ...</code>）、隐式类型转换（字符串列传数字）、前导模糊（<code>like "%abc"</code>）、<code>or</code> 连接了无索引列、联合索引不满足最左前缀、区分度太低（优化器认为全表扫描更便宜）。',
      follow: [
        { q: '为什么隐式转换会失效？', a: '字符串列与数字比较时，MySQL 会把列转成数字再比，相当于在列上套了函数，索引无法按原值查找。' },
        { q: '为什么 like "%x" 失效而 "x%" 不失效？', a: 'B+ 树按前缀有序，<code>"x%"</code> 能定位到区间；前导 % 无法定位起点，只能全扫。' },
        { q: '为什么范围查询后面的列用不上索引？', a: '联合索引 (a,b,c)，a 用范围后，b、c 在范围内不再全局有序，只能靠 ICP 在索引层过滤，不能用于定位。' },
      ],
    },
    {
      q: '一条 SQL 很慢，你怎么排查？',
      tag: '实战',
      a: '先确认是不是偶发：慢日志（<code>slow_query_log</code>、<code>long_query_time</code>）捞出来，用 <code>explain</code> 看 type/rows/Extra。常见原因：没走索引（type=ALL）、回表太多、Using filesort、Using temporary、锁等待、数据量过大。再针对性加索引、改写 SQL、分页优化或拆表。',
      follow: [
        { q: '深分页 limit 100000, 10 怎么优化？', a: '用游标：<code>where id &gt; last_id order by id limit 10</code>；或延迟关联：先用覆盖索引取出主键再 join 回原表。' },
        { q: 'Using filesort 怎么优化？', a: '让排序字段走索引（联合索引把排序列放后面），或减少排序数据量；无法避免时调大 <code>sort_buffer_size</code>。' },
        { q: '怎么确认是锁等待？', a: '<code>show processlist</code> 看 State 是否 Waiting for lock；<code>information_schema.innodb_trx</code> 和 <code>performance_schema.data_locks</code> 定位持锁事务。' },
      ],
    },
    {
      q: 'gh-ost、pt-osc 和 MySQL 原生 Online DDL 怎么选？',
      tag: '高频',
      a: '原生 Online DDL 支持 INPLACE/INSTANT，但大表仍可能长时间拷贝/锁元数据；gh-ost 用 binlog 同步增量、可暂停/限流、无触发器，适合大表；pt-osc 用触发器和影子表，兼容老版本但触发器有开销。',
      follow: [
        { q: 'gh-ost 原理？', a: '建 ghost 表，拷数据 + 读 binlog 追增量，cut-over 时原子 rename；可节流、暂停。' },
        { q: 'pt-osc 原理？', a: '建影子表 + 触发器记录增量，拷完后 rename；触发器增加写开销。' },
        { q: '什么时候用原生？', a: '小表/支持 INSTANT 的加列；大表或不能锁表用 gh-ost/pt-osc。' },
      ],
    },
    {
      q: 'NLJ、BNL、Hash Join 怎么选？',
      tag: '高频',
      a: 'NLJ：驱动表每行走被驱动表索引，适合被驱动表有索引；BNL：无索引时把驱动表放 join buffer，块嵌套扫描，8.0.20 起逐步被 Hash Join 替代；Hash Join 适合等值连接、无索引、大表。',
      follow: [
        { q: '为什么 BNL 慢？', a: '被驱动表多次全表扫描，join buffer 不够时反复扫；8.0 用 hash join。' },
        { q: 'Hash Join 什么时候出现？', a: '8.0.18+ 等值连接且无可用索引；不等值仍 NLJ。' },
        { q: 'Join 优化先做什么？', a: '驱动表小、被驱动表连接列有索引、减少回表/临时表，explain 看 type/rows。' },
      ],
    },
  ],
  code: {
    label: '一次回表的完整路径',
    src: `-- 表：user(id PK, name, age, city)，二级索引 idx_age(age)
SELECT name, city FROM user WHERE age = 30;

1. 走 idx_age，在二级索引 B+ 树里找到 age=30 的叶子项
   叶子内容：[age=30 | id=1001]  ← 只有索引列 + 主键
2. 拿 id=1001 回聚簇索引，再走一次 B+ 树
   叶子内容：[id=1001 | name | age | city | ...]  ← 整行
3. 取出 name、city

-- 改成覆盖索引，第 2 步就省了
ALTER TABLE user ADD INDEX idx_age_name_city (age, name, city);
-- Extra: Using index

-- 看执行计划
EXPLAIN SELECT name, city FROM user WHERE age = 30;
-- type=ref, key=idx_age_name_city, Extra=Using index`,
  },
  traps: [
    '把 B+ 树的「3 层 2000 万」当成精确值——它依赖行大小和键类型，是量级估算。',
    '认为「加了索引就一定走」——优化器会根据区分度和回表成本选择全表扫描。',
    '忽略字符集：联表时两表字符集不同会触发隐式转换，导致索引失效。',
  ],
  links: [
    { t: 'MySQL 8.0 · InnoDB Index Types', y: '8.0', url: 'https://dev.mysql.com/doc/refman/8.0/en/innodb-index-types.html' },
    { t: 'MySQL 8.0 · EXPLAIN Output Format', y: '8.0', url: 'https://dev.mysql.com/doc/refman/8.0/en/explain-output.html' },
  ],
  quiz: [
    {
      q: '联合索引 (a, b, c)，下面哪个查询无法用该索引定位？',
      options: ['where a = 1 and b = 2', 'where a = 1 and b = 2 and c = 3', 'where b = 1 and c = 2', 'where a = 1 and b > 2'],
      answer: 2,
      why: '最左前缀要求从 a 开始；b、c 单独出现时，B+ 树按 (a,b,c) 排序，无法定位起点。',
    },
    {
      q: '覆盖索引的 Extra 显示为？',
      options: ['Using where', 'Using index', 'Using filesort', 'Using temporary'],
      answer: 1,
      why: 'Using index 表示查询的列全部来自索引，不需要回表。',
    },
    {
      q: '为什么推荐自增主键而不是 UUID？',
      options: ['UUID 太长占空间', '随机写入导致页分裂、页利用率低，且二级索引膨胀', 'UUID 不能做主键', '自增主键查询更快是因为缓存'],
      answer: 1,
      why: '自增主键顺序写入，页填满才分裂；UUID 随机插入会频繁页分裂，二级索引叶子还要存 16 字节主键。',
    },
  ],
};

export const C2 = {
  id: 'mvcc',
  track: 'C',
  num: 'C2',
  title: 'MVCC 与事务隔离',
  kicker: 'undo 版本链 · ReadView',
  sub: '你读到的不是「现在的数据」，是「你出生那天的数据」',
  scene: 'mvcc',
  altScenes: [{ id: 'lockwait', label: '锁等待' }, { id: 'rowlocks', label: '行锁类型' }, { id: 'mvcccase', label: 'SELECT 案例' }],
  status: 'ready',
  freq: '必考',
  intuition:
    'MVCC 让「读」不用等「写」：每行数据挂一条 undo 版本链，每个事务读的时候拿一个 ReadView 当<em>滤镜</em>，沿链找到第一个对自己可见的版本。RC 每条语句换一次滤镜，RR 整个事务只用第一张。',
  numbers: [
    { v: '3', l: '隐藏字段' },
    { v: '4', l: 'ReadView 字段' },
    { v: 'RC / RR', l: '视图生成时机' },
    { v: '6B / 7B', l: 'trx_id / roll_ptr' },
  ],
  mechanism: [
    '隐藏字段：<code>DB_TRX_ID</code>（6B，最后修改该行的事务 ID）、<code>DB_ROLL_PTR</code>（7B，指向 undo log 中的上一个版本）、<code>DB_ROW_ID</code>（6B，无主键时使用）。',
    'undo log 版本链：每次更新都把旧值写进 undo log，roll_ptr 串成链表，最新版本在表里，旧版本在 undo 里。',
    'ReadView 四字段：<code>m_ids</code>（活跃事务 ID 集合）、<code>min_trx_id</code>（最小活跃 ID）、<code>max_trx_id</code>（下一个将分配的事务 ID）、<code>creator_trx_id</code>（当前事务 ID）。',
    '可见性判断：trx_id == creator → 可见；trx_id &lt; min_trx_id → 可见；trx_id ≥ max_trx_id → 不可见；介于两者之间 → 在 m_ids 里则不可见，否则可见。',
    'RC（读已提交）：每条 SELECT 都生成新的 ReadView，所以能看到别人已提交的最新数据。',
    'RR（可重复读，InnoDB 默认）：只在事务里第一条 SELECT 时生成 ReadView，之后复用，所以同一事务内多次读结果一致。',
    '快照读 vs 当前读：普通 SELECT 是快照读（走 MVCC）；<code>SELECT ... FOR UPDATE</code>、<code>LOCK IN SHARE MODE</code>、UPDATE、DELETE、INSERT 是当前读，读最新版本并加锁。',
    '幻读：RR 下快照读靠 MVCC 避免，当前读靠 Next-Key Lock（记录锁 + 间隙锁）避免；RC 没有间隙锁，所以有幻读。',
    'undo log 由 purge 线程清理：没有 ReadView 再需要它时才能删，长事务会让 undo 无限膨胀。',
  ],
  qa: [
    {
      q: 'MVCC 是怎么实现的？',
      tag: '必答',
      a: '三个部件：隐藏字段（trx_id、roll_ptr）、undo log 版本链、ReadView。读的时候沿版本链从新到旧走，对每个版本用 ReadView 判断可见性，找到第一个可见的就是结果。写的时候不覆盖旧值，而是把旧值写进 undo log 并把 roll_ptr 指过去。',
      follow: [
        { q: '版本链会无限增长吗？', a: '不会。purge 线程会清理「没有 ReadView 再需要」的旧版本；但长事务会一直持有旧 ReadView，导致 undo 无法回收，这是长事务最大的危害之一。' },
        { q: 'undo log 和 redo log 的分工？', a: 'undo 负责回滚和 MVCC（逻辑日志，记录旧值）；redo 负责崩溃恢复（物理日志，记录页的修改）。' },
      ],
    },
    {
      q: 'RC 和 RR 的区别到底是什么？',
      tag: '必答',
      a: '核心区别是 ReadView 的生成时机：RC 每条语句生成一次，所以能读到别人刚提交的数据（不可重复读）；RR 只在事务第一条快照读时生成一次，之后一直复用，所以整个事务看到的是同一个快照。另外 RC 没有间隙锁，RR 有 Next-Key Lock。',
      follow: [
        { q: 'RR 真的完全解决幻读了吗？', a: '快照读靠 MVCC 解决；当前读靠 Next-Key Lock 解决。但如果先快照读、再当前读，可能看到「幻影」——这是 RR 下仍可能出现的边界情况，严格说不是完全解决。' },
        { q: '为什么 RC 不加间隙锁？', a: 'RC 的语义允许不可重复读，加间隙锁会大幅降低并发；而且 RC 下 binlog 必须用 row 格式才能保证主从一致。' },
      ],
    },
    {
      q: '快照读和当前读有什么区别？',
      tag: '高频',
      a: '快照读读的是 MVCC 版本链里对自己可见的版本，不加锁，普通 SELECT 就是；当前读读最新已提交版本并加锁，包括 <code>SELECT ... FOR UPDATE</code>、<code>LOCK IN SHARE MODE</code>、UPDATE、DELETE、INSERT。更新语句必须先当前读拿到最新值，否则会覆盖别人的修改。',
      follow: [
        { q: 'for update 加的是什么锁？', a: '命中唯一索引等值 → 记录锁；范围查询 → Next-Key Lock（记录锁 + 间隙锁）；没命中 → 间隙锁。' },
        { q: 'update 的 where 没走索引会怎样？', a: '可能锁全表（所有行加锁 + 间隙锁），并发急剧下降，这也是「更新要走索引」的原因。' },
      ],
    },
    {
      q: 'redo log、undo log、binlog 的区别？',
      tag: '高频',
      a: 'redo 是 InnoDB 的物理日志，记录「某页某偏移改成了什么」，循环写，用于崩溃恢复（WAL）；undo 是 InnoDB 的逻辑日志，记录旧值，用于回滚和 MVCC；binlog 是 Server 层的逻辑日志，记录 SQL 或行变更，追加写，用于主从复制和数据恢复。',
      follow: [
        { q: '为什么需要两阶段提交？', a: 'redo 和 binlog 是两个独立的日志，必须保证「要么都写、要么都不写」。先写 redo 并置 prepare，再写 binlog，最后 redo commit；崩溃恢复时对比两者决定提交还是回滚。' },
        { q: 'WAL 的好处是什么？', a: '先写日志再刷脏页，把随机写变成顺序写，事务提交只需保证日志落盘，脏页可以异步刷，大幅提升吞吐。' },
      ],
    },
    {
      q: '唯一索引冲突和外键会加什么锁？',
      tag: '进阶',
      a: '唯一索引等值命中时加记录锁就够（能唯一定位一条）；插入遇到重复键，InnoDB 会对已存在的索引记录加 S 锁，RR 下还可能带间隙。外键检查会对父表对应记录加 S 锁，父子表加锁顺序不一致时很容易死锁。',
      follow: [
        { q: '为什么唯一索引等值不加间隙锁？', a: '等值能唯一确定一条记录，不需要锁区间；但插入冲突/唯一性检查仍可能碰到间隙。' },
        { q: '外键为什么容易死锁？', a: '子表插入锁父表记录、父表删除又检查子表，两个事务方向相反就循环等待。' },
        { q: '怎么减少这类锁？', a: '父子表按固定顺序操作、缩短事务、给外键列建索引、能不用外键就业务层保证。' },
      ],
    },
    {
      q: '同一个 RR 事务里，普通 SELECT 和 SELECT ... FOR UPDATE 为什么读到不一样？',
      tag: '必答',
      a: '普通 SELECT 是快照读：RR 第一次读建 ReadView 并全程复用，B 提交后 trx_id 仍不可见，沿 undo 版本链读到 100。FOR UPDATE 是当前读，不走 ReadView，读最新已提交 50 并加锁。',
      follow: [
        { q: 'ReadView 四个字段怎么判？', a: 'm_ids/min_trx_id/max_trx_id/creator；自己的、创建前已提交的可见；创建后开始的、创建时活跃的不可见，不可见沿 DB_ROLL_PTR 找上一版。' },
        { q: 'ReadView 什么时候建？', a: 'RR 第一次快照读时建，不是 BEGIN；第一条是 FOR UPDATE 则不建，后面的普通 SELECT 才建。' },
        { q: '当前读会刷新快照吗？', a: '不会；FOR UPDATE 读 50 后，再普通 SELECT 仍 100。RC 每条语句新建 ReadView 才会看到 50。' },
      ],
    },
  ],
  code: {
    label: '可见性判断（InnoDB 源码逻辑的简化版）',
    src: `boolean visible(long trxId, ReadView view) {
    if (trxId == view.creatorTrxId) return true;        // 自己改的，可见
    if (trxId < view.minTrxId)     return true;         // 早于所有活跃事务，已提交
    if (trxId >= view.maxTrxId)    return false;        // 视图创建后才开启，不可见

    // min <= trxId < max：还在活跃集合里 → 未提交，不可见
    return !view.mIds.contains(trxId);
}

// 沿版本链找结果
Row read(Row latest, ReadView view) {
    Row row = latest;
    while (row != null) {
        if (visible(row.trxId, view)) return row;
        row = undoLog.get(row.rollPtr);   // 回溯到上一个版本
    }
    return null;
}`,
  },
  traps: [
    '说「RR 靠 MVCC 解决幻读」——只对快照读成立，当前读靠间隙锁。',
    '把 ReadView 的 max_trx_id 当成「最大活跃事务 ID」——它是「下一个将要分配的事务 ID」，所以 ≥ 它的一定不可见。',
    '忽略长事务的危害：它让 purge 无法清理 undo，还会拖慢 DDL、撑爆 ibdata。',
  ],
  links: [
    { t: 'MySQL 8.0 · InnoDB Multi-Versioning', y: '8.0', url: 'https://dev.mysql.com/doc/refman/8.0/en/innodb-multi-versioning.html' },
    { t: 'MySQL 8.0 · Consistent Nonlocking Reads', y: '8.0', url: 'https://dev.mysql.com/doc/refman/8.0/en/innodb-consistent-read.html' },
  ],
  quiz: [
    {
      q: 'RR 隔离级别下，ReadView 的生成时机是？',
      options: ['每条 SQL 一次', '事务开始时', '事务内第一条快照读时', '每次 commit 时'],
      answer: 2,
      why: 'RR 在第一条快照读时创建 ReadView 并在事务内复用；RC 才是每条语句创建。',
    },
    {
      q: '下面哪个是当前读？',
      options: ['select * from t where id = 1', 'select * from t where id = 1 for update', 'show tables', 'explain select ...'],
      answer: 1,
      why: 'for update 会读最新版本并加排他锁，属于当前读。',
    },
    {
      q: 'ReadView 里 m_ids 的含义是？',
      options: ['所有事务 ID', '创建视图时仍活跃的事务 ID 集合', '已提交事务 ID', '被锁住的行 ID'],
      answer: 1,
      why: 'm_ids 是生成 ReadView 那一刻还没提交的事务，用于判断「中间区间」的版本是否可见。',
    },
  ],
};

export const C3 = {
  id: 'redis',
  track: 'C',
  num: 'C3',
  title: 'Redis',
  kicker: '数据结构 · 持久化 · 集群',
  sub: '单线程不是瓶颈，随机 IO 和内存才是',
  scene: 'redis',
  altScenes: [{ id: 'rehash', label: '渐进 rehash' }, { id: 'persist', label: '持久化' }, { id: 'evict', label: '内存淘汰' }, { id: 'cluster', label: '集群槽' }, { id: 'aofrewrite', label: 'AOF 重写' }, { id: 'sentinel', label: '哨兵' }, { id: 'expire', label: '过期删除' }, { id: 'replsync', label: '主从同步' }, { id: 'dualwrite', label: '双写/双删' }, { id: 'slot', label: 'gossip/槽' }, { id: 'encoding', label: '编码转换' }, { id: 'redisops', label: '常用命令' }, { id: 'redisadmin', label: '集群运维' }, { id: 'redisdiag', label: '诊断命令' }, { id: 'lockimpl', label: '锁实现' }],
  status: 'ready',
  freq: '必考',
  intuition:
    'Redis 的快，来自「全内存 + 单线程无锁 + IO 多路复用 + 为场景定制的编码」。所有面试题最后都落回两件事：<em>内存怎么省</em>（编码、过期、淘汰）和<em>数据怎么不丢</em>（持久化、主从、集群）。',
  numbers: [
    { v: '6.0', l: '引入多线程 IO' },
    { v: '16384', l: 'Cluster 槽位' },
    { v: '8', l: '淘汰策略' },
    { v: '100ms', l: '定期删除周期' },
  ],
  mechanism: [
    '五种基本类型与编码：String（int / embstr / raw）、List（listpack / quicklist）、Hash（listpack / hashtable）、Set（intset / listpack / hashtable）、ZSet（listpack / skiplist）。小数据用紧凑编码省内存，超阈值转标准结构。',
    'SDS：带 len 和 free 的字符串，O(1) 取长度、二进制安全、预分配减少扩容。',
    '跳表：多层索引链表，查找/插入 O(log n)，范围查询天然有序；比红黑树实现简单，并发下只需局部调整。',
    '渐进式 rehash：字典维护两个哈希表，rehashidx 记录进度，每次操作迁移一个桶，避免一次性 rehash 卡顿。',
    '持久化：RDB 是 fork 子进程 + COW 生成快照，恢复快但可能丢数据；AOF 追加写命令，<code>appendfsync</code> 可选 always/everysec/no；4.0 起支持混合持久化（RDB 全量 + AOF 增量）。',
    '过期删除：惰性删除（访问时检查）+ 定期删除（每 100ms 随机抽 20 个 key，过期比例超 25% 就继续）。',
    '内存淘汰：noeviction、allkeys-lru、volatile-lru、allkeys-lfu、volatile-lfu、allkeys-random、volatile-random、volatile-ttl。',
    '缓存三兄弟：穿透（查不存在的数据，用布隆过滤器/空值缓存）、击穿（热点 key 失效，用互斥锁/逻辑过期）、雪崩（大量 key 同时失效，用过期时间打散/多级缓存/熔断）。',
    '分布式锁：<code>SET key val NX PX 30000</code> 加锁，Lua 脚本比对 value 后删除；Redisson 用看门狗续期、Hash 结构支持可重入。',
    '集群：主从（异步复制，可能丢数据）、哨兵（主观/客观下线 + Raft 选主）、Cluster（16384 槽，CRC16 取模，MOVED/ASK 重定向）。',
    '缓存一致性：常用「先更新 DB 再删缓存」，配合延迟双删或 binlog 订阅（Canal）兜底；强一致只能加锁或串行化。',
  ],
  qa: [
    {
      q: 'Redis 为什么快？单线程的瓶颈在哪？',
      tag: '必答',
      a: '快在四点：纯内存操作、单线程避免锁竞争和上下文切换、IO 多路复用（epoll）处理海量连接、数据结构为场景定制（跳表、listpack）。瓶颈不在 CPU 而在内存和网络：大 key 阻塞、单线程下慢命令（keys、hgetall）会卡住所有请求、内存容量受单机限制。',
      follow: [
        { q: '6.0 为什么引入多线程？', a: '只把「网络读写」这类 IO 操作并行化，命令执行仍然是单线程，保证原子性和无锁。' },
        { q: '大 key 有什么危害？', a: '删除/读取时阻塞主线程；网络传输暴涨；集群下数据倾斜。要用 <code>unlink</code> 异步删除，并拆分大 key。' },
      ],
    },
    {
      q: '缓存穿透、击穿、雪崩分别怎么解决？',
      tag: '必答',
      a: '穿透是查根本不存在的数据，请求全打到 DB：用布隆过滤器拦截，或缓存空值（短 TTL）。击穿是某个热点 key 过期瞬间大量请求打到 DB：用互斥锁重建，或逻辑过期 + 异步刷新。雪崩是大量 key 同时过期或 Redis 挂掉：过期时间加随机抖动、多级缓存、熔断降级、集群高可用。',
      follow: [
        { q: '布隆过滤器的缺点？', a: '有误判（可能把不存在的判为存在），但不会漏判；不支持删除（可用计数布隆或定期重建）。' },
        { q: '逻辑过期和互斥锁怎么选？', a: '逻辑过期不阻塞读、可用旧值兜底，但有一致性窗口；互斥锁保证只有一个线程重建，但会阻塞其他读。热点数据常用逻辑过期。' },
      ],
    },
    {
      q: '用 Redis 实现分布式锁要注意什么？',
      tag: '高频',
      a: '加锁必须原子：<code>SET key uniqueValue NX PX ttl</code>；解锁必须比对 value 再删，用 Lua 保证原子，防止误删别人的锁；TTL 要能续期（看门狗）；要考虑可重入、锁等待、主从切换丢锁。Redisson 把这些都封装了。',
      follow: [
        { q: '主从切换会丢锁吗？', a: '会。主节点加锁成功后还没同步到从节点就宕机，新主上没有这把锁。RedLock 试图用多数派解决，但仍有争议（时钟漂移、GC 停顿），强一致场景建议用 ZooKeeper/etcd。' },
        { q: '为什么解锁要 Lua？', a: '「判断 value 是否相等」和「删除」是两个操作，中间可能锁过期并被别人获取，导致误删。Lua 在 Redis 内原子执行。' },
      ],
    },
    {
      q: 'RDB 和 AOF 怎么选？',
      tag: '高频',
      a: 'RDB 是快照，文件小、恢复快，但两次快照之间的数据会丢；AOF 是命令日志，丢数据少（everysec 最多丢 1 秒），但文件大、恢复慢、需要重写。生产一般开混合持久化：RDB 做全量基线，AOF 追增量，兼顾恢复速度和数据安全。',
      follow: [
        { q: 'fork 的 COW 有什么代价？', a: 'fork 本身会短暂阻塞（与内存页表大小相关）；COW 期间如果写入多，会复制大量内存页，可能造成内存翻倍和延迟抖动。' },
        { q: 'AOF 重写是怎么做的？', a: 'fork 子进程，根据当前内存数据生成最小命令集写新文件，期间父进程的新命令写入重写缓冲区，完成后合并。' },
      ],
    },
    {
      q: 'Redis Cluster 的槽位和重定向？',
      tag: '进阶',
      a: 'Cluster 把 key 空间分成 16384 个槽，<code>CRC16(key) % 16384</code> 决定槽，槽再分配给节点。客户端访问错节点时收到 MOVED（槽永久迁移）或 ASK（迁移中的临时重定向）。扩容时迁移槽，配合 <code>redis-cli --cluster reshard</code>。',
      follow: [
        { q: '为什么是 16384 个槽？', a: '作者的解释：心跳包要携带槽位图，16384 个槽的位图是 2KB，65536 就是 8KB，心跳开销太大；集群规模通常不超过 1000 节点，16384 足够。' },
        { q: 'MOVED 和 ASK 的区别？', a: 'MOVED 表示槽已经永久迁走，客户端应更新本地槽表；ASK 表示槽正在迁移，本次请求去目标节点，但不更新槽表。' },
      ],
    },
    {
      q: 'AOF 重写为什么 fork 子进程？子进程看到的是哪份数据？',
      tag: '必答',
      a: '重写要遍历整个数据集，放主线程会阻塞事件循环。fork 只复制页表、共享物理页，子进程看到 fork 时刻的冻结快照；主线程后续写通过 COW 各持一份，子进程看不到。',
      follow: [
        { q: 'fork 会把 30GB 复制一遍吗？', a: '不会，只复制页表；物理页在写时按页复制。30GB 越大，页表复制和后续 COW 缺页越明显。' },
        { q: '为什么不用线程重写？', a: '线程共享地址空间，遍历时主线程改 dict/rehash 会不一致；加锁又会阻塞主线程，fork 的 COW 快照更简单。' },
        { q: '子进程能看到 fork 之后的写吗？', a: '不能，COW 隔离；fork 后的新命令由 aof_rewrite_buf 补到新 AOF。' },
      ],
    },
    {
      q: 'AOF 重写期间的新写命令怎么不丢？重写缓冲区什么时候消费？',
      tag: '必答',
      a: '主线程继续写旧 AOF（aof_buf），同时把 fork 后的命令追加到 aof_rewrite_buf；子进程完成后，主线程把 buffer 补进临时新 AOF，再 fsync、rename、切换，最后清空。',
      follow: [
        { q: '重写期间旧 AOF 还在写吗？', a: '在，旧 AOF 是权威文件；失败或切换前都靠它，buffer 只是新文件的补丁。' },
        { q: 'buffer 什么时候被消费？', a: '子进程完成后的 done handler，在 rename 前写入新 AOF；不是实时写，所以 buffer 可能很大。' },
        { q: 'buffer 太大会怎样？', a: '占内存；重写越久、写入越猛，收尾越久。可监控 aof_rewrite_buffer_length / used_memory。' },
      ],
    },
    {
      q: 'AOF 重写结束为什么还会停顿？大内存为什么更明显？',
      tag: '必答',
      a: 'done handler 在主线程：把 rewrite buffer 写入临时文件、fsync、rename、开新 fd；buffer 越大越久。此外 fork 页表复制、COW 缺页、磁盘 IO/fsync、THP、CPU 竞争都会放大停顿。',
      follow: [
        { q: 'fork 为什么会停顿？', a: '复制页表，30GB 页表可能几十 MB；INFO stats 的 latest_fork_usec 可观测。' },
        { q: 'COW 为什么会拖慢？', a: '主线程写共享页触发缺页复制；写多时缺页风暴，内存/带宽翻倍，甚至 swap。' },
        { q: '怎么缓解？', a: '关 THP、overcommit=1、SSD/独立盘、no-appendfsync-on-rewrite（有丢数据风险）、incremental-fsync、Redis 7。' },
      ],
    },
    {
      q: 'Redis 7 多段 AOF 解决了什么？',
      tag: '高频',
      a: 'manifest + base + incr：子进程生成新 base，主线程继续写当前 incr；完成后新建 incr、补 buffer、原子更新 manifest。把大文件重写/替换拆成 base + 小增量 + 清单切换，收尾更轻、空窗更小、加载更快。',
      follow: [
        { q: '和单文件 AOF 区别？', a: '不用把 30GB 增量追加到一个大文件再 rename；base 不可变，增量独立，manifest 原子切换。' },
        { q: '还 fork/COW 吗？', a: '仍然 fork，大内存页表/COW 停顿仍在；只是文件替换和收尾压力小了。' },
        { q: '崩溃恢复？', a: 'manifest 记录 base/incr 集合，旧文件保留可回滚；加载 base + 增量。' },
      ],
    },
    {
      q: 'AOF 重写子进程被 OOM killer 杀掉，数据会丢吗？',
      tag: '进阶',
      a: '不会因重写失败丢：不 rename、不切换，buffer 丢弃，旧 AOF 继续追加。所有写命令都在旧 AOF（受 appendfsync 约束）；用 INFO persistence、redis-check-aof、回放对账验证。',
      follow: [
        { q: '旧 AOF 会继续写吗？', a: '会，aof_fd 没变；子进程死亡只影响新文件，不影响旧 AOF 的追加路径。' },
        { q: 'buffer 里的增量怎么办？', a: '失败分支直接 reset/free；这些命令本来也已写旧 AOF，不需要补。' },
        { q: '怎么证明没丢？', a: '看 aof_last_bgrewrite_status=err、aof_last_write_status=ok、inode 不变、无 temp 文件；再 redis-check-aof + 回放对账。' },
      ],
    },
    {
      q: 'Redis 主从复制的 PSYNC、backlog、replid 怎么配合？',
      tag: '必答',
      a: '从库带 replid+offset 发 PSYNC；主库判断 offset 在 backlog 内就 CONTINUE 增量，否则 FULLRESYNC 全量；replid 标识复制流，主从切换会换 replid。backlog 是环形缓冲，太小会频繁全量。',
      follow: [
        { q: 'backlog 设多大？', a: '按写入速率 × 允许断线时长估；太小断线就全量，太大占内存。' },
        { q: '全量同步期间的写怎么办？', a: '主库把写命令放 replication buffer / backlog，全量完成后补发增量。' },
        { q: '主从切换 replid 怎么变？', a: '新主生成新 replid，从库切换后跟随；旧 replid 用于判断能否部分同步。' },
      ],
    },
    {
      q: 'Pub/Sub 和 Stream 怎么选？',
      tag: '高频',
      a: 'Pub/Sub 即发即弃，订阅者不在线就丢，适合实时通知；Stream 是持久化日志，有消费组、ACK、pending、回溯，适合可靠消息。要可靠用 Stream/MQ，要低延迟广播用 Pub/Sub。',
      follow: [
        { q: 'Stream 消费组怎么工作？', a: 'XGROUP 创建组，XREADGROUP 分配，XACK 确认；pending 处理失败重投。' },
        { q: 'Pub/Sub 会丢消息吗？', a: '会，订阅者断线期间的消息不保留；也不支持 ACK/重投。' },
        { q: 'Stream 会无限增长吗？', a: '用 XADD MAXLEN 或 XTRIM 控制长度；否则内存持续涨。' },
      ],
    },
    {
      q: 'AOF 重写什么时候触发？线上怎么调？',
      tag: '高频',
      a: 'auto-aof-rewrite-percentage（默认 100%）+ min-size（默认 64MB）同时满足，或手动 BGREWRITEAOF。调优：低峰、关 THP、overcommit=1、SSD/独立盘、incremental-fsync；no-appendfsync-on-rewrite 可减阻塞但可能丢最多 30s。',
      follow: [
        { q: '为什么重写后文件反而变大？', a: '重写按当前数据生成；若数据增长、过期键未清，可能比旧文件大；看 aof_base_size 与键数。' },
        { q: 'auto-aof-rewrite 百分比怎么算？', a: 'current_size / base_size 超过百分比且大于 min-size 才触发；base 是上次重写后的大小。' },
        { q: '重写期间能再触发吗？', a: '不会并行；aof_rewrite_scheduled 排队，当前完成后再跑。' },
      ],
    },
    {
      q: 'Redis Stream 消费组怎么保证消息不丢？',
      tag: '必答',
      a: 'XGROUP 建组，XREADGROUP 分配，XACK 确认；未 ACK 进 pending，XPENDING 查看，XAUTOCLAIM 转移超时消息；XADD MAXLEN 控制长度。消费者崩溃靠 pending + 重投，仍可能重复，需业务幂等。',
      follow: [
        { q: 'pending 怎么处理？', a: 'XPENDING 看 idle，XAUTOCLAIM 转移给活消费者；处理成功再 XACK。' },
        { q: 'Stream 会丢消息吗？', a: 'AOF/RDB 持久化 + 主从；消费组 pending 保证未确认可重投，但极端故障仍可能丢/重。' },
        { q: '和 Kafka 区别？', a: 'Stream 轻量、Redis 内；Kafka 分区/副本/吞吐更强。' },
      ],
    },
    {
      q: 'Redis ACL 和安全怎么做？',
      tag: '高频',
      a: 'requirepass 只是单密码；ACL 可建用户、限定命令/键/频道，ACL SETUSER/ACL LIST；生产还要 rename-command 禁用危险命令、protected-mode、bind 内网、TLS、防火墙，别暴露公网。',
      follow: [
        { q: 'ACL 怎么限制 key？', a: 'ACL SETUSER app on >pwd ~app:* +@read +@write -@dangerous；key pattern 限制。' },
        { q: '危险命令怎么禁？', a: 'rename-command FLUSHALL ""、CONFIG ""；或 ACL 禁 @dangerous。' },
        { q: '主从/集群也要 ACL？', a: '要，ACL 随节点配置；主从认证 masterauth/ACL。' },
      ],
    },
    {
      q: 'Redis 客户端缓存（RESP3 tracking）怎么工作？',
      tag: '进阶',
      a: 'RESP3 支持 client tracking：客户端缓存 key，服务端记录 key→client；key 变更时发 invalidate 推送，客户端失效本地缓存。分默认模式（记录读过的 key）和 broadcast 模式（前缀）。',
      follow: [
        { q: '和本地缓存什么区别？', a: '服务端主动失效，减少不一致窗口；仍可能短暂旧值。' },
        { q: '广播模式？', a: 'CLIENT TRACKING ON BCAST PREFIX app:，按前缀收失效。' },
        { q: '连接断了怎么办？', a: '重连后重新 tracking；本地缓存要有 TTL/版本兜底。' },
      ],
    },
    {
      q: 'Redis 事务 MULTI/EXEC 和 WATCH 怎么用？',
      tag: '必答',
      a: 'MULTI 入队、EXEC 原子执行；命令语法错误入队失败，运行时错误不回滚。WATCH 乐观锁：EXEC 前 key 被改则事务放弃，需要重试。',
      follow: [
        { q: 'Redis 事务原子吗？', a: 'EXEC 内命令连续执行不被插队，但运行时错误不回滚，不是关系库事务。' },
        { q: 'WATCH 原理？', a: '记录 key 版本，EXEC 时比较；变化则返回 nil。' },
        { q: '和 Lua 怎么选？', a: '需要读-改-写原子且逻辑复杂用 Lua；简单批量用 MULTI，乐观锁用 WATCH。' },
      ],
    },
    {
      q: 'RDB 的 BGSAVE 是怎么做的？fork 和 COW 会影响主线程吗？',
      tag: '必答',
      a: 'BGSAVE fork 子进程把当前数据集写成 temp RDB，成功后 rename 为 dump.rdb；主线程继续服务。fork 复制页表、COW 缺页会短暂影响延迟；SAVE 才在主线程阻塞，生产别用。',
      follow: [
        { q: 'BGSAVE 失败会怎样？', a: 'rdb_last_bgsave_status=err；stop-writes-on-bgsave-error yes 时写命令返回 MISCONF，逼你处理磁盘。' },
        { q: 'BGSAVE 和 AOF 重写能同时跑吗？', a: '不会并行；BGSAVE SCHEDULE 让 AOF 优先，避免两个 child 叠加 COW/IO。' },
        { q: 'RDB 期间的新写会进 RDB 吗？', a: '不会，RDB 是 fork 时刻快照；新写靠 AOF/后续 RDB。' },
      ],
    },
    {
      q: 'WAIT 命令能保证 Redis 强一致吗？',
      tag: '高频',
      a: '不能。WAIT 只等当前连接此前的写偏移被 N 个副本 ACK，超时返回实际副本数；主从仍是异步，故障切换可能丢。它是延迟换确认，不是 Raft 式强一致。',
      follow: [
        { q: 'min-replicas-to-write 呢？', a: '少于 N 个健康副本就拒写，是可用性保护，不是强一致。' },
        { q: 'WAIT 和 AOF fsync 区别？', a: 'WAIT 等副本 ACK，不等磁盘；持久化看 appendfsync；7.2+ 的 WAITAOF 才等本地 AOF fsync。' },
        { q: 'WAIT 会阻塞主线程吗？', a: '只阻塞当前客户端连接，不阻塞 Redis 事件循环。' },
      ],
    },
    {
      q: '无盘复制（diskless replication）怎么工作？',
      tag: '进阶',
      a: '全量同步时 fork 子进程直接把 RDB 写进 replica 的 socket，不在主库落临时 RDB；repl-diskless-sync 开启，delay 等待更多副本，repl-diskless-load 控制从库边收边加载。',
      follow: [
        { q: '优点和代价？', a: '省磁盘 IO、适合云盘；child 占用 socket/COW，慢副本会拖时间；仍然 fork。' },
        { q: 'repl-diskless-load 三种模式？', a: 'disabled/on-empty-db/swapdb；swapdb 省加载时间但内存可能翻倍。' },
        { q: '和 WAIT 什么关系？', a: 'diskless 管全量同步传输，WAIT 管写命令 ACK；两件事。' },
      ],
    },
    {
      q: 'Redis 的 keyspace notifications 怎么用？有什么坑？',
      tag: '高频',
      a: 'notify-keyspace-events 开启（K/E + 类型），订阅 __keyspace@0__:key 或 __keyevent@0__:event；可收 expired/evicted/del 等事件。坑：Pub/Sub 不持久，断线丢事件；过期事件在惰性/定期删除时触发，不保证准时。',
      follow: [
        { q: '过期事件为什么不准时？', a: 'Redis 惰性删除 + 定期抽样，key 到期不一定立刻触发。' },
        { q: '怎么可靠消费？', a: '用 Stream/MQ 落事件，或业务侧扫表补偿；别只靠 Pub/Sub。' },
        { q: '集群里注意？', a: '事件只在 key 所在节点发布，订阅要连对应节点或用 sharded pubsub。' },
      ],
    },
    {
      q: 'Redis Functions 和 Lua 脚本怎么选？',
      tag: '进阶',
      a: 'Lua 是 EVAL/EVALSHA，脚本随调用传/缓存；Redis 7 Functions 用 FUNCTION LOAD 注册库，命名函数、可持久化/复制，客户端只调 FCALL。逻辑复用/多脚本用 Functions，临时脚本用 Lua。',
      follow: [
        { q: 'Functions 持久化吗？', a: '函数库存在 RDB/AOF，重启/主从同步保留。' },
        { q: '和 Lua 的限制一样吗？', a: '同样单线程执行，不能长阻塞；集群要求 key 同槽。' },
        { q: '什么时候仍用 Lua？', a: '一次性/简单脚本、兼容老版本。' },
      ],
    },
    {
      q: 'BLPOP/BRPOP 和 Stream 的阻塞读怎么工作？',
      tag: '高频',
      a: 'BLPOP key timeout 在列表为空时阻塞当前连接，有数据/超时返回；不占 CPU、不阻塞其他客户端。Stream 用 XREAD BLOCK 等新消息。阻塞只影响该连接，但会占用一个客户端连接/线程资源。',
      follow: [
        { q: '阻塞命令会阻塞 Redis 吗？', a: '不会阻塞事件循环，只挂起当前客户端；但连接一直占用。' },
        { q: '超时设置注意？', a: 'timeout=0 永久阻塞，客户端要能取消/重连；集群中 key 必须同槽。' },
        { q: '和 Pub/Sub 区别？', a: 'BLPOP 是拉模式、有数据才返回；Pub/Sub 是推送、断线丢。' },
      ],
    },
  ],
  code: {
    label: '分布式锁：加锁、解锁、续期',
    src: `// 加锁：NX 保证互斥，PX 防死锁，value 用唯一 ID 标识持有者
SET lock:order:1001 "uuid-7f3a" NX PX 30000

// 解锁：Lua 保证「比对 + 删除」原子
if redis.call("get", KEYS[1]) == ARGV[1] then
    return redis.call("del", KEYS[1])
else
    return 0
end

// Redisson 看门狗：默认 30s TTL，每 10s 续期一次
RLock lock = redisson.getLock("order:1001");
lock.lock();                 // 阻塞获取，自动续期
try { ... } finally { lock.unlock(); }

// 缓存一致性：先更新 DB，再删缓存（Cache-Aside）
UPDATE t_order SET status = 2 WHERE id = 1001;
DEL order:1001;
// 极端并发下仍可能短暂不一致，用延迟双删或 binlog 订阅兜底`,
  },
  moreCode: [
    {
      label: 'AOF 排查与调优命令（Redis 7）',
      src: `# 1. 看重写状态、fork/COW、buffer
INFO persistence
# aof_rewrite_in_progress / aof_last_bgrewrite_status
# aof_last_cow_size / aof_current_size / aof_base_size
INFO stats | grep latest_fork_usec

# 2. 手动触发（低峰；避免与 RDB/全量同步叠加）
BGREWRITEAOF

# 3. 校验 AOF（先备份，再考虑 --fix）
redis-check-aof appendonly.aof

# 4. 常用缓解参数（按风险取舍）
CONFIG SET no-appendfsync-on-rewrite yes    # 可能丢最多 30s
CONFIG SET aof-rewrite-incremental-fsync yes
CONFIG SET auto-aof-rewrite-percentage 100
CONFIG SET auto-aof-rewrite-min-size 64mb`,
    },
  ],
  traps: [
    '说「Redis 是单线程」——6.0 起网络 IO 是多线程，命令执行仍是单线程。',
    '用 keys * 做线上查询——O(n) 阻塞主线程，应使用 scan。',
    '认为「先删缓存再更新 DB」更好——并发下更容易出现脏数据，主流是「先更新 DB 再删缓存」。',
  ],
  links: [
    { t: 'Redis · Persistence', y: '7.x', url: 'https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/' },
    { t: 'Redis · Cluster Specification', y: '7.x', url: 'https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/' },
    { t: 'Redis · Eviction', y: '7.x', url: 'https://redis.io/docs/latest/develop/reference/eviction/' },
  ],
  quiz: [
    {
      q: '缓存击穿指的是？',
      options: ['查询不存在的数据', '热点 key 过期瞬间大量请求打到 DB', '大量 key 同时失效', 'Redis 宕机'],
      answer: 1,
      why: '穿透是查不存在的数据，击穿是单个热点 key 失效，雪崩是大量 key 同时失效。',
    },
    {
      q: 'Redis Cluster 的槽位数量是？',
      options: ['1024', '4096', '16384', '65536'],
      answer: 2,
      why: '16384 个槽，CRC16(key) % 16384；位图 2KB，心跳开销可控。',
    },
    {
      q: 'AOF 的 appendfsync 设为 everysec 时，最多丢多少数据？',
      options: ['不丢', '约 1 秒', '约 1 分钟', '全部'],
      answer: 1,
      why: '每秒 fsync 一次，宕机最多丢最近 1 秒的写入；always 不丢但性能差，no 由 OS 决定。',
    },
    {
      q: 'AOF 重写为什么用 fork 子进程？',
      options: ['为了并发写命令', '为了不阻塞主线程遍历数据集', '为了压缩 RDB', '为了避免 AOF 文件'],
      answer: 1,
      why: '重写是 O(数据集) 的遍历，放主线程会阻塞事件循环；fork 用 COW 拿快照，子进程后台写。',
    },
    {
      q: '重写期间主线程的新写命令写到哪里？',
      options: ['只写新 AOF', '只写 rewrite_buf', '旧 AOF + rewrite_buf', '直接丢弃'],
      answer: 2,
      why: '旧 AOF 继续追加（权威文件），同时记 rewrite_buf，子进程完成后补进新 AOF。',
    },
    {
      q: 'Redis 7 多段 AOF 的核心组成是？',
      options: ['单个 appendonly.aof', 'manifest + base + incr', 'RDB + binlog', 'AOF + WAL'],
      answer: 1,
      why: 'manifest 记录 base/incr 文件集合，重写只生成新 base，增量独立文件，manifest 原子切换。',
    },
  ],
};
