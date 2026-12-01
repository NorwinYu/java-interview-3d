export const QA_EXTRA37 = {
  patterns: [
    { q: 'SOLID 五个原则分别是什么？', tag: '必考', a: 'S 单一职责（一个类一个变化原因）、O 开闭（扩展开放修改关闭）、L 里氏替换（子类能替换父类）、I 接口隔离（小接口不强迫实现）、D 依赖倒置（依赖抽象）。', follow: [{ q: '哪个最常用？', a: 'O/D，策略+工厂+IoC 都是它们。' }, { q: 'L 违反的例子？', a: '子类抛异常/改变语义。' }] },
    { q: '开闭原则怎么落地？', tag: '高频', a: '用抽象+多态扩展：新增策略实现而不改 if-else；配合工厂/注册表。Spring 的 BeanFactory、策略 Map 都是。', follow: [{ q: '能完全做到吗？', a: '不能，找稳定扩展点。' }, { q: '过度设计？', a: '需求没来时别抽象。' }] },
  ],
  'jvm-memory': [
    { q: 'JVM 运行时数据区有哪些？哪些线程私有？', tag: '必考', a: '线程私有：程序计数器、虚拟机栈、本地方法栈；线程共享：堆、方法区（元空间）、运行时常量池；另外直接内存属于本地内存。字符串常量池在堆里。', follow: [{ q: '哪个不会 OOM？', a: '程序计数器。' }, { q: '栈里放什么？', a: '栈帧：局部变量表/操作数栈/动态链接。' }] },
    { q: '运行时常量池和字符串常量池的区别？', tag: '高频', a: '运行时常量池在方法区，存 class 文件的字面量与符号引用；字符串常量池在堆，存字符串字面量，intern() 会复用。', follow: [{ q: 'intern 干什么？', a: '把字符串放进常量池并返回引用。' }, { q: 'JDK7 变化？', a: '字符串常量池从方法区移到堆。' }] },
  ],
  mvcc: [
    { q: 'MySQL 有哪些锁？', tag: '必考', a: '按粒度：全局锁、表锁、MDL 元数据锁、行锁；行锁分记录锁、间隙锁、临键锁、插入意向锁；按模式分共享锁（S）与排他锁（X）、意向锁 IS/IX。', follow: [{ q: 'MDL 什么时候加？', a: 'DDL/DML 访问表时，防结构变更冲突。' }, { q: '全局锁用在哪？', a: '全库备份。' }] },
    { q: '共享锁和排他锁、意向锁是什么？', tag: '必考', a: 'S 锁可并发读，X 锁互斥；意向锁是表级标记（IS/IX），表示表里有行锁，让表锁快速判断而不用逐行检查。', follow: [{ q: 'S 和 X 兼容？', a: 'S-S 兼容，其余互斥。' }, { q: '意向锁会阻塞吗？', a: 'IS/IX 之间兼容。' }] },
  ],
  redis: [
    { q: 'Redis 各数据结构的底层编码？', tag: '高频', a: 'String：int/embstr/raw；List：quicklist（listpack 节点）；Hash：listpack/hashtable；Set：intset/listpack/hashtable（7.2 起小集合也用 listpack）；ZSet：listpack/skiplist+dict；超阈值会转换。', follow: [{ q: '为什么要紧凑编码？', a: '省内存、缓存友好。' }, { q: '怎么查看？', a: 'OBJECT ENCODING key。' }] },
    { q: 'Bitmap、HyperLogLog、GEO、Stream 分别用在哪？', tag: '高频', a: 'Bitmap 位统计（签到/活跃）、HLL 基数估计（UV）、GEO 地理位置（附近的人）、Stream 消息队列（消费组）。', follow: [{ q: 'HLL 误差？', a: '约 0.81%。' }, { q: 'Stream 和 MQ 比？', a: '轻量，功能弱。' }] },
  ],
};
