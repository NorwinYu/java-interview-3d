/** 轨道 D · 框架与分布式 */

export const D1 = {
  id: 'spring-ioc',
  track: 'D',
  num: 'D1',
  title: 'Spring IoC 与循环依赖',
  kicker: 'Bean 生命周期 · 三级缓存',
  sub: '三级缓存不是「多一层保险」，是为了让 AOP 代理晚一点生',
  scene: 'spring',
  altScenes: [{ id: 'beanlife', label: 'Bean 生命周期' }, { id: 'circular', label: '循环依赖' }, { id: 'di', label: '依赖注入' }, { id: 'aopfail', label: 'AOP 失效' }],
  status: 'ready',
  freq: '必考',
  intuition:
    '循环依赖的本质是「A 要 B、B 要 A」，Spring 的解法是<em>提前暴露半成品</em>：A 刚实例化、还没填属性时，就把一个能拿到 A 的工厂放进三级缓存，B 需要 A 时先拿这个半成品。三级而不是两级，是因为 A 可能要被 AOP 代理——代理正常要等初始化之后才生成，只有真被循环引用到时才通过这个工厂提前生成。',
  numbers: [
    { v: '3', l: '级缓存' },
    { v: '9', l: '生命周期步骤' },
    { v: '12', l: 'refresh 步骤' },
    { v: '2', l: '种循环依赖可解' },
  ],
  mechanism: [
    'IoC 容器启动时先读 BeanDefinition（XML / 注解 / 配置类），注册到 BeanDefinitionRegistry，再按需实例化。',
    '生命周期：实例化（构造器）→ 属性填充 → Aware 回调（BeanName / BeanClassLoader / BeanFactory）→ BeanPostProcessor 前置（ApplicationContextAware 和 @PostConstruct 都在这一步，分别由 ApplicationContextAwareProcessor、CommonAnnotationBeanPostProcessor 回调）→ 初始化（afterPropertiesSet → init-method）→ BeanPostProcessor 后置（AOP 代理在这里生成）→ 使用 → 销毁。',
    '三级缓存：<code>singletonObjects</code>（一级，成品）、<code>earlySingletonObjects</code>（二级，半成品）、<code>singletonFactories</code>（三级，ObjectFactory）。',
    'getSingleton 顺序：一级命中直接返回；否则看二级；否则从三级拿工厂，调用 <code>getObject()</code> 得到早期引用，放进二级并删除三级。',
    '为什么要三级：如果只有二级，所有 Bean 在实例化后就要立刻决定「是否生成代理」，会破坏 AOP 的正常时机；三级存的是工厂，只有在真的发生循环依赖、需要提前引用时才调用，代理对象可以延迟到那一刻生成。',
    '构造器注入的循环依赖无解：对象还没实例化，无法提前暴露引用；原型（prototype）Bean 也无解，因为不缓存。',
    'BeanFactoryPostProcessor vs BeanPostProcessor：前者在 BeanDefinition 加载后、实例化前修改元数据；后者在 Bean 初始化前后处理实例。',
    '自动配置：<code>@SpringBootApplication</code> = <code>@SpringBootConfiguration</code> + <code>@EnableAutoConfiguration</code> + <code>@ComponentScan</code>；<code>@EnableAutoConfiguration</code> 通过 ImportSelector 读取 <code>AutoConfiguration.imports</code>，再按 <code>@ConditionalOnClass</code> 等条件筛选生效。',
    'refresh() 十二步：prepareRefresh → obtainFreshBeanFactory → prepareBeanFactory → postProcessBeanFactory → invokeBeanFactoryPostProcessors → registerBeanPostProcessors → initMessageSource → initApplicationEventMulticaster → onRefresh → registerListeners → finishBeanFactoryInitialization → finishRefresh。',
  ],
  qa: [
    {
      q: 'Spring 怎么解决循环依赖？',
      tag: '必答',
      a: '用三级缓存提前暴露引用。A 实例化后、填属性前，把「能拿到 A 的 ObjectFactory」放进三级缓存；填充属性时发现依赖 B，去创建 B；B 填充属性时依赖 A，从三级缓存拿到 A 的早期引用（必要时在这里生成 AOP 代理）放进二级缓存，B 完成创建；A 继续填充，最后 A、B 都进一级缓存。',
      follow: [
        { q: '为什么需要三级，两级不够吗？', a: '两级能解决「普通 Bean」的循环依赖，有 AOP 时技术上也能做，但代价是打乱代理时机：如果只有二级，每个 Bean 实例化后就得立刻决定要不要生成代理，而正常流程里代理是在初始化后的 BeanPostProcessor 里生成的。三级存工厂，把「是否提前生成代理」推迟到真正被依赖时。' },
        { q: '构造器注入的循环依赖为什么不行？', a: '构造器注入要求先有依赖才能实例化，A 和 B 互相要求对方先存在，连「半成品」都没有，无法提前暴露。Spring 会直接抛 BeanCurrentlyInCreationException。' },
        { q: 'prototype 作用域的循环依赖呢？', a: '也不支持，prototype 不缓存，无法提前暴露；而且每次请求都新建，语义上也无法确定用哪个实例。' },
      ],
    },
    {
      q: 'Bean 的生命周期讲一下。',
      tag: '必答',
      a: '实例化 → 属性填充 → Aware 回调 → BPP.before → @PostConstruct/afterPropertiesSet/init-method → BPP.after（生成 AOP 代理）→ 使用 → @PreDestroy/destroy。',
      follow: [
        { q: '@PostConstruct 和 afterPropertiesSet 谁先？', a: '@PostConstruct 先（由 CommonAnnotationBeanPostProcessor 处理），然后 afterPropertiesSet，最后 init-method。' },
        { q: 'AOP 代理是在哪一步生成的？', a: '初始化后的 BeanPostProcessor#postProcessAfterInitialization，由 AbstractAutoProxyCreator 判断是否需要代理并生成。' },
        { q: '销毁回调的顺序？', a: '@PreDestroy → DisposableBean#destroy → destroy-method；单例 Bean 在容器关闭时销毁，prototype 不归容器管。' },
      ],
    },
    {
      q: 'BeanFactory 和 ApplicationContext 的区别？',
      tag: '基础',
      a: 'BeanFactory 是最底层的容器，只提供 Bean 的获取和管理，默认延迟加载；ApplicationContext 是它的超集，增加了国际化、事件发布、资源加载、环境抽象，且默认在启动时预实例化所有非懒加载单例，并自动注册各类后置处理器（裸 BeanFactory 要手动 addBeanPostProcessor）。',
      follow: [
        { q: 'FactoryBean 是什么？', a: '一种特殊的 Bean，用来创建其他 Bean；<code>getBean("&amp;name")</code> 拿工厂本身，<code>getBean("name")</code> 拿它生产的产品。MyBatis 的 MapperFactoryBean 就是例子。' },
        { q: 'ApplicationContext 的事件机制？', a: '基于观察者模式，ApplicationEventPublisher 发布事件，ApplicationListener 监听；内置 ContextRefreshedEvent、ContextClosedEvent 等。' },
      ],
    },
    {
      q: 'Spring Boot 自动配置的原理？',
      tag: '高频',
      a: '@SpringBootApplication 的 @EnableAutoConfiguration 通过 ImportSelector（实现是 DeferredImportSelector，等用户配置类解析完才处理，@ConditionalOnMissingBean 才判断得准）读各 jar 的 AutoConfiguration.imports（2.7 前是 spring.factories），再用条件注解过滤后注册成 BeanDefinition。',
      follow: [
        { q: '怎么排除某个自动配置？', a: '<code>@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)</code>，或配置文件 <code>spring.autoconfigure.exclude</code>。' },
        { q: '怎么自定义 starter？', a: '一个 autoconfigure 模块放配置类和条件注解，一个 starter 模块只做依赖聚合；在 imports 文件里注册配置类。' },
        { q: '条件注解的原理？', a: '实现 Condition 接口的 matches 方法，在解析配置类时评估；@ConditionalOnClass 用类加载器判断类是否存在。' },
      ],
    },
  ],
  code: {
    label: '三级缓存的关键代码（简化）',
    src: `protected Object getSingleton(String beanName, boolean allowEarlyReference) {
    Object singleton = singletonObjects.get(beanName);        // ① 一级：成品
    if (singleton == null && isSingletonCurrentlyInCreation(beanName)) {
        singleton = earlySingletonObjects.get(beanName);      // ② 二级：半成品
        if (singleton == null && allowEarlyReference) {
            ObjectFactory<?> factory = singletonFactories.get(beanName); // ③ 三级
            if (factory != null) {
                singleton = factory.getObject();              // 可能在这里生成 AOP 代理
                earlySingletonObjects.put(beanName, singleton);
                singletonFactories.remove(beanName);
            }
        }
    }
    return singleton;
}

// 实例化后、填充属性前，把工厂放进三级缓存
addSingletonFactory(beanName, () -> getEarlyBeanReference(beanName, mbd, bean));`,
  },
  traps: [
    '说「三级缓存是为了性能」——它是为了 AOP 代理的生成时机，不是性能。',
    '认为「所有循环依赖都能解决」——构造器注入和 prototype 都不行。',
    '把 BeanFactoryPostProcessor 和 BeanPostProcessor 混为一谈：前者改 BeanDefinition，后者改 Bean 实例。',
  ],
  links: [
    { t: 'Spring Framework · Container Overview', y: '6.x', url: 'https://docs.spring.io/spring-framework/reference/core/beans/basics.html' },
    { t: 'Spring Boot · Auto-configuration', y: '3.x', url: 'https://docs.spring.io/spring-boot/reference/using/auto-configuration.html' },
  ],
  quiz: [
    {
      q: '三级缓存中，二级缓存存放的是？',
      options: ['BeanDefinition', '完整的 Bean', '提前暴露的半成品 Bean', 'ObjectFactory'],
      answer: 2,
      why: '一级是成品，二级是提前暴露的早期引用（可能是代理），三级是 ObjectFactory 工厂。',
    },
    {
      q: '下面哪种循环依赖 Spring 无法解决？',
      options: ['setter 注入', '字段注入', '构造器注入', 'AOP 代理 + setter'],
      answer: 2,
      why: '构造器注入要求依赖先就绪才能实例化，无法提前暴露半成品。',
    },
    {
      q: 'AOP 代理通常在哪个阶段生成？',
      options: ['实例化时', '属性填充时', '初始化后的 BeanPostProcessor', '销毁时'],
      answer: 2,
      why: 'AbstractAutoProxyCreator 在 postProcessAfterInitialization 阶段判断并生成代理。',
    },
  ],
};

export const D2 = {
  id: 'spring-tx',
  track: 'D',
  num: 'D2',
  title: 'AOP 与事务',
  kicker: '代理链 · 传播行为 · 失效场景',
  sub: '事务失效的 90%，是「this 调用没走代理」',
  scene: 'aop',
  altScenes: [{ id: 'aop', label: 'AOP 代理' }, { id: 'propagation', label: '事务传播' }, { id: 'isolation', label: '隔离级别' }, { id: 'txfail', label: '事务失效' }],
  status: 'ready',
  freq: '必考',
  intuition:
    'Spring 事务是<em>代理上的一个环绕通知</em>：方法被代理包住，进方法前开事务、出方法后提交或回滚。所以一切「没走代理」的调用都不会有事务——自调用、private、final、new 出来的对象，问题都出在这一句上。',
  numbers: [
    { v: '7', l: '传播行为' },
    { v: '2', l: '代理方式' },
    { v: '5+', l: '失效场景' },
    { v: 'rollbackFor', l: '最常漏的配置' },
  ],
  mechanism: [
    '两种代理：JDK 动态代理（基于接口，Proxy + InvocationHandler）、CGLIB（生成子类，不能代理 final 类/方法）。Spring Boot 2.x 起默认 <code>proxyTargetClass=true</code>，即默认 CGLIB。',
    '五种通知：Before、AfterReturning、AfterThrowing、After（finally）、Around（最强，可控制是否执行目标方法）。5.2.7 起同切面顺序：Around 前→Before→目标方法→AfterReturning/AfterThrowing→After→Around 后。',
    '织入时机：Spring AOP 是运行时代理；AspectJ 是编译期/加载期织入，性能更好但需要额外编译步骤。',
    '事务本质：<code>TransactionInterceptor</code> 拦截方法，通过 <code>PlatformTransactionManager</code> 开启/提交/回滚，底层是数据库连接上的 setAutoCommit + commit/rollback；连接由 TransactionSynchronizationManager 用 ThreadLocal 绑定到当前线程，所以换线程事务就断。',
    '七种传播：REQUIRED（默认，加入当前事务，没有就新建）、REQUIRES_NEW（挂起当前，新建独立事务）、NESTED（嵌套，savepoint，内层回滚不影响外层）、SUPPORTS、NOT_SUPPORTED、MANDATORY、NEVER。',
    '失效场景：自调用（this 调用不走代理）、private/final 方法、异常被 catch 没抛出、抛的是检查异常且没配 rollbackFor、多线程、类没被 Spring 管理、数据库引擎不支持事务。',
    'REQUIRES_NEW vs NESTED：前者是两个独立事务，内层提交后外层回滚不影响内层；后者共用一个连接，内层用 savepoint，外层回滚会连带内层。',
    'MyBatis：<code>#{}</code> 是预编译占位符（PreparedStatement），<code>${}</code> 是字符串拼接（有 SQL 注入风险，动态表名/排序时才用）。',
    'MyBatis 缓存：一级缓存是 SqlSession 级（默认开，同一会话内命中），二级缓存是 Mapper 级（需 <code>&lt;cache/&gt;</code> 开启，跨会话，要求可序列化）。',
  ],
  qa: [
    {
      q: 'Spring 事务在哪些情况下会失效？',
      tag: '必答',
      a: '核心是「没走代理」：同类内 this 调用、private 方法、final 方法/类（CGLIB 无法重写）。其次是「代理走了但没生效」：异常被 catch 吞掉、抛的是检查异常而没配 <code>rollbackFor = Exception.class</code>、事务方法内开了新线程、类没被 Spring 管理（自己 new 的）、存储引擎不支持事务（MyISAM）。',
      follow: [
        { q: '自调用怎么解决？', a: '三种：把方法拆到另一个 Bean 里注入调用；<code>AopContext.currentProxy()</code> 拿到代理再调用（需开启 exposeProxy）；注入自己（@Lazy 打破循环）。' },
        { q: '为什么 private 方法不行？', a: 'JDK 代理基于接口，CGLIB 基于子类重写，private 方法无法被重写，代理拦不到。' },
        { q: '为什么建议显式写 rollbackFor？', a: '默认只对 RuntimeException 和 Error 回滚，受检异常（IOException 等）不会回滚，容易埋雷。' },
      ],
    },
    {
      q: '事务的传播行为有哪些？',
      tag: '高频',
      a: 'REQUIRED（默认，有则加入、无则新建）、REQUIRES_NEW（总是新建，挂起当前）、NESTED（嵌套，savepoint）、SUPPORTS（有则加入、无则非事务）、NOT_SUPPORTED（非事务执行，挂起当前）、MANDATORY（必须在事务中，否则抛异常）、NEVER（必须不在事务中）。',
      follow: [
        { q: 'REQUIRES_NEW 在什么场景用？', a: '主流程失败也要保留下来的操作，比如记录操作日志、发送补偿消息；但要注意它会占用两个数据库连接，高并发下可能连接池耗尽。' },
        { q: 'NESTED 内层回滚，外层会怎样？', a: '内层回滚到 savepoint，外层可以继续，也可以选择整体回滚；如果外层回滚，内层已提交的部分也会回滚（同一个物理事务）。' },
      ],
    },
    {
      q: 'JDK 动态代理和 CGLIB 的区别？',
      tag: '高频',
      a: 'JDK 代理要求目标类实现接口，运行时生成实现同一接口的代理类，通过 InvocationHandler 转发；CGLIB 通过字节码生成目标类的子类，重写方法，不要求接口，但不能代理 final 类/方法。Spring 默认有接口用 JDK，无接口用 CGLIB；Boot 2.x 默认强制 CGLIB。',
      follow: [
        { q: '性能差异大吗？', a: '创建代理时 CGLIB 更慢（要生成字节码），调用时 JDK 8+ 差距已经很小；Spring 会缓存代理类，运行时差异可以忽略。' },
        { q: '为什么 Boot 2.x 默认改 CGLIB？', a: '避免「注入接口才走 JDK、注入实现类又失败」的困惑，统一用 CGLIB 行为更一致。' },
      ],
    },
    {
      q: '#{} 和 ${} 的区别？',
      tag: '基础',
      a: '<code>#{}</code> 会生成 PreparedStatement 的 <code>?</code> 占位符，参数由 JDBC 转义，能防 SQL 注入，还能复用执行计划；<code>${}</code> 是直接字符串替换，有注入风险，只应在动态表名、动态列名、order by 这类不能用占位符的地方使用，且必须白名单校验。',
      follow: [
        { q: 'order by 为什么不能用 #{}？', a: '预编译参数只能是值，不能是标识符（表名/列名）；排序字段是 SQL 结构的一部分，只能用 ${} 并做白名单。' },
        { q: 'MyBatis 一级缓存什么时候失效？', a: '同一个 SqlSession 内，执行 update/delete/insert 会清空；不同 SqlSession 不共享；Spring 集成后没有事务时每次 Mapper 调用都是新 SqlSession（一级缓存等于失效），同一事务内才复用同一个 SqlSession。' },
      ],
    },
  ],
  code: {
    label: '事务失效的典型写法与修法',
    src: `@Service
public class OrderService {
    @Autowired private OrderMapper orderMapper;

    // ❌ 自调用：this.create() 不走代理，@Transactional 失效
    public void placeOrder(Order o) {
        this.create(o);
    }

    @Transactional
    public void create(Order o) { orderMapper.insert(o); }
}

// ✅ 方案一：拆到另一个 Bean
@Service
public class OrderTxService {
    @Transactional
    public void create(Order o) { ... }
}

// ✅ 方案二：拿到当前代理
@Service
public class OrderService {
    public void placeOrder(Order o) {
        ((OrderService) AopContext.currentProxy()).create(o);
    }
}
// 需开启：@EnableAspectJAutoProxy(exposeProxy = true)

// ✅ 方案三：注入自己（@Lazy 避免循环依赖）
@Autowired @Lazy private OrderService self;`,
  },
  traps: [
    '只答「异常被 catch」——自调用才是最高频的失效原因。',
    '认为 @Transactional 加在接口方法上一定生效——Spring 5.0 起 JDK 和 CGLIB 代理都能识别，但 AspectJ 织入模式不认接口上的注解，官方仍建议加在实现类上。',
    '忽略 REQUIRES_NEW 会占用额外连接，高并发下可能拖垮连接池。',
  ],
  links: [
    { t: 'Spring Framework · Transaction Management', y: '6.x', url: 'https://docs.spring.io/spring-framework/reference/data-access/transaction.html' },
    { t: 'Spring Framework · AOP Proxies', y: '6.x', url: 'https://docs.spring.io/spring-framework/reference/core/aop/proxying.html' },
  ],
  quiz: [
    {
      q: '同类内 this 调用带 @Transactional 的方法，事务会？',
      options: ['正常生效', '失效', '抛异常', '变成只读事务'],
      answer: 1,
      why: 'this 是原始对象，不经过代理，事务拦截器根本不会被调用。',
    },
    {
      q: '默认情况下，抛出哪种异常不会回滚？',
      options: ['RuntimeException', 'Error', 'IOException（受检异常）', 'NullPointerException'],
      answer: 2,
      why: '默认只对 RuntimeException 和 Error 回滚，受检异常需要显式 rollbackFor。',
    },
    {
      q: 'REQUIRES_NEW 的行为是？',
      options: ['加入当前事务', '挂起当前事务，新建独立事务', '必须存在事务否则报错', '以非事务方式执行'],
      answer: 1,
      why: 'REQUIRES_NEW 会挂起外层事务，开启一个全新事务，两者互不影响。',
    },
  ],
};

export const D3 = {
  id: 'mq',
  track: 'D',
  num: 'D3',
  title: '消息队列与分布式事务',
  kicker: '可靠性 · 幂等 · 分布式事务',
  sub: '分布式系统里，至少一次是常态，幂等是义务',
  scene: 'mq',
  altScenes: [{ id: 'idempotent', label: '幂等' }, { id: 'dtx', label: '分布式事务' }, { id: 'halfmsg', label: '半消息/回查' }, { id: 'mqsem', label: 'MQ 语义' }, { id: 'dtx2', label: '事务方案' }, { id: 'mqadmin', label: 'mqadmin' }, { id: 'mqpick', label: '选型对比' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '消息队列的所有问题都能拆成三段：<em>生产端发得出、Broker 存得住、消费端收得对</em>。可靠性靠「确认 + 重试 + 持久化」，一致性靠「幂等 + 去重 + 对账」，顺序性靠「单分区 + 单消费者」。剩下的都是这三件事的组合。',
  numbers: [
    { v: '3', l: '段可靠性' },
    { v: 'ISR', l: 'Kafka 同步副本' },
    { v: '2PC/TCC', l: '分布式事务' },
    { v: '64', l: '雪花算法位数' },
  ],
  mechanism: [
    'Kafka 架构：Producer → Broker（Topic 分 Partition，Partition 有 Leader/Follower）→ Consumer Group。分区数决定并行度，副本数决定可用性。',
    'ISR（In-Sync Replicas）：与 Leader 保持同步的副本集合；<code>acks=all</code> 要求所有 ISR 确认，<code>min.insync.replicas</code> 控制最少同步副本数。HW 是消费者可见的最大 offset。',
    '消息不丢三段：生产端 <code>acks=all</code> + 重试；Broker 多副本 + 刷盘（RocketMQ 同步刷盘）；消费端关闭自动提交，处理完再手动 ack。',
    '重复消费不可避免（至少一次语义），必须靠消费端幂等：唯一索引、去重表、状态机、业务 token。',
    '顺序消息：Kafka 只能保证单分区有序，按业务 key 路由到同一分区；RocketMQ 用 MessageQueueSelector 把同一业务 key 发到同一队列，消费端单线程消费。',
    'RocketMQ 事务消息：先发半消息（对消费者不可见）→ 执行本地事务 → commit/rollback；若 Broker 长时间没收到确认，会回查生产者的本地事务状态。',
    '分布式事务方案：2PC（强一致、阻塞）、TCC（Try-Confirm-Cancel，业务侵入大）、Saga（长事务、补偿）、本地消息表（最终一致）、事务消息（RocketMQ）、Seata（AT/TCC/Saga/XA）。',
    '分布式 ID：UUID（无序、太长）、数据库自增（单点）、号段模式（Leaf-segment，批量取号）、雪花算法（时间戳 + 机器 ID + 序列号，注意时钟回拨）、Redis INCR。',
    '限流算法：计数器（临界问题）、滑动窗口（Sentinel 用）、漏桶（恒定速率）、令牌桶（允许突发，Guava RateLimiter）。',
    '幂等设计：唯一索引兜底、状态机（只允许特定状态流转）、去重表（token + 唯一键）、分布式锁（短临界区）。',
  ],
  qa: [
    {
      q: '怎么保证消息不丢失？',
      tag: '必答',
      a: '分三段。生产端：<code>acks=all</code>（或 RocketMQ 同步发送）+ 失败重试 + 本地消息表兜底。Broker：多副本 + <code>min.insync.replicas ≥ 2</code>，必要时同步刷盘。消费端：关闭自动提交 offset，业务处理成功后再手动提交；失败进重试队列/死信队列。',
      follow: [
        { q: 'acks=all 的性能代价？', a: '要等所有 ISR 副本写入日志并确认，延迟高于 acks=1；通常配合批量发送、压缩、异步发送来抵消。' },
        { q: '消费端什么时候提交 offset？', a: '处理完业务逻辑之后提交；先提交再处理，一旦处理失败消息就丢了。' },
      ],
    },
    {
      q: '怎么保证消息不被重复消费？',
      tag: '必答',
      a: 'MQ 只能做到「至少一次」，重复是常态，所以要在消费端做幂等。最稳的是数据库唯一索引兜底；其次是去重表（消息 ID 唯一键）、状态机（已处理的状态不再处理）、Redis setnx 短期去重。注意幂等要覆盖「并发重复」而不只是「先后重复」。',
      follow: [
        { q: '为什么不能靠 MQ 保证 exactly once？', a: '网络分区下无法同时保证「不丢」和「不重」（两将军问题），工程上只能选至少一次 + 消费端幂等。' },
        { q: '去重表怎么设计？', a: '以消息唯一 ID 或业务单号做唯一索引，插入成功才处理，重复插入直接忽略；表要定期清理或分区。' },
      ],
    },
    {
      q: '分布式事务有哪些方案？怎么选？',
      tag: '高频',
      a: '强一致选 2PC/XA（性能差、阻塞）；业务侵入可接受选 TCC（Try 预留、Confirm 确认、Cancel 取消，要处理空回滚和悬挂）；长流程选 Saga（每步有补偿）；最终一致选本地消息表或 RocketMQ 事务消息；Seata 的 AT 模式对业务无侵入（自动生成 undo log 回滚），适合大多数场景。',
      follow: [
        { q: 'TCC 的空回滚和悬挂是什么？', a: '空回滚：Try 没执行，Cancel 先到了，需要记录事务状态直接返回成功；悬挂：Cancel 先执行，Try 后到，需要拒绝执行 Try。' },
        { q: 'AT 模式的原理？', a: '拦截 SQL，解析出前后镜像写 undo log；提交时先注册分支再异步提交；回滚时用 undo log 反向补偿。全局锁保证隔离性。' },
      ],
    },
    {
      q: '分布式 ID 怎么生成？',
      tag: '高频',
      a: '雪花算法：1 位符号 + 41 位时间戳 + 10 位机器 ID + 12 位序列号，单机每毫秒 4096 个，趋势递增，适合做数据库主键。缺点是依赖时钟，回拨会导致重复。号段模式（Leaf）一次取一批 ID 缓存在本地，减少 DB 压力，但重启会浪费一段。',
      follow: [
        { q: '时钟回拨怎么处理？', a: '小回拨等待追平，大回拨直接拒绝服务并告警；或用备用 workerId、历史时间戳检测。' },
        { q: '为什么不用 UUID 做主键？', a: '无序导致 B+ 树页分裂、插入性能差；32 字符占用空间，二级索引膨胀。' },
      ],
    },
    {
      q: '常见的限流算法有哪些？',
      tag: '高频',
      a: '计数器（固定窗口，临界点可能双倍流量）、滑动窗口（把窗口切细，Sentinel 用）、漏桶（恒定速率流出，削峰但不允许突发）、令牌桶（匀速放令牌，允许一定突发，Guava RateLimiter）。分布式限流用 Redis + Lua 做滑动窗口，或 Sentinel 集群流控。',
      follow: [
        { q: '令牌桶和漏桶的区别？', a: '漏桶限制的是「流出速率」，请求先入桶；令牌桶限制的是「平均速率」，但桶里攒的令牌允许瞬时突发。' },
        { q: '限流和熔断的区别？', a: '限流是「主动拒绝超出容量的请求」，熔断是「下游故障时快速失败，避免雪崩」；Sentinel 两者都支持。' },
      ],
    },
    {
      q: '分布式锁怎么选型？Redis、ZK、etcd、数据库各适合什么？',
      tag: '必答',
      a: 'Redis 性能高、接入简单，但主从异步复制可能丢锁；ZK/etcd 用会话或租约 + 强一致，适合正确性优先；数据库唯一索引/行锁最简单，但性能和扩展性差。无论选哪个，都要有过期/续期、误删校验、业务幂等和 fencing token 兜底。',
      follow: [
        { q: 'RedLock 到底可靠吗？', a: '它依赖各节点时钟和多数派，Kleppmann 与 antirez 争论的核心是时钟漂移与 GC 停顿；强一致场景优先 ZK/etcd。' },
        { q: 'fencing token 怎么用？', a: '锁服务发放单调递增令牌，写存储时带上令牌，存储拒绝比已见令牌更小的写，防止旧持有者复活。' },
        { q: 'etcd 的锁怎么实现？', a: '租约绑定 key，事务 compare create_revision=0 创建；抢不到就 watch 前一个 revision，租约到期自动删除，revision 可当 fencing token。' },
      ],
    },
  ],
  code: {
    label: 'RocketMQ 事务消息 + 消费端幂等',
    src: `// 生产端：半消息 → 本地事务 → 提交/回滚
TransactionMQProducer producer = new TransactionMQProducer("order_tx");
producer.setTransactionListener(new TransactionListener() {
    public LocalTransactionState executeLocalTransaction(Message msg, Object arg) {
        try {
            orderService.createOrder(arg);          // 本地事务
            return LocalTransactionState.COMMIT_MESSAGE;
        } catch (Exception e) {
            return LocalTransactionState.ROLLBACK_MESSAGE;
        }
    }
    public LocalTransactionState checkLocalTransaction(MessageExt msg) {
        return orderService.exists(msg.getKeys())   // Broker 回查
             ? LocalTransactionState.COMMIT_MESSAGE
             : LocalTransactionState.ROLLBACK_MESSAGE;
    }
});
producer.sendMessageInTransaction(msg, order);

// 消费端：唯一索引兜底幂等
@RocketMQMessageListener(topic = "order_tx", consumerGroup = "g1")
public class OrderConsumer implements RocketMQListener<OrderMsg> {
    public void onMessage(OrderMsg msg) {
        try {
            orderMapper.insertIgnore(msg);          // 唯一键冲突则忽略
        } catch (DuplicateKeyException e) {
            log.info("重复消息，忽略: {}", msg.getMsgId());
        }
    }
}`,
  },
  traps: [
    '说「消息队列保证 exactly once」——主流 MQ 只保证至少一次，业务幂等要自己做。',
    '认为「顺序消息 = 全局有序」——Kafka 只保证单分区有序，RocketMQ 只保证单队列有序。',
    '选分布式事务方案时只说「用 Seata」，说不出 AT/TCC 的适用边界和补偿逻辑。',
  ],
  links: [
    { t: 'Kafka Documentation · Design', y: '3.x', url: 'https://kafka.apache.org/documentation/#design' },
    { t: 'RocketMQ · Transaction Message', y: '5.x', url: 'https://rocketmq.apache.org/docs/featureBehavior/04transactionmessage/' },
    { t: 'Seata · AT Mode', y: '2.x', url: 'https://seata.apache.org/docs/user/mode/at/' },
  ],
  quiz: [
    {
      q: 'Kafka 中 acks=all 的含义是？',
      options: ['只等 Leader 写入', '等所有 ISR 副本确认', '不等待确认', '等消费者确认'],
      answer: 1,
      why: 'acks=all 表示所有同步副本（ISR）都写入成功才返回，配合 min.insync.replicas 保证不丢。',
    },
    {
      q: '雪花算法中，时钟回拨最直接的后果是？',
      options: ['ID 变长', '生成重复 ID', '性能下降', '机器 ID 冲突'],
      answer: 1,
      why: '时间戳回退会生成与之前相同的时间戳段，若序列号也相同就会重复。',
    },
    {
      q: 'TCC 中的「悬挂」指的是？',
      options: ['Try 执行了但 Confirm 没来', 'Cancel 先于 Try 执行', '事务一直不提交', '资源被锁死'],
      answer: 1,
      why: 'Cancel 先到、Try 后到，Try 预留的资源就永远悬着，需要在 Try 时检查事务状态并拒绝。',
    },
  ],
};
