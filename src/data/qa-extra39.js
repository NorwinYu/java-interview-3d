export const QA_EXTRA39 = {
  hashmap: [
    { q: 'TreeSet、LinkedHashSet、PriorityQueue、WeakHashMap 分别用在哪？', tag: '高频', a: 'TreeSet 有序去重（红黑树）；LinkedHashSet 保留插入顺序；PriorityQueue 堆，取极值/TopK；WeakHashMap key 弱引用，适合缓存/元数据，key 不可达自动移除。', follow: [{ q: 'WeakHashMap 会泄漏吗？', a: 'key 弱引用，value 若强引用 key 仍会。' }, { q: 'PriorityQueue 线程安全？', a: '不安全，用 PriorityBlockingQueue。' }] },
  ],
  'java-basic': [
    { q: 'static、transient、abstract 各自的作用？', tag: '必考', a: 'static 属于类、类加载时初始化、所有实例共享；transient 修饰字段不参与 Java 序列化；abstract 修饰类/方法，不能实例化、子类必须实现。', follow: [{ q: 'static 初始化顺序？', a: '父类静态→子类静态→实例。' }, { q: 'final 和 static 一起？', a: '常量；只有基本类型或 String 且用常量表达式初始化的才是编译期常量，会内联到使用方（访问它不触发类初始化），其余仍在类初始化时赋值。' }] },
    { q: 'interface 和 abstract class 怎么选？default 方法呢？', tag: '必考', a: '接口表能力、可多实现、JDK8 起有 default/static 方法；抽象类表 is-a、可有状态与构造器、单继承。需要共享状态/模板用抽象类，能力组合用接口。', follow: [{ q: 'default 冲突？', a: '多接口同签名必须重写。' }, { q: '接口能有构造器吗？', a: '不能。' }] },
    { q: 'Spring 常用注解怎么分类？', tag: '必考', a: '按职责分五组：组件（@Component/@Service/@Controller）、注入（@Autowired 按类型、@Resource 按名称）、配置（@Configuration/@Bean/@Conditional）、事务 @Transactional、Web（@RequestMapping/@RequestBody）。', follow: [{ q: '@Autowired 和 @Resource？', a: '前者 Spring 按类型，后者 JSR-250 按名称。' }, { q: '@Component 和 @Bean？', a: '类扫描 vs 方法显式声明。' }] },
    { q: '@Transactional 常用参数有哪些？', tag: '必考', a: 'propagation 传播、isolation 隔离、rollbackFor 异常、readOnly 只读、timeout 超时；默认只回滚 RuntimeException 和 Error。', follow: [{ q: '失效场景？', a: '自调用/private 或 final 方法（Spring 6 之前非 public 都不生效，6.0 起 CGLIB 代理下 protected 和包可见方法也生效）/异常被吞。' }, { q: 'REQUIRES_NEW 用在哪？', a: '日志/审计。' }] },
  ],
  'jvm-adv': [
    { q: 'BIO、NIO、AIO 和 Channel/Buffer/Selector 的关系？', tag: '必考', a: 'BIO 一连接一线程阻塞；NIO 用 Channel + Buffer + Selector 多路复用，一个线程管多连接；AIO 回调。Netty 封装 NIO。', follow: [{ q: 'Buffer 三个属性？', a: 'position/limit/capacity。' }, { q: 'Selector 空轮询？', a: 'JDK bug，Netty 有规避。' }] },
    { q: 'FileChannel 和 mmap 怎么用？', tag: '高频', a: 'FileChannel 支持 transferTo（零拷贝发文件）与 map 映射成 MappedByteBuffer，读写像内存；mmap 适合大文件随机读，注意释放与页错误。', follow: [{ q: 'mmap 会 OOM 吗？', a: '占虚拟内存与页缓存。' }, { q: '和 sendfile？', a: 'sendfile 不经过用户态。' }] },
  ],
  'net-io': [
    { q: 'HTTP/1.1、HTTP/2、HTTP/3 和 QUIC、TLS 的关系？', tag: '必考', a: '1.1 文本+队头阻塞；2 二进制分帧+多路复用，TCP 层仍阻塞；3 基于 QUIC（UDP），0-RTT、无队头阻塞；HTTPS = HTTP + TLS，证书验身份、ECDHE 协商密钥。', follow: [{ q: 'TLS 1.3 快在哪？', a: '1-RTT/0-RTT。' }, { q: 'QUIC 为什么用 UDP？', a: '绕开内核 TCP 与中间设备。' }] },
  ],
};
