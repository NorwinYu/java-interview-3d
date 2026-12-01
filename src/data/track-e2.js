/** 轨道 E · 网络 / 工程 / 场景 · E2 Linux 排查 / E4 设计模式 */

export const E2 = {
  id: 'linux',
  track: 'E',
  num: 'E2',
  title: 'Linux 与线上排查',
  kicker: 'top · jstack · arthas · 火焰图',
  sub: '排查题考的是「你有没有真上过机器」',
  scene: 'linux',
  altScenes: [{ id: 'troubleshoot', label: '排查路线' }, { id: 'linuxcmd', label: '命令速查' }],
  status: 'ready',
  freq: '必考',
  intuition:
    '线上问题的排查路径永远是<em>四步收敛</em>：先看全局（top / free / iostat），再缩到进程（pidstat），再缩到线程（top -Hp），最后落到代码（jstack / arthas）。能把这条路径讲顺，比背命令清单值钱。',
  numbers: [
    { v: '4', l: '步收敛' },
    { v: '1s', l: 'jstat 采样间隔' },
    { v: '3', l: '个 JVM 神器' },
    { v: '~5%', l: '火焰图采样开销' },
  ],
  mechanism: [
    'CPU 高：<code>top</code> 找进程 → <code>top -Hp &lt;pid&gt;</code> 找线程 → <code>printf "%x"</code> 把线程 ID 转十六进制（JDK 17 及之前；新版 nid 是十进制，直接搜） → <code>jstack</code> 里搜 <code>nid=0x...</code> 定位栈。',
    '内存高：<code>free -h</code> 看整体，<code>jmap -histo:live</code> 看对象直方图，<code>jmap -dump</code> + MAT 看支配树和引用链。',
    'GC 频繁：<code>jstat -gcutil &lt;pid&gt; 1000</code> 看各区占用与 Full GC 次数，配合 <code>-Xlog:gc*</code> 日志确认是泄漏还是分配过快。',
    '磁盘：<code>df -h</code> 看分区，<code>du -sh *</code> 逐层找大目录；<code>du</code> 看不到却满了，用 <code>lsof +L1</code> 找被删除但仍被进程占用的文件。',
    'IO：<code>iostat -x 1</code> 看 <code>%util</code> 和 <code>await</code>，<code>iotop</code> 找具体进程；磁盘打满时写日志会阻塞业务线程。',
    '网络：<code>ss -s</code> 看连接总览（TIME_WAIT 堆积是高频考点），<code>ss -lntp</code> 看监听，<code>tcpdump</code> 抓包，<code>curl -w</code> 拆解 DNS/TCP/TLS/首字节耗时。',
    'arthas：<code>dashboard</code> 看全局，<code>thread -n 3</code> 看最忙线程，<code>trace</code> 看方法耗时分布，<code>watch</code> 看入参出参，<code>jad</code> 反编译，<code>profiler</code> 生成火焰图。',
    '火焰图：async-profiler / arthas profiler 采样 CPU 栈，按帧宽度看热点；排查「CPU 不高但慢」要看 wall-clock 和锁。',
    '日志：<code>grep</code> 过滤、<code>awk</code> 取列统计、<code>sed</code> 替换；大文件用 <code>less +F</code> 比 <code>tail -f</code> 更稳，历史日志 <code>zgrep</code>。',
    '容器内：容器里的 <code>top</code> 看不到宿主机全貌，要结合 cgroup 限制、<code>jcmd</code>、<code>arthas</code>；JDK 8u191 之前容器感知不到 limit，容易 OOMKilled。',
  ],
  qa: [
    {
      q: '线上 CPU 100%，你怎么排查？',
      tag: '必答',
      a: '四步：① <code>top</code> 找到吃 CPU 的进程；② <code>top -Hp &lt;pid&gt;</code> 找到最忙的线程；③ 把线程 ID 转十六进制（JDK 17 及之前；新版 nid 是十进制）；④ <code>jstack &lt;pid&gt;</code> 搜 <code>nid=0x...</code> 看栈，定位到具体代码。如果是 GC 线程占满，就转去看 <code>jstat -gcutil</code>。',
      follow: [
        { q: '线程栈里看到 RUNNABLE 但在跑 while 循环？', a: '多半是死循环或自旋；结合 <code>top -Hp</code> 的线程 ID 和栈里的行号定位。' },
        { q: 'CPU 不高但很慢呢？', a: '看锁竞争、IO 等待、GC 停顿、线程池排队；用 <code>jstack</code> 找 BLOCKED/WAITING，用 arthas trace 看方法耗时。' },
        { q: '没有 jstack 权限？', a: '用 arthas（attach 模式）或 async-profiler；容器里注意 PID 1 与 <code>jcmd</code>。' },
      ],
    },
    {
      q: '内存泄漏和 OOM 怎么排查？',
      tag: '必答',
      a: '先确认是泄漏还是不够用：<code>jstat -gcutil</code> 看老年代是否只涨不降。泄漏就 <code>jmap -dump:live</code> 拿堆转储，用 MAT 看 dominator tree 和 GC Roots 引用链，找到「谁一直持有它」。常见根因：无界缓存、ThreadLocal 没 remove、监听器没注销、连接没关。',
      follow: [
        { q: '<code>-XX:+HeapDumpOnOutOfMemoryError</code> 有什么用？', a: 'OOM 时自动 dump，避免现场丢失；注意 dump 本身会 STW，路径要预留空间。' },
        { q: '内存泄漏和内存溢出的区别？', a: '泄漏是对象该回收却一直被引用，最终撑爆；溢出是瞬时分配超过上限。前者改代码，后者调参数或限流。' },
      ],
    },
    {
      q: '接口突然变慢，怎么定位？',
      tag: '实战',
      a: '按依赖顺序拆：入口 RT → 本服务 CPU/GC/线程池 → 下游 RT → DB 慢查询 → 网络。用链路追踪的 TraceID 找到最慢的一跳；没有链路就用日志时间戳和 P99 监控逐段对比。常见根因是下游没超时导致线程池排队、慢 SQL、GC 停顿。',
      follow: [
        { q: '线程池排队怎么确认？', a: '看 activeCount 与 queue.size()，再看 <code>jstack</code> 里线程是不是都卡在同一个下游调用上。' },
        { q: '怎么快速排除 GC？', a: '<code>jstat -gcutil 1000</code> 看 Full GC 次数和停顿时间，GC 日志里搜 <code>Pause Full</code>。' },
      ],
    },
    {
      q: 'arthas 常用命令有哪些？',
      tag: '高频',
      a: '<code>dashboard</code> 看整体，<code>thread -n 3</code> 看最忙线程，<code>trace 类 方法</code> 看调用耗时，<code>watch 类 方法 "{params, returnObj}"</code> 看入参出参，<code>jad</code> 反编译确认线上代码版本，<code>profiler start/stop</code> 出火焰图。',
      follow: [
        { q: 'trace 的原理？', a: '字节码增强（Instrumentation），在方法入口和出口插桩统计耗时，不改源码，可热插拔。' },
        { q: '生产用 arthas 有什么风险？', a: '增强会带来少量开销，watch/trace 大方法可能拖慢；要限流采样，避开核心高峰。' },
      ],
    },
    {
      q: '磁盘满了，但 du 看不到大文件？',
      tag: '进阶',
      a: '多半是「文件被删除但进程还开着句柄」，<code>du</code> 不算已删除文件，<code>df</code> 却算。用 <code>lsof +L1</code> 找到持有已删除文件的进程，重启或让它关闭句柄即可释放；也可能是挂载点被覆盖（旧文件被新挂载遮住了）。',
      follow: [
        { q: '怎么预防？', a: '日志按大小滚动 + 定期清理，监控 <code>df</code> 使用率，容器里限制日志目录大小。' },
      ],
    },
  ],
  code: {
    label: 'CPU 飙高的四步定位（可直接抄）',
    src: `# 1. 找进程
top -o %CPU

# 2. 找线程（-H 显示线程）
top -Hp 12345

# 3. 线程 ID 转十六进制（jstack 里是 nid）
printf "%x\\n" 12377        # 输出 3059（JDK 17 及之前的 nid 是十六进制，新版直接搜十进制线程号）

# 4. 抓栈并定位
jstack 12345 > /tmp/stack.txt
grep -A 30 "nid=0x3059" /tmp/stack.txt

# 顺手看一眼 GC
jstat -gcutil 12345 1000 10

# arthas 版：直接看最忙的 3 个线程
arthas-boot.jar
> thread -n 3
> trace com.example.OrderService createOrder`,
  },
  traps: [
    '只会说「重启试试」，说不出从进程到线程再到栈的收敛路径。',
    '把 jstack 的 tid 直接拿去搜，忘了 JDK 17 及之前的 nid 是十六进制要先转。',
    '容器里用宿主机 top 的结论下判断，忽略 cgroup 限制。',
  ],
  links: [
    { t: 'arthas · 官方文档', y: '4.x', url: 'https://arthas.aliyun.com/doc/' },
    { t: 'Linux man-pages · top / iostat / ss', y: 'man', url: 'https://man7.org/linux/man-pages/' },
  ],
  quiz: [
    {
      q: 'jstack 输出里线程的标识是？',
      options: ['pid', 'nid（十六进制）', 'tid（十进制）', 'uid'],
      answer: 1,
      why: 'JDK 17 及之前 jstack 的 nid 是十六进制，要与 top -Hp 的线程 ID 转换后比对；新版是十进制，直接搜。',
    },
    {
      q: 'df 显示磁盘满但 du 统计不到，最可能的原因是？',
      options: ['文件系统损坏', '文件已被删除但进程仍持有句柄', 'inode 用完', '挂载点丢失'],
      answer: 1,
      why: '已删除但仍被打开的文件不计入 du，却占用磁盘；用 lsof +L1 找持有者。',
    },
    {
      q: '看 JVM 各区占用和 GC 次数，最常用的命令是？',
      options: ['jmap -histo', 'jstat -gcutil', 'jstack', 'jinfo'],
      answer: 1,
      why: 'jstat -gcutil 按固定间隔输出 Eden/Survivor/Old 使用率与 GC 次数、耗时。',
    },
  ],
};

export const E4 = {
  id: 'patterns',
  track: 'E',
  num: 'E4',
  title: '设计模式',
  kicker: 'SOLID · 单例 · 策略 · 责任链',
  sub: '问设计模式，本质是问「你能不能把变化点隔离出来」',
  scene: 'patterns',
  altScenes: [{ id: 'patternmap', label: '模式地图' }, { id: 'pcreate', label: '创建型' }, { id: 'pstruct', label: '结构型' }, { id: 'pbehavior', label: '行为型' }, { id: 'decorator2', label: '装饰器' }, { id: 'adapter2', label: '适配器' }, { id: 'template2', label: '模板方法' }, { id: 'chain2', label: '责任链' }, { id: 'solid', label: 'SOLID' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '面试官问设计模式，不是要你背 23 个名字，而是看你能不能指出<em>这段代码里哪个东西会变</em>，然后用一个模式把变化挡在外面。答「策略 + 工厂消除 if-else」「责任链串校验」比背定义有用得多。',
  numbers: [
    { v: '5', l: 'SOLID 原则' },
    { v: '23', l: '经典模式' },
    { v: '5', l: '单例写法' },
    { v: '8+', l: 'Spring 用到的模式' },
  ],
  mechanism: [
    'SOLID：单一职责、开闭原则、里氏替换、接口隔离、依赖倒置；外加迪米特法则（少知识）和合成复用（少继承）。',
    '单例：饿汉、懒汉、DCL + volatile、静态内部类、枚举。枚举天然防反射、防序列化破坏，是最推荐的写法。',
    '工厂：简单工厂（一个方法 switch）、工厂方法（每个产品一个工厂）、抽象工厂（一族产品）。Spring 的 BeanFactory 是工厂思想的极致。',
    '建造者：链式设置可选参数，避免超长构造器；Lombok <code>@Builder</code> 就是它。',
    '代理 vs 装饰 vs 适配：代理控制访问（AOP、RPC），装饰增强功能且可叠加（IO 流），适配转换接口（SLF4J 绑定）。',
    '策略：把可替换的算法抽成接口，运行时注入；配合工厂/Map 消除 if-else，新增策略不改老代码（开闭）。',
    '模板方法：父类定骨架、子类填步骤；JdbcTemplate、AbstractList 都是。',
    '责任链：请求沿链传递，每节决定处理或放行；过滤器、拦截器、审批流。',
    '观察者：一对多通知，Spring 的 ApplicationEvent、消息队列都是它的放大版。',
    'Spring 里的模式：单例（Bean 默认作用域）、工厂（BeanFactory）、代理（AOP）、模板方法（JdbcTemplate）、观察者（事件）、策略（Resource 加载）、适配器（HandlerAdapter）、责任链（Filter）。',
  ],
  qa: [
    {
      q: '单例有几种写法？哪种最好？',
      tag: '必答',
      a: '五种：饿汉（类加载即创建，简单但可能浪费）、懒汉（线程不安全，加锁性能差）、DCL + volatile（延迟加载 + 线程安全，写法复杂）、静态内部类（懒加载 + 类加载保证线程安全，推荐）、枚举（防反射/防序列化破坏，最安全）。',
      follow: [
        { q: '枚举为什么能防反射？', a: '反射创建枚举会抛 IllegalArgumentException（JDK 层面禁止）；反序列化也走 <code>valueOf</code> 返回同一个实例。' },
        { q: 'DCL 为什么必须 volatile？', a: '对象创建「分配 → 初始化 → 赋值」可能重排，不加 volatile 会拿到半成品。' },
      ],
    },
    {
      q: '策略模式怎么消除 if-else？',
      tag: '必答',
      a: '把每个分支抽成实现同一接口的策略类，用 Map（或枚举 + 工厂）按类型路由：<code>strategies.get(type).handle()</code>。新增类型只加一个类 + 注册，不改原方法，满足开闭原则。',
      follow: [
        { q: '策略和工厂怎么配合？', a: '工厂负责「拿到哪个策略」，策略负责「怎么做」；Spring 里可以把所有策略注入成 <code>Map&lt;String, Strategy&gt;</code>，key 用 bean 名或注解值。' },
        { q: '什么时候不该用策略？', a: '分支很少、逻辑极短时，硬拆反而增加类数量；模式是为了隔离变化，不是为了消灭 if。' },
      ],
    },
    {
      q: '代理、装饰器、适配器的区别？',
      tag: '高频',
      a: '三者结构相似（都持有目标对象），目的不同：代理<strong>控制访问</strong>（权限、懒加载、远程调用、AOP）；装饰器<strong>增强功能</strong>且可层层叠加（BufferedInputStream 包 FileInputStream）；适配器<strong>转换接口</strong>让不兼容的类能一起工作（SLF4J 绑定不同日志实现）。',
      follow: [
        { q: 'Spring AOP 用的是代理还是装饰？', a: '代理。它不改变原对象行为语义，只在方法前后织入横切逻辑。' },
        { q: '装饰器在 JDK 里的例子？', a: 'java.io 全家桶：<code>new BufferedReader(new InputStreamReader(new FileInputStream(...)))</code>。' },
      ],
    },
    {
      q: '责任链在项目里怎么落地？',
      tag: '实战',
      a: '定义 Handler 接口（handle + setNext），每个实现处理自己关心的部分，处理不了就传给下一个。典型场景：参数校验链、风控规则链、审批流、网关过滤器。Spring 的 Filter 链、Sentinel 的 ProcessorSlotChain 都是。',
      follow: [
        { q: '责任链和装饰器的区别？', a: '装饰器每层都执行并增强；责任链可能某一节就终止，后面的不执行。' },
        { q: '链太长怎么排查？', a: '给每节打日志/埋点，记录进入与耗时；必要时做短路和并行分支。' },
      ],
    },
    {
      q: 'Spring 里用到了哪些设计模式？',
      tag: '必答',
      a: '按调用链记：单例（Bean）、工厂（BeanFactory/FactoryBean）、代理（AOP）、模板方法（JdbcTemplate）、观察者（ApplicationEvent）、策略（Resource）、适配器（HandlerAdapter）、责任链（Filter/Interceptor）。别背清单，挑三个讲清在哪用。',
      follow: [
        { q: 'BeanFactory 和 FactoryBean 的区别？', a: 'BeanFactory 是容器本身；FactoryBean 是「生产 Bean 的 Bean」，<code>getBean("&amp;x")</code> 拿工厂，<code>getBean("x")</code> 拿产品。' },
      ],
    },
  ],
  code: {
    label: '策略 + 工厂：把 if-else 抽干净',
    src: `public interface PayStrategy {
    void pay(BigDecimal amount);
}

@Component("ALIPAY")
class AliPayStrategy implements PayStrategy { ... }

@Component("WECHAT")
class WechatPayStrategy implements PayStrategy { ... }

@Service
public class PayService {
    // Spring 自动注入：key 是 bean 名
    @Autowired
    private Map<String, PayStrategy> strategies;

    public void pay(String channel, BigDecimal amount) {
        PayStrategy s = strategies.get(channel);
        if (s == null) throw new IllegalArgumentException("不支持的渠道: " + channel);
        s.pay(amount);
    }
}
// 新增渠道 = 新增一个 @Component，PayService 一行不改`,
  },
  traps: [
    '背 23 个模式的定义，却说不出项目里哪个地方用了、解决了什么变化。',
    '把「用了设计模式」当目的，简单逻辑硬拆成七八个类。',
    '混淆代理和装饰器：一个控制访问，一个增强功能。',
  ],
  links: [
    { t: 'Refactoring.Guru · Design Patterns', y: '2024', url: 'https://refactoringguru.cn/design-patterns' },
    { t: 'Spring 中的设计模式（JavaGuide）', y: '2024', url: 'https://javaguide.cn/system-design/framework/spring/spring-design-patterns-summary.html' },
  ],
  quiz: [
    {
      q: '枚举单例相比 DCL 的最大优势是？',
      options: ['性能更高', '代码更短', '防反射与反序列化破坏', '支持懒加载'],
      answer: 2,
      why: 'JVM 保证枚举实例唯一，反射创建会抛异常，反序列化也返回同一实例。',
    },
    {
      q: '下面哪个模式最适合「参数校验链」？',
      options: ['策略', '责任链', '观察者', '建造者'],
      answer: 1,
      why: '校验规则逐节传递，不通过即终止，符合责任链。',
    },
    {
      q: 'java.io 的流式包装属于哪种模式？',
      options: ['代理', '适配器', '装饰器', '工厂'],
      answer: 2,
      why: '每层包装都增强功能且可叠加，是典型装饰器。',
    },
  ],
};
