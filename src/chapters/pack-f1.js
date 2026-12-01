import { build, N, E } from '../core/diagram.js';

/* A4 字节码与 JIT */
const bytecode = {
  title: '从 .java 到机器码：一条完整的执行链',
  nodes: [
    N('src', '源码', -5.4, 1.3, '.java', { w: 1.3, h: 0.75 }),
    N('cls', 'class 文件', -3.4, 1.3, 'CAFEBABE + 常量池', { w: 2.1, h: 0.75 }),
    N('load', '类加载', -0.9, 1.3, '加载 · 验证 · 准备 · 解析 · 初始化', { w: 2.8, h: 0.8, fill: 'yellow' }),
    N('interp', '解释执行', 1.9, 1.3, '逐条字节码', { w: 1.7, h: 0.75 }),
    N('jit', 'JIT 编译', 4.3, 1.3, 'C1 / C2 → 机器码', { w: 2.0, h: 0.75, fill: 'green' }),
    N('deopt', '去优化', 4.3, -0.4, '假设失效 → 回退解释', { w: 2.2, h: 0.75, fill: 'red' }),
  ],
  edges: [
    E('src', 'cls', { label: 'javac' }), E('cls', 'load'), E('load', 'interp'),
    E('interp', 'jit', { label: '热点计数' }), E('jit', 'deopt', { dashed: true, color: 'red' }),
  ],
  steps: [
    { title: '编译：源码 → 字节码', text: 'javac 生成 class 文件：魔数、常量池、方法表；字节码是 JVM 的「汇编」。', focus: ['src', 'cls'] },
    { title: '加载：验证 + 准备 + 解析', text: '类加载器把字节码读进方法区，验证合法性，静态变量赋零值，符号引用转直接引用。', focus: ['load'], states: { load: { fill: 'yellow' } } },
    { title: '解释执行', text: '解释器逐条执行字节码，启动快、峰值慢。', focus: ['interp'] },
    { title: '热点代码交给 JIT', text: '方法/循环计数超过阈值，C1 快速编译，更热后 C2 做内联、逃逸分析等激进优化。', focus: ['jit'], states: { jit: { fill: 'green', textColor: '#fff' } } },
    { title: '去优化：假设失效就回退', text: '类型变化、类加载等让优化假设失效时，JVM 回退到解释执行，保证正确性。', focus: ['deopt'], states: { deopt: { fill: 'red', textColor: '#fff' } } },
  ],
};

/* A5 Java 新特性时间轴 */
const newfeat = {
  title: 'Java 8 → 25：每一代都在解决什么',
  nodes: [
    N('v8', 'Java 8', -4.8, 2.2, 'LTS', { w: 2.0, h: 0.7 }),
    N('v11', 'Java 11', -1.6, 2.2, 'LTS', { w: 2.0, h: 0.7 }),
    N('v17', 'Java 17', 1.6, 2.2, 'LTS', { w: 2.0, h: 0.7 }),
    N('v21', 'Java 21/25', 4.8, 2.2, 'LTS', { w: 2.0, h: 0.7 }),
    N('f8', 'Lambda / Stream / Optional', -4.8, 1.0, '函数式 + 声明式集合', { w: 2.6, h: 0.8, fill: 'yellow' }),
    N('f11', 'var / HttpClient', -1.6, 1.0, '语法与网络', { w: 2.4, h: 0.8 }),
    N('f17', 'record / sealed / 模式匹配', 1.6, 1.0, '数据与类型封闭', { w: 2.7, h: 0.8 }),
    N('f21', '虚拟线程 / 模式匹配 for switch', 4.8, 1.0, '并发模型', { w: 2.8, h: 0.8, fill: 'green' }),
  ],
  edges: [
    E('v8', 'v11'), E('v11', 'v17'), E('v17', 'v21'),
    E('v8', 'f8', { dashed: true }), E('v11', 'f11', { dashed: true }),
    E('v17', 'f17', { dashed: true }), E('v21', 'f21', { dashed: true }),
  ],
  steps: [
    { title: 'Java 8：函数式 + Stream', text: 'Lambda、Stream、Optional、新日期；Stream 是惰性管道，并行流用 ForkJoin。', focus: ['v8', 'f8'], states: { f8: { fill: 'yellow' } } },
    { title: 'Java 11：语法糖与 HttpClient', text: 'var 局部变量推断（Java 10 引入）、HttpClient 替代 HttpURLConnection。', focus: ['v11', 'f11'] },
    { title: 'Java 17：数据类与封闭类型', text: 'record 一行定义不可变数据；sealed 限定子类；配合 switch 模式匹配（21 转正）做穷尽检查。', focus: ['v17', 'f17'] },
    { title: 'Java 21：虚拟线程', text: 'M:N 调度，阻塞时卸载载体线程；适合 IO 密集，CPU 密集无收益。', focus: ['v21', 'f21'], states: { f21: { fill: 'green', textColor: '#fff' } } },
    { title: 'Java 25：当前 LTS（2025-09）', text: '延续 21 的虚拟线程、record patterns、switch 模式匹配；新项目按 25 规划，21 仍是存量主力。', focus: ['v21', 'f21'] },
  ],
};

/* B4 JUC 工具箱 */
const juc = {
  title: '按场景选工具：同步器 / 编排 / 计数',
  legend: [
    { color: '#2f5b8f', dot: true, label: '同步器', ids: ['latch', 'barrier', 'sem'] },
    { color: '#f0cf68', dot: true, label: '编排 / 分治', ids: ['cf', 'fj'] },
    { color: '#3d7a52', dot: true, label: '计数 / 锁', ids: ['adder', 'rw'] },
  ],
  nodes: [
    N('latch', 'CountDownLatch', -4.6, 1.8, '等 N 个事件完成（一次性）', { w: 2.6, h: 0.85 }),
    N('barrier', 'CyclicBarrier', -1.4, 1.8, 'N 个线程互相等，可循环', { w: 2.6, h: 0.85 }),
    N('sem', 'Semaphore', 1.8, 1.8, '许可 / 限流', { w: 2.0, h: 0.85 }),
    N('cf', 'CompletableFuture', 4.6, 1.8, '编排 / 合并 / 异常', { w: 2.5, h: 0.85, fill: 'yellow' }),
    N('fj', 'ForkJoin', -3.0, 0.3, '分治 + 工作窃取', { w: 2.2, h: 0.8 }),
    N('adder', 'LongAdder', 0.2, 0.3, 'Cell 分散热点', { w: 2.2, h: 0.8, fill: 'green' }),
    N('rw', 'ReadWriteLock', 3.2, 0.3, '读共享 / 写互斥', { w: 2.4, h: 0.8 }),
  ],
  edges: [
    E('latch', 'barrier', { dashed: true, color: 'faint' }),
    E('barrier', 'sem', { dashed: true, color: 'faint' }),
    E('sem', 'cf', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '等事件：CountDownLatch', text: '主线程 await，工作线程 countDown；计数到 0 永久打开，不能复用。', focus: ['latch'], states: { latch: { fill: 'blue', textColor: '#fff' } } },
    { title: '互相等：CyclicBarrier', text: 'N 个线程到齐后一起继续，可循环；适合分阶段汇总。', focus: ['barrier'] },
    { title: '限流：Semaphore', text: 'acquire 拿许可、release 归还；注意 finally 释放。', focus: ['sem'] },
    { title: '编排：CompletableFuture', text: 'thenCompose 串行、thenCombine 并行、allOf 聚合；阻塞任务要传自定义线程池。', focus: ['cf'], states: { cf: { fill: 'yellow' } } },
    { title: '计数：LongAdder', text: '高并发下 Cell 分散 CAS 热点，sum 最终一致；低并发或需要强一致读用 AtomicLong。', focus: ['adder'], states: { adder: { fill: 'green', textColor: '#fff' } } },
    { title: '分治：ForkJoin', text: '任务拆分 + 双端队列 + 空闲线程窃取；适合 CPU 密集递归计算。', focus: ['fj'] },
  ],
};

/* D7 Spring Boot 启动 */
const boot = {
  title: 'SpringApplication.run 之后发生了什么',
  nodes: [
    N('run', 'SpringApplication.run', -5.2, 1.4, 'main 入口', { w: 2.8, h: 0.8 }),
    N('env', '准备环境', -2.4, 1.4, '配置 / profile', { w: 2.0, h: 0.8 }),
    N('ctx', '创建容器', 0.2, 1.4, 'ServletWebServerApplicationContext', { w: 3.2, h: 0.8 }),
    N('refresh', 'refresh()', 3.4, 1.4, '12 步', { w: 1.8, h: 0.8, fill: 'yellow' }),
    N('auto', '自动配置', 1.8, 0.0, '条件装配 → BeanDefinition', { w: 3.0, h: 0.8 }),
    N('server', '内嵌容器启动', 4.8, 0.0, 'Tomcat / Netty', { w: 2.4, h: 0.8, fill: 'green' }),
  ],
  edges: [
    E('run', 'env'), E('env', 'ctx'), E('ctx', 'refresh'), E('refresh', 'auto'), E('refresh', 'server'),
  ],
  steps: [
    { title: '准备环境', text: '加载 application.yml、环境变量、命令行参数，确定激活的 profile。', focus: ['run', 'env'] },
    { title: '创建并刷新容器', text: 'prepareContext → refresh()：解析配置类、注册 BeanDefinition、实例化单例。', focus: ['ctx', 'refresh'], states: { refresh: { fill: 'yellow' } } },
    { title: '自动配置在 refresh 里生效', text: 'ConfigurationClassPostProcessor 解析 @EnableAutoConfiguration，条件装配后注册 Bean。', focus: ['auto'], states: { auto: { fill: 'blue', textColor: '#fff' } } },
    { title: '启动内嵌容器', text: 'onRefresh 阶段创建 Tomcat/Netty，finishRefresh 时才绑定端口；失败会回滚上下文。', focus: ['server'], states: { server: { fill: 'green', textColor: '#fff' } } },
    { title: '就绪', text: 'Runner 执行完发布 ApplicationReadyEvent，Actuator 的 readiness 才变为 UP。', focus: ['server'] },
  ],
};

/* D8 RabbitMQ */
const rabbit = {
  title: 'Exchange 决定消息去哪，DLX 兜住失败',
  legend: [
    { color: '#2f5b8f', dot: true, label: '生产', ids: ['p'] },
    { color: '#f0cf68', dot: true, label: '路由', ids: ['ex'] },
    { color: '#3d7a52', dot: true, label: '队列', ids: ['q0', 'q1'] },
    { color: '#bf4327', dot: true, label: '死信', ids: ['dlx'] },
  ],
  nodes: [
    N('p', 'Producer', -5.4, 1.3, 'confirm', { w: 1.8, h: 0.8 }),
    N('ex', 'Exchange', -2.8, 1.3, 'direct / topic / fanout', { w: 2.4, h: 0.85, fill: 'yellow' }),
    N('q0', 'Queue A', -0.2, 2.3, 'order.queue', { w: 1.8, h: 0.75, kind: 'box' }),
    N('q1', 'Queue B', -0.2, 0.3, 'pay.queue', { w: 1.8, h: 0.75, kind: 'box' }),
    N('dlx', 'DLX 死信', -0.2, -0.9, '重试 / 兜底', { w: 1.8, h: 0.75, fill: 'red' }),
    N('c', 'Consumer', 2.8, 1.3, '手动 ack', { w: 1.8, h: 0.8 }),
  ],
  edges: [
    E('p', 'ex', { label: 'routingKey' }), E('ex', 'q0'), E('ex', 'q1'),
    E('q0', 'c'), E('q1', 'c'), E('q0', 'dlx', { dashed: true, color: 'red' }),
  ],
  steps: [
    { title: 'Exchange 按规则路由', text: 'direct 精确匹配、topic 通配、fanout 广播；绑定关系决定消息落到哪些队列。', focus: ['p', 'ex'], states: { ex: { fill: 'yellow' } } },
    { title: '队列持久化', text: '交换机、队列、消息都要 durable，否则重启就丢。', focus: ['q0', 'q1'] },
    { title: '消费端手动 ack', text: '处理成功再 ack；失败 nack 重回队列或进死信。', focus: ['c'] },
    { title: '死信兜底', text: '被拒/过期/队列满的消息进 DLX，用于重试、告警、人工处理。', focus: ['dlx'], states: { dlx: { fill: 'red', textColor: '#fff' } } },
    { title: '延迟队列', text: 'TTL + DLX 或 delayed-message 插件；消息级 TTL 要注意队头阻塞。', focus: ['dlx', 'q0'] },
  ],
};

/* D9 Elasticsearch */
const es = {
  title: '倒排索引：从词直接跳到文档',
  legend: [
    { color: '#2f5b8f', dot: true, label: '文档', ids: ['d1', 'd2', 'd3'] },
    { color: '#f0cf68', dot: true, label: '分词 / 索引', ids: ['ana', 'idx'] },
    { color: '#3d7a52', dot: true, label: '查询', ids: ['q'] },
  ],
  nodes: [
    N('d1', '文档 1', -5.2, 2.4, 'MySQL 索引详解', { w: 2.0, h: 0.7 }),
    N('d2', '文档 2', -5.2, 1.4, 'Redis 持久化', { w: 2.0, h: 0.7 }),
    N('d3', '文档 3', -5.2, 0.4, 'MySQL 事务', { w: 2.0, h: 0.7 }),
    N('ana', '分词器', -2.4, 1.4, 'ik_max_word', { w: 1.8, h: 0.8, fill: 'yellow' }),
    N('idx', '倒排表', 0.4, 1.4, 'mysql → [1,3]', { w: 2.2, h: 0.9, fill: 'green' }),
    N('q', '查询', 3.2, 1.4, 'term / match', { w: 1.6, h: 0.75 }),
  ],
  edges: [
    E('d1', 'ana'), E('d2', 'ana'), E('d3', 'ana'),
    E('ana', 'idx', { label: '建索引' }), E('idx', 'q', { label: 'O(1) 定位' }),
  ],
  steps: [
    { title: '写入文档', text: '文档先写内存 buffer + translog，同时分词建倒排。', focus: ['d1', 'd2', 'd3'] },
    { title: '分词与归一化', text: 'text 字段按分词器切词、小写、去停用词；keyword 不分词。', focus: ['ana'], states: { ana: { fill: 'yellow' } } },
    { title: '倒排表：词 → 文档列表', text: '查询时直接拿到候选文档集合，再做交并和打分。', focus: ['idx'], states: { idx: { fill: 'green', textColor: '#fff' } } },
    { title: 'refresh 后才可搜索', text: '默认 1 秒生成新 segment；这是 ES「近实时」的来源。', focus: ['idx'], states: { idx: { fill: 'blue', textColor: '#fff' } } },
    { title: '深分页用 search_after', text: 'from+size 有 1 万上限，深翻页用排序游标，避免每个分片取大量数据。', focus: ['q'] },
  ],
};

export const SCENES = {
  bytecode: (c) => build(c, bytecode),
  newfeat: (c) => build(c, newfeat),
  juc: (c) => build(c, juc),
  boot: (c) => build(c, boot),
  rabbit: (c) => build(c, rabbit),
  es: (c) => build(c, es),
};
