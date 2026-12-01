/** 补充：手写组件 / Spring 源码 */

export const H6 = {
  id: 'handwrite',
  track: 'H',
  num: 'H6',
  title: '手写组件',
  kicker: 'LRU · 线程池 · 限流器 · 文件系统',
  sub: '面试让你手写，其实在考「边界与并发」',
  scene: 'handwrite',
  altScenes: [{ id: 'lru', label: 'LRU' }, { id: 'fs', label: '内存文件系统' }],
  status: 'ready',
  freq: '必考',
  intuition:
    '手写题不考背代码，考你能不能<em>先讲数据结构、再讲并发边界、最后补异常与容量</em>。LRU 考哈希+双向链表，线程池考队列+状态机，限流器考时间窗口，一致性哈希考环与虚拟节点。',
  numbers: [
    { v: 'O(1)', l: 'LRU get/put' },
    { v: '2', l: '限流：令牌桶/漏桶' },
    { v: '2^n', l: '环形数组' },
    { v: '150', l: '虚拟节点常见数' },
  ],
  mechanism: [
    'LRU：HashMap + 双向链表，get 命中移到头部，put 超容量淘汰尾部；并发版用分段锁或 ConcurrentHashMap + 有序结构。',
    'LFU：频率桶 + 双向链表，按频次分层，O(1) 淘汰最小频次；实现比 LRU 复杂，考得少。',
    '线程池：阻塞队列 + 核心/最大线程数 + 拒绝策略 + 状态机；关键是「先入队再扩容」和 ctl 位运算。',
    '限流器：令牌桶按速率放令牌、桶满丢弃；漏桶恒定流出；滑动窗口用环形数组统计。',
    '布隆过滤器：位数组 + k 个哈希，插入置位、查询全 1 才「可能存在」；要讲误判率与不能删除。',
    '一致性哈希：环 + 虚拟节点，节点增减只影响相邻区间；虚拟节点解决倾斜。',
    '跳表：多层链表 + 随机层高，查找从高层往低层走；Redis ZSet 的实现。',
    '阻塞队列：数组/链表 + 两个条件变量（notEmpty/notFull）+ 锁；put/take 的等待与唤醒。',
    '内存文件系统：dentry 树（TreeMap）+ inode 两层；路径 split 归一化后逐段哈希 O(L)；rm 走 unlink + refs--，句柄未关延迟释放；rename 按路径序锁两个父目录。',
  ],
  qa: [
    {
      q: '手写一个 LRU。',
      tag: '必答',
      a: 'HashMap 存 key → Node，双向链表维护顺序（头新尾旧）。get 命中把节点移到头部；put 已存在则更新并移头，不存在则新建插头，超容量删尾并同步 map。所有操作 O(1)。',
      follow: [
        { q: '并发场景怎么办？', a: '整体加锁最简单；高并发用分段（多个 LRU 分片）或 ConcurrentHashMap + 时间戳近似淘汰。' },
        { q: 'LRU 的缺点？', a: '偶发批量扫描会把热数据冲掉，所以有了 LRU-K / 2Q / W-TinyLFU。' },
      ],
    },
    {
      q: '手写线程池要讲哪些点？',
      tag: '高频',
      a: '核心参数、任务队列、线程工厂、拒绝策略、状态机（RUNNING/SHUTDOWN/STOP/TIDYING/TERMINATED）、ctl 位运算、Worker 的创建与回收。先讲流程（core→队列→max→拒绝），再补并发安全与关闭。',
      follow: [
        { q: '为什么先入队再扩容？', a: '队列是缓冲，先扩容会让线程数在尖峰时暴涨；先入队能把线程稳定在 core。' },
        { q: '怎么保证核心线程不重复创建？', a: 'addWorker 里 CAS 增加 workerCount，失败重试；创建前再检查状态。' },
      ],
    },
    {
      q: '手写一个限流器。',
      tag: '高频',
      a: '令牌桶：按 rate 往桶里放令牌（容量 burst），请求取令牌，取不到就拒绝或等待；用懒计算（按时间差补令牌）避免定时器。分布式限流用 Redis + Lua 做原子扣减。',
      follow: [
        { q: '令牌桶和漏桶的区别？', a: '令牌桶允许突发（桶里攒的令牌），漏桶恒定流出不允许突发。' },
        { q: '怎么做到平滑？', a: 'Guava RateLimiter 的 SmoothBursty 用「下一次可用时间」预分配，避免瞬时打满。' },
      ],
    },
    {
      q: '手写一致性哈希要注意什么？',
      tag: '高频',
      a: '环上放虚拟节点（每个物理节点 100-200 个），key 哈希后顺时针找第一个节点；节点增减只迁移相邻区间。用 TreeMap.ceilingKey 或排序数组 + 二分。',
      follow: [
        { q: '虚拟节点解决什么？', a: '物理节点少时环上分布不均，虚拟节点让分布更均匀。' },
        { q: '怎么处理热点？', a: '热点 key 再加一层随机后缀打散，或单独拆分。' },
      ],
    },
  ],
  code: {
    label: 'LRU（哈希 + 双向链表）',
    src: `class LRUCache {
    class Node { int k, v; Node prev, next; Node(int k, int v) { this.k = k; this.v = v; } }
    private final int cap;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0);

    public LRUCache(int capacity) {
        cap = capacity; head.next = tail; tail.prev = head;
    }
    public int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        moveToHead(n); return n.v;
    }
    public void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) { n.v = value; moveToHead(n); return; }
        if (map.size() == cap) { Node last = tail.prev; remove(last); map.remove(last.k); }
        n = new Node(key, value); map.put(key, n); addFirst(n);
    }
    private void addFirst(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }
    private void remove(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void moveToHead(Node n) { remove(n); addFirst(n); }
}`,
  },
  traps: [
    'LRU 只写 map 不写链表，get/put 不是 O(1)。',
    '线程池手写不讲拒绝策略与关闭。',
    '限流器用定时器补令牌，线程数爆炸。',
    '内存文件系统只写 Map<路径, 内容>：ls O(N)、rename 要改所有子孙 key、硬链接没法表达。',
  ],
  links: [
    { t: 'LeetCode 146 · LRU Cache', y: '2025', url: 'https://leetcode.cn/problems/lru-cache/' },
    { t: 'Guava · RateLimiter', y: '33', url: 'https://github.com/google/guava/wiki/RateLimiterExplained' },
  ],
  quiz: [
    {
      q: 'LRU 的核心结构是？',
      options: ['数组', '哈希 + 双向链表', '红黑树', '堆'],
      answer: 1,
      why: '哈希 O(1) 定位，双向链表 O(1) 移动/删除。',
    },
    {
      q: '令牌桶相比漏桶的优势是？',
      options: ['更省内存', '允许突发流量', '绝对公平', '不需要锁'],
      answer: 1,
      why: '桶里攒的令牌允许短时突发。',
    },
    {
      q: '一致性哈希中虚拟节点的作用是？',
      options: ['加速查询', '让数据分布更均匀', '减少内存', '支持事务'],
      answer: 1,
      why: '物理节点少时环上分布不均，虚拟节点补齐。',
    },
  ],
};

export const D12 = {
  id: 'spring-src',
  track: 'D',
  num: 'D12',
  title: 'Spring 源码',
  kicker: 'refresh · 三级缓存 · 代理时机',
  sub: '高级岗的分水岭：能不能把流程讲到源码方法',
  scene: 'springsrc',
  altScenes: [{ id: 'refreshflow', label: 'refresh 流程' }, { id: 'springext', label: '扩展点' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'Spring 源码题不要从「Bean 是什么」讲起，直接从 <code>refresh()</code> 讲：<em>十二步里哪几步做了什么、循环依赖在三级的哪一步被解决、AOP 代理在哪个后置处理器里生成</em>。能落到方法名，面试官就知道你真读过。',
  numbers: [
    { v: '12', l: 'refresh 步骤' },
    { v: '3', l: '级缓存' },
    { v: '2', l: '个后置处理器关键点' },
    { v: '1', l: '个 BeanDefinition 注册中心' },
  ],
  mechanism: [
    'refresh()：prepareRefresh → obtainFreshBeanFactory → prepareBeanFactory → postProcessBeanFactory → invokeBeanFactoryPostProcessors → registerBeanPostProcessors → initMessageSource → initApplicationEventMulticaster → onRefresh → registerListeners → finishBeanFactoryInitialization → finishRefresh。',
    'BeanDefinition 注册：ConfigurationClassPostProcessor 解析 @Configuration/@Bean/@Import，把定义注册进 BeanDefinitionRegistry。',
    '实例化前：BeanFactoryPostProcessor 修改 BeanDefinition；实例化后：BeanPostProcessor 处理 Bean 实例。',
    '循环依赖：getSingleton 三级缓存；A 实例化后 addSingletonFactory 放三级，B 依赖 A 时从三级拿早期引用（可能在这里生成代理）放二级。',
    'AOP 代理：AbstractAutoProxyCreator.postProcessAfterInitialization 判断是否需要代理；提前引用时走 getEarlyBeanReference。',
    '事务：TransactionInterceptor 是 MethodInterceptor，TransactionAspectSupport 负责开启/提交/回滚（入口 invokeWithinTransaction：createTransactionIfNecessary → proceed → 提交或回滚）。',
    '条件装配：ConditionEvaluator 在解析配置类时评估 @Conditional，决定是否注册。',
    '扩展点：BeanPostProcessor、BeanFactoryPostProcessor、ApplicationListener、InitializingBean、DisposableBean、Aware。',
  ],
  qa: [
    {
      q: '讲一下 refresh() 的关键步骤。',
      tag: '必答',
      a: '十二步里记五个：prepareRefresh → invokeBeanFactoryPostProcessors → registerBeanPostProcessors → onRefresh（Web 容器）→ finishBeanFactoryInitialization（实例化单例 + AOP 代理）。',
      follow: [
        { q: 'BeanFactoryPostProcessor 和 BeanPostProcessor 的区别？', a: '前者改 BeanDefinition（实例化前），后者改 Bean 实例（初始化前后）。前者中 BDRPP 先于普通 BFPP 执行，各自按 PriorityOrdered → Ordered → 其余排序。' },
        { q: 'onRefresh 做什么？', a: 'Spring Boot 在这里创建内嵌 WebServer（Tomcat/Netty）；端口真正开始监听要等到 finishRefresh 阶段由 WebServerStartStopLifecycle 调 start()，此时单例已全部就绪。' },
      ],
    },
    {
      q: '循环依赖在源码里是怎么解的？',
      tag: '必答',
      a: 'doCreateBean 里实例化后、填充属性前把 ObjectFactory 放进三级缓存；getSingleton 依次查一级、二级、三级，三级工厂调 getEarlyBeanReference（必要时生成代理）后放入二级。核心是「提前暴露引用」，且只对单例 + setter/字段注入有效。',
      follow: [
        { q: '为什么构造器注入不行？', a: '对象还没实例化，无法提前暴露引用，直接抛 BeanCurrentlyInCreationException。' },
        { q: 'AOP 代理什么时候生成？', a: '正常情况在初始化后的 postProcessAfterInitialization；循环依赖时在 getEarlyBeanReference 提前生成，并记入 earlyProxyReferences，初始化后不再重复代理，doCreateBean 最后用二级缓存里的早期代理替换返回对象。' },
      ],
    },
    {
      q: 'Spring 的扩展点有哪些？',
      tag: '高频',
      a: '按阶段记：ImportSelector/BFPP（导入并修改 BeanDefinition）→ BeanPostProcessor（包装 Bean/AOP）→ @PostConstruct/InitializingBean → ApplicationListener（事件）；FactoryBean 则用来定制复杂 Bean 的创建。',
      follow: [
        { q: '哪个能改 Bean 的属性？', a: 'BeanPostProcessor 的 postProcessBeforeInitialization 或 postProcessProperties（InstantiationAwareBeanPostProcessor）。' },
      ],
    },
  ],
  code: {
    label: 'refresh 与三级缓存的关键方法',
    src: `public void refresh() {
    prepareRefresh();
    ConfigurableListableBeanFactory bf = obtainFreshBeanFactory();
    prepareBeanFactory(bf);
    postProcessBeanFactory(bf);
    invokeBeanFactoryPostProcessors(bf);      // 解析配置类、注册 BeanDefinition
    registerBeanPostProcessors(bf);           // 注册 BPP
    initMessageSource();
    initApplicationEventMulticaster();
    onRefresh();                              // Boot：启动内嵌容器
    registerListeners();
    finishBeanFactoryInitialization(bf);      // 实例化单例：循环依赖 + AOP
    finishRefresh();
}

// 三级缓存
addSingletonFactory(beanName, () -> getEarlyBeanReference(beanName, mbd, bean));

protected Object getSingleton(String beanName, boolean allowEarlyReference) {
    Object singleton = singletonObjects.get(beanName);          // 一级
    if (singleton == null && isSingletonCurrentlyInCreation(beanName)) {
        singleton = earlySingletonObjects.get(beanName);        // 二级
        if (singleton == null && allowEarlyReference) {
            ObjectFactory<?> f = singletonFactories.get(beanName); // 三级
            if (f != null) { singleton = f.getObject(); earlySingletonObjects.put(beanName, singleton); singletonFactories.remove(beanName); }
        }
    }
    return singleton;
}`,
  },
  traps: [
    '只背生命周期九步，讲不出 refresh 十二步。',
    '说「三级缓存是为了性能」，其实是 AOP 代理时机。',
    '把 BeanFactoryPostProcessor 和 BeanPostProcessor 混用。',
  ],
  links: [
    { t: 'Spring Framework · AbstractApplicationContext', y: '6.x', url: 'https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/context/support/AbstractApplicationContext.html' },
    { t: 'Spring · Bean Lifecycle', y: '6.x', url: 'https://docs.spring.io/spring-framework/reference/core/beans/factory-nature.html' },
  ],
  quiz: [
    {
      q: '解析配置类、注册 BeanDefinition 发生在？',
      options: ['invokeBeanFactoryPostProcessors', 'registerBeanPostProcessors', 'onRefresh', 'finishRefresh'],
      answer: 0,
      why: 'ConfigurationClassPostProcessor 是 BeanFactoryPostProcessor。',
    },
    {
      q: '循环依赖提前暴露的工厂放在？',
      options: ['一级', '二级', '三级', 'BeanDefinition'],
      answer: 2,
      why: 'singletonFactories 是三级缓存，存 ObjectFactory。',
    },
    {
      q: 'Spring Boot 启动内嵌容器在？',
      options: ['prepareRefresh', 'onRefresh', 'finishRefresh', 'refresh 之前'],
      answer: 1,
      why: 'onRefresh 由子类实现，Boot 在这里创建 Tomcat/Netty。',
    },
  ],
};
