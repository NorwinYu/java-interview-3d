/** 00 入口 · 八股全景 */
export const overview = {
  id: 'map',
  track: '0',
  num: '00',
  title: '八股全景',
  kicker: '65 章 · 12 条轨道 · 3 档频率',
  sub: '先建立坐标系，再决定往哪儿砸时间',
  scene: 'overview',
  status: 'ready',
  freq: '必考',
  intuition:
    '八股不是知识清单，而是面试官在 45 分钟里做的<em>抽样验证</em>：他挑几个点，看你能不能把「是什么 → 为什么这么设计 → 线上出问题怎么查」讲成一条线。所以复习的重点不是「背过」，而是每个高频点都有<strong>一条能自洽的叙事</strong>。',
  numbers: [
    { v: '55', l: '章' },
    { v: '12', l: '条轨道' },
    { v: '3', l: '档频率' },
    { v: '45min', l: '一场面试' },
  ],
  mechanism: [
    '一场 45 分钟上下的资深后端面试，大致是：5 分钟自我介绍与项目、15 分钟项目深挖、15 分钟基础八股、7 分钟场景设计、3 分钟反问。八股不是独立环节，它常常<em>挂在你项目里提到的技术点上</em>被顺手问出来。',
    '<strong>必考档</strong>（几乎每场都问）：HashMap、线程池、JVM 内存与 GC、MySQL 索引与事务、Redis 缓存、Spring 循环依赖与事务失效。这六个点答不利落，基本会被判「基础不牢」。',
    '<strong>高频档</strong>（大概率问）：AQS、锁升级、MQ 可靠性、分布式事务、TCP/IO 模型、幂等设计。资深岗会追问到源码和线上故障。',
    '<strong>进阶档</strong>（加分项）：ZGC、虚拟线程、Seata 模式选型、epoll 边缘触发、缓存一致性方案取舍。答不上不扣分，答得好能拉开差距。',
    '回答结构建议统一成三段：<em>一句话结论 → 机制/源码依据 → 线上场景或坑</em>。面试官要的是「你能把系统讲清楚」，不是名词解释。',
  ],
  qa: [
    {
      q: '简单介绍一下你熟悉的 Java 技术栈？',
      tag: '开场',
      a: '不要说「我都会」。给一条主线：JDK 版本与并发（线程池、AQS、JMM）→ JVM 调优与排查（GC 日志、MAT、arthas）→ 存储（MySQL 索引与事务、Redis 缓存与集群）→ 框架（Spring 生命周期、事务、Boot 自动配置）→ 中间件（Kafka/RocketMQ 的可靠性与幂等）。每个词后面都准备一个你亲手处理过的例子。',
      follow: [
        { q: '你最近一次调优是什么场景？', a: '按「现象 → 定位手段 → 根因 → 改动 → 结果」讲。比如：接口 P99 从 800ms 涨到 3s，jstat 看到 Full GC 每分钟 3 次，dump 后发现本地缓存无界 Map，换成 Caffeine + maximumSize 后恢复。' },
        { q: '这些技术里你最熟哪个？', a: '选一个你真踩过坑的，主动展开 30 秒，把话题引到你准备好的深水区。' },
      ],
    },
    {
      q: '八股背得很熟，但一追问就露馅，问题在哪？',
      tag: '方法',
      a: '因为背的是「结论」，缺的是「约束」。每个机制都是为了解决某个约束：HashMap 树化是为了防哈希碰撞攻击；三级缓存是为了 AOP 代理的生成时机；MVCC 是为了读写不互斥。把每个结论还原成「它在权衡什么」，追问就变成了同一条线上的延伸。',
      follow: [
        { q: '怎么练这个？', a: '每章先看 3D 场景建立空间直觉，再合上页面用 30 秒口述，最后对照「三层追问」自问自答。说不下去的地方就是你真正的缺口。' },
      ],
    },
  ],
  code: null,
  traps: [
    '只背结论不背前提：比如「HashMap 线程不安全」要能说出具体的不安全场景（并发 put 丢数据、扩容覆盖）。',
    '把版本混着说：JDK 7 与 8 的 HashMap/ConcurrentHashMap 实现差异很大，面试官会顺着版本追问。',
  ],
  links: [
    { t: 'OpenJDK 源码（GitHub 镜像）', y: 'JDK', url: 'https://github.com/openjdk/jdk' },
    { t: 'MySQL 8.0 Reference Manual · InnoDB', y: '8.0', url: 'https://dev.mysql.com/doc/refman/8.0/en/innodb-storage-engine.html' },
    { t: 'Redis Documentation', y: '7.x', url: 'https://redis.io/docs/latest/' },
  ],
  quiz: [
    {
      q: '资深岗面试里，「基础八股」最主要的作用是？',
      options: ['筛掉没背过的人', '验证你能否把机制讲成一条自洽的因果链，并落到线上场景', '考察记忆力', '填充面试时间'],
      answer: 1,
      why: '面试官真正在判断的是：你遇到没见过的 bug 时，能不能顺着机制推出排查路径。背结论的人在这一步会断。',
    },
    {
      q: '下面哪个不属于「必考档」？',
      options: ['HashMap 扩容', '线程池执行流程', 'ZGC 染色指针', 'MySQL 索引与回表'],
      answer: 2,
      why: 'ZGC 属于进阶加分项；前三个几乎每场必问。',
    },
  ],
};
