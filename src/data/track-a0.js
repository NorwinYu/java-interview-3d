/** 轨道 A · 语言与运行时 · A0 Java 基础 */

export const A0 = {
  id: 'java-basic',
  track: 'A',
  num: 'A0',
  title: 'Java 基础',
  kicker: '值传递 · equals 契约 · 泛型擦除',
  sub: '基础题考的不是记忆，是「语言规范 + 边界」',
  scene: 'basic',
  altScenes: [{ id: 'valuepass', label: '值传递' }, { id: 'proxy2', label: '动态代理' }, { id: 'annos', label: '注解地图' }, { id: 'keywords', label: '关键字' }],
  status: 'ready',
  freq: '必考',
  intuition:
    '基础题看着简单，实际在考<em>规范和边界</em>：equals/hashCode 是契约，值传递是定义，String 不可变是设计，泛型擦除是妥协。这些点答得干净，面试官会默认你写代码有洁癖——后面问项目时也会更信任你。',
  numbers: [
    { v: '2', l: '个 equals 契约' },
    { v: '127', l: 'Integer 缓存上限' },
    { v: '1', l: '次编译期擦除' },
    { v: '3', l: '种代理实现' },
  ],
  mechanism: [
    '只有值传递：基本类型传值，对象传「引用的副本」。方法内重新赋值不影响外部，但通过副本修改对象属性会影响外部——这是「看起来像引用传递」的原因。',
    'equals/hashCode 契约：equals 相等则 hashCode 必须相等；hashCode 相等不要求 equals 相等。只重写 equals 会让 HashMap/HashSet 直接失效（两个 equals 相等的对象 hashCode 不同，被放进不同的桶）。',
    'String 不可变：final 类 + 私有 final 数组（JDK 9 起是 <code>byte[]</code> + coder），数组不对外暴露、也没有任何修改它的方法（final 只保证引用不变，挡不住改内容）；所有「修改」都返回新对象；字符串常量池因此安全；<code>"a" + "b"</code> 在编译期就合并，循环里必须用 StringBuilder。',
    '包装类缓存：Integer 默认缓存 -128~127（<code>-XX:AutoBoxCacheMax</code> 可调上限），<code>==</code> 比的是引用；Boolean、Byte、Short、Long（-128~127）、Character（0~127）也有缓存，Float/Double 没有。',
    '泛型擦除：编译期检查类型并擦除到 Object 或第一个上界，运行期对象不携带类型实参。所以不能 <code>new T[]</code>、不能对 <code>List&lt;String&gt;</code> 和 <code>List&lt;Integer&gt;</code> 重载、静态成员不能用类的类型参数（静态泛型方法可以自己声明类型参数）；编译器用桥方法保证多态。',
    '反射：<code>Class.forName</code> / <code>类.class</code> / <code>getClass()</code> 三种获取方式（<code>Class.forName</code> 默认触发类初始化，<code>类.class</code> 和 loadClass 不会）；<code>setAccessible(true)</code> 可以突破 private（JDK 17 起对未 opens 的 JDK 内部包会抛 InaccessibleObjectException）；反射调用有开销，但 JIT 之后差距没有想象中大，框架大量依赖它。',
    '动态代理：JDK 代理基于接口 + <code>InvocationHandler</code>；CGLIB 生成子类重写方法。Spring AOP 在目标实现了接口时默认用 JDK 代理、否则用 CGLIB（Spring Boot 2.0 起默认 <code>proxy-target-class=true</code>，统一走 CGLIB），MyBatis Mapper 用 JDK 代理。',
    '异常：Error（JVM 级，不该 catch）vs Exception；受检异常必须处理，非受检（RuntimeException）不强制；<code>finally</code> 里 return 会吞掉异常和返回值，是经典坑。',
    '序列化：<code>Serializable</code> 是标记接口，<code>serialVersionUID</code> 决定版本兼容，<code>transient</code> 字段不参与。Java 原生序列化有反序列化漏洞、体积大、性能差，生产用 JSON / Protobuf。',
    'SPI：<code>ServiceLoader</code> 读 <code>META-INF/services</code> 下的实现类全限定名。JDBC 4.0 用 SPI 自动加载驱动，并且用<strong>线程上下文类加载器</strong>绕开了双亲委派。',
    'BigDecimal：金额禁用 double（0.1 + 0.2 != 0.3）；<code>equals</code> 会比较 scale（1.0 与 1.00 不相等），只比值用 <code>compareTo</code>。',
  ],
  qa: [
    {
      q: '为什么重写 equals 必须重写 hashCode？',
      tag: '必答',
      a: '因为 HashMap / HashSet 是先按 hashCode 定位桶、再用 equals 比较的。如果两个对象 equals 相等但 hashCode 不同，它们会被放进不同的桶，<code>set.contains(a)</code> 就会返回 false，集合的语义直接坏掉。契约是「equals 相等 ⇒ hashCode 必须相等」，反过来不要求。',
      follow: [
        { q: '只重写 hashCode 不重写 equals 呢？', a: '不会破坏集合定位，但会出现「同一个桶里两个 hashCode 相同的对象被当成不同元素」，去重失效。所以两个要一起重写。' },
        { q: '可变对象做 key 会怎样？', a: '对象放进 HashMap 后如果修改了参与 hashCode 计算的字段，桶位置变了，再 get 就找不回来。所以 key 尽量用不可变对象（String、Integer）。' },
        { q: 'Objects.hash 有什么坑？', a: '它会对基本类型装箱、用可变参数创建数组，性能比手写差；高频场景建议手写 <code>31 * result + field</code>（31 是奇素数，可被 JIT 优化成移位减法）。' },
      ],
    },
    {
      q: 'Java 是值传递还是引用传递？',
      tag: '陷阱题',
      a: '只有值传递。基本类型传的是值的副本；对象传的是「引用的副本」，所以方法内能通过副本改对象属性（看起来像引用传递），但把形参重新指向新对象，外部引用不受影响。经典反例：<code>swap(a, b)</code> 交换不了两个对象。',
      follow: [
        { q: '那为什么 String 传进方法改了没变？', a: 'String 不可变，方法内的「修改」其实是让形参指向了新对象，外部引用还指向旧对象。' },
        { q: '数组呢？', a: '数组是对象，传的是数组引用的副本；方法内改元素会影响外部，但 <code>arr = new int[10]</code> 不会。' },
      ],
    },
    {
      q: 'String 为什么设计成不可变？',
      tag: '必答',
      a: '四个原因：① 字符串常量池可以安全复用，相同字面量共享同一对象；② hashCode 可以缓存，作为 HashMap key 高效；③ 线程安全，天然可共享；④ 安全性，类名、URL、数据库连接串不会被中途篡改。代价是每次修改都产生新对象，所以拼接用 StringBuilder。',
      follow: [
        { q: 'new String("abc") 创建几个对象？', a: '常量池里已有 "abc" 时只创建 1 个堆对象；没有时创建 2 个（字面量驻留进常量池的一个 + new 出来的一个，JDK 7 起两者都在堆里）。<code>intern()</code> 不会改变原引用，只返回池中等值字符串的引用；池里没有时，JDK 7 起直接把这个堆对象的引用登记进池。' },
        { q: 'StringBuilder 和 StringBuffer 的区别？', a: 'StringBuilder 非线程安全、性能高；StringBuffer 方法加 synchronized，线程安全但有锁开销。单线程拼接一律 StringBuilder。' },
        { q: '字符串拼接什么时候会被优化？', a: '字面量拼接（<code>"a" + "b"</code>）在编译期合并；变量参与的拼接在 JDK 9+ 用 <code>invokedynamic</code> + StringConcatFactory，循环里仍然建议显式 StringBuilder。' },
      ],
    },
    {
      q: '泛型擦除带来哪些限制？',
      tag: '高频',
      a: '运行期泛型信息被擦除到上界（默认 Object），所以：不能 <code>new T[]</code>（可以 <code>(T[]) new Object[n]</code> 但不安全）；不能对参数化类型重载（<code>f(List&lt;String&gt;)</code> 与 <code>f(List&lt;Integer&gt;)</code> 编译报错）；静态成员不能引用类的类型参数；对 Object 做 <code>instanceof List&lt;String&gt;</code> 非法（Java 16 起只禁止这种未检查转换，<code>Collection&lt;String&gt;</code> 判 <code>List&lt;String&gt;</code> 是合法的）。',
      follow: [
        { q: '那多态怎么保证的？', a: '编译器生成桥方法（bridge method）。比如 <code>Comparable&lt;T&gt;</code> 的实现类会多一个 <code>compareTo(Object)</code> 桥方法，内部强转后调用真正的 <code>compareTo(T)</code>。' },
        { q: 'PECS 是什么？', a: 'Producer Extends, Consumer Super：只读用 <code>? extends T</code>，只写用 <code>? super T</code>，既能读又能写就别用通配符。' },
      ],
    },
    {
      q: '深拷贝和浅拷贝怎么实现？',
      tag: '高频',
      a: '浅拷贝只复制引用，内部对象共享（<code>Object.clone()</code> 默认就是浅拷贝）；深拷贝要递归复制所有引用对象。实现方式：重写 clone 逐层拷贝、序列化反序列化、JSON 转换、或手写拷贝构造器。生产里更推荐「不可变对象 + 拷贝构造器」，比 clone 可控。',
      follow: [
        { q: 'Cloneable 接口为什么是空的？', a: '它是标记接口，只用来让 <code>Object.clone()</code> 不抛 CloneNotSupportedException；真正的复制逻辑在 clone 方法里。' },
        { q: 'BeanUtils.copyProperties 有什么坑？', a: '它是浅拷贝，且同名不同类型的字段会静默跳过；性能也一般，热路径别用。' },
      ],
    },
    {
      q: 'Integer 缓存到底是什么？范围怎么改？',
      tag: '必答',
      a: 'Integer.valueOf 对 -128~127 返回 IntegerCache 预建对象，之外 new；自动装箱编译成 valueOf，所以区间内 == 为 true。上限用 -XX:AutoBoxCacheMax 调，下限固定 -128；Long/Short 固定，Character 0~127，Float/Double 不缓存。',
      follow: [
        { q: '为什么默认是 127？', a: '小整数最常用，预建 256 个对象省分配；再大缓存本身占内存、命中率下降。默认覆盖 byte 范围，是空间与命中率的折中。' },
        { q: 'new Integer(127) 会命中缓存吗？', a: '不会，构造器强制新建；JDK 9 起构造器已废弃，统一用 Integer.valueOf。' },
        { q: 'Long 也能用 AutoBoxCacheMax 调吗？', a: '不能，这个参数只影响 Integer；Long/Short 固定 -128~127，Character 0~127，Byte 全部缓存，Float/Double 不缓存。' },
      ],
    },
    {
      q: 'Java 到底是怎样一种语言？和 Go、Python、C、C++ 比有什么区别？',
      tag: '必答',
      a: 'Java 是静态类型、面向对象、编译成字节码再由 JVM JIT 执行、带 GC 的跨平台语言；不是纯解释型。Go 是原生 AOT + goroutine；Python 动态解释 + GIL；C 过程式手动内存；C++ 多范式 + RAII 手动内存。',
      follow: [
        { q: 'Java 和 Go 最大区别？', a: 'Java 跑在 JVM 上，字节码 + JIT，线程模型重；Go 直接编译成原生二进制，goroutine + channel 轻量并发，组合优于继承，错误用返回值。GC 两者都有，Go 更追求低停顿。' },
        { q: 'Java 和 Python 最大区别？', a: 'Java 静态类型、编译期检查、JIT 后 CPU 密集性能好；Python 动态类型、解释执行、默认有 GIL，开发快但 CPU 密集弱。Java 异常分 checked/unchecked，Python 全是运行时异常。' },
        { q: 'Java 和 C/C++ 最大区别？', a: 'Java 有 GC、虚拟机、边界检查，安全但难控制内存布局；C 手动 malloc/free、过程式；C++ 用 RAII/智能指针做确定性释放，模板零成本抽象，性能与可控性最强。Java 泛型擦除，C++ 模板在编译期展开。' },
      ],
    },
  ],
  code: {
    label: 'equals / hashCode 的正确写法',
    src: `@Override
public boolean equals(Object o) {
    if (this == o) return true;                       // 同一个引用
    if (o == null || getClass() != o.getClass()) return false;  // 类型不同
    User user = (User) o;
    return age == user.age
        && Objects.equals(name, user.name);           // 字段比较
}

@Override
public int hashCode() {
    int result = 1;
    result = 31 * result + age;
    result = 31 * result + (name == null ? 0 : name.hashCode());
    return result;
}

// 包装类缓存的坑
Integer a = 127, b = 127;
System.out.println(a == b);      // true，命中缓存
Integer c = 128, d = 128;
System.out.println(c == d);      // false，两个不同对象
System.out.println(c.equals(d)); // true，永远用 equals 比值

// BigDecimal
new BigDecimal("1.0").equals(new BigDecimal("1.00"));      // false
new BigDecimal("1.0").compareTo(new BigDecimal("1.00"));   // 0`,
  },
  traps: [
    '说「Java 对象是引用传递」——只有值传递，传的是引用的副本。',
    '用 == 比较 Integer，超过 127 就翻车。',
    'finally 里写 return，会把 try 里的异常和返回值一起吞掉。',
    'BigDecimal 用 equals 比较金额，1.0 和 1.00 会被判不相等。',
  ],
  links: [
    { t: 'JLS · Chapter 4 Types, Values, and Variables', y: 'SE 21', url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html' },
    { t: 'JavaGuide · Java 基础常见面试题', y: '2024', url: 'https://javaguide.cn/java/basis/java-basic-questions-01.html' },
  ],
  quiz: [
    {
      q: '下面哪个操作会破坏 HashMap 的查找？',
      options: ['重写 equals 不重写 hashCode', '重写 hashCode 不重写 equals', '用 String 做 key', '用 Integer 做 key'],
      answer: 0,
      why: 'equals 相等但 hashCode 不同，两个对象会落到不同桶，get 找不到「相等」的那个。',
    },
    {
      q: 'Integer a = 128, b = 128; a == b 的结果是？',
      options: ['true', 'false', '编译错误', '运行时异常'],
      answer: 1,
      why: '128 超出默认缓存范围 [-128, 127]，自动装箱会创建两个不同对象。',
    },
    {
      q: '泛型擦除后，List<String> 和 List<Integer> 在运行期的类型是？',
      options: ['List<String> 和 List<Integer>', '都是 List', '都是 Object', '都是 Collection'],
      answer: 1,
      why: '泛型信息被擦除到上界，两者运行期都是 List（原始类型），所以不能据此重载。',
    },
  ],
};
