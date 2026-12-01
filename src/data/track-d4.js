/** 轨道 D 扩展：Spring Boot/MyBatis、RabbitMQ、Elasticsearch、分布式理论 */

export const D7 = {
  id: 'boot',
  track: 'D',
  num: 'D7',
  title: 'Spring Boot 与 MyBatis',
  kicker: '自动配置 · Starter · Mapper 代理',
  sub: '约定优于配置，但要知道约定在哪',
  scene: 'boot',
  altScenes: [{ id: 'bootstart', label: '启动流程' }, { id: 'mybatis', label: 'MyBatis 执行链' }, { id: 'bootcfg', label: '配置项' }, { id: 'bootbind', label: '配置绑定' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'Spring Boot 的题最后都落在<em>条件装配</em>：它没有魔法，只是把「类路径里有什么、你有没有自己定义」变成了 <code>@ConditionalOnClass</code> 之类的判断。MyBatis 的题则落在<em>动态代理</em>：Mapper 接口没有实现类，是代理在跑 SQL。',
  numbers: [
    { v: '3', l: '注解：@SpringBootApplication 拆三份' },
    { v: '2.7+', l: 'AutoConfiguration.imports' },
    { v: '3', l: 'MyBatis 执行器类型' },
    { v: '1', l: 'SqlSession 一级缓存' },
  ],
  mechanism: [
    '@SpringBootApplication = @SpringBootConfiguration + @EnableAutoConfiguration + @ComponentScan。',
    '自动配置：AutoConfigurationImportSelector 读 <code>META-INF/spring/...AutoConfiguration.imports</code>（2.7 前是 spring.factories），得到候选配置类，再按 @ConditionalOnClass / OnMissingBean / OnProperty 过滤。',
    'Starter：一个 autoconfigure 模块（配置类 + 条件）+ 一个 starter 模块（只做依赖聚合）；自定义 starter 就是把这两件事做一遍。',
    '配置优先级：命令行 > 环境变量 > application-{profile}.yml > application.yml > 默认值；@ConfigurationProperties 做类型安全绑定。',
    'MyBatis：Mapper 接口由 MapperProxyFactory 生成 JDK 动态代理，方法调用 → MapperMethod → SqlSession → Executor → StatementHandler。',
    'MyBatis 执行器：ExecutorType 只有三种——Simple（默认）、Reuse（复用 Statement）、Batch（批处理）；CachingExecutor 不是第四种类型，而是 cacheEnabled=true（默认）时套在它们外面的装饰器，负责二级缓存。',
    '插件：Interceptor 拦截 Executor/StatementHandler/ParameterHandler/ResultSetHandler 四大对象，分页插件就是这样做的。',
    '一级缓存 SqlSession 级（默认开），二级缓存 Mapper 级（需 <cache/>，跨会话，要求可序列化）。',
  ],
  qa: [
    {
      q: 'Spring Boot 自动配置的原理？',
      tag: '必答',
      a: '<code>@EnableAutoConfiguration</code> 导入 <code>AutoConfigurationImportSelector</code>，它读取所有 jar 里的 <code>AutoConfiguration.imports</code>，得到候选配置类；再用条件注解过滤（类是否存在、是否已有 Bean、配置项是否开启），最后注册 BeanDefinition。',
      follow: [
        { q: '怎么排除某个自动配置？', a: '<code>@SpringBootApplication(exclude=...)</code> 或 <code>spring.autoconfigure.exclude</code>。' },
        { q: '自定义 starter 怎么做？', a: '写配置类 + @ConditionalOnMissingBean 兜底，注册进 imports 文件，再提供一个只聚合依赖的 starter 模块。' },
      ],
    },
    {
      q: 'MyBatis 的 Mapper 接口没有实现类，为什么能调用？',
      tag: '必答',
      a: '启动时 MapperScannerConfigurer 扫描接口，为每个接口注册 MapperFactoryBean；注入时用 JDK 动态代理生成 MapperProxy，方法调用被转发到 MapperMethod，最终由 SqlSession 执行 SQL。',
      follow: [
        { q: 'Mapper 方法能重载吗？', a: '不能，MyBatis 用「接口全名 + 方法名」定位 SQL，重载会冲突。' },
        { q: '插件是怎么生效的？', a: 'Plugin.wrap 对四大对象做动态代理，按 @Intercepts 匹配方法，形成责任链。' },
      ],
    },
    {
      q: 'MyBatis 一级缓存和二级缓存？',
      tag: '高频',
      a: '一级缓存是 SqlSession 级，默认开启，同一会话内相同语句 + 相同参数直接命中；执行 update/insert/delete 会清空。与 Spring 整合且不在事务里时，每次调用都是新的 SqlSession，一级缓存等于不生效。二级缓存是 Mapper 级，需要 <code>&lt;cache/&gt;</code> 开启，跨 SqlSession 共享，要求结果可序列化，分布式环境要配 Redis 等集中式缓存。',
      follow: [
        { q: '一级缓存什么时候失效？', a: '同一会话内执行写操作、手动 clearCache、事务提交/回滚都会清空。' },
        { q: '为什么生产常关二级缓存？', a: '多节点各自缓存会不一致；跨表更新难以精确失效。' },
      ],
    },
  ],
  code: {
    label: '自定义 starter 的核心三件套',
    src: `// 1. 配置类 + 条件
@AutoConfiguration
@ConditionalOnClass(OrderClient.class)
@EnableConfigurationProperties(OrderProperties.class)
public class OrderAutoConfiguration {
    @Bean
    @ConditionalOnMissingBean
    public OrderClient orderClient(OrderProperties props) {
        return new OrderClient(props.getEndpoint(), props.getTimeout());
    }
}

// 2. 注册（2.7+）
// META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
// com.example.OrderAutoConfiguration

// 3. starter 模块只做依赖聚合
// <dependency> autoconfigure </dependency>

// 使用方：
// order.endpoint=https://api.example.com
// order.timeout=800`,
  },
  traps: [
    '把自动配置说成「扫描所有类」，讲不出条件装配。',
    '认为 Mapper 接口有实现类，或说不清代理链路。',
    '二级缓存跨节点不一致的问题答不出来。',
  ],
  links: [
    { t: 'Spring Boot · Auto-configuration', y: '3.x', url: 'https://docs.spring.io/spring-boot/reference/using/auto-configuration.html' },
    { t: 'MyBatis · Dynamic SQL & Plugins', y: '3.x', url: 'https://mybatis.org/mybatis-3/plugins.html' },
  ],
  quiz: [
    {
      q: '自动配置类的候选清单来自？',
      options: ['classpath 扫描', 'AutoConfiguration.imports 文件', 'spring.xml', '注解处理器'],
      answer: 1,
      why: '2.7 引入 imports 文件列出候选配置类，3.0 起不再从 spring.factories 读自动配置。',
    },
    {
      q: 'Mapper 接口的代理是？',
      options: ['CGLIB 子类', 'JDK 动态代理', '字节码增强', '反射调用'],
      answer: 1,
      why: 'MapperProxyFactory 用 JDK 动态代理生成实现，因为 Mapper 是接口。',
    },
    {
      q: 'MyBatis 一级缓存的作用域是？',
      options: ['SqlSession', 'Mapper', 'JVM', '数据库连接'],
      answer: 0,
      why: '一级缓存默认开启，作用域是同一个 SqlSession。',
    },
  ],
};

export const D8 = {
  id: 'rabbit',
  track: 'D',
  num: 'D8',
  title: 'RabbitMQ 与 Disruptor',
  kicker: 'Exchange · 死信 · 无锁队列',
  sub: 'MQ 选型不是「哪个好」，是「哪个匹配场景」',
  scene: 'rabbit',
  altScenes: [{ id: 'routing', label: '路由模型' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'RabbitMQ 的强项是<em>路由</em>：Exchange 的四种类型决定了消息怎么分发；Kafka 的强项是<em>吞吐与回放</em>；RocketMQ 的强项是<em>事务与顺序</em>。Disruptor 则是另一条路：单机内存队列，用 RingBuffer 把延迟压到微秒级。',
  numbers: [
    { v: '4', l: 'Exchange 类型' },
    { v: '2', l: '种 ack 模式' },
    { v: 'DLX', l: '死信交换机' },
    { v: '2^n', l: 'RingBuffer 大小' },
  ],
  mechanism: [
    'RabbitMQ 模型：Producer → Exchange → Binding → Queue → Consumer；Exchange 类型：direct（精确路由键）、topic（通配）、fanout（广播）、headers（头匹配）。',
    '可靠性三段：生产端 publisher confirm + return；Broker 持久化（交换机/队列/消息都 durable）；消费端手动 ack。',
    '死信队列：消息被拒/过期/队列满时投递到 DLX，用来做延迟重试和人工兜底。',
    '延迟队列：TTL + DLX，或 rabbitmq-delayed-message-exchange 插件。',
    '集群：普通集群（元数据同步，消息只在一个节点）、镜像队列（RabbitMQ 4.0 已移除）、Quorum Queue（Raft，推荐）。',
    'Disruptor：RingBuffer + 序号屏障，生产者/消费者各持游标，无锁 CAS；用缓存行填充避免伪共享，适合单机高吞吐低延迟。',
    '选型：Kafka——日志/流处理/高吞吐；RocketMQ——事务消息/顺序/电商；RabbitMQ——复杂路由/低延迟/中小规模。',
  ],
  qa: [
    {
      q: 'RabbitMQ 怎么保证消息不丢？',
      tag: '必答',
      a: '三段都要做：生产端开启 publisher confirm（异步确认）并处理 nack；Broker 端交换机、队列、消息都设持久化，集群用 Quorum Queue；消费端关闭自动 ack，业务处理成功后手动 ack，失败 nack 重回队列或进死信。',
      follow: [
        { q: 'confirm 和 return 的区别？', a: 'confirm 确认消息是否到达 Broker；return 在消息无法路由到队列时回调。' },
        { q: '手动 ack 丢了怎么办？', a: '消费者宕机未 ack，消息会重新投递（至少一次）；业务要做幂等。' },
      ],
    },
    {
      q: '延迟队列怎么实现？',
      tag: '高频',
      a: '常见三种：① TTL + 死信交换机（消息过期后进 DLX，再被消费）；② 官方 delayed-message-exchange 插件（推荐）；③ 业务层用 Redis ZSet / 时间轮自己实现。',
      follow: [
        { q: 'TTL + DLX 的坑？', a: '消息级 TTL 才有队头阻塞：RabbitMQ 只在队头附近惰性判过期，前面的长 TTL 消息不过期，后面到期的也不投递；队列级 TTL 全队列同延时，不会阻塞。' },
      ],
    },
    {
      q: 'Kafka、RocketMQ、RabbitMQ 怎么选？',
      tag: '必答',
      a: 'Kafka：吞吐最高、分区顺序、可回放，适合日志/埋点/流计算；RocketMQ：事务消息、顺序消息、延时消息齐全，适合电商交易；RabbitMQ：路由灵活、延迟低、管理界面好，适合业务解耦和中小规模。',
      follow: [
        { q: '为什么 Kafka 吞吐高？', a: '顺序写 + 页缓存 + 零拷贝 + 批量 + 分区并行。' },
        { q: 'RocketMQ 的事务消息？', a: '半消息 → 本地事务 → commit/rollback；Broker 回查生产者本地事务状态。' },
      ],
    },
    {
      q: 'Disruptor 为什么快？',
      tag: '进阶',
      a: 'RingBuffer 预分配、无锁（CAS + 序号屏障）、缓存行填充避免伪共享、批量消费、无 GC 压力。适合单机高吞吐低延迟场景（如日志框架、撮合）。',
      follow: [
        { q: 'RingBuffer 大小为什么是 2 的幂？', a: '用位运算取模（sequence & (size-1)），比 % 快。' },
      ],
    },
  ],
  code: {
    label: 'RabbitMQ 可靠投递 + 死信',
    src: `// 生产端：confirm + return
channel.confirmSelect();
channel.addConfirmListener((seq, ack) -> { /* ack */ }, (seq, ack) -> { /* nack，重试 */ });
channel.addReturnListener((reply, code, text, exchange, routingKey, props, body) -> {
    log.warn("消息路由失败: {} {}", code, text);
});
channel.basicPublish(exchange, routingKey, true, props, body);  // mandatory=true

// 队列声明：持久化 + 死信
Map<String, Object> args = Map.of(
    "x-dead-letter-exchange", "dlx.exchange",
    "x-message-ttl", 30_000
);
channel.queueDeclare("order.queue", true, false, false, args);

// 消费端：手动 ack
channel.basicConsume("order.queue", false, (tag, msg) -> {
    try {
        handle(msg);
        channel.basicAck(msg.getEnvelope().getDeliveryTag(), false);
    } catch (Exception e) {
        channel.basicNack(msg.getEnvelope().getDeliveryTag(), false, false); // 进死信
    }
});`,
  },
  traps: [
    '只说「持久化」，漏掉 confirm 和手动 ack。',
    '用消息级 TTL 做延迟队列，忽略队头阻塞。',
    '选型时只会说「Kafka 最好」，说不出场景差异。',
  ],
  links: [
    { t: 'RabbitMQ · Reliability Guide', y: '4.x', url: 'https://www.rabbitmq.com/docs/reliability' },
    { t: 'LMAX Disruptor · Technical Paper', y: '2011', url: 'https://lmax-exchange.github.io/disruptor/files/Disruptor-1.0.pdf' },
  ],
  quiz: [
    {
      q: 'RabbitMQ 中按通配符路由的 Exchange 是？',
      options: ['direct', 'topic', 'fanout', 'headers'],
      answer: 1,
      why: 'topic 支持 * 和 # 通配，direct 要求路由键完全匹配。',
    },
    {
      q: '消息被拒绝后进入死信队列，需要配置？',
      options: ['x-dead-letter-exchange', 'x-max-priority', 'x-expires', 'x-queue-mode'],
      answer: 0,
      why: 'x-dead-letter-exchange 指定死信交换机。',
    },
    {
      q: 'Disruptor 避免伪共享的手段是？',
      options: ['缓存行填充', '加锁', '减少线程', '使用堆外内存'],
      answer: 0,
      why: '在序列号前后填充字节，让它们落在不同缓存行。',
    },
  ],
};

export const D9 = {
  id: 'es',
  track: 'D',
  num: 'D9',
  title: 'Elasticsearch',
  kicker: '倒排索引 · 分词 · 深分页',
  sub: '搜索引擎的题，核心只有「倒排 + 分片」',
  scene: 'es',
  altScenes: [{ id: 'invert', label: '倒排索引' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'ES 的查询快，是因为<em>倒排索引</em>：从「词」直接跳到「文档列表」，而不是逐条扫描。写入慢，是因为要分词、建索引、刷盘、合并段。把这两条讲清楚，分片、副本、深分页就都是推论。',
  numbers: [
    { v: '1s', l: 'refresh 默认间隔' },
    { v: '1', l: '默认主分片数（7.0 起）' },
    { v: '10k', l: 'from+size 上限' },
    { v: 'segment', l: '不可变段' },
  ],
  mechanism: [
    '倒排索引：词项 → 文档 ID 列表（含词频/位置）；写入时先分词、归一化（小写/去停用词），再建索引。',
    '写入流程：写内存 buffer + translog → refresh（默认 1s）生成新 segment 并进入文件系统缓存（可被搜索）→ flush 落盘 → merge 合并小段。',
    'mapping 决定字段类型：text 会分词，keyword 不分词（聚合/精确匹配）；字段类型一旦创建不能随便改。',
    '查询：query（相关性打分）与 filter（不打分、可缓存）分开；聚合基于 doc_values 列式存储。',
    '深分页：from+size 有 10k 上限，超过用 scroll（快照，适合导出）或 search_after（游标，推荐）；7.10 起建议搭配 PIT（point in time）保证分页一致性。',
    '分片与副本：主分片数创建后不可改（除非 reindex），副本可动态调整；副本提升读吞吐和可用性。',
    '与 MySQL 同步：同步双写、MQ 异步、Canal 订阅 binlog；要有全量重建和补偿机制。',
  ],
  qa: [
    {
      q: '倒排索引是什么？为什么快？',
      tag: '必答',
      a: '正排是「文档 → 词」，倒排是「词 → 文档列表」。查询时直接按词拿到候选文档集合，再做交集/打分，避免全表扫描。代价是写入要分词建索引、存储膨胀。',
      follow: [
        { q: 'text 和 keyword 的区别？', a: 'text 会分词、用于全文检索；keyword 不分词、用于精确匹配和聚合排序。' },
        { q: '为什么 ES 写入近实时？', a: '写入先到 buffer，refresh 后才生成可搜索的 segment，默认 1 秒。' },
      ],
    },
    {
      q: 'ES 写入数据的流程？',
      tag: '高频',
      a: '请求到协调节点 → 按 routing 找到主分片 → 主分片写内存 buffer 和 translog → 同步副本 → refresh 生成 segment（可搜索）→ 定期 flush 落盘 → 后台 merge。',
      follow: [
        { q: 'translog 的作用？', a: '类似 WAL，宕机后可以重放恢复未刷盘的数据。' },
        { q: '为什么段不可变？', a: '不可变才能做缓存、压缩和并发读；更新是「标记删除 + 新增」，靠 merge 清理。' },
      ],
    },
    {
      q: '深分页怎么优化？',
      tag: '必答',
      a: 'from+size 越深越慢（每个分片都要取 from+size 条再归并）。超过 1 万用 <code>search_after</code>（带排序游标，推荐）或 <code>scroll</code>（快照，适合导出）。产品上也可以限制翻页深度。',
      follow: [
        { q: 'scroll 为什么不适合实时？', a: '它基于快照，期间的新增/修改看不到，且占用资源。' },
      ],
    },
    {
      q: 'ES 和 MySQL 怎么保证一致？',
      tag: '高频',
      a: '没有强一致。常用：业务双写（失败重试 + 对账）、MQ 异步同步、Canal 订阅 binlog。要有全量重建能力和延迟监控；查询侧接受最终一致。',
      follow: [
        { q: '双写失败怎么办？', a: '本地消息表/事务消息保证最终投递，定时对账补偿。' },
      ],
    },
  ],
  code: {
    label: 'mapping 与 search_after',
    src: `PUT /orders
{
  "mappings": {
    "properties": {
      "orderNo": { "type": "keyword" },
      "title":   { "type": "text", "analyzer": "ik_max_word" },
      "amount":  { "type": "scaled_float", "scaling_factor": 100 },
      "createdAt": { "type": "date" }
    }
  }
}

// 深分页：search_after（按 createdAt + orderNo 做 tiebreaker）
GET /orders/_search
{
  "size": 20,
  "sort": [{ "createdAt": "desc" }, { "orderNo": "desc" }],
  "search_after": [1730000000000, "A10086"]
}`,
  },
  traps: [
    '说「ES 是数据库」，忽略它近实时、无事务、深分页受限。',
    '用 text 字段做聚合/排序，结果不对。',
    '深分页只会 from+size，不知道 search_after。',
  ],
  links: [
    { t: 'Elasticsearch Guide · Inverted index', y: '8.x', url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/documents-indices.html' },
    { t: 'Elasticsearch · Paginate search results', y: '8.x', url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/paginate-search-results.html' },
  ],
  quiz: [
    {
      q: '需要聚合的字段应该用？',
      options: ['text', 'keyword', 'date', 'object'],
      answer: 1,
      why: 'keyword 不分词，聚合/排序/精确匹配都基于完整值。',
    },
    {
      q: 'ES 默认可被搜索的延迟是？',
      options: ['实时', '约 1 秒（refresh）', '1 分钟', '手动触发'],
      answer: 1,
      why: 'refresh 默认每秒一次，生成新 segment 后才可被搜索。',
    },
    {
      q: '超过 1 万条的深分页推荐用？',
      options: ['from+size', 'search_after', 'scroll 实时查询', 'limit'],
      answer: 1,
      why: 'search_after 用排序游标，避免每个分片取大量数据。',
    },
  ],
};

export const D10 = {
  id: 'dist-theory',
  track: 'D',
  num: 'D10',
  title: '分布式理论',
  kicker: 'CAP · Raft · 2PC · 一致性哈希',
  sub: '所有分布式方案，都是在 CAP 里选两个',
  scene: 'theory',
  altScenes: [{ id: 'cap', label: 'CAP' }, { id: 'chash', label: '一致性哈希' }, { id: 'raft', label: '选主/脑裂' }, { id: 'dtxdecision', label: '事务选型' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '分布式理论不是背名词，而是<em>解释取舍</em>：注册中心为什么选 AP、ZK 为什么选 CP、Raft 为什么要过半、2PC 为什么会阻塞。每个协议都是在「一致性、可用性、分区容忍」之间做选择。',
  numbers: [
    { v: '3', l: 'CAP 三要素（P 必选，实际是 C/A 二选一）' },
    { v: 'N/2+1', l: 'Quorum 过半' },
    { v: '2', l: '阶段：2PC' },
    { v: 'Raft', l: '选主 + 日志复制' },
  ],
  mechanism: [
    'CAP：分区容忍 P 在分布式里必选，所以实际是在 C 和 A 之间取舍；BASE 是 AP 的工程化：基本可用、软状态、最终一致。',
    'Quorum：W + R > N 才能保证读到最新写入；NWR 是可调的强/弱一致旋钮。',
    '2PC：协调者 prepare → 参与者投票 → commit/rollback；同步阻塞、协调者单点、极端情况数据不一致。3PC 加了预提交和超时，仍未根治。',
    'Raft：唯一 Leader 接收写请求，日志复制到多数派后提交；选举用任期 + 随机超时，避免脑裂。',
    'Paxos：多数派提案，解决「如何在不可靠网络中达成一致」；ZAB 是 ZK 的一致性协议（崩溃恢复 + 消息广播）。',
    '一致性哈希：节点和 key 映射到环上，节点增减只影响相邻区间；虚拟节点解决倾斜。',
    'Gossip：去中心化传播，最终一致，适合成员管理（Redis Cluster、Cassandra）。',
  ],
  qa: [
    {
      q: 'CAP 怎么取舍？举个实际例子。',
      tag: '必答',
      a: 'P 必须保证，所以选 C 还是 A。ZK/etcd 选 CP：选主期间不可写；Eureka/Nacos 临时实例选 AP：宁可返回旧实例列表也要可用；MySQL 主从异步复制是 AP，半同步偏向 C。',
      follow: [
        { q: 'BASE 是什么？', a: 'Basically Available、Soft state、Eventually consistent，是 AP 系统的工程准则。' },
        { q: '为什么 P 必选？', a: '网络分区一定会发生，系统必须在分区时仍能工作（哪怕降级）。' },
      ],
    },
    {
      q: 'Raft 的选主和日志复制过程？',
      tag: '必答',
      a: '节点有三种状态：Follower/Candidate/Leader。选举超时后变 Candidate，任期 +1 并拉票，拿到多数派选票成为 Leader；写请求由 Leader 追加日志并复制到多数派，提交后应用到状态机。',
      follow: [
        { q: '怎么防止脑裂？', a: '多数派原则：只有拿到过半票才能当选，少数派分区无法提交日志。' },
        { q: '和 Paxos 的区别？', a: 'Raft 强调可理解性，把选举、日志复制、安全性拆开；Paxos 更抽象。' },
      ],
    },
    {
      q: '2PC 有什么问题？',
      tag: '高频',
      a: '同步阻塞（prepare 后参与者一直占资源）、协调者单点、极端情况下参与者收到 commit 但协调者挂了会造成不一致。工程上用 TCC/Saga/本地消息表/事务消息替代，或 Seata AT 做补偿。',
      follow: [
        { q: '3PC 解决了什么？', a: '加了预提交和超时，减少阻塞，但仍有不一致窗口。' },
      ],
    },
    {
      q: '一致性哈希怎么解决扩容问题？',
      tag: '高频',
      a: '把节点和 key 哈希到同一个环，key 顺时针找第一个节点。扩容只影响相邻区间，大部分 key 不动。虚拟节点（每个物理节点映射多个环上位置）解决数据倾斜。',
      follow: [
        { q: '和取模比优势？', a: '取模在节点数变化时几乎全量重映射；一致性哈希只迁移一部分。' },
      ],
    },
  ],
  code: {
    label: 'Quorum 与一致性哈希（伪代码）',
    src: `// NWR：W + R > N 保证读到最新写
// N=3, W=2, R=2 → 读写必有交集
write(key, value, W=2);   // 至少 2 个副本确认
read(key, R=2);           // 至少读 2 个副本，取版本最新

// 一致性哈希
int slot = hash(key) % ringSize;      // 映射到环
Node node = ring.ceiling(slot);       // 顺时针第一个节点
// 虚拟节点：node#0..node#99 各占一个环上位置，解决倾斜

// Raft 提交条件
if (acked >= clusterSize / 2 + 1) commit(entry);`,
  },
  traps: [
    '把 CAP 说成「三个选两个」，忽略 P 必选。',
    '认为 2PC 能保证强一致且高性能。',
    '一致性哈希只背概念，说不出虚拟节点解决什么。',
  ],
  links: [
    { t: 'Raft · Understandable Distributed Consensus', y: '2014', url: 'https://raft.github.io/' },
    { t: 'Designing Data-Intensive Applications', y: 'Book', url: 'https://dataintensive.net/' },
  ],
  quiz: [
    {
      q: 'N=3 时，要保证读写强一致，W 和 R 可以是？',
      options: ['W=1,R=1', 'W=2,R=1', 'W=2,R=2', 'W=1,R=3'],
      answer: 2,
      why: 'W+R>N 才保证读写集合有交集，2+2>3。',
    },
    {
      q: 'Raft 中只有拿到多少票才能成为 Leader？',
      options: ['任意一票', '过半', '全部', 'Leader 指定'],
      answer: 1,
      why: '多数派原则，避免分区两侧各自选出 Leader。',
    },
    {
      q: 'ZK 属于 CAP 中的？',
      options: ['AP', 'CP', 'CA', '都不是'],
      answer: 1,
      why: '选主期间不可写，优先一致性。',
    },
  ],
};
