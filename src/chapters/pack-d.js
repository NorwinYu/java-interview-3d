import { build, N, E } from '../core/diagram.js';

/* ---------------- D1 Spring Bean 生命周期 ---------------- */
const spring = {
  title: 'Bean 的一生，与三级缓存的三个抽屉',
  legend: [
    { color: '#2f5b8f', dot: true, label: '生命周期', ids: ['inst', 'pop', 'aware', 'bpp1', 'init', 'bpp2'] },
    { color: '#f0cf68', dot: true, label: '三级缓存', ids: ['l3', 'l2', 'l1', 'pool'] },
  ],
  nodes: [
    N('inst', '实例化', -4.6, 2.2, '构造器', { w: 1.7, h: 0.75 }),
    N('pop', '填充属性', -2.3, 2.2, '依赖注入', { w: 1.7, h: 0.75 }),
    N('aware', 'Aware 回调', 0.0, 2.2, 'BeanName / Context', { w: 1.9, h: 0.75 }),
    N('bpp1', 'BPP 前置', 2.4, 2.2, 'beforeInit', { w: 1.7, h: 0.75 }),
    N('init', '初始化', 4.7, 2.2, '@PostConstruct / afterPropertiesSet', { w: 2.1, h: 0.75 }),
    N('bpp2', 'BPP 后置 · AOP', 4.2, 0.9, 'postProcessAfterInitialization', { w: 2.6, h: 0.8 }),
    N('pool', '单例池', 1.0, 0.9, 'singletonObjects（一级）', { w: 2.4, h: 0.8 }),
    N('l3', '三级：工厂', -3.8, -0.8, 'singletonFactories', { w: 2.4, h: 0.75, kind: 'box', d: 0.4 }),
    N('l2', '二级：半成品', -0.6, -0.8, 'earlySingletonObjects', { w: 2.4, h: 0.75, kind: 'box', d: 0.4 }),
    N('l1', '一级：成品', 2.6, -0.8, 'singletonObjects', { w: 2.2, h: 0.75, kind: 'box', d: 0.4 }),
  ],
  edges: [
    E('inst', 'pop'), E('pop', 'aware'), E('aware', 'bpp1'), E('bpp1', 'init'),
    E('init', 'bpp2'), E('bpp2', 'pool'),
    E('l3', 'l2', { dashed: true, color: 'red' }), E('l2', 'l1', { dashed: true, color: 'red' }),
  ],
  steps: [
    { title: '实例化 → 属性填充', text: '先调构造器创建对象，再注入依赖；循环依赖就发生在「填充属性」这一步。', focus: ['inst', 'pop'] },
    { title: '初始化回调', text: '@PostConstruct → afterPropertiesSet → init-method，顺序固定。', focus: ['init'], states: { init: { fill: 'yellow' } } },
    { title: 'AOP 代理在 BPP 后置生成', text: 'AbstractAutoProxyCreator 在这里判断是否需要代理——这就是三级缓存存在的理由。', focus: ['bpp2'], states: { bpp2: { fill: 'red', textColor: '#fff' } } },
    { title: '三级缓存解循环依赖', text: 'A 实例化后把 ObjectFactory 放进三级；B 需要 A 时从三级拿到早期引用，放进二级。', focus: ['l3', 'l2'], states: { l3: { fill: 'red', textColor: '#fff' } } },
    { title: '最终进一级缓存', text: '初始化完成后成品进 singletonObjects，二三级清除。', focus: ['l1', 'pool'], states: { l1: { fill: 'green', textColor: '#fff' } } },
  ],
};

/* ---------------- D2 AOP 与事务 ---------------- */
const aop = {
  title: '代理把方法包住，事务只是其中一个环绕通知',
  nodes: [
    N('call', '调用方', -5.0, 1.7, 'this.create()', { w: 1.8, h: 0.8 }),
    N('proxy', '代理对象', -2.6, 1.7, 'JDK / CGLIB', { w: 1.9, h: 0.85, fill: 'yellow' }),
    N('target', '目标方法', 0.0, 1.7, 'createOrder()', { w: 2.0, h: 0.85 }),
    N('tx', 'TransactionInterceptor', 3.2, 1.7, '开启 / 提交 / 回滚', { w: 2.9, h: 0.85 }),
    N('req', 'REQUIRED', -3.8, 0.0, '有则加入，无则新建', { w: 2.2, h: 0.75 }),
    N('new', 'REQUIRES_NEW', -1.0, 0.0, '挂起外层，独立事务', { w: 2.2, h: 0.75 }),
    N('nest', 'NESTED', 1.8, 0.0, 'savepoint 嵌套', { w: 1.9, h: 0.75 }),
    N('self', '自调用 = 失效', 4.4, 0.0, 'this 调用不走代理', { w: 2.2, h: 0.8, fill: 'red' }),
  ],
  edges: [
    E('call', 'proxy'), E('proxy', 'target'), E('proxy', 'tx', { dashed: true, color: 'blue' }),
    E('req', 'new', { dashed: true, color: 'faint' }), E('new', 'nest', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '调用必须经过代理', text: 'Spring 事务是代理上的环绕通知；外部调用先到代理，代理再调目标方法。', focus: ['call', 'proxy'] },
    { title: '拦截器开启事务', text: 'TransactionInterceptor 通过 PlatformTransactionManager 开启事务，方法结束提交或回滚。', focus: ['tx'], states: { tx: { fill: 'blue', textColor: '#fff' } } },
    { title: '目标方法执行', text: '业务代码在事务内执行；抛 RuntimeException 默认回滚，受检异常要配 rollbackFor。', focus: ['target'] },
    { title: '传播行为决定边界', text: 'REQUIRED 加入外层；REQUIRES_NEW 挂起外层开新事务；NESTED 用 savepoint。', focus: ['req', 'new', 'nest'] },
    { title: '最常见的失效：自调用', text: '同类内 this 调用不经过代理，拦截器不会执行——事务、@Async、@Cacheable 都是这个坑。', focus: ['self'], states: { self: { fill: 'red', textColor: '#fff' } } },
  ],
};

/* ---------------- D3 MQ ---------------- */
const mq = {
  title: '一条消息的三段可靠性',
  legend: [
    { color: '#2f5b8f', dot: true, label: '生产', ids: ['producer'] },
    { color: '#f0cf68', dot: true, label: '存储', ids: ['broker', 'p0', 'p1', 'p2'] },
    { color: '#3d7a52', dot: true, label: '消费 / 幂等', ids: ['consumer', 'idem'] },
  ],
  nodes: [
    N('producer', 'Producer', -5.2, 1.4, 'acks=all + 重试', { w: 1.9, h: 0.85 }),
    N('broker', 'Broker', -1.4, 1.4, 'Topic', { w: 1.8, h: 0.85 }),
    N('p0', 'Partition 0', -1.4, 2.6, 'Leader / ISR', { w: 2.0, h: 0.7 }),
    N('p1', 'Partition 1', -1.4, 1.4, '', { w: 2.0, h: 0.7 }),
    N('p2', 'Partition 2', -1.4, 0.2, '', { w: 2.0, h: 0.7 }),
    N('consumer', 'Consumer Group', 2.4, 1.4, '手动提交 offset', { w: 2.4, h: 0.85 }),
    N('idem', '幂等 / 去重表', 2.4, 0.0, '唯一索引兜底', { w: 2.4, h: 0.8, fill: 'red' }),
  ],
  edges: [
    E('producer', 'broker', { label: 'send' }), E('broker', 'p0'), E('broker', 'p1'), E('broker', 'p2'),
    E('p1', 'consumer', { label: 'pull' }), E('consumer', 'idem', { dashed: true, color: 'red' }),
  ],
  steps: [
    { title: '生产端：确认 + 重试', text: 'acks=all 等所有 ISR 副本写入确认；失败重试要防重复，最好带业务唯一键。', focus: ['producer'] },
    { title: '存储：多副本 + 刷盘', text: 'Partition 有 Leader/Follower，ISR 保证同步副本数；RocketMQ 可选同步刷盘。', focus: ['broker', 'p0', 'p1', 'p2'] },
    { title: '消费端：处理完再提交', text: '关闭自动提交，业务成功后再提交 offset；失败进重试队列，最终进死信。', focus: ['consumer'] },
    { title: '至少一次 → 必须幂等', text: '重复不可避免，用唯一索引/去重表/状态机兜底，覆盖并发重复。', focus: ['idem'], states: { idem: { fill: 'red', textColor: '#fff' } } },
    { title: '顺序', text: '同 key 路由同分区、单消费者单线程；扩分区或加消费者都会破坏顺序。', focus: ['p0', 'consumer'] },
    { title: '积压与死信', text: '盯 lag 与消费速率，先扩消费者再查消费慢；死信要告警并有人工兜底。', focus: ['consumer'] },
  ],
};

/* ---------------- D4 Spring Cloud ---------------- */
const cloud = {
  title: '拆开之后：找到彼此、不被打死、查得到',
  nodes: [
    N('gw', 'Gateway', -5.4, 1.3, '路由 / 鉴权 / 限流', { w: 2.0, h: 0.85 }),
    N('order', 'order', -2.4, 1.3, '核心链路', { w: 1.7, h: 0.8 }),
    N('stock', 'stock', 0.8, 2.4, '库存', { w: 1.5, h: 0.75 }),
    N('pay', 'pay', 0.8, 0.2, '支付', { w: 1.5, h: 0.75 }),
    N('nacos', 'Nacos', 0.8, 1.3, '注册 / 配置', { w: 1.7, h: 0.8, fill: 'yellow' }),
    N('sentinel', 'Sentinel', 3.6, 2.4, '限流 / 熔断', { w: 1.8, h: 0.8 }),
    N('trace', '链路追踪', 3.6, 0.2, 'TraceID / SpanID', { w: 1.9, h: 0.8 }),
  ],
  edges: [
    E('gw', 'order'), E('order', 'stock'), E('order', 'pay'),
    E('order', 'nacos', { dashed: true, color: 'faint' }),
    E('stock', 'sentinel', { dashed: true, color: 'faint' }),
    E('order', 'trace', { dashed: true, color: 'green' }),
  ],
  steps: [
    { title: '注册与发现', text: '服务启动向 Nacos 注册，消费者按服务名拿到实例列表；临时实例靠心跳维持。', focus: ['nacos'], states: { nacos: { fill: 'yellow' } } },
    { title: '网关统一入口', text: '路由、鉴权、限流都收在网关；Gateway 基于 WebFlux + Netty，非阻塞。', focus: ['gw'] },
    { title: '调用下游', text: 'OpenFeign 做代理 + 负载均衡；超时设置要小于上游，避免线程堆积。', focus: ['order', 'stock', 'pay'] },
    { title: '熔断与降级', text: '下游持续失败时快速失败，返回兜底；限流保护自己，熔断保护上游。', focus: ['sentinel'], states: { sentinel: { fill: 'red', textColor: '#fff' } } },
    { title: '链路追踪', text: 'TraceID 贯穿，定位是哪一跳慢；日志里带上 TraceID 才能串起来。', focus: ['trace'], states: { trace: { fill: 'green', textColor: '#fff' } } },
  ],
};

/* ---------------- D5 ZK 分布式锁 ---------------- */
const zk = {
  title: '临时顺序节点 + 只 watch 前一个',
  nodes: [
    N('root', '/locks', 0, 2.6, '持久节点', { w: 1.6, h: 0.7 }),
    N('n1', 'seq-0001', -4.2, 1.2, '最小 → 持锁', { w: 1.7, h: 0.75, fill: 'green' }),
    N('n2', 'seq-0002', -1.4, 1.2, 'watch 0001', { w: 1.8, h: 0.75 }),
    N('n3', 'seq-0003', 1.4, 1.2, 'watch 0002', { w: 1.8, h: 0.75 }),
    N('n4', 'seq-0004', 4.2, 1.2, 'watch 0003', { w: 1.8, h: 0.75 }),
    N('session', '会话断开', 4.2, -0.3, '临时节点自动删除', { w: 2.0, h: 0.8, fill: 'red' }),
  ],
  edges: [
    E('root', 'n1'), E('root', 'n2'), E('root', 'n3'), E('root', 'n4'),
    E('n4', 'n3', { dashed: true, color: 'red', label: 'watch' }),
    E('n3', 'n2', { dashed: true, color: 'red', label: 'watch' }),
    E('n4', 'session', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '创建临时顺序节点', text: '每个客户端在 /locks 下创建 EPHEMERAL_SEQUENTIAL 节点，ZK 自动加序号。', focus: ['root', 'n1'] },
    { title: '序号最小者持锁', text: '拿到全部子节点排序，自己是最小就获得锁——天然公平。', focus: ['n1'], states: { n1: { fill: 'green', textColor: '#fff' } } },
    { title: '只 watch 前一个', text: '不是 watch 锁节点，而是 watch 自己的前驱；前驱删除只唤醒一个人，避免羊群效应。', focus: ['n4', 'n3'], states: { n3: { fill: 'yellow' } } },
    { title: '释放或会话断开', text: '业务结束删节点，或会话超时后临时节点自动删除，不会死锁。', focus: ['session'], states: { session: { fill: 'red', textColor: '#fff' } } },
  ],
};

/* ---------------- D6 可观测性 ---------------- */
const ops = {
  title: '指标发现 → 链路定位 → 日志归因',
  nodes: [
    N('log', '日志', -5.4, 2.4, 'traceId / 结构化', { w: 1.7, h: 0.8 }),
    N('metric', '指标', -5.4, 1.2, 'QPS / RT / 错误率', { w: 1.7, h: 0.8 }),
    N('trace', '链路', -5.4, 0.0, 'TraceID / Span', { w: 1.7, h: 0.8 }),
    N('es', 'Loki / ES', -2.0, 2.4, '检索', { w: 1.7, h: 0.7 }),
    N('prom', 'Prometheus', -2.0, 1.2, '时序', { w: 1.9, h: 0.7 }),
    N('jaeger', 'Jaeger', -2.0, 0.0, '调用树', { w: 1.7, h: 0.7 }),
    N('board', '看板 / 告警', 1.6, 1.2, '黄金信号', { w: 2.0, h: 0.85 }),
    N('rollback', '灰度 / 回滚', 4.6, 1.2, '分钟级止血', { w: 1.9, h: 0.85, fill: 'red' }),
  ],
  edges: [
    E('log', 'es'), E('metric', 'prom'), E('trace', 'jaeger'),
    E('prom', 'board', { label: '告警' }), E('jaeger', 'board', { dashed: true }), E('es', 'board', { dashed: true }),
    E('board', 'rollback'),
  ],
  steps: [
    { title: '指标先发现「有没有问题」', text: '看错误率、P99、饱和度；平均值会骗人，长尾要看 P99/P999。', focus: ['metric', 'prom'], states: { prom: { fill: 'yellow' } } },
    { title: '链路定位「哪里慢」', text: 'TraceID 串起调用树，一眼看到最慢的那一跳。', focus: ['trace', 'jaeger'], states: { jaeger: { fill: 'blue', textColor: '#fff' } } },
    { title: '日志解释「为什么」', text: '按 traceId 检索，看到异常栈、入参、耗时。', focus: ['log', 'es'] },
    { title: '告警要盯用户可感知指标', text: 'CPU 高不一定有问题，错误率和延迟才是；告警要能指向动作。', focus: ['board'] },
    { title: '止血优先：灰度与回滚', text: '先回滚/切流量，再定位根因；事后补监控和演练。', focus: ['rollback'], states: { rollback: { fill: 'red', textColor: '#fff' } } },
  ],
};

export const SCENES = {
  spring: (c) => build(c, spring),
  aop: (c) => build(c, aop),
  mq: (c) => build(c, mq),
  cloud: (c) => build(c, cloud),
  zk: (c) => build(c, zk),
  ops: (c) => build(c, ops),
};
