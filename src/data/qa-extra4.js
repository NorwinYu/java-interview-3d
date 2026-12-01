/** 外部题库核对后补的点：Java 基础/JVM/锁/高可用/Redis/AI 工程 */
export const QA_EXTRA4 = {
  'java-basic': [
    {
      q: '自动装箱和拆箱是怎么实现的？有什么坑？',
      tag: '必考',
      a: '装箱是 Integer.valueOf，拆箱是 intValue。Integer 缓存 -128~127，这个区间内 == 为 true，超出就是不同对象；null 拆箱会 NPE；== 比较引用、equals 比较值。',
      follow: [
        { q: '为什么缓存 127 而不是更大？', a: '常用小整数，缓存换性能；上限可用 -XX:AutoBoxCacheMax 调。' },
        { q: '什么时候会隐式拆箱？', a: '参与运算、比较、赋值给基本类型时；三目运算符混用也会。' },
      ],
    },
    {
      q: 'Checked 和 Unchecked 异常怎么选？',
      tag: '高频',
      a: 'Checked 继承 Exception，编译期强制处理（IOException）；Unchecked 继承 RuntimeException，编译期不强制。业务异常用 Unchecked + 全局异常处理，资源类用 Checked 或 try-with-resources。',
      follow: [
        { q: '为什么 Spring 事务默认只回滚 RuntimeException 和 Error？', a: '受检异常被视为业务可恢复，需要 rollbackFor 显式配置。' },
        { q: '异常性能？', a: '构造时填充栈较贵，别用异常做流程控制。' },
      ],
    },
  ],
  'jvm-adv': [
    {
      q: 'AOT 编译是什么？和 JIT 怎么选？',
      tag: '进阶',
      a: 'AOT 在运行前编译成机器码（GraalVM Native Image），启动快、内存小；OpenJDK 自身走 AOT 缓存（JDK 24 的 JEP 483）：缓存类加载链接结果，JDK 25 再加方法 profile，峰值仍靠 JIT；但构建慢、反射/动态代理需配置、峰值性能可能不如 JIT。适合 Serverless、CLI、短生命周期服务。',
      follow: [
        { q: 'JIT 的优势？', a: '运行时按热点优化，峰值性能更高，支持动态类加载。' },
        { q: 'Native Image 的坑？', a: '反射/资源/JNI 要注册，构建产物与 JVM 行为有差异。' },
      ],
    },
    {
      q: '两个类的全限定名相同，就一定是同一个类吗？',
      tag: '进阶',
      a: '不一定。JVM 判定「同一个类」要类加载器 + 全限定名都相同；不同加载器加载同名类互不兼容，强转会 ClassCastException。Tomcat 就是靠独立 WebappClassLoader 做应用隔离。',
      follow: [
        { q: '怎么验证？', a: 'getClass().getClassLoader() 不同，或 instanceof 失败。' },
        { q: '什么时候会踩？', a: '热部署、插件化、多版本依赖共存。' },
      ],
    },
  ],
  'jvm-memory': [
    {
      q: '大对象和长期存活对象怎么进入老年代？',
      tag: '必考',
      a: '大对象超过 PretenureSizeThreshold 直接进老年代（避免 Eden/Survivor 复制；该参数默认 0 即不生效，且只对 Serial/ParNew 有效，G1 是超过半个 Region 就进 Humongous 区）；长期存活对象每熬过一次 Minor GC 年龄 +1，达到 MaxTenuringThreshold（默认 15，也是上限，因为对象头里年龄只有 4 bit）晋升；还有动态年龄判定（Survivor 中年龄从 1 累加到 n 的对象总和超过 Survivor 的一半时，年龄 ≥ n 的直接晋升）。',
      follow: [
        { q: '为什么要动态年龄判定？', a: '避免 Survivor 装不下导致频繁复制，提前晋升。' },
        { q: '大对象有什么危害？', a: '占用连续空间、触发 Full GC，尽量复用或拆分。' },
      ],
    },
  ],
  lock: [
    {
      q: 'ReentrantReadWriteLock 怎么用？',
      tag: '必考',
      a: '读锁共享、写锁独占，读写互斥、读读不互斥；底层共用一个 AQS 的 int state，高 16 位记读锁持有数、低 16 位记写锁重入数；支持写锁降级为读锁（先写后读），不支持读锁升级为写锁（会死锁）。适合读多写少。',
      follow: [
        { q: '为什么读锁不能升级？', a: '多个读锁同时持有，升级要等别人释放，互相等待死锁。' },
        { q: '和 StampedLock 比？', a: 'StampedLock 乐观读性能更好，但不支持重入与条件变量。' },
      ],
    },
    {
      q: 'tryLock(timeout) 有什么用？',
      tag: '高频',
      a: '在超时时间内尝试拿锁，拿不到返回 false 而不是一直阻塞；能避免死锁（按顺序拿不到就放弃）、保护接口超时、配合重试/降级。lock() 则会一直等。',
      follow: [
        { q: '什么时候必须用？', a: '多把锁、跨服务调用、有 SLA 的接口；拿不到锁要有兜底。' },
        { q: '和 lockInterruptibly 区别？', a: 'tryLock(timeout) 超时返回 false，等待期间同样响应中断；lockInterruptibly 没有超时，一直等到拿到锁或被中断抛 InterruptedException。只有无参 tryLock() 不等待、不响应中断。' },
      ],
    },

  ],

  'mysql-kernel': [
    {
      q: '自增锁是什么？innodb_autoinc_lock_mode 怎么选？',
      tag: '高频',
      a: '自增锁保证自增 ID 分配不冲突。模式 0 是表级锁（ID 连续、并发差），1 是批量插入预留（5.7 及之前默认），2 是交错分配（8.0 起默认，并发最好但 ID 不连续）。主从复制用 row 格式才安全。',
      follow: [
        { q: '为什么 2 模式 ID 不连续？', a: '多个事务交错取号，语句级分配而非事务级。' },
        { q: '自增 ID 用完了怎么办？', a: '改 bigint 或重新设计主键，别依赖单调递增。' },
      ],
    },
  ],
  ha: [
    {
      q: 'RTO 和 RPO 分别约束什么？',
      tag: '必考',
      a: 'RTO 是恢复时间目标（多久能恢复服务），RPO 是恢复点目标（允许丢多少数据）。同城双活 RPO 接近 0、RTO 分钟级；异地灾备 RPO 分钟级、RTO 小时级。',
      follow: [
        { q: '怎么定？', a: '按业务损失定，金融低 RPO/RTO，内部系统可放宽。' },
        { q: '怎么验证？', a: '定期演练切换，测实际 RTO 与数据差。' },
      ],
    },
    {
      q: '冗余和高可用的关系？',
      tag: '高频',
      a: '冗余是手段（多副本、多实例、多机房），高可用是目标（故障时仍能服务）。只有冗余不够，还要故障检测、自动切换、容量预留，否则副本也会一起挂。',
      follow: [
        { q: '冗余的代价？', a: '成本翻倍、一致性复杂、运维负担。' },
        { q: '什么是单点？', a: '任一组件挂掉就整体不可用，比如单台 DB、单条链路。' },
      ],
    },
  ],
  ops: [
    {
      q: 'Retry Budget 是什么？为什么需要？',
      tag: '进阶',
      a: '重试预算：限制重试流量占总请求的比例（如 10%），超过就不再重试。避免下游故障时重试放大流量形成风暴；配合指数退避 + 抖动。',
      follow: [
        { q: '重试放大的危害？', a: '故障时流量翻倍，把下游彻底打挂。' },
        { q: '哪些请求不该重试？', a: '非幂等写、已经超时的请求、熔断打开时。' },
      ],
    },
  ],
  redis: [
    {
      q: 'HyperLogLog 怎么统计 UV？误差多大？',
      tag: '高频',
      a: 'HLL 用概率寄存器估计基数，标准误差约 0.81%，固定约 12KB；PFADD 添加、PFCOUNT 估算，适合 UV/去重计数，不能取具体元素。',
      follow: [
        { q: '和 Set 比？', a: 'Set 精确但内存随元素增长；HLL 固定内存、可接受误差。' },
        { q: '能合并吗？', a: '可以 PFMERGE 合并多个 HLL。' },
      ],
    },
  ],
  'ai-eng': [
    {
      q: 'AI 编程里的 Auto Memory、SKILL.md、Harness 是什么？',
      tag: '进阶',
      a: 'Auto Memory 让模型自动沉淀长期记忆（写入/检索/遗忘）；SKILL.md 用文件描述可复用技能与流程；Harness 是围绕模型的执行框架（工具、上下文、评测）。三者都是「让 AI 编程可复用、可验证」。',
      follow: [
        { q: '记忆要处理什么？', a: '冲突、过期、隐私与遗忘策略。' },
        { q: 'Harness 的核心？', a: '工具调用、上下文管理、结果评测与回归。' },
      ],
    },
  ],
};
