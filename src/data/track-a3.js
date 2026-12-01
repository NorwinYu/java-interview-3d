/** 轨道 A/B 扩展：JVM 进阶 / Java 新特性 / JUC 工具箱 */

export const A4 = {
  id: 'jvm-adv',
  track: 'A',
  num: 'A4',
  title: 'JVM 进阶',
  kicker: '字节码 · 类加载 · JIT',
  sub: '从 .class 到机器码，中间发生了什么',
  scene: 'bytecode',
  altScenes: [{ id: 'classload', label: '类加载' }, { id: 'tuning', label: 'JVM 调优' }, { id: 'bytecode', label: '字节码' }, { id: 'escape', label: '逃逸分析' }, { id: 'parentdelegate', label: '双亲委派' }, { id: 'tlab', label: 'TLAB' }, { id: 'io', label: 'IO 体系' }, { id: 'jvmparams', label: 'JVM 参数' }, { id: 'jvmtools', label: 'JVM 工具' }, { id: 'jfrmx', label: 'JFR/JMX' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'JVM 进阶题考的是<em>链路</em>：源码编译成字节码 → 类加载器加载验证 → 解释器执行 → 热点代码被 JIT 编译成机器码。每一段都有可问的细节：常量池、双亲委派、C1/C2、去优化、字节码增强。',
  numbers: [
    { v: 'CAFEBABE', l: 'class 文件魔数' },
    { v: 'C1 / C2', l: '客户端 / 服务端编译器' },
    { v: '10000', l: '非分层的 C2 阈值（分层默认 C1 200 / C2 5000）' },
    { v: '5', l: '级（0–4）：解释 / C1 三档 / C2' },
  ],
  mechanism: [
    'class 文件结构：魔数 0xCAFEBABE、版本号、常量池、访问标志、字段表、方法表、属性表；常量池是其他结构的「符号引用仓库」。',
    '类加载五步：加载 → 验证 → 准备（静态变量零值）→ 解析（符号引用转直接引用）→ 初始化（执行 clinit）。',
    '双亲委派：先交给父加载器，父加载不了才自己加载；保证核心类不被篡改。破坏场景：SPI（线程上下文类加载器）、Tomcat（WebApp 隔离）、OSGi。',
    '执行引擎：解释器逐条执行字节码；热点方法/循环被 JIT 编译。分层编译：解释 → C1（快启动）→ C2（激进优化），共 0–4 五级（1–3 是 C1，4 是 C2），常见路径 0 → 3 → 4；热点由调用计数器和回边计数器判定，循环热了走栈上替换（OSR）。',
    'JIT 优化：方法内联、逃逸分析（标量替换/锁消除；HotSpot 没有实现真正的栈上分配，是靠标量替换达到类似效果）、循环展开、公共子表达式消除；激进优化失败会「去优化」回退到解释执行。',
    '字节码增强：ASM / Javassist / ByteBuddy / Instrumentation；arthas、SkyWalking、Mock 框架都靠它。',
    '常用参数：<code>-XX:+PrintCompilation</code>、<code>-XX:CompileThreshold</code>、<code>-Xint</code>（只解释）、<code>-XX:-TieredCompilation</code>。',
  ],
  qa: [
    {
      q: '一个类从加载到初始化经历了什么？',
      tag: '必答',
      a: '加载（读字节码、生成 Class 对象）→ 验证（文件格式/元数据/字节码/符号引用）→ 准备（静态变量分配零值，final 常量直接赋初值）→ 解析（符号引用转直接引用，可延迟）→ 初始化（执行 <code>&lt;clinit&gt;</code>，静态变量赋值 + 静态块）。',
      follow: [
        { q: '什么时候触发初始化？', a: 'new、访问静态字段/方法、反射、子类初始化先初始化父类、main 类、MethodHandle 解析。' },
        { q: '准备阶段 final 常量会赋值吗？', a: 'static final 基本类型/字符串常量在准备阶段就赋初值（ConstantValue 属性），其他静态变量先零值。' },
      ],
    },
    {
      q: '双亲委派怎么被打破？',
      tag: '高频',
      a: '三种典型：① SPI——JDBC 的接口与 DriverManager 由上层加载器加载（JDK 8 是 Bootstrap，JDK 9+ 是 Platform ClassLoader）、但实现类在应用 classpath，用线程上下文类加载器「反向委派」；② Tomcat——每个 WebApp 一个 WebappClassLoader，JDK 核心类仍先交给 JDK 自带的加载器（防止被覆盖），其余类先在 WEB-INF/classes、WEB-INF/lib 里自己加载，找不到再委派父加载器，实现应用隔离；③ OSGi——网状委派。',
      follow: [
        { q: '为什么需要双亲委派？', a: '保证 java.lang.* 等核心类只由 Bootstrap 加载，避免被同名类替换；同时避免重复加载。' },
        { q: '怎么自定义类加载器？', a: '继承 ClassLoader 重写 findClass，读字节码后 defineClass；热部署、加密类都这么做。' },
      ],
    },
    {
      q: 'JIT 有哪些优化？',
      tag: '高频',
      a: '方法内联（最重要）、逃逸分析（标量替换/锁消除，HotSpot 用标量替换代替真正的栈上分配）、循环展开、公共子表达式消除、死代码消除、分支预测。C2 会做更激进的优化，失败时去优化回退。',
      follow: [
        { q: '为什么反射慢？', a: '早期是动态查找 + 无法内联；JDK 18 起方法句柄与反射都做了优化，差距缩小，但热路径仍建议缓存 Method。' },
        { q: '怎么确认方法被 JIT 编译？', a: '<code>-XX:+PrintCompilation</code> 看编译日志；<code>-XX:+UnlockDiagnosticVMOptions -XX:+PrintInlining</code> 看内联。' },
      ],
    },
    {
      q: '双亲委派到底是什么？loadClass 的完整流程讲一下。',
      tag: '必答',
      a: '「双亲」是误译，实际是父委派：每个 ClassLoader 持有 parent 引用。loadClass 先 findLoadedClass 查缓存，未命中就调 parent.loadClass 一路向上；父加载失败返回 null，再回退调自己的 findClass 找 .class，最后 defineClass 生成 Class 对象。',
      follow: [
        { q: '为什么核心类不会被替换？', a: 'Bootstrap 先加载 java.lang.*，自定义加载器即便写了同名类也轮不到它；JVM 以「加载器 + 全限定名」确定类身份。' },
        { q: 'parent 为 null 是什么意思？', a: '表示 Bootstrap（C++ 实现，Java 里没有对象）；JDK 9 后平台类由 PlatformClassLoader 加载，原来的 Ext 改名。' },
        { q: '重写 loadClass 和 findClass 有什么区别？', a: 'findClass 只改「去哪找」，仍保留父委派；重写 loadClass 才能改委派顺序（Tomcat 先本地后父）。' },
      ],
    },
    {
      q: '逃逸分析的三种状态是什么？哪些情况会失效？怎么验证？',
      tag: '必答',
      a: 'NoEscape 只在方法内；ArgEscape 作为参数/返回值逃出方法但没逃出线程；GlobalEscape 进了静态字段/其他线程/JNI。失效：identityHashCode、wait/notify、反射/JNI、存进已逃逸对象、传给未内联方法、大对象。验证：JMH -prof gc、JFR、PrintEliminateAllocations。',
      follow: [
        { q: 'NoEscape 一定能标量替换吗？', a: '不一定，还要没有身份敏感操作（identityHashCode、wait、锁）、对象不太大、字段可拆；否则仍然堆分配。' },
        { q: 'ArgEscape 和 GlobalEscape 差在哪？', a: 'ArgEscape 只逃出方法（参数/返回值），还可能被内联继续分析；GlobalEscape 逃到静态字段、其他线程、JNI，直接只能堆分配。' },
        { q: '怎么用 JMH 验证？', a: '加 -prof gc 看 gc.alloc.rate.norm，对比 -XX:-DoEscapeAnalysis 的每操作分配字节；JFR 看 ObjectAllocationInNewTLAB 事件。' },
      ],
    },
  ],
  code: {
    label: '一段字节码与它的执行路径',
    src: `public int add(int a, int b) { return a + b; }

// javap -c 输出
//   0: iload_1        // 压入 a
//   1: iload_2        // 压入 b
//   2: iadd           // 相加
//   3: ireturn        // 返回

// 执行引擎路径
// 解释器：逐条执行，启动快
// C1：方法调用计数 > 阈值，快速编译，带 profiling
// C2：更热后，基于 profiling 做激进优化（内联/逃逸分析）
// 去优化：假设失效（如类型变化）→ 回退解释执行

// 查看编译
// java -XX:+PrintCompilation -XX:+UnlockDiagnosticVMOptions -XX:+PrintInlining Main`,
  },
  traps: [
    '把「加载」和「初始化」混为一谈，忽略验证/准备/解析。',
    '说「双亲委派必须遵守」，答不出 SPI 和 Tomcat 的破坏场景。',
    '认为 JIT 一定更快，忽略去优化和编译开销。',
  ],
  links: [
    { t: 'JVM Spec · Chapter 5 Loading, Linking, and Initializing', y: 'SE 21', url: 'https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-5.html' },
    { t: 'JEP 317 · Experimental Java-Based JIT Compiler', y: '2018', url: 'https://openjdk.org/jeps/317' },
  ],
  quiz: [
    {
      q: 'class 文件的魔数是？',
      options: ['0xCAFEBABE', '0xDEADBEEF', '0xFEEDFACE', '0x12345678'],
      answer: 0,
      why: '每个 class 文件都以 CAFEBABE 开头，JVM 用它快速判断是不是合法字节码。',
    },
    {
      q: '静态变量的零值赋值发生在哪一步？',
      options: ['加载', '验证', '准备', '初始化'],
      answer: 2,
      why: '准备阶段为静态变量分配内存并赋零值；初始化阶段才执行显式赋值和静态块。',
    },
    {
      q: 'JDBC 驱动加载打破双亲委派靠的是？',
      options: ['自定义 ClassLoader 继承 Bootstrap', '线程上下文类加载器', '反射', 'JNI'],
      answer: 1,
      why: 'DriverManager 由上层加载器加载（JDK 8 是 Bootstrap，JDK 9+ 的 java.sql 模块归 Platform ClassLoader），它看不到应用 classpath 里的驱动实现，只能借用线程上下文类加载器。',
    },
  ],
};

export const A5 = {
  id: 'java-new',
  track: 'A',
  num: 'A5',
  title: 'Java 新特性',
  kicker: 'Stream · Optional · record · 虚拟线程',
  sub: '面试问新特性，其实在问「你会不会用对」',
  scene: 'newfeat',
  altScenes: [{ id: 'lambda', label: 'Stream' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '新特性题很少考语法，考的是<em>适用边界</em>：Stream 适合声明式转换但不适合副作用和复杂控制流；Optional 是返回值类型不是字段；虚拟线程解决阻塞式并发的线程成本，不解决 CPU 密集。',
  numbers: [
    { v: '8', l: 'Lambda / Stream' },
    { v: '17', l: 'LTS：密封类 / record' },
    { v: '25', l: '当前 LTS（2025-09）' },
    { v: 'M:N', l: '虚拟线程调度比' },
  ],
  mechanism: [
    'Java 8：Lambda（函数式接口 + invokedynamic）、Stream（惰性求值 + 短路）、Optional、默认方法、新日期 API。',
    'Stream 三段式：source → intermediate（惰性，返回 Stream）→ terminal（触发执行）。并行流底层是 ForkJoin 公共池，IO 密集慎用。',
    'Optional 的正确用法：作为返回值表达「可能没有」，不要做字段/参数，不要用 <code>isPresent + get</code> 代替 if。',
    'Java 9-11：模块化（JPMS）、var（10）、HttpClient、单文件源码运行。',
    'Java 14-17：record（不可变数据载体）、密封类 sealed（限定子类）、模式匹配 instanceof、文本块。',
    'Java 21：虚拟线程（M:N 调度，阻塞时卸载载体线程）、record patterns、switch 模式匹配、Sequenced Collections。',
    '虚拟线程的坑：synchronized 内阻塞会 pin 住载体线程（JDK 21～23，JDK 24 起由 JEP 491 解决，只剩 native 帧等少数情况），CPU 密集无收益，ThreadLocal 要谨慎。',
  ],
  qa: [
    {
      q: 'Stream 的原理是什么？有什么坑？',
      tag: '必答',
      a: 'Stream 是惰性管道：中间操作只记录阶段，终止操作才把各阶段串成 Sink 链并触发遍历，元素逐个流过整条链（sorted 等有状态操作会先攒齐），所以才能短路；底层用 Spliterator 分段，并行流用 ForkJoin 拆分。坑：① 复用流会抛异常；② 在 stream 里改外部状态（副作用）线程不安全；③ 并行流默认用公共池，IO 阻塞会拖垮；④ 简单循环用 stream 反而更慢。',
      follow: [
        { q: '并行流什么时候用？', a: '数据量大、无共享状态、计算密集、可拆分；IO 密集或小数据量不要用。' },
        { q: 'Stream 能 debug 吗？', a: '用 <code>peek</code> 观察中间结果，但 peek 只为调试，不要在正式逻辑里依赖它。' },
      ],
    },
    {
      q: 'Optional 应该怎么用？',
      tag: '高频',
      a: '只作为方法返回值，表达「可能没有值」；用 <code>orElse / orElseGet / map / ifPresent</code> 链式处理。不要作为字段（不可序列化）、不要作为参数、不要 <code>optional.get()</code> 前不检查。',
      follow: [
        { q: 'orElse 和 orElseGet 的区别？', a: 'orElse 无论是否为空都会构造默认值；orElseGet 只在为空时调用 Supplier，有副作用/昂贵对象时用后者。' },
      ],
    },
    {
      q: '虚拟线程的原理和适用场景？',
      tag: '必答',
      a: '虚拟线程是 JVM 调度的轻量线程，大量虚拟线程由一个 FIFO 模式的 ForkJoinPool 调度到少量平台线程（载体，默认个数等于 CPU 核数）上运行。遇到阻塞 IO 时卸载（栈帧作为 continuation 存到堆上），不占载体线程，所以可以用「一请求一线程」的写法扛高并发。适合 IO 密集；CPU 密集没有收益。',
      follow: [
        { q: 'pinning 是什么？', a: '虚拟线程在 synchronized 块或 native 调用中阻塞时无法卸载，会占住载体线程；JDK 24（JEP 491）起 synchronized 不再 pin，native/JNI 帧里阻塞仍会 pin。' },
        { q: '虚拟线程能替代线程池吗？', a: '能替代「为每个请求开线程」的池；但下游连接池、限流仍需要，别无限创建。' },
      ],
    },
    {
      q: 'record 和密封类解决了什么问题？',
      tag: '高频',
      a: 'record 用一行声明不可变数据载体，自动生成构造器、getter、equals/hashCode/toString，适合 DTO/事件/值对象。sealed 限定谁能继承，让「类型集合」封闭，配合 switch 模式匹配可以做穷尽检查。',
      follow: [
        { q: 'record 能继承吗？', a: '不能继承类（隐式 final，且已隐式继承 java.lang.Record），但可以实现接口；字段隐式 final，但只是浅不可变，字段引用的 List 等可变对象仍能被修改，需要在紧凑构造器里做防御性拷贝。' },
      ],
    },
  ],
  code: {
    label: 'Java 17/21 的写法对比',
    src: `// record：不可变数据载体
public record OrderEvent(long orderId, String status, Instant at) {}

// sealed：封闭类型集合
public sealed interface Shape permits Circle, Square {}
public record Circle(double r) implements Shape {}
public record Square(double a) implements Shape {}

// 模式匹配 switch（Java 21）
double area = switch (shape) {
    case Circle c -> Math.PI * c.r() * c.r();
    case Square s -> s.a() * s.a();
};

// 虚拟线程（Java 21）
try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    IntStream.range(0, 10_000).forEach(i ->
        executor.submit(() -> {
            Thread.sleep(1000);       // 阻塞时自动卸载
            return i;
        }));
}`,
  },
  traps: [
    '把 Optional 当字段或参数用。',
    '并行流里做 IO 或修改共享变量。',
    '认为虚拟线程能提升 CPU 密集程序的性能。',
  ],
  links: [
    { t: 'JEP 444 · Virtual Threads', y: '2023', url: 'https://openjdk.org/jeps/444' },
    { t: 'JEP 395 · Records', y: '2021', url: 'https://openjdk.org/jeps/395' },
  ],
  quiz: [
    {
      q: 'Stream 的中间操作什么时候执行？',
      options: ['调用时立即', '终止操作时', 'GC 时', '编译时'],
      answer: 1,
      why: '中间操作只构建管道，遇到终止操作（collect/forEach 等）才真正遍历。',
    },
    {
      q: '虚拟线程最适合？',
      options: ['CPU 密集计算', 'IO 密集高并发', 'GC 调优', '字符串拼接'],
      answer: 1,
      why: '阻塞时卸载载体线程，用少量平台线程支撑大量并发任务。',
    },
    {
      q: 'orElseGet 相比 orElse 的优势是？',
      options: ['更短', '只在为空时才计算默认值', '线程安全', '支持 null'],
      answer: 1,
      why: 'orElse 的参数会立即求值，orElseGet 用 Supplier 延迟到需要时。',
    },
  ],
};

export const B4 = {
  id: 'juc',
  track: 'B',
  num: 'B4',
  title: 'JUC 工具箱',
  kicker: '原子类 · 锁 · 同步器 · CompletableFuture',
  sub: '并发题的分水岭：你会不会选对工具',
  scene: 'juc',
  altScenes: [{ id: 'juc', label: 'JUC 工具' }, { id: 'lockmap', label: '锁全景' }, { id: 'lockfree', label: 'CAS 与无锁' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'JUC 不是「知道有哪些类」，而是<em>按场景选工具</em>：计数用 CountDownLatch，循环栅栏用 CyclicBarrier，限流用 Semaphore，编排用 CompletableFuture，计数热点用 LongAdder。每个工具背后都是一个取舍。',
  numbers: [
    { v: '4', l: '同步器：Latch/Barrier/Semaphore/Phaser' },
    { v: '2', l: 'LongAdder 分段思想' },
    { v: 'ForkJoin', l: '工作窃取' },
    { v: 'M:N', l: '虚拟线程' },
  ],
  mechanism: [
    '原子类：AtomicInteger 用 CAS；高并发下 CAS 自旋会成为瓶颈，LongAdder 用 Cell 数组分散热点，求和时再汇总。',
    'ABA 问题：值改了又改回来，CAS 察觉不到；用 AtomicStampedReference 加版本号，或业务上避免。',
    '同步器：CountDownLatch 一次性（减到 0 就结束）、CyclicBarrier 可循环（等齐再走）、Semaphore 许可（限流）、Phaser 分阶段。',
    'CompletableFuture：thenApply（转换）、thenCompose（串行依赖）、thenCombine（并行合并）、exceptionally/handle（异常）、allOf/anyOf（聚合）。',
    '默认用 ForkJoinPool.commonPool（并行度默认只有 CPU 核数 - 1，且与 parallelStream 共用；并行度 ≤1 时改为每个任务新建线程），IO 任务要传自定义线程池，否则会拖垮公共池。',
    'ForkJoin：分治 + 工作窃取，每个线程双端队列，空闲线程从别人尾部偷任务。',
    '读写锁：ReentrantReadWriteLock 读共享写互斥；StampedLock 乐观读，适合读多写少。',
    '线程安全容器：ConcurrentHashMap、CopyOnWriteArrayList、ConcurrentLinkedQueue、BlockingQueue 家族。',
  ],
  qa: [
    {
      q: 'LongAdder 为什么比 AtomicLong 快？',
      tag: '必答',
      a: 'AtomicLong 所有线程 CAS 同一个 value，高并发下自旋严重；LongAdder 无竞争时直接 CAS base，竞争失败才把计数分散到 Cell[]（@Contended 防伪共享，按 2 的幂扩容到 CPU 核数为止），线程按哈希落到不同 Cell，最后 sum = base + 各 Cell 之和。代价是 sum 不是强一致快照。',
      follow: [
        { q: '什么时候用 AtomicLong？', a: '并发不高、需要强一致读、需要 compareAndSet 语义时。' },
        { q: 'LongAdder 的 sum 准确吗？', a: '最终一致；统计类场景够用，别用它做库存扣减。' },
      ],
    },
    {
      q: 'CountDownLatch 和 CyclicBarrier 的区别？',
      tag: '必答',
      a: 'Latch 是「一个或多个线程等 N 个事件完成」，计数到 0 就永久打开，不能重置；Barrier 是「N 个线程互相等，到齐后一起继续」，可以循环复用。底层 Latch 是 AQS 共享模式，Barrier 是 ReentrantLock + Condition，等待者被中断会让屏障 broken。',
      follow: [
        { q: 'CyclicBarrier 的屏障动作？', a: '构造时可传 Runnable，到齐后先执行它再放行；适合分阶段汇总。' },
        { q: 'Semaphore 用在哪？', a: '限流/资源池，acquire 拿许可、release 归还；注意 finally 释放。' },
      ],
    },
    {
      q: 'CompletableFuture 怎么编排多个任务？',
      tag: '必答',
      a: '串行用 <code>thenCompose</code>（依赖前一个结果），并行用 <code>thenCombine</code> 或 <code>allOf</code>，异常用 <code>exceptionally/handle</code>，超时用 <code>orTimeout</code>。注意默认线程池是 commonPool，阻塞任务要传自定义池。',
      follow: [
        { q: 'thenApply 和 thenCompose 的区别？', a: 'thenApply 是同步转换（返回普通值），thenCompose 返回新的 CompletableFuture（扁平化）。' },
        { q: 'allOf 怎么拿结果？', a: 'allOf 返回 CompletableFuture<Void>，要再 join 每个子 future 取结果。' },
      ],
    },
    {
      q: 'ReentrantLock 的公平锁怎么实现？tryLock 和 lockInterruptibly 解决什么问题？',
      tag: '必答',
      a: '公平锁在 tryAcquire 里先 <code>hasQueuedPredecessors()</code>：队列有前驱就排队；非公平锁直接 CAS 插队。tryLock 支持非阻塞和超时，抢不到返回 false，避免死等；lockInterruptibly 允许等待时被中断，适合可取消任务。',
      follow: [
        { q: '非公平锁为什么吞吐更高？', a: '新来的线程可以直接抢锁，省掉一次「唤醒队列头再切换上下文」的开销；代价是队列里的线程可能饥饿。' },
        { q: 'tryLock 超时后要注意什么？', a: '超时只代表没拿到锁，业务要回滚或降级，不能把超时当成功继续改数据；finally 里只释放真正拿到的锁。' },
        { q: '公平锁一定公平吗？', a: '只保证排队优先，不保证业务执行顺序；tryLock 不带公平性，仍可能插队。' },
      ],
    },
    {
      q: '读写锁的 state 怎么同时记读锁和写锁？锁降级为什么必须支持？',
      tag: '必答',
      a: 'state 高 16 位记读锁持有数、低 16 位记写锁重入数：读锁共享 CAS 高位，写锁独占 CAS 低位。锁降级是「持写锁 → 获取读锁 → 释放写锁」，让当前线程释放写之后仍能读到自己的修改；读锁不能升级，两个读线程同时升级会互相等死。',
      follow: [
        { q: '读锁和写锁互斥吗？', a: '读读共享；读写、写写互斥。公平模式下写锁会让后面的读锁排队，避免写饥饿。' },
        { q: '锁降级的典型场景？', a: '缓存/配置刷新：持写锁改完数据，再持读锁对外服务，最后释放写锁，避免中间出现「无锁可读」的空窗。' },
        { q: '为什么读锁不能升级？', a: '升级要等其他读锁释放，而其他读线程可能也在等升级，形成循环等待；要升级就重新拿写锁并处理重试。' },
      ],
    },
    {
      q: 'StampedLock 的乐观读凭什么快？什么时候会退化成悲观读？',
      tag: '高频',
      a: '乐观读只取一个版本号 stamp，不加锁也不 CAS；读完后 <code>validate(stamp)</code> 检查这期间有没有写，没写就直接用，失败再退化成悲观读。适合读多写少、读操作短；它不可重入、不支持 Condition，stamp 也不能跨线程。',
      follow: [
        { q: 'validate 失败怎么办？', a: '重试乐观读，或直接 <code>lockRead()</code> 走悲观读；不能拿旧数据继续用。' },
        { q: '和读写锁怎么选？', a: '读极多写极少用 StampedLock；需要重入、Condition 或公平性时用 ReentrantReadWriteLock。' },
        { q: '为什么不可重入？', a: '它没有「持有者线程」的概念，重入会让 stamp 语义失效；同一线程重复加锁可能把自己锁死。' },
      ],
    },
    {
      q: 'Condition 的 await/signal 和 wait/notify 差在哪？',
      tag: '必答',
      a: '一个 Lock 可以建多个 Condition，每个 Condition 一条独立条件队列；await 释放锁并挂起，signal 把节点转移到 AQS 同步队列，重新抢到锁才返回。wait/notify 只有一个等待集，notify 随机唤醒，容易误唤醒或丢信号。',
      follow: [
        { q: '为什么 await 要放在 while 里？', a: '防虚假唤醒，也防被唤醒后条件又被别的线程改掉；醒来必须重新检查谓词。' },
        { q: 'signal 后线程立刻执行吗？', a: '不会，它只是从条件队列转到同步队列，还要和其他线程一起抢锁。' },
        { q: '有界阻塞队列怎么用两个 Condition？', a: '<code>notEmpty</code> 给消费者等、<code>notFull</code> 给生产者等；put 后 signal notEmpty，take 后 signal notFull。' },
      ],
    },
    {
      q: 'ConcurrentHashMap 的锁粒度是怎么从分段锁走到桶锁的？',
      tag: '必答',
      a: 'JDK 7 用 Segment[]，每个 Segment 继承 ReentrantLock，默认 16 段，锁的是一段；JDK 8 去掉 Segment，改成 CAS 初始化/扩容 + synchronized 锁桶头节点，锁粒度从「段」降到「桶」。size 也从分段计数改成 baseCount + CounterCell 分散累加。',
      follow: [
        { q: 'JDK 8 为什么更快？', a: '锁粒度更细，不同桶可以并行写；读完全无锁（volatile 读 Node），扩容时多线程还能协助迁移。' },
        { q: 'get 需要加锁吗？', a: '不需要，Node 的 val 和 next 用 volatile 保证可见性；只有桶为空或迁移时才用 CAS/同步。' },
        { q: '为什么不允许 null 键值？', a: '并发下 get 返回 null 无法区分「不存在」和「值就是 null」，会迫使调用方加额外判断。' },
      ],
    },
    {
      q: 'CopyOnWriteArrayList 和 BlockingQueue 各自怎么加锁？',
      tag: '高频',
      a: 'COW 是写时复制：写操作加 ReentrantLock，复制出新数组再替换 volatile 引用，读完全无锁；适合读多写少、数据量小。BlockingQueue 用 ReentrantLock + 两个 Condition（notEmpty/notFull），put/take 在条件队列里等待。',
      follow: [
        { q: 'COW 的代价是什么？', a: '每次写都复制整个数组，写放大、内存瞬时翻倍；迭代器是弱一致的快照，读不到之后的新增。' },
        { q: 'ArrayBlockingQueue 和 LinkedBlockingQueue 的锁一样吗？', a: 'Array 是一把锁配两个 Condition；Linked 用 putLock/takeLock 两把锁 + 原子 count，吞吐更高但实现更复杂。' },
        { q: '为什么阻塞队列用 while 而不是 if？', a: '防虚假唤醒；被唤醒后要重新检查队列是否真的非空/非满，否则会取到 null 或越界。' },
      ],
    },
    {
      q: 'ForkJoin 的工作窃取是什么？',
      tag: '高频',
      a: '每个工作线程有自己的双端队列，任务被拆成子任务 push 到自己的队列；空闲线程从其他线程队列的尾部「偷」任务，减少竞争、提高 CPU 利用率。',
      follow: [
        { q: 'ForkJoin 适合什么场景？', a: '可递归拆分的 CPU 密集计算（归并排序、大数组求和）；IO 阻塞不适合。' },
      ],
    },
    {
      q: 'CAS 的三大问题是什么？底层靠什么指令保证原子？',
      tag: '必答',
      a: 'ABA（值改回原样察觉不到）、自旋开销（高竞争时 CPU 空转）、只能保证一个变量。x86 上靠 <code>lock cmpxchg</code>：lock 前缀锁缓存行/总线，配合内存屏障保证原子性与可见性。',
      follow: [
        { q: 'ABA 怎么解决？', a: '给引用加版本号（<code>AtomicStampedReference</code>）或布尔标记（<code>AtomicMarkableReference</code>），CAS 同时比较值和标记。' },
        { q: '多个变量怎么原子更新？', a: '封装成一个不可变对象用 AtomicReference CAS，或直接加锁；CAS 本身只保证一个地址。' },
        { q: 'CAS 一定比锁快吗？', a: '低竞争快；竞争激烈时失败重试多，反而不如阻塞锁，计数场景可用 LongAdder 分散热点。' },
      ],
    },
    {
      q: 'ConcurrentLinkedQueue、ConcurrentSkipListMap 和 synchronized 包装类差在哪？',
      tag: '高频',
      a: 'CLQ 用 CAS 维护链表头尾，无锁入队/出队，size 要遍历所以 O(n)；CSLM 用跳表 + CAS，读无锁、写 CAS，适合高并发有序。Hashtable/Vector/Collections.synchronizedX 是整对象一把锁，所有操作串行，迭代还要外部加锁。',
      follow: [
        { q: 'CLQ 的 size 为什么慢？', a: '它不维护精确计数，size() 要遍历链表，O(n)；需要计数就自己用 LongAdder。' },
        { q: 'CSLM 和 TreeMap 怎么选？', a: '单线程或低并发用 TreeMap；多线程有序、需要并发读写用 CSLM。' },
        { q: 'synchronizedList 的复合操作安全吗？', a: '不安全，检查再更新之间可能被插队；要么外部 synchronized(list)，要么用 CHM 的 computeIfAbsent 等原子方法。' },
      ],
    },
    {
      q: 'ABA 是什么？为什么 CAS 会中招？怎么解决？',
      tag: '必答',
      a: '线程读到 A 后，别人把 A 改成 B 又改回 A；CAS 只看当前值，误以为没变而成功写入。栈/队列会把已删除节点接回去。解决：AtomicStampedReference 版本号、AtomicMarkableReference 标记、不复用节点/hazard pointer。',
      follow: [
        { q: 'ABA 在 AtomicInteger 上会怎样？', a: '100→50→100 后 CAS(100→80) 成功，业务状态已经变过；计数器没有历史，容易丢更新。' },
        { q: '版本号会溢出吗？', a: 'AtomicStampedReference 的 stamp 是 int，会回绕；要求严格用 long 版本或 AtomicReference<Pair>。' },
        { q: 'Java 有 GC，还会有 ABA 吗？', a: '会，GC 防止地址复用，但同一个对象可以再次入栈/重新被引用，引用值的 ABA 仍成立。' },
      ],
    },
  ],
  code: {
    label: 'CompletableFuture 并行编排',
    src: `CompletableFuture<User> user  = supplyAsync(() -> userService.get(uid), pool);
CompletableFuture<List<Order>> orders = supplyAsync(() -> orderService.list(uid), pool);
CompletableFuture<Coupon> coupon = supplyAsync(() -> couponService.best(uid), pool);

// 三个并行，全部完成后合并；超时或任一失败都走兜底
// orTimeout 必须写在 exceptionally 前面，否则超时异常不会进兜底
CompletableFuture<HomePage> page = user
    .thenCombine(orders, (u, os) -> new HomePage(u, os))
    .thenCombine(coupon, HomePage::withCoupon)
    .orTimeout(800, TimeUnit.MILLISECONDS)
    .exceptionally(e -> HomePage.fallback(uid));

// LongAdder：高并发计数
LongAdder counter = new LongAdder();
counter.increment();
long total = counter.sum();`,
  },
  traps: [
    'CompletableFuture 不传线程池，阻塞任务拖垮 commonPool。',
    '用 AtomicLong 做高并发计数，CAS 自旋打满 CPU。',
    'CountDownLatch 想复用，结果计数到 0 就废了。',
  ],
  links: [
    { t: 'Java API · java.util.concurrent', y: 'SE 21', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html' },
    { t: 'Doug Lea · A Java Fork/Join Framework', y: '2000', url: 'https://gee.cs.oswego.edu/dl/papers/fj.pdf' },
  ],
  quiz: [
    {
      q: '高并发计数场景更适合？',
      options: ['AtomicLong', 'LongAdder', 'synchronized', 'volatile int'],
      answer: 1,
      why: 'LongAdder 用 Cell 分散热点，写多读少时吞吐显著更高。',
    },
    {
      q: '需要 N 个线程互相等待、到齐后一起继续，用？',
      options: ['CountDownLatch', 'CyclicBarrier', 'Semaphore', 'Exchanger'],
      answer: 1,
      why: 'CyclicBarrier 是线程之间互相等，且可循环复用。',
    },
    {
      q: 'thenCompose 和 thenApply 的区别？',
      options: ['没有区别', 'thenCompose 会扁平化嵌套的 Future', 'thenApply 是异步的', 'thenCompose 只能用于异常'],
      answer: 1,
      why: 'thenApply 的结果会被包一层，thenCompose 用于返回 CompletableFuture 的函数，避免嵌套。',
    },
  ],
};
