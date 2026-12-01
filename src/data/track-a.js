/** 轨道 A · 语言与运行时 */

export const A1 = {
  id: 'hashmap',
  track: 'A',
  num: 'A1',
  title: 'HashMap 与集合',
  kicker: 'JDK 8 · 数组 + 链表 + 红黑树',
  sub: '扩容不重算 hash，只看多出来的那一位',
  scene: 'hashmap',
  altScenes: [{ id: 'resize', label: '扩容拆分' }, { id: 'collections', label: '集合全景' }],
  status: 'ready',
  freq: '必考',
  intuition:
    'HashMap 的所有设计都围绕一个矛盾：<em>散列要均匀，但桶数组必须能被位运算快速取模</em>。容量取 2 的幂让 <code>(n-1) &amp; hash</code> 等价于取模；扩容时容量翻倍，元素要么留在原位、要么挪到 <code>j + oldCap</code>，判据只是 hash 里多出来的那一位。',
  numbers: [
    { v: '16', l: '默认容量' },
    { v: '0.75', l: '负载因子' },
    { v: '12', l: '默认阈值' },
    { v: '8 / 6', l: '树化 / 退化' },
    { v: '64', l: '树化最小容量' },
  ],
  mechanism: [
    '结构：<code>Node&lt;K,V&gt;[] table</code> + 链表 + 红黑树（JDK 8）。默认容量 16，负载因子 0.75，阈值 = 容量 × 因子 = 12。',
    '扰动：<code>hash = (h = key.hashCode()) ^ (h &gt;&gt;&gt; 16)</code>，把高 16 位异或到低位，让高位也参与索引计算，减少碰撞。',
    '定位：<code>index = (n - 1) &amp; hash</code>。n 是 2 的幂时，这等价于 <code>hash % n</code>，但只需一次与运算。',
    'put 流程：表为空先初始化 → 桶为空直接放 → 头节点 key 相同则覆盖 → 树节点走 <code>putTreeVal</code> → 否则尾插链表，链长 ≥ 8 时尝试树化 → <code>++size &gt; threshold</code> 时扩容。',
    '树化条件：链表长度 ≥ 8（准确说是桶里已有 8 个节点、再尾插第 9 个时触发）<strong>且</strong> table 长度 ≥ 64；否则先 <code>resize()</code> 扩容，因为小表扩容比树化更划算。',
    '扩容：容量翻倍，元素按 <code>(e.hash &amp; oldCap) == 0</code> 分成 lo / hi 两条链：lo 留在原索引 j，hi 挪到 j + oldCap。hash 本来就缓存在 <code>Node.hash</code> 里（JDK 7 默认也不重算），JDK 8 省掉的是逐个节点重新计算下标，并保持了链内相对顺序。',
    '退化：扩容拆分（<code>split</code>）后某一半的树节点数 ≤ 6 时退化为链表，避免在 7/8 附近反复树化与退化；remove 时不看 6，而是树小到根、根的左右孩子或左孩子的左孩子为空时才退化。',
    'JDK 7 → 8 的两个关键改动：头插改尾插（并发扩容不再成环），引入红黑树把最坏查找从 O(n) 降到 O(log n)。',
  ],
  qa: [
    {
      q: 'HashMap 的容量为什么一定是 2 的幂？',
      tag: '必答',
      a: '三个原因：① <code>(n-1) &amp; hash</code> 在 n 为 2 的幂时等价于取模，位运算比除法快一个量级；② n-1 的低位是全 1，hash 的低 log₂n 位每一位都能参与、每个桶都有机会被用到（高位要靠扰动函数混进来），分布更均匀；③ 扩容时容量翻倍，元素的新位置只取决于 hash 的第 log₂n 位，因此可以 O(1) 判断去留，不用重新计算索引。',
      follow: [
        { q: '如果 new HashMap(17) 会怎样？', a: '<code>tableSizeFor</code> 会向上取到 32。构造器不会立刻分配数组，第一次 put 时才真正分配，容量永远是 2 的幂。' },
        { q: '负载因子为什么是 0.75？', a: '空间与冲突的折中。0.75 时桶中元素数近似服从参数 0.5 的泊松分布，链表长度到 8 的概率约 6×10⁻⁸；再高冲突变多，再低浪费空间。' },
        { q: '为什么树化阈值是 8、退化是 6？', a: '8 是泊松分布下的极小概率点，正常哈希几乎不会触发；6 与 8 之间留出缓冲区，避免在临界值附近反复树化/退化造成抖动。' },
      ],
    },
    {
      q: 'JDK 8 扩容时为什么不需要重新计算 hash？',
      tag: '高频',
      a: '因为容量翻倍后，n-1 只多了一个最高位的 1。元素的新索引要么是原索引 j，要么是 j + oldCap，判据就是 <code>hash &amp; oldCap</code> 是否为 0。源码里用 loHead/loTail、hiHead/hiTail 两条链原地拆分，再分别挂到 newTab[j] 和 newTab[j+oldCap]。',
      follow: [
        { q: 'JDK 7 的扩容为什么会死循环？', a: 'JDK 7 用头插法 transfer，并发扩容时两个线程可能把链表节点互相指向，形成环。之后 get 一个不存在的 key 就会在环上无限循环，CPU 打满。JDK 8 改尾插后链表扩容不再成环，但仍然会丢数据，红黑树节点在并发调整时也可能互相指向而死循环，所以并发场景必须用 ConcurrentHashMap。' },
        { q: '扩容的触发时机是什么？', a: '<code>++size &gt; threshold</code> 时扩容，注意是先插入再判断，所以允许短暂超过阈值一个元素。另外两个时机：首次 put 时 table 为空会 resize 初始化；链长到 8 但 table 长度小于 64 时也会 resize。' },
        { q: '为什么负载因子不设成 1？', a: '负载因子为 1 时冲突概率显著上升，链表变长，查询退化；0.75 是在空间与时间之间被验证过的默认值。' },
      ],
    },
    {
      q: 'ConcurrentHashMap 在 JDK 8 里怎么保证线程安全？',
      tag: '高频',
      a: '锁粒度降到单个桶：桶为空时用 CAS 插入；桶非空时 <code>synchronized</code> 锁住头节点再操作；扩容时用 ForwardingNode 标记，其他线程看到后会协助迁移。size 用 baseCount + CounterCell[] 分散计数，思路同 LongAdder，避免所有线程争同一个计数器。',
      follow: [
        { q: 'get 为什么不需要加锁？', a: 'Node 的 val 和 next 用 volatile 修饰，读线程能看到写线程的可见性；即使读到正在迁移的节点，也能通过 ForwardingNode 转发到新表。' },
        { q: 'JDK 7 和 8 的 CHM 有什么区别？', a: 'JDK 7 是 Segment 分段锁（默认 16 段），锁的是段；JDK 8 去掉 Segment，锁桶头节点，并发度等于桶数量，粒度更细。' },
        { q: 'CHM 为什么不允许 null 键值？', a: '并发场景下 get 返回 null 无法区分「不存在」和「值为 null」，会产生歧义；HashMap 允许 null 是因为单线程下可以用 containsKey 补救。' },
      ],
    },
    {
      q: 'ArrayList、LinkedList、CopyOnWriteArrayList 怎么选？',
      tag: '基础',
      a: '读多写少用 ArrayList（随机访问 O(1)、缓存友好）；频繁头插才考虑 LinkedList；读多写极少的并发场景用 CopyOnWriteArrayList，写会复制整个数组，数据量大时慎用。',
      follow: [
        { q: 'ArrayList 扩容为什么是 1.5 倍？', a: '在空间浪费与拷贝次数之间取折中；JDK 8 源码是 <code>oldCapacity + (oldCapacity &gt;&gt; 1)</code>，一次移位就算出新容量；比 2 倍省空间，比更小的系数少拷贝。' },
        { q: 'ArrayList 的初始容量是多少？', a: 'JDK 8 里默认构造是空数组，第一次 add 才分配 10 个容量；带参构造直接按指定容量分配。' },
      ],
    },
  ],
  code: {
    label: 'JDK 8 · putVal 与 resize 的关键分支',
    src: `final V putVal(int hash, K key, V value, boolean onlyIfAbsent) {
    Node<K,V>[] tab; Node<K,V> p; int n, i;
    if ((tab = table) == null || (n = tab.length) == 0)
        n = (tab = resize()).length;
    if ((p = tab[i = (n - 1) & hash]) == null)
        tab[i] = newNode(hash, key, value, null);        // 空桶，直接放
    else {
        if (p.hash == hash && (p.key == key || key.equals(p.key)))
            e = p;                                       // 头节点就是它
        else if (p instanceof TreeNode)
            e = ((TreeNode<K,V>)p).putTreeVal(this, tab, hash, key, value);
        else {
            for (int binCount = 0; ; ++binCount) {
                if ((e = p.next) == null) {
                    p.next = newNode(hash, key, value, null); // 尾插
                    if (binCount >= TREEIFY_THRESHOLD - 1)
                        treeifyBin(tab, hash);              // ≥8 尝试树化
                    break;
                }
                ...
            }
        }
    }
    ++modCount;
    if (++size > threshold) resize();
    ...
}

// resize：用 hash & oldCap 把一条链拆成 lo / hi
if ((e.hash & oldCap) == 0) { loTail = loTail == null ? e : (loTail.next = e); }
else                        { hiTail = hiTail == null ? e : (hiTail.next = e); }
...
newTab[j] = loHead;                 // 留在原位
newTab[j + oldCap] = hiHead;        // 挪到高位`,
  },
  traps: [
    '把树化条件说成「链长到 8 就树化」。实际还要 table 长度 ≥ 64，否则先扩容。',
    '用可变对象做 key，之后修改了参与 hashCode 的字段，桶位置变了，再 get 就找不到了。',
    '说「JDK 8 的 HashMap 线程安全了」。它只是扩容迁移链表时不再因头插成环，并发 put 仍会丢数据、size 不准，红黑树的并发调整甚至仍可能死循环。',
  ],
  links: [
    { t: 'OpenJDK · HashMap.java', y: 'JDK 8', url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java' },
    { t: 'OpenJDK · ConcurrentHashMap.java', y: 'JDK 8', url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/concurrent/ConcurrentHashMap.java' },
  ],
  quiz: [
    {
      q: '默认构造的 HashMap 第一次 put 后，table 的长度是？',
      options: ['0', '10', '16', '32'],
      answer: 2,
      why: '默认容量 16；第一次 put 时 resize() 才真正分配数组，长度 16，阈值 12。',
    },
    {
      q: '容量 16 时，一个 hash 为 0b...1_0000 的元素扩容到 32 后会去哪个桶？',
      options: ['留在原桶', '原索引 + 16', '原索引 / 2', '重新 hash 决定'],
      answer: 1,
      why: '<code>hash &amp; oldCap</code>（即 &amp; 16）非 0，走 hi 链，新索引 = j + 16。',
    },
    {
      q: '链表长度达到 8，但 table 长度只有 32，HashMap 会？',
      options: ['立即树化', '先扩容', '抛异常', '退化为数组'],
      answer: 1,
      why: 'MIN_TREEIFY_CAPACITY = 64，容量不足时 treeifyBin 会调用 resize() 而不是树化。',
    },
  ],
};

export const A2 = {
  id: 'jvm-memory',
  track: 'A',
  num: 'A2',
  title: 'JVM 内存与对象',
  kicker: '运行时数据区 · 对象布局',
  sub: '对象的一生，是 8 字节对齐的一生',
  scene: 'jvm',
  altScenes: [{ id: 'objlayout', label: '对象布局' }, { id: 'jvmarea', label: '内存区域' }, { id: 'directmem', label: '直接内存' }, { id: 'leak', label: '内存泄漏' }],
  status: 'ready',
  freq: '必考',
  intuition:
    'JVM 内存题的本质是<em>「这块内存归谁管、什么时候回收」</em>：线程私有的三块随线程生死，堆和方法区由 GC 管，直接内存谁申请谁释放。把这张归属图画清楚，OOM 排查就有方向了。',
  numbers: [
    { v: '8:1:1', l: 'Eden : S0 : S1' },
    { v: '8B', l: 'Mark Word' },
    { v: '4B', l: '压缩后的 Klass 指针' },
    { v: '32G', l: '压缩指针上限' },
  ],
  mechanism: [
    '五块区域：程序计数器（线程私有，唯一不会 OOM）、虚拟机栈（栈帧）、本地方法栈、堆（线程共享）、方法区（JDK 8 起是元空间，用本地内存）。',
    '堆分代：新生代 = Eden + 两块 Survivor，<code>-XX:SurvivorRatio=8</code> 对应 8:1:1（Parallel 默认开自适应调整，实际比例会浮动；G1 按 Region 动态划分，没有固定比例）；老年代与新生代默认比例 2:1（<code>-XX:NewRatio=2</code>，即新生代占堆的 1/3）。',
    '对象创建五步：类加载检查 → 分配内存（指针碰撞 / 空闲列表，TLAB 或 CAS 保证并发安全）→ 零值初始化 → 设置对象头 → 执行 <code>&lt;init&gt;</code>。',
    '对象布局：对象头（Mark Word 8B + 类型指针 4B/8B）+ 实例数据 + 对齐填充，总大小必须是 8 的整数倍。',
    '栈帧：局部变量表（以 slot 为单位，规范没规定 slot 的字节数，64 位 HotSpot 里一个 slot 是 8B；long/double 占 2 个 slot）、操作数栈、动态链接、方法返回地址。',
    '逃逸分析（默认开启）理论上支持三种优化：栈上分配、标量替换、锁消除；HotSpot 并没有实现真正的栈上分配，实际靠标量替换达到类似效果。<code>-XX:+DoEscapeAnalysis</code>。',
    '直接内存：NIO 的 DirectByteBuffer 分配在堆外，受 <code>-XX:MaxDirectMemorySize</code> 限制，默认等于 -Xmx；不由 GC 直接管理，靠 Cleaner 释放。',
    '常见 OOM：Java heap space / Metaspace / GC overhead limit exceeded / Direct buffer memory / unable to create new native thread。',
  ],
  qa: [
    {
      q: '对象一定分配在堆上吗？',
      tag: '陷阱题',
      a: '不一定。经过逃逸分析，如果对象不会逃出方法，JIT 可以做<strong>标量替换</strong>，把它拆成若干基本类型字段放进栈帧或寄存器，根本不创建对象；教科书说的「栈上分配」在 HotSpot 里并没有真正实现，靠的就是标量替换。另外 TLAB 只是堆内的一块线程私有分配区，仍然在堆上。所以准确说法是「对象通常分配在堆上，但 JIT 可能优化掉堆分配」。',
      follow: [
        { q: 'TLAB 是什么？', a: 'Thread Local Allocation Buffer，每个线程在 Eden 里预占一小块，分配对象时只移动指针，不用 CAS 争抢，减少同步开销。用 <code>-XX:+UseTLAB</code> 开启（默认开）。' },
        { q: '为什么对象要 8 字节对齐？', a: 'CPU 按字访问内存，对齐后一次读取即可；同时指针压缩依赖「地址低 3 位为 0」，才能用 32 位表示 32G 堆。' },
        { q: '指针压缩是什么？', a: '64 位下用 32 位存对象引用，因为对象按 8 字节对齐，把地址右移 3 位后 32 位正好覆盖 32G（<code>-XX:+UseCompressedOops</code>，堆小于 32G 时默认开）。' },
      ],
    },
    {
      q: '元空间和永久代有什么区别？',
      tag: '高频',
      a: '永久代是 JDK 7 及以前对方法区的实现，在堆内、受 -XX:MaxPermSize 限制，容易 OOM。JDK 8 换成元空间，用本地内存，默认不设上限（受物理内存约束），通过 <code>-XX:MaxMetaspaceSize</code> 限制。字符串常量池和静态变量则早在 JDK 7 就已从永久代移到了堆里。',
      follow: [
        { q: '元空间为什么会 OOM？', a: '常见于运行期动态生成大量类：CGLIB 代理、反射、Groovy/JSP 编译、大量 <code>defineClass</code>。类加载器泄漏会导致元空间只增不减。' },
        { q: '方法区里到底有什么？', a: '类的元信息、运行时常量池、静态变量（JDK 7 起移到堆）、JIT 编译后的代码（在 CodeCache，严格说不在方法区）。' },
        { q: '为什么 JDK 7 要把字符串常量池移到堆？', a: '永久代回收条件苛刻、大小固定，字符串又是最容易被大量创建和回收的数据；放到堆里可以由 GC 正常管理。' },
      ],
    },
    {
      q: 'StackOverflowError 和 OutOfMemoryError 有什么区别？',
      tag: '基础',
      a: 'StackOverflowError 是<strong>单个线程的栈</strong>被耗尽，典型是无限递归或栈帧过大（局部变量多），<code>-Xss</code> 控制栈大小。OOM 是<strong>堆或元空间或直接内存</strong>耗尽，<code>-Xmx</code>、<code>-XX:MaxMetaspaceSize</code> 控制。注意「unable to create new native thread」也是 OOM，但根因是线程数太多或系统资源不足。',
      follow: [
        { q: '把 -Xss 调大有什么代价？', a: '每个线程的栈是独立占用的，栈越大可创建的线程数越少；而且递归深度增加，可能掩盖真正的逻辑问题。' },
        { q: '怎么定位 OOM？', a: '<code>-XX:+HeapDumpOnOutOfMemoryError</code> 拿 dump → MAT 看 dominator tree 和引用链 → 结合 <code>jstat -gcutil</code> 看 GC 频率与老年代增长。' },
      ],
    },
    {
      q: '一个对象从创建到回收，经历了什么？',
      tag: '串讲',
      a: 'new 触发类加载检查 → 在 TLAB 里指针碰撞分配 → 内存清零 → 写对象头（Mark Word + 类型指针）→ 执行构造方法。之后对象在 Eden 出生，Minor GC 存活则进 Survivor 并年龄 +1；年龄到 15（或动态年龄判定命中）晋升老年代；老年代空间不足时触发老年代回收（Serial/Parallel 是 Full GC；G1 是到阈值后并发标记 + Mixed GC，Full GC 只是兜底）；不可达时被标记清除或整理。',
      follow: [
        { q: '什么情况下对象直接进老年代？', a: '大对象超过 <code>-XX:PretenureSizeThreshold</code>（只对 Serial/ParNew 有效）；或者 Survivor 放不下、动态年龄判定命中。' },
        { q: '动态年龄判定是什么？', a: 'Survivor 中年龄 1~n 的对象大小总和超过 Survivor 的一半时，年龄 ≥ n 的对象直接晋升，不必等到 15。' },
      ],
    },
    {
      q: 'Java 的四种引用有什么区别？强、软、弱、虚分别用在哪？',
      tag: '必考',
      a: '强引用只要可达就不回收；软引用在 OOM 前回收，做缓存；弱引用下次 GC 就回收，WeakHashMap/ThreadLocalMap key；虚引用 get 永远 null，配合 ReferenceQueue/Cleaner 释放堆外资源。',
      follow: [
        { q: '软引用能当缓存吗？', a: '可以，但不保证命中：内存紧张时会被清；用 SoftReference + 容量上限，别把它当精确缓存。' },
        { q: '弱引用和 WeakHashMap 的坑？', a: 'key 弱引用、value 强引用；value 若强引用 key，entry 永远不清，仍然泄漏。' },
        { q: '虚引用和 finalize 有什么区别？', a: '虚引用入队后 get 永远 null，不能复活对象；Cleaner 基于虚引用，清理堆外内存更可控。' },
      ],
    },
  ],
  code: {
    label: '对象头与对齐（64 位 HotSpot，开启压缩指针）',
    src: `// 一个只有 int 字段的对象
class Point { int x; int y; }

内存布局：
┌──────────────────────────────┐
│ Mark Word        8 B         │  unused(25) | hash(31) | unused(1) | age(4) | biased(1) | lock(2)
├──────────────────────────────┤
│ Klass Pointer    4 B         │  指向 Point.class 的元数据
├──────────────────────────────┤
│ int x            4 B         │
│ int y            4 B         │
├──────────────────────────────┤
│ padding          4 B         │  8 + 4 + 8 = 20 → 补齐到 24 B
└──────────────────────────────┘

// 常用参数
-Xms4g -Xmx4g                 // 堆初始/最大，线上务必相等，避免动态扩缩
-Xmn1g                        // 新生代大小（等价 -XX:NewSize/-XX:MaxNewSize）
-Xss1m                        // 单线程栈大小
-XX:MetaspaceSize=256m        // 元空间首次触发 GC 的阈值
-XX:MaxMetaspaceSize=512m     // 元空间上限
-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/data/dump.hprof`,
  },
  traps: [
    '把「方法区」和「元空间」画等号：方法区是规范，元空间是 JDK 8 的实现。',
    '说「栈溢出就是内存不够」，其实 StackOverflowError 不是 OutOfMemoryError 的子类。',
    '忽略「对象头也占空间」：一个空对象在堆上也占 16 字节（8 头 + 4 类型指针 + 4 对齐）。',
  ],
  links: [
    { t: 'JVM Specification · Run-Time Data Areas', y: 'SE 17', url: 'https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-2.html#jvms-2.5' },
    { t: 'JEP 450 / Compact Object Headers', y: '2024', url: 'https://openjdk.org/jeps/450' },
  ],
  quiz: [
    {
      q: '下面哪个区域不会发生 OutOfMemoryError？',
      options: ['堆', '方法区 / 元空间', '程序计数器', '直接内存'],
      answer: 2,
      why: '程序计数器只存当前线程执行到的字节码行号，是 JVM 规范中唯一不会 OOM 的区域。',
    },
    {
      q: '默认参数下，Eden 与两块 Survivor 的比例是？',
      options: ['1:1:1', '8:1:1', '2:1:1', '4:1:1'],
      answer: 1,
      why: '<code>-XX:SurvivorRatio=8</code> 默认，Eden 占 8 份，两块 Survivor 各占 1 份。',
    },
    {
      q: '开启压缩指针的堆大小上限大约是？',
      options: ['4G', '16G', '32G', '64G'],
      answer: 2,
      why: '32 位偏移 × 8 字节对齐 = 2³⁵ = 32G。超过 32G 压缩指针失效，引用变 8 字节，反而更费内存。',
    },
  ],
};

export const A3 = {
  id: 'gc',
  track: 'A',
  num: 'A3',
  title: 'GC 与三色标记',
  kicker: '分代回收 · CMS / G1 / ZGC',
  sub: '回收器只在「怎么找垃圾」和「怎么少暂停」上做文章',
  scene: 'gc',
  altScenes: [{ id: 'g1', label: 'G1 Region' }, { id: 'card', label: '卡表' }, { id: 'gcs', label: '收集器对比' }, { id: 'cmg1', label: 'CMS vs G1' }],
  status: 'ready',
  freq: '必考',
  intuition:
    '所有 GC 问题都能拆成两问：<em>怎么判断对象死了</em>（可达性分析 + 三色标记），<em>怎么在不停机的前提下完成</em>（并发标记 + 写屏障 + 记忆集）。收集器的差异，只是这两问的不同答案。',
  numbers: [
    { v: '15', l: '晋升年龄' },
    { v: '8:1:1', l: '新生代比例' },
    { v: '1–32MB', l: 'G1 Region' },
    { v: '200ms', l: 'G1 默认目标停顿' },
    { v: '<1ms', l: 'ZGC 停顿' },
  ],
  mechanism: [
    '判活：引用计数无法处理循环引用，JVM 用可达性分析，从 GC Roots 出发标记。',
    'GC Roots：虚拟机栈局部变量、方法区静态属性、常量引用、JNI 引用、活跃线程、同步锁持有的对象。',
    '分代：对象优先在 Eden 分配；Minor GC 后存活进 Survivor，年龄 +1；到 15 岁（或动态年龄判定命中：Survivor 中年龄 1 到 n 的对象累计超过其容量的 TargetSurvivorRatio（默认 50%）时，年龄 ≥ n 的直接晋升）晋升老年代。',
    '三色标记：白（未访问）、灰（自己访问了、成员没完）、黑（自己和成员都访问完）。并发标记时用户线程改引用，可能漏标。',
    '漏标的两个条件同时成立才会发生：① 黑色对象新增了指向白色对象的引用；② 所有灰色对象到该白色对象的直接或间接引用都被断开了。',
    '解法：<strong>增量更新</strong>（CMS，破坏条件①，重新标记时以黑对象为根重扫）或 <strong>原始快照 SATB</strong>（G1，破坏条件②，按标记开始时的快照扫描）。都靠写屏障实现。',
    '记忆集 / 卡表：记录跨代引用（老年代 → 新生代），避免 Minor GC 扫描整个老年代；写屏障负责把跨代写标记为脏卡。',
    '收集器：Serial / ParNew / Parallel（分代、复制）、CMS（标记-清除、并发）、G1（Region、标记-整理 + 复制、可预测停顿）、ZGC（染色指针 + 读屏障，亚毫秒停顿）。',
    'CMS 四阶段：初始标记（STW）→ 并发标记 → 重新标记（STW）→ 并发清除。缺点：CPU 敏感、浮动垃圾、内存碎片，可能 Concurrent Mode Failure 退化成 Serial Old。',
    'G1：堆切成等大 Region，逻辑分代物理不分代；按回收价值排序优先回收（Garbage First）；Humongous 对象占连续 Region；兜底的 Full GC 是 STW 的全堆标记-整理，JDK 9 及之前单线程，JDK 10 起已改为多线程并行（JEP 307）。',
  ],
  qa: [
    {
      q: '三色标记为什么需要写屏障？',
      tag: '必答',
      a: '因为并发标记阶段用户线程还在改引用。如果黑色对象新增了指向白色对象的引用，而所有指向该白对象的灰引用又被断开，这个白对象就会被漏标、误回收。写屏障在引用赋值前后插一段逻辑：CMS 记录新增引用（增量更新），G1 记录被删除的旧引用（SATB），重新标记时补扫。',
      follow: [
        { q: '增量更新和 SATB 的区别？', a: '增量更新破坏条件①：把「黑 → 白」的新引用记下来，重新标记时从黑对象出发重扫，可能重复扫描但不会漏。SATB 破坏条件②：把断开前的旧引用记下来，按标记开始时的快照扫，不会漏标；代价是标记期间才变成垃圾的对象和新分配的对象都被当作存活（浮动垃圾），留到下一轮。' },
        { q: '漏标会导致什么后果？', a: '本该存活的对象被回收，程序访问到已释放内存，表现为莫名其妙的崩溃或数据错乱——所以并发标记必须保证不漏标，宁可他日再清。' },
        { q: '为什么 CMS 的重新标记阶段要 STW？', a: '要处理完并发标记期间产生的所有脏记录，保证标记正确性；它比并发标记短得多，但要重扫 GC Roots、整个新生代和所有脏卡，往往是 CMS 最长的一次停顿，常配 <code>-XX:+CMSScavengeBeforeRemark</code> 先做一次 Minor GC 来缩短。' },
      ],
    },
    {
      q: 'G1 为什么能做到可预测的停顿？',
      tag: '高频',
      a: 'G1 把堆切成大小相等的 Region，每次只挑「回收价值最高」的一批 Region 组成回收集合（Collection Set），再根据 <code>-XX:MaxGCPauseMillis</code> 的停顿预测模型，决定这次收几个 Region。所以它不是「一次收完」，而是「在预算内收最划算的」。能单独回收某个 Region，靠的是每个 Region 自带的记忆集 RSet（记录哪些外部卡页引用了我），不必扫全堆就能找全指向它的引用。',
      follow: [
        { q: 'G1 有哪几种 GC？', a: 'Young GC（只收年轻代 Region）、Mixed GC（年轻代 + 部分老年代）、Full GC（回收失败时的兜底，STW 全堆标记-整理；JDK 10 起已是多线程并行（JEP 307），但仍然很慢）。' },
        { q: '什么时候会退化成 Full GC？', a: '并发标记没跟上分配速度（并发失败）、晋升失败、Humongous 分配不到连续 Region。调优目标是避免 Full GC。' },
        { q: 'Humongous 对象是什么？', a: '超过 Region 一半大小的对象，直接分配在连续的 Humongous Region 里，不经过年轻代。' },
      ],
    },
    {
      q: 'CMS 和 G1 的区别？',
      tag: '高频',
      a: 'CMS 是分代 + 标记-清除，只收老年代，会产生碎片，可能 Concurrent Mode Failure；G1 是 Region 化、逻辑分代，标记-整理 + 复制，能同时收年轻代和老年代，可设定停顿目标。JDK 9 起 G1 成为默认，JDK 14 移除 CMS。',
      follow: [
        { q: 'CMS 的浮动垃圾是什么？', a: '并发标记和并发清除阶段用户线程还在运行，标记之后才变成垃圾的对象这一轮清不掉，只能等下一轮；所以 CMS 要预留空间（<code>-XX:CMSInitiatingOccupancyFraction</code>），预留不足就 Concurrent Mode Failure。' },
        { q: '为什么 CMS 被移除？', a: '碎片化严重、维护成本高、G1/ZGC 在停顿和吞吐上全面超越；JDK 14 正式移除（JEP 363）。' },
      ],
    },
    {
      q: '线上频繁 Full GC，怎么排查？',
      tag: '实战',
      a: '先看现象：<code>jstat -gcutil pid 1000</code> 看老年代增长与 Full GC 频率；<code>-Xlog:gc*</code> 看每次回收前后的占用；确认是「内存泄漏」（老年代只涨不降）还是「分配过快」（晋升速度超过回收）。泄漏就 dump + MAT 找引用链，分配过快就调大堆/新生代或换收集器。',
      follow: [
        { q: '内存泄漏和内存溢出的区别？', a: '泄漏是对象该回收却因为引用链没断而一直活着，是原因；溢出（OOM）是结果——GC 之后仍然放不下新对象。泄漏积累到最后就是溢出，但堆配小了、瞬时流量或大对象同样会溢出。泄漏要改代码，后一类才靠调参数或限流。' },
        { q: '哪些操作会触发 Full GC？', a: '老年代空间不足、元空间不足、显式 <code>System.gc()</code>（可通过 -XX:+DisableExplicitGC 禁用）、CMS 的 promotion failed / concurrent mode failure、带 live 选项的 <code>jmap -histo:live</code> / <code>-dump:live</code>（统计前先做一次 Full GC）。' },
        { q: '怎么减少 Full GC？', a: '避免大对象、控制缓存上限（Caffeine maximumSize）、减少长生命周期集合、合理设置新生代大小与晋升年龄、用 G1 替代 CMS。' },
      ],
    },
    {
      q: 'JVM 为什么不用引用计数？',
      tag: '必答',
      a: '引用计数每次赋值都要增减计数、开销大；更致命的是循环引用：两个对象互指，计数永远不为 0，没人能回收。JVM 用可达性分析从 GC Roots 出发，天然处理循环引用；代价是需要 STW/并发标记与写屏障维护正确性。',
      follow: [
        { q: '引用计数在哪些语言里用？', a: 'Python、Swift、C++ shared_ptr 都用；Python 还配分代循环 GC 兜底循环引用。' },
        { q: '引用计数有什么优点？', a: '回收及时、实现简单、无全局 STW；适合对象生命周期明确的场景。' },
        { q: 'JVM 里能手动关掉引用计数吗？', a: 'JVM 根本没有引用计数，不用关；Java 的 Reference 是另一套（强/软/弱/虚）。' },
      ],
    },
    {
      q: '增量、并发、并行收集怎么区分？',
      tag: '必答',
      a: '并行（Parallel）是多个 GC 线程同时干活，但用户线程仍 STW；并发（Concurrent）是 GC 线程和用户线程同时跑，停顿短但要处理漏标/浮动垃圾；增量（Incremental）把一次收集拆成小段，和用户线程交替执行。三者常组合：CMS 并发标记/清除，G1 并行 + 并发，ZGC 几乎全程并发。',
      follow: [
        { q: '并发收集为什么需要写屏障？', a: '用户线程在标记期间改引用会导致漏标/错标，必须靠增量更新或 SATB 记录变化。' },
        { q: '并行一定比串行快吗？', a: '不一定，受 GC 线程数、CPU 核数、内存带宽限制；单核或小堆可能更慢。' },
        { q: 'STW 和并发能同时存在吗？', a: '能，收集器通常用少量 STW 阶段（初始标记/重新标记）加并发阶段，兼顾正确性与停顿。' },
      ],
    },
  ],
  code: {
    label: '一段 GC 日志怎么读（G1，JDK 11+ 统一日志）',
    src: `[2.318s][info][gc] GC(12) Pause Young (Normal) (G1 Evacuation Pause)
      12M->3M(64M) 2.145ms
      // 回收前 12M，回收后 3M，堆总 64M，STW 2.145ms

[5.902s][info][gc] GC(37) Pause Full (G1 Compaction Pause)
      58M->41M(64M) 186.332ms
      // Full GC：堆几乎满、耗时两个数量级，出现即告警

// 常用排查命令
jstat -gcutil <pid> 1000 20      // 每秒一次，看各区占用与 GC 次数
jcmd <pid> GC.heap_info          // 当前堆概况
jmap -histo:live <pid> | head    // 存活对象直方图
jstack <pid> > stack.txt         // 线程栈，配合 top -Hp 找忙线程`,
  },
  traps: [
    '把 Minor GC 说成「只回收新生代所以很快」，忽略晋升失败也会触发 Full GC。',
    '认为「三色标记漏标」是概率问题——它是必须靠写屏障杜绝的正确性问题。',
    '混淆「标记-清除」和「标记-整理」：CMS 是前者（有碎片），G1 老年代是后者（无碎片）。',
  ],
  links: [
    { t: 'JEP 363 · Remove the Concurrent Mark Sweep (CMS) Collector', y: '2020', url: 'https://openjdk.org/jeps/363' },
    { t: 'JEP 439 · Generational ZGC', y: '2023', url: 'https://openjdk.org/jeps/439' },
    { t: 'G1: One Garbage Collector To Rule Them All', y: '2013', url: 'https://www.infoq.com/articles/G1-One-Garbage-Collector-To-Rule-Them-All/' },
  ],
  quiz: [
    {
      q: '三色标记中，对象被漏标需要同时满足哪两个条件？',
      options: ['黑对象新增白引用 + 灰对象断开白引用', '白对象新增黑引用 + 黑对象断开灰引用', '灰对象新增白引用 + 黑对象断开白引用', '任意一个条件即可'],
      answer: 0,
      why: '漏标要两个条件同时成立：黑对象新增了指向该白对象的引用，且所有从灰对象到它的引用都被断开——它实际存活，却再也不会被扫描到。',
    },
    {
      q: 'G1 的 Mixed GC 回收的是？',
      options: ['只有年轻代', '年轻代 + 部分老年代 Region', '整个堆', '只有 Humongous'],
      answer: 1,
      why: 'Mixed GC 在 Young GC 的基础上，按回收价值加入部分老年代 Region 一起回收。',
    },
    {
      q: 'CMS 使用的并发标记修正算法是？',
      options: ['SATB 原始快照', '增量更新', '读写锁', '复制算法'],
      answer: 1,
      why: 'CMS 用增量更新（记录新增的引用），G1 用 SATB（记录删除的引用）。',
    },
  ],
};
