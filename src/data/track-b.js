/** 轨道 B · 并发 */

export const B1 = {
  id: 'jmm',
  track: 'B',
  num: 'B1',
  title: 'JMM 与 volatile',
  kicker: 'happens-before · 内存屏障',
  sub: '可见性问题不是「没刷新」，是「你看到的是旧副本」',
  scene: 'jmm',
  altScenes: [{ id: 'thread', label: '线程状态' }, { id: 'barrier', label: '内存屏障' }],
  status: 'ready',
  freq: '必考',
  intuition:
    'JMM 是一份<em>契约</em>：它不规定 CPU 怎么缓存，只规定「一个线程的写，在什么条件下对另一个线程可见」。volatile 的全部语义就两条——写后立刻对其他线程可见、禁止与它相关的重排序；它不保证原子性，这是最容易答错的地方。',
  numbers: [
    { v: '8', l: 'happens-before 规则' },
    { v: '4', l: '内存屏障类型' },
    { v: '64B', l: 'CPU 缓存行' },
    { v: 'JSR-133', l: 'JDK 5 修复 volatile' },
  ],
  mechanism: [
    '抽象模型：每个线程有自己的工作内存（CPU 缓存 / 寄存器的抽象），共享变量在主内存；线程间的传值必须经过主内存。',
    '三大特性：原子性（synchronized / CAS / 原子类）、可见性（volatile / synchronized / final）、有序性（volatile / synchronized / happens-before）。',
    'happens-before：程序顺序、监视器锁（解锁先于加锁）、volatile（写先于读）、线程 start、线程 join、中断、对象终结、传递性。它保证的是「前一个操作的结果对后一个可见」，不是「一定按这个顺序执行」。',
    'volatile 的可见性：写操作前插入 StoreStore、写操作后插入 StoreLoad 屏障，强制把写缓冲刷出并让其他核的缓存行失效；读操作后插入 LoadLoad / LoadStore 屏障，保证每次读都拿到最新值。',
    'volatile 的有序性：通过四种内存屏障（LoadLoad / StoreStore / LoadStore / StoreLoad）禁止特定重排，代价是一次内存屏障指令。',
    'volatile 不保证原子性：<code>i++</code> 是「读 → 加 → 写」三步，两个线程可能同时读到旧值；要原子就用 <code>AtomicInteger</code>（CAS）或加锁。',
    'DCL 单例必须加 volatile：对象创建是「分配内存 → 初始化 → 引用赋值」，2 和 3 可能重排，导致另一个线程拿到半初始化对象。',
    'final 语义：构造函数中对 final 字段的写，不能被重排到构造函数之外；只要对象引用没有逸出，其他线程看到 final 字段一定是初始化后的值。',
    '伪共享：两个高频写的变量落在同一条 64B 缓存行，会互相使对方的缓存行失效，性能骤降；用 <code>@Contended</code> 或手动填充隔开。',
  ],
  qa: [
    {
      q: 'volatile 能保证原子性吗？',
      tag: '必答',
      a: '不能。volatile 只保证单次读或单次写的原子性与可见性，<code>i++</code> 这种复合操作依然会丢更新。要原子性用 <code>AtomicInteger</code>（底层 CAS + volatile）、<code>LongAdder</code>（分段累加）或加锁。',
      follow: [
        { q: 'AtomicInteger 怎么保证原子？', a: '内部 value 是 volatile，靠 Unsafe 的 CAS 指令（x86 上是 <code>lock cmpxchg</code>）做「比较并交换」，失败自旋重试。' },
        { q: '那 volatile 到底解决什么问题？', a: '状态标志位（<code>volatile boolean running</code>）、DCL 单例、一次性安全发布，这些场景只有单次读写，volatile 足够且比锁轻。' },
        { q: 'long / double 的读写是原子的吗？', a: 'JLS 允许 64 位非 volatile 的 long/double 读写分成两次 32 位操作；但 HotSpot 在 64 位平台上实际实现为原子，规范上不保证，所以跨线程共享建议加 volatile。' },
      ],
    },
    {
      q: 'DCL 单例为什么必须加 volatile？',
      tag: '必答',
      a: '因为 <code>instance = new Singleton()</code> 不是原子操作：① 分配内存；② 调用构造器初始化；③ 把引用赋给 instance。②和③可能重排。线程 A 执行到③但还没完成②时，线程 B 在第一次判空处看到 instance 非空，直接拿去用，就拿到一个字段全是默认值的半成品。volatile 禁止这个重排。',
      follow: [
        { q: '不加 volatile 一定会出问题吗？', a: '概率问题，但在高并发 + JIT 优化下会稳定复现（尤其字段多、构造耗时长时）。生产代码不能赌概率。' },
        { q: '为什么 JDK 5 之前 volatile 也修不好？', a: 'JSR-133 之前 volatile 只保证可见性不保证有序性，旧的 DCL 是坏的；JSR-133（JDK 5）增强了 volatile 语义并明确 final 语义，DCL 才真正可用。' },
        { q: '更推荐哪种单例写法？', a: '静态内部类（懒加载 + 类加载保证线程安全，无锁）或枚举（防反射、防序列化破坏）。DCL 更多是面试考点。' },
      ],
    },
    {
      q: 'happens-before 和 as-if-serial 是什么关系？',
      tag: '进阶',
      a: 'as-if-serial 是<strong>单线程</strong>视角：不管怎么重排，单线程执行结果不能变。happens-before 是<strong>多线程</strong>视角：在满足 as-if-serial 的前提下，还要求有 happens-before 关系的操作，前者的结果对后者可见。两者一起构成了「既允许优化、又不破坏正确性」的边界。',
      follow: [
        { q: '重排序发生在哪几个层次？', a: '编译器重排（JIT）、CPU 指令重排（乱序执行）、内存系统重排（写缓冲/缓存同步延迟）。内存屏障是唯一能同时约束三者的手段。' },
        { q: 'volatile 的写-读建立什么关系？', a: '对一个 volatile 变量的写，happens-before 于后续对同一个变量的读。这保证了写之前的普通变量修改，对读到该 volatile 值的线程可见。' },
      ],
    },
    {
      q: '伪共享是什么？怎么解决？',
      tag: '进阶',
      a: 'CPU 缓存以缓存行（通常 64B）为单位同步。两个线程分别高频写两个相邻变量，如果它们在同一条缓存行上，任一方的写都会让另一方的缓存行失效，导致缓存行在核心之间来回弹跳（false sharing）。解决：把变量填充到不同缓存行，或用 JDK 8 引入的 <code>@Contended</code>（业务代码需 <code>-XX:-RestrictContended</code>；JDK 9 起注解搬到 <code>jdk.internal.vm.annotation</code>，还要 <code>--add-exports</code> 才能编译）。',
      follow: [
        { q: 'JDK 里哪里用了这个技巧？', a: '<code>LongAdder</code> 的 Cell、<code>Thread</code> 的字段、Disruptor 的 Sequence 都有填充；<code>ConcurrentHashMap</code> 的 CounterCell 也是分散热点。' },
      ],
    },
  ],
  code: {
    label: 'DCL 单例：volatile 到底防住了什么',
    src: `public final class Singleton {
    private static volatile Singleton instance;   // 少了 volatile 就可能拿到半成品

    private Singleton() {}

    public static Singleton getInstance() {
        if (instance == null) {                   // 第一次检查，无锁
            synchronized (Singleton.class) {
                if (instance == null) {           // 第二次检查，防重复创建
                    instance = new Singleton();   // 分配 → 初始化 → 赋值，可能重排
                }
            }
        }
        return instance;
    }
}

// volatile 写前插 StoreStore、写后插 StoreLoad 屏障（由 JIT 生成，字节码里只有字段的 ACC_VOLATILE 标志）；对应的字节码：
//   new / dup / invokespecial <init> / putstatic
// 没有 volatile 时，putstatic 可能被提前到 invokespecial 之前。`,
  },
  traps: [
    '说「volatile 保证原子性」——这是最高频的错误，只能保证单次读写的原子性。',
    '把 happens-before 理解成「时间上先发生」。它是可见性约束，不是时间顺序。',
    '认为 synchronized 只保证原子性——它同时保证可见性和有序性。',
  ],
  links: [
    { t: 'JSR 133 (Java Memory Model) FAQ', y: '2004', url: 'https://www.cs.umd.edu/~pugh/java/memoryModel/jsr-133-faq.html' },
    { t: 'JEP 142 · Reduce Cache Contention on Specified Fields', y: '2012', url: 'https://openjdk.org/jeps/142' },
  ],
  quiz: [
    {
      q: '下面哪个操作 volatile 能保证原子性？',
      options: ['i++', 'i = i + 1', '对 volatile 变量的单次赋值', 'check-then-act'],
      answer: 2,
      why: '只有单次读或单次写是原子的；复合操作（读-改-写）必须靠 CAS 或锁。',
    },
    {
      q: 'DCL 单例不加 volatile 时，最坏情况是？',
      options: ['创建两个实例', '拿到字段未初始化的对象', '死锁', '内存泄漏'],
      answer: 1,
      why: '引用赋值可能先于构造器执行，另一个线程看到非空引用但字段还是默认值。',
    },
    {
      q: '伪共享的根源是？',
      options: ['CPU 缓存行以 64B 为单位同步', '线程太多', '内存不足', 'JIT 优化'],
      answer: 0,
      why: '两个变量落在同一缓存行，任一方的写都会让整行失效，导致缓存行在核心间反复同步。',
    },
  ],
};

export const B2 = {
  id: 'lock',
  track: 'B',
  num: 'B2',
  title: 'synchronized 锁升级',
  kicker: 'Mark Word · 偏向 → 轻量 → 重量',
  sub: '锁没变重，是「争抢的人变多了」',
  scene: 'lock',
  altScenes: [{ id: 'lockup', label: '锁升级' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'synchronized 的性能秘密全在<em>对象头</em>里：同一个 monitor 入口，JVM 根据竞争程度切换实现——经典模型是无锁、偏向（一个线程反复进，JDK 15 起默认关闭、JDK 18 移除）、轻量（短暂交替）、重量（真并发阻塞），现代 JDK 只剩无锁 → 轻量 → 重量。升级后不会逐级退回，但空闲的重量级锁可以被 deflate 回无锁；锁的是对象，不是代码。',
  numbers: [
    { v: '64', l: 'Mark Word 位数' },
    { v: '4', l: '锁状态' },
    { v: '15', l: 'JDK 15 默认关偏向' },
    { v: '2', l: '锁标志位' },
  ],
  mechanism: [
    '对象头 Mark Word（64 位）在运行期复用：无锁时存 hashCode(31) + 分代年龄(4) + 偏向标志(1) + 锁标志(2)；锁状态一变，整块内容就被改写。',
    '无锁（01）→ 偏向锁（01，biased_lock=1）：第一个线程 CAS 把自己的 ThreadID 写进 Mark Word，之后同一线程进入只需比对 ID，零 CAS。',
    '偏向锁撤销：另一个线程来竞争时，必须等到<strong>安全点</strong>（safepoint）才能改 Mark Word，撤销代价高；批量重偏向 / 批量撤销用 epoch 机制优化。',
    '偏向 → 轻量级锁（00）：撤销偏向后，线程在自己的栈帧里建 Lock Record，CAS 把 Mark Word 指向它；CAS 失败且不是自己重入，就说明有竞争，经典实现里直接膨胀为重量级锁——轻量级锁本身不自旋，自适应自旋发生在 ObjectMonitor 抢锁阶段。',
    '轻量 → 重量级（10）：轻量级 CAS 失败（出现真实竞争）或调用 wait() 时，膨胀为 ObjectMonitor，Mark Word 指向 monitor 对象；竞争线程先自适应自旋，抢不到再进 _cxq / EntryList 阻塞，涉及用户态↔内核态切换。',
    'ObjectMonitor 结构：_owner（持有者）、_recursions（重入次数）、_EntryList（阻塞队列）、_WaitSet（wait 队列）、_cxq（竞争队列）。',
    '锁消除：逃逸分析发现锁对象不会逃出方法，直接去掉同步；锁粗化：对同一对象相邻的连续加解锁会被合并成一次（HotSpot 不会把锁整体提到循环外，只在循环展开后合并相邻几次迭代）。',
    'JDK 15（JEP 374）默认禁用偏向锁，JDK 18 彻底移除：撤销需要 safepoint，现代应用线程池复用线程、偏向命中率低，维护成本大于收益。',
  ],
  qa: [
    {
      q: '讲一下 synchronized 的锁升级过程。',
      tag: '必答',
      a: '无锁 → 偏向锁（记录线程 ID，同线程重入免 CAS）→ 轻量锁（CAS 把 Mark Word 指向栈上 Lock Record，适合线程交替进入）→ 重量锁（CAS 失败即膨胀为 ObjectMonitor，先自适应自旋、再阻塞）。JDK 15 起偏向锁默认关闭，路径变成无锁 → 轻量 → 重量。',
      follow: [
        { q: '为什么偏向锁撤销要 STW？', a: '撤销要改所有相关线程栈上的锁记录并修改对象头，必须让线程停在安全点，否则会读到不一致的 Mark Word。' },
        { q: '锁的自旋次数是固定的吗？', a: '不是，而且自旋发生在重量级锁（ObjectMonitor）抢锁阶段、不在轻量级锁；JDK 6 之后是自适应自旋：根据上一次在同一锁上的成功率动态调整，成功多则多转，失败多则直接阻塞。' },
        { q: '什么时候会跳过轻量级直接重量级？', a: '调用 <code>wait()</code>（必须有 ObjectMonitor）、对持锁中的对象首次计算 identity hashCode、或轻量级 CAS 遇到真实竞争时，都会直接膨胀；HotSpot 并没有「竞争线程数阈值」这类开关。' },
      ],
    },
    {
      q: '偏向锁为什么被废弃？',
      tag: '时效题',
      a: '偏向锁的收益前提是「同一个线程反复进入同一个锁」，但撤销必须等安全点，高并发下撤销成本极高，甚至会引发长时间 STW。当年的收益主要来自 Hashtable/Vector 这类处处加锁的老集合，如今普遍改用 HashMap/ArrayList 与并发容器；现代应用又大量使用线程池，同一把锁被不同线程轮流获取、偏向频繁撤销，收益抵不过复杂度。JEP 374 在 JDK 15 默认关闭，JDK 18 移除。',
      follow: [
        { q: '现在面试还问锁升级吗？', a: '问，但要答「JDK 15 之后偏向锁默认关闭」，能说出原因反而是加分项。' },
        { q: '那 synchronized 现在还慢吗？', a: 'JDK 6 之后有自适应自旋、锁消除、锁粗化，无竞争时性能接近 ReentrantLock；高竞争下两者都要阻塞，差距在功能而非性能。' },
      ],
    },
    {
      q: 'synchronized 和 ReentrantLock 怎么选？',
      tag: '高频',
      a: 'synchronized 是 JVM 层面实现，自动释放、代码简单，无竞争时更快；ReentrantLock 是 AQS 实现，支持公平锁、可中断、超时、多个 Condition，适合需要精细控制的场景。绝大多数业务用 synchronized 就够，需要 tryLock/超时/条件队列时才上 ReentrantLock。虚拟线程里 synchronized 在 JDK 21–23 会 pin 住载体线程，JDK 24（JEP 491）起已解决。',
      follow: [
        { q: '公平锁的代价是什么？', a: '每次获取都要检查队列里有没有前驱（<code>hasQueuedPredecessors</code>），吞吐下降；非公平锁允许插队，减少线程唤醒开销。' },
        { q: 'Condition 相比 wait/notify 好在哪？', a: '一个锁可以绑定多个条件队列，精确唤醒某一类等待者，而 wait/notify 只有一个等待集，notify 是随机的。' },
      ],
    },
    {
      q: '锁消除和锁粗化是什么？',
      tag: '进阶',
      a: '锁消除：JIT 通过逃逸分析发现锁对象只在本线程内使用（比如方法内 new 的 StringBuffer），直接把同步去掉。锁粗化：对同一个对象连续、相邻地反复加锁解锁时（如连续几次 StringBuffer.append），JVM 把它们合并成一次更大范围的加锁，减少加解锁次数；HotSpot 不会把锁整体提到循环外，只在循环展开后合并相邻迭代。两者都是编译器优化，不需要改代码。',
      follow: [
        { q: '什么代码会触发锁消除？', a: '局部 StringBuffer 的 append、方法内 new 的 Vector/Hashtable 等自带 synchronized 的对象，不逃逸就会消除（StringBuilder 本身不加锁，谈不上消除）。' },
      ],
    },
    {
      q: 'synchronized 锁的是对象还是 Class？monitorenter 到底做了什么？',
      tag: '必答',
      a: '实例方法和 <code>synchronized(this)</code> 锁当前对象；<code>static synchronized</code> 和 <code>synchronized(X.class)</code> 锁 Class 对象。字节码是 monitorenter/monitorexit，把 Mark Word 指向 ObjectMonitor，重入靠 _recursions 计数。',
      follow: [
        { q: '类锁和对象锁会互斥吗？', a: '不会。它们锁的是两个不同对象，各有一把 monitor；同一个类的不同实例之间也不互斥。' },
        { q: '为什么 monitorexit 有两条？', a: '一条走正常返回，一条挂在异常表上；加锁后抛异常也必须释放，否则锁永久泄漏。' },
        { q: 'synchronized 方法也有 monitorenter 吗？', a: '没有显式指令，靠方法访问标志 ACC_SYNCHRONIZED；JVM 进入方法时隐式加锁，效果一样。' },
      ],
    },
    {
      q: 'wait/notify 为什么必须在 synchronized 块里？',
      tag: '必答',
      a: 'wait 会释放当前 monitor 并进入 _WaitSet，notify 把等待者移到 _EntryList 重新抢锁；如果不在锁内，检查条件和进入等待之间会有窗口，信号可能丢失，JVM 也会抛 IllegalMonitorStateException。等待必须写在 while 里防虚假唤醒。',
      follow: [
        { q: 'wait 和 sleep 的区别？', a: 'wait 释放锁并进等待集，sleep 不释放锁；wait 要被 notify 唤醒，sleep 到点自己醒；wait 会抛 InterruptedException。' },
        { q: 'notify 和 notifyAll 怎么选？', a: '多个线程等不同条件时必须 notifyAll，否则可能唤醒错的人导致大家都卡住；单一条件可以用 notify。' },
        { q: 'wait 被唤醒后立刻执行吗？', a: '不，它只是从 WaitSet 转到 EntryList，还要重新竞争到 monitor 才能从 wait 返回。' },
      ],
    },
    {
      q: 'Java 的锁到底有哪几类？',
      tag: '必答',
      a: '按 JVM 状态：无锁/偏向/轻量/重量；按 JDK API：ReentrantLock、读写锁、StampedLock；按设计：乐观/悲观、公平/非公平、可重入、共享/排他、自旋/阻塞；跨进程还有 Redis/ZK 分布式锁。',
      follow: [
        { q: 'synchronized 和 ReentrantLock 怎么归类？', a: 'synchronized 是 JVM 内置的悲观可重入锁；ReentrantLock 是 JDK 显式、可中断/超时/公平的悲观可重入锁。' },
        { q: '读写锁和 StampedLock 区别？', a: '读写锁读共享写独占，可重入；StampedLock 乐观读，不可重入、无 Condition，读多写少更快。' },
        { q: '分布式锁算 Java 锁吗？', a: '不算，它解决跨进程互斥；JVM 锁只管单进程，跨进程要用 Redis/ZK/etcd + fencing。' },
      ],
    },
  ],
  code: {
    label: 'Mark Word 的经典形态（64 位 HotSpot，JDK 8；JDK 15 起无偏向态，JDK 23 起轻量级锁不再存 Lock Record 指针）',
    src: `无锁       [ unused:25 | hashCode:31 | unused:1 | age:4 | biased:0 | lock:01 ]
偏向       [ ThreadID:54 | epoch:2 | unused:1 | age:4 | biased:1 | lock:01 ]
轻量级     [ ptr_to_lock_record:62                            | lock:00 ]
重量级     [ ptr_to_heavyweight_monitor:62                    | lock:10 ]
GC 标记    [                                                 | lock:11 ]

// 关键字节码
monitorenter
  ... 临界区 ...
monitorexit
// 编译器会保证异常路径也有 monitorexit（相当于 finally）

// 验证工具
jol-cli：java -jar jol-cli.jar internals java.lang.Object`,
  },
  traps: [
    '说「偏向锁性能最好」——JDK 15 起默认关闭，且它只在单线程重入场景有优势。',
    '认为锁绝对不会降级。实际上空闲的重量级锁可以被 deflate 回无锁（JDK 15 前在 safepoint 清理时做，之后由后台线程异步做），只是不会按原路逐级退回。',
    '说「synchronized 锁的是代码块」——锁的是对象（或 Class 对象），代码块只是同步范围。',
  ],
  links: [
    { t: 'JEP 374 · Deprecate and Disable Biased Locking', y: '2020', url: 'https://openjdk.org/jeps/374' },
    { t: 'OpenJDK · HotSpot Synchronization', y: 'Wiki', url: 'https://wiki.openjdk.org/display/HotSpot/Synchronization' },
  ],
  quiz: [
    {
      q: '锁升级的正确顺序是？',
      options: ['无锁 → 轻量 → 偏向 → 重量', '无锁 → 偏向 → 轻量 → 重量', '无锁 → 重量 → 轻量', '偏向 → 无锁 → 重量'],
      answer: 1,
      why: '竞争从「无」到「同一线程重入」到「短暂交替」到「真正并发阻塞」，对应无锁 → 偏向 → 轻量 → 重量（JDK 15 之前的经典路径；偏向锁被禁用移除后是无锁 → 轻量 → 重量）。',
    },
    {
      q: '偏向锁撤销必须发生在？',
      options: ['任意时刻', '安全点（safepoint）', 'GC 时', '类加载时'],
      answer: 1,
      why: '撤销要修改对象头和线程栈上的锁记录，必须让所有线程停在一致的状态。',
    },
    {
      q: '重量级锁里，等待在 wait() 上的线程在哪个结构？',
      options: ['EntryList', 'WaitSet', '_cxq', 'TLAB'],
      answer: 1,
      why: 'EntryList 是等锁的阻塞队列，WaitSet 是调用 wait() 后释放锁进入的等待集。',
    },
  ],
};

export const B3 = {
  id: 'pool',
  track: 'B',
  num: 'B3',
  title: 'AQS 与线程池',
  kicker: 'ctl · CLH 队列 · 四级瀑布',
  sub: '线程池的 7 个参数，是一条四级瀑布',
  scene: 'pool',
  altScenes: [{ id: 'poolflow', label: '线程池流程' }, { id: 'worker', label: 'Worker' }, { id: 'aqs', label: 'AQS' }, { id: 'aqscond', label: '条件队列' }, { id: 'rejectflow', label: '拒绝兜底' }],
  status: 'ready',
  freq: '必考',
  intuition:
    '线程池的核心不是「池」，是<em>一条有顺序的准入规则</em>：核心线程满了先排队，队列满了才扩容到 max，max 也满了才拒绝。这个顺序很多人答反，而它决定了你线上是「任务堆积」还是「疯狂建线程」。',
  numbers: [
    { v: '7', l: '构造参数' },
    { v: '3 + 29', l: 'ctl 位分配' },
    { v: '4', l: '拒绝策略' },
    { v: '5', l: '线程池状态' },
  ],
  mechanism: [
    '七个参数：corePoolSize、maximumPoolSize、keepAliveTime、unit、workQueue、threadFactory、handler。',
    '执行流程（四级瀑布）：① 运行线程数 &lt; core → 新建核心线程执行；② 核心满了 → 入队；③ 队列满且线程数 &lt; max → 新建非核心线程；④ 队列满且已达 max → 拒绝策略。',
    '<code>ctl</code> 是一个 AtomicInteger：高 3 位存运行状态（RUNNING 111、SHUTDOWN 000、STOP 001、TIDYING 010、TERMINATED 011），低 29 位存 worker 数量。一次 CAS 同时保证状态与数量的原子性。',
    '为什么先入队而不是先扩到 max：队列是缓冲，先扩容会让线程数在流量尖峰时迅速膨胀、闲时又大量回收；先入队能把线程数稳定在 core，只有队列顶不住时才扩。',
    '四种拒绝策略：AbortPolicy（默认，抛 RejectedExecutionException）、CallerRunsPolicy（调用线程自己跑，天然反压）、DiscardPolicy（静默丢弃）、DiscardOldestPolicy（丢队头再提交）。',
    '队列选型：ArrayBlockingQueue（有界）、LinkedBlockingQueue（默认 Integer.MAX_VALUE，无界风险）、SynchronousQueue（不存储，直接交接）、PriorityBlockingQueue、DelayQueue。',
    'Executors 的四个坑：FixedThreadPool / SingleThreadExecutor 用无界 LinkedBlockingQueue、ScheduledThreadPool 用无界 DelayedWorkQueue（它的 max 虽是 Integer.MAX_VALUE 但不生效），任务堆积 OOM；CachedThreadPool 的 max 是 Integer.MAX_VALUE，线程数失控。阿里规约明确禁止。',
    '线程数经验值：CPU 密集 N+1；IO 密集 2N 或 N × (1 + 等待时间/计算时间)，最终以压测为准。',
    'AQS：一个 volatile int state + 一个 CLH 变体的双向 FIFO 同步队列。acquire 先 tryAcquire，失败则入队并 park；release 唤醒后继。公平锁靠 hasQueuedPredecessors 判断有没有前驱。',
    '线程池关闭：shutdown 不再接新任务、处理完队列；shutdownNow 中断线程、返回未执行任务；awaitTermination 等待终止。',
  ],
  qa: [
    {
      q: '讲一下线程池的完整执行流程。',
      tag: '必答',
      a: '提交任务时先看当前 worker 数是否小于 corePoolSize，是就新建核心线程；否则尝试入队；入队失败（队列满）再看是否小于 maximumPoolSize，是就新建非核心线程；还不行就交给拒绝策略。整个过程由 ctl 的 CAS 保证并发安全，核心线程默认不回收，非核心线程空闲超过 keepAliveTime 回收（线程不分核心/非核心，getTask 只按 workerCount 是否大于 corePoolSize 决定用带超时的 poll 还是 take）。',
      follow: [
        { q: '为什么不是先扩到 max 再排队？', a: '先排队能把线程数稳定在 core，避免流量尖峰时线程数暴涨、随后又大量销毁；线程创建/销毁和上下文切换都是有成本的。队列是对「突发」的缓冲，max 是对「持续高压」的兜底。' },
        { q: '核心线程会回收吗？', a: '默认不会；<code>allowCoreThreadTimeOut(true)</code> 后核心线程空闲超过 keepAliveTime 也会回收。' },
        { q: '队列满了但线程数还没到 max，会怎样？', a: '新建非核心线程。注意顺序：入队失败才扩容，不是先扩容。' },
      ],
    },
    {
      q: '为什么不建议用 Executors 创建线程池？',
      tag: '必答',
      a: '工厂方法的默认参数有坑：Fixed/Single 用容量近似无限的 LinkedBlockingQueue、Scheduled 用无界的 DelayedWorkQueue，任务堆积会 OOM；Cached 的 maximumPoolSize 是 Integer.MAX_VALUE（配不存任务的 SynchronousQueue），高并发会创建海量线程直到 OOM。所以要用 new ThreadPoolExecutor 显式给有界队列和拒绝策略。',
      follow: [
        { q: '队列长度怎么定？', a: '按「可接受的最大积压时长 × 处理速率」估，再用压测验证；队列太长会把故障从「拒绝」变成「超时」，更难发现。' },
        { q: '拒绝策略怎么选？', a: '核心链路用 CallerRunsPolicy 做反压，或自定义策略落库/告警后补偿；Discard 系列只适合可丢弃的日志/监控数据。' },
        { q: '线程池怎么监控？', a: '<code>getActiveCount</code>、<code>getQueue().size()</code>、<code>getCompletedTaskCount</code>，配合 Micrometer 打点到 Prometheus，对活跃度和队列长度设告警。' },
      ],
    },
    {
      q: 'AQS 的原理是什么？',
      tag: '高频',
      a: 'volatile state + CLH 变体的双向同步队列：tryAcquire 改 state 失败就包装成 Node 入队并 park，释放时改 state 并 unpark 后继；子类只需重写模板方法：ReentrantLock 是独占模式，重写 tryAcquire/tryRelease；Semaphore/CountDownLatch 是共享模式，重写的是 tryAcquireShared/tryReleaseShared。',
      follow: [
        { q: '为什么用双向队列？', a: 'prev 指针用于节点取消时找到有效前驱、把自己摘掉，原始 CLH 的单向结构做不到；next 指针用于释放锁时直接找到后继去 unpark（next 暂时不可靠时从 tail 沿 prev 回溯）。' },
        { q: '公平锁和非公平锁在 AQS 里差在哪？', a: '公平锁的 tryAcquire 会先 <code>hasQueuedPredecessors()</code>，有前驱就排队；非公平锁直接 CAS 抢，抢不到再排队，允许插队。' },
        { q: 'Condition.await 做了什么？', a: '为当前线程新建一个节点挂到条件队列尾部（持锁线程此时并不在同步队列里），完全释放锁并记下重入数，park 等待；signal 时把节点从条件队列转移到同步队列，重新拿到锁后 await 才返回。' },
      ],
    },
    {
      q: '线程数应该怎么设置？',
      tag: '高频',
      a: 'CPU 密集型：N+1（N 为核数），多一个用来在偶发缺页时顶上。IO 密集型：2N，或按 <code>N × (1 + 平均等待时间/平均计算时间)</code> 估算。但这只是起点，真实值要靠压测：观察 CPU 利用率、队列长度、P99 延迟，找到拐点。',
      follow: [
        { q: '为什么 IO 密集可以超过核数？', a: '线程大部分时间在等 IO，不占 CPU；多开线程能提高 CPU 利用率。但线程太多会增加上下文切换和内存开销，存在最优值。' },
        { q: '线程池隔离怎么做？', a: '按业务拆分多个线程池（订单、支付、推送各一个），避免一个慢业务把公共池打满；再配合舱壁模式做容量限制。' },
      ],
    },
    {
      q: 'ThreadLocal 为什么会内存泄漏？',
      tag: '高频',
      a: 'ThreadLocalMap 的 key 是弱引用、value 是强引用：key 被 GC 后 value 仍在，线程池线程不销毁就泄漏。用完必须在 finally 里 remove()，尤其是池化线程：线程被复用时，不清理还会让下一个任务读到上一个任务残留的脏数据。',
      follow: [
        { q: '为什么 key 用弱引用？', a: '这是 JDK 的兜底设计：即使使用者忘了 remove，至少 ThreadLocal 对象本身能被回收，减少一部分泄漏；但 value 仍需要 remove 才能清。' },
        { q: 'ThreadLocalMap 怎么解决哈希冲突？', a: '开放地址法（线性探测），而不是链表；key 的 hash 用魔数 <code>0x61c88647</code> 做散列，让分布更均匀。' },
        { q: '父子线程怎么传递？', a: 'InheritableThreadLocal 在创建子线程时复制父线程的值；线程池场景要用阿里的 TransmittableThreadLocal（TTL）做包装。' },
      ],
    },
    {
      q: 'AQS 的独占和共享模式差在哪？Node 的 waitStatus 有哪几种？',
      tag: '必答',
      a: '独占模式 state 表示锁，走 acquire/release；共享模式 state 表示许可/计数，走 acquireShared/releaseShared 并向后传播。waitStatus：SIGNAL(-1) 等后继、CANCELLED(1) 已取消、CONDITION(-2) 条件队列、PROPAGATE(-3) 共享传播、0 初始。',
      follow: [
        { q: '为什么需要 PROPAGATE？', a: '共享模式下释放时要连续唤醒多个后继，PROPAGATE 防止唤醒在并发中被「吃掉」，保证传播继续。' },
        { q: '节点取消后怎么处理？', a: 'CANCELLED 节点会被跳过/摘除，唤醒时从 tail 沿 prev 找到有效前驱，避免唤醒已取消的线程。' },
        { q: 'ReentrantLock 的 state 怎么表示重入？', a: 'state 从 0 CAS 到 1，同线程再进来 state+1，释放时 state-1，归零才真正释放并唤醒后继。' },
      ],
    },
    {
      q: 'LockSupport.park/unpark 和 wait/notify 有什么区别？',
      tag: '必答',
      a: 'park/unpark 以线程为对象，不需要持有锁；unpark 会给线程发一个许可，先 unpark 后 park 也生效，不会丢。wait/notify 必须持有 monitor，notify 没有许可语义，先 notify 后 wait 会永久等待。AQS 用 park/unpark 做精确阻塞与唤醒。',
      follow: [
        { q: '为什么 AQS 不用 wait/notify？', a: 'wait/notify 只能围着 monitor 转，无法按队列节点精确唤醒某个后继；park/unpark 可以直接指定线程。' },
        { q: 'park 会响应中断吗？', a: '会，park 返回后需要检查中断标志；AQS 在 acquire 里会把中断补上或抛 InterruptedException。' },
        { q: 'park 会虚假唤醒吗？', a: '可能，所以 AQS 用循环 + 条件检查，不能假设一次 park 返回就拿到了锁。' },
      ],
    },
    {
      q: '线程池拒绝后，订单校验怎么保证不被静默丢掉？',
      tag: '必答',
      a: '先把校验任务落库（Outbox，唯一键 orderId+type），再提交线程池；Abort 抛出后任务仍在 DB。资金/库存/风控硬门槛直接 503 快速失败；非关键校验转异步，relay 重试 + 死信 + 对账。',
      follow: [
        { q: '直接失败还是转异步？', a: '硬门槛（支付授权/库存预占/风控/高客单）直接失败；优惠券/画像/通知可异步，订单 PENDING_VALIDATION。' },
        { q: '重试怎么不重复扣减？', a: '校验不做扣减；预占用唯一键 (orderId,sku)，账务分录唯一 (bizNo,type)，下游带幂等键；重试前先查状态。' },
        { q: '对账发现什么？', a: '订单无任务、任务无结果、长时间 PENDING、同一订单多条扣减；修复幂等可回滚。' },
      ],
    },
  ],
  code: {
    label: 'ctl 的位运算与 execute 的主干',
    src: `// ctl：高 3 位状态，低 29 位 worker 数
private static final int COUNT_BITS = Integer.SIZE - 3;   // 29
private static final int CAPACITY   = (1 << COUNT_BITS) - 1;

private static int runStateOf(int c)     { return c & ~CAPACITY; }
private static int workerCountOf(int c)  { return c & CAPACITY; }
private static int ctlOf(int rs, int wc) { return rs | wc; }

public void execute(Runnable command) {
    int c = ctl.get();
    if (workerCountOf(c) < corePoolSize) {          // ① 核心线程
        if (addWorker(command, true)) return;
        c = ctl.get();
    }
    if (isRunning(c) && workQueue.offer(command)) { // ② 入队
        int recheck = ctl.get();
        if (!isRunning(recheck) && remove(command))
            reject(command);
        else if (workerCountOf(recheck) == 0)
            addWorker(null, false);
    }
    else if (!addWorker(command, false))            // ③ 扩容到 max
        reject(command);                            // ④ 拒绝
}`,
  },
  traps: [
    '把顺序答成「核心满了先扩到 max，再排队」——正好相反，是核心满了先入队。',
    '说「无界队列不会 OOM」——LinkedBlockingQueue 默认容量就是 Integer.MAX_VALUE，任务堆积照样 OOM。',
    '认为 shutdown 会立即停止——它只是不再接新任务，队列里的任务还会跑完；要尽快停用 shutdownNow，但它也只是清空队列并对工作线程发 interrupt，任务不响应中断照样停不下来。',
  ],
  links: [
    { t: 'OpenJDK · ThreadPoolExecutor.java', y: 'JDK 8', url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/concurrent/ThreadPoolExecutor.java' },
    { t: 'OpenJDK · AbstractQueuedSynchronizer.java', y: 'JDK 8', url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/concurrent/locks/AbstractQueuedSynchronizer.java' },
    { t: 'JEP 444 · Virtual Threads', y: '2023', url: 'https://openjdk.org/jeps/444' },
  ],
  quiz: [
    {
      q: '核心线程已满、队列未满时提交新任务，会？',
      options: ['创建非核心线程', '放入队列', '直接拒绝', '阻塞提交线程'],
      answer: 1,
      why: '顺序是 core → 队列 → max → 拒绝，队列未满就先入队。',
    },
    {
      q: 'ctl 的低 29 位存的是？',
      options: ['线程池状态', 'worker 数量', '队列长度', '拒绝次数'],
      answer: 1,
      why: '高 3 位是 runState，低 29 位是 workerCount，容量上限约 5 亿。',
    },
    {
      q: '哪种拒绝策略会让提交任务的线程自己执行任务？',
      options: ['AbortPolicy', 'CallerRunsPolicy', 'DiscardPolicy', 'DiscardOldestPolicy'],
      answer: 1,
      why: 'CallerRunsPolicy 用调用者线程执行，天然形成反压，降低提交速率。',
    },
  ],
};
