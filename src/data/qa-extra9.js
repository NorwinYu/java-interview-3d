/** 第五批：Spring 概念、MySQL 锁与日志、GC、Linux、类加载 */
export const QA_EXTRA9 = {
  'spring-ioc': [
    {
      q: 'Spring Bean 默认是单例吗？有哪些作用域？',
      tag: '必考',
      a: '默认 singleton，容器内一个实例；还有 prototype（每次新建）、request/session/application/websocket（Web）。单例要注意线程安全，别放可变状态。',
      follow: [
        { q: '单例 Bean 线程安全吗？', a: '不安全，Spring 不处理并发，状态要自己保证。' },
        { q: 'prototype 谁销毁？', a: '容器不管理，调用方负责。' },
      ],
    },
    {
      q: '谈一下你对 Spring IoC 和 AOP 的理解？',
      tag: '必考',
      a: 'IoC 把对象创建与依赖交给容器，降低耦合、便于替换与测试；AOP 把日志/事务/权限等横切逻辑抽成切面，用动态代理织入，业务代码只留核心逻辑。',
      follow: [
        { q: 'IoC 怎么实现？', a: 'BeanFactory + 反射 + BeanDefinition。' },
        { q: 'AOP 怎么实现？', a: 'JDK/CGLIB 代理 + Advisor/Pointcut。' },
      ],
    },
  ],
  'mysql-index': [
    {
      q: '两条 update 更新不同主键范围，会互相阻塞吗？',
      tag: '高频',
      a: '看是否走索引与隔离级别：走主键且范围不重叠通常不阻塞；范围有交集、或走不到索引导致全表扫描/间隙锁时可能阻塞。RR 下间隙锁会锁住区间。',
      follow: [
        { q: '怎么确认？', a: 'information_schema.innodb_trx / data_locks 看等待关系。' },
        { q: '怎么避免？', a: '走索引、缩小范围、降 RC。' },
      ],
    },
  ],
  'mysql-kernel': [
    {
      q: '为什么需要 binlog？和 redo log 有什么区别？',
      tag: '必考',
      a: 'binlog 是 Server 层逻辑日志，记录变更用于主从复制与恢复；redo 是 InnoDB 物理日志，保证崩溃恢复。两者分工不同，两阶段提交保证一致。',
      follow: [
        { q: '只用一个行吗？', a: '不行：redo 环形、不跨引擎；binlog 用于复制与归档。' },
        { q: 'binlog 格式？', a: 'ROW / STATEMENT / MIXED，主从建议 ROW。' },
      ],
    },
    {
      q: 'COMPACT 行格式长什么样？',
      tag: '高频',
      a: '变长字段长度列表 + NULL 值列表 + 记录头（5B）+ 隐藏列（row_id/trx_id/roll_ptr）+ 列数据；变长字段长度按逆序存，NULL 用位图。',
      follow: [
        { q: '为什么逆序存长度？', a: '读记录时从后往前解析，先拿到长度。' },
        { q: 'NULL 列表几位？', a: '每个可空列 1 bit。' },
      ],
    },
  ],
  mvcc: [
    {
      q: 'MyISAM 和 InnoDB 怎么选？',
      tag: '高频',
      a: 'InnoDB 支持事务、行锁、MVCC、外键、崩溃恢复，是默认；MyISAM 表锁、无事务、count(*) 快，只适合只读/统计，现在基本不用。',
      follow: [
        { q: '为什么 MyISAM count 快？', a: '表里存了行数，直接返回。' },
        { q: 'MyISAM 的缺点？', a: '表锁、崩溃后可能损坏、无事务。' },
      ],
    },
    {
      q: 'InnoDB 有哪几类行锁？',
      tag: '必考',
      a: '记录锁（Record）、间隙锁（Gap）、Next-Key（记录+间隙）、插入意向锁；表级还有意向锁 IS/IX 与 MDL。',
      follow: [
        { q: '什么时候用哪种？', a: '唯一索引等值→记录锁；范围→Next-Key。' },
        { q: '间隙锁互斥吗？', a: '间隙锁之间兼容，但与插入意向锁冲突。' },
      ],
    },
  ],
  gc: [
    {
      q: 'ZGC 怎么做到低停顿？',
      tag: '高频',
      a: '着色指针 + 读屏障 + 并发标记/转移/重定位，大部分工作与应用线程并发；STW 只有初始标记、再标记等极短阶段，停顿与堆大小基本无关。读屏障在每次从堆读出引用时检查指针颜色位，不对就走慢路径（标记或转发到新地址）并原地修正字段（自愈）；JDK 16 起线程栈也并发处理（JEP 376）。',
      follow: [
        { q: '代价是什么？', a: '吞吐略降（读屏障，分代后还有写屏障）、内存占用更高（不支持压缩指针、并发回收要预留堆余量）；多重映射是旧的非分代实现细节，JDK 21 的分代 ZGC 已不再使用。' },
        { q: '适合什么场景？', a: '大堆、低延迟、对停顿敏感的服务。' },
      ],
    },
  ],
  linux: [
    {
      q: '怎么看 CPU 占用？CPU 是怎么执行程序的？',
      tag: '高频',
      a: 'top/htop 看整体与进程，mpstat -P ALL 看每核，pidstat 看进程；CPU 取指-译码-执行-写回，靠时钟中断分时调度。',
      follow: [
        { q: 'load 高但 CPU 低？', a: '多在 IO 等待或锁竞争。' },
        { q: '怎么看单线程？', a: 'top -Hp PID 或 ps -L。' },
      ],
    },
  ],
  'jvm-adv': [
    {
      q: '一个类从加载到卸载经历哪些阶段？',
      tag: '高频',
      a: '加载 → 验证 → 准备 → 解析 → 初始化 → 使用 → 卸载；卸载要类加载器可回收、无实例、无 Class 引用。',
      follow: [
        { q: '什么时候会卸载？', a: '自定义加载器（如 Tomcat）满足条件时。' },
        { q: '能手动卸载吗？', a: '不能，只能等 GC。' },
      ],
    },
  ],
};
