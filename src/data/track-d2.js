/** 轨道 D · 框架与分布式 · D4 微服务 / D5 分布式协调与 RPC */

export const D4 = {
  id: 'cloud',
  track: 'D',
  num: 'D4',
  title: 'Spring Cloud 与微服务',
  kicker: 'Nacos · Gateway · Sentinel',
  sub: '微服务不是「拆」，是拆完之后怎么还能像一个系统',
  scene: 'cloud',
  altScenes: [{ id: 'gateway', label: '网关' }, { id: 'lb', label: '负载均衡' }],
  status: 'ready',
  freq: '必考',
  intuition:
    '微服务面试只问一件事：<em>拆开之后，服务怎么找到彼此、怎么不被打死、出事怎么查</em>。注册中心解决「找到」，网关和熔断解决「不被打死」，链路追踪解决「查得到」。把这三条讲顺，比背组件名单有用。',
  numbers: [
    { v: '5s/15s', l: 'Nacos 心跳/标记不健康' },
    { v: '3', l: '熔断器状态' },
    { v: '2', l: '种隔离策略' },
    { v: 'TraceID', l: '一次请求的身份证' },
  ],
  mechanism: [
    '注册中心：Nacos 支持临时实例（AP，心跳 5s，15s 没心跳标记不健康，30s 剔除）和持久实例（CP，走 Raft）；Eureka 是纯 AP，有自我保护机制；ZooKeeper 是 CP，选主期间不可写。',
    '配置中心：Nacos Config 1.x 用长轮询（30s 对比 MD5）拉取变更，2.x 起改走 gRPC 长连接推送，客户端 <code>@RefreshScope</code> 局部刷新；配置要按 namespace / group / dataId 隔离环境，敏感配置加密。',
    '网关：Spring Cloud Gateway 基于 WebFlux + Netty，非阻塞；核心是 Route（id + uri + predicates + filters）。Zuul 1 是阻塞 Servlet，高并发下线程容易被占满。',
    '服务调用：OpenFeign 用 JDK 动态代理生成客户端，集成负载均衡与编解码；默认走 JDK HttpURLConnection，没有连接池，生产要换 Apache HttpClient 或 OkHttp 并配连接池与超时。',
    '熔断限流：Sentinel 用滑动窗口统计 QPS/RT/异常数，熔断器三态——关闭（正常）、打开（直接失败）、半开（放一个探针）；Hystrix 用线程池/信号量隔离，已停更。',
    '服务雪崩：一个下游慢，拖垮上游线程池，逐级放大。防治组合拳：超时（必须小于上游）、舱壁隔离、熔断、降级兜底、限流。',
    '链路追踪：入口生成 TraceID，每跳生成 SpanID 并记录父子关系，日志里带 TraceID 才能串起来；常用 Micrometer Tracing + Zipkin / SkyWalking。',
    '服务拆分：按 DDD 限界上下文拆，不要按技术分层拆；拆开的代价是分布式事务、跨服务查询、链路变长，能单体先单体。',
  ],
  qa: [
    {
      q: 'Nacos 和 Eureka 的区别？',
      tag: '必答',
      a: 'Nacos 同时支持 AP 和 CP（临时实例走 AP + 心跳，持久实例走 Raft），还自带配置中心；Eureka 只有 AP，靠客户端缓存 + 自我保护保证可用性，且已停止维护。选型上，新项目基本默认 Nacos。',
      follow: [
        { q: 'Eureka 的自我保护是什么？', a: '短时间内大量实例心跳丢失时，Eureka 不立即剔除，而是保护注册表，避免网络抖动导致服务全被摘掉；代价是可能调用到已下线的实例。' },
        { q: 'Nacos 临时实例和持久实例怎么选？', a: '普通微服务用临时实例（自动剔除）；需要保留的元数据型服务用持久实例（不因心跳丢失被删）。' },
      ],
    },
    {
      q: '网关的作用是什么？Gateway 为什么比 Zuul 快？',
      tag: '高频',
      a: '网关做统一入口：路由转发、鉴权、限流、灰度、日志、跨域。Gateway 基于 Spring WebFlux + Netty，全异步非阻塞，少量线程扛高并发；Zuul 1 基于 Servlet 阻塞模型，一个请求占一个线程，高并发下线程池容易打满。',
      follow: [
        { q: 'Gateway 的三大概念？', a: 'Route（路由）、Predicate（断言，匹配条件）、Filter（过滤器，前置/后置处理）；全局过滤器可实现鉴权、埋点。' },
        { q: '网关和 Nginx 的区别？', a: 'Nginx 是四/七层代理，性能强，适合做入口流量；Gateway 是应用层网关，能写 Java 逻辑、集成注册中心与熔断，适合做业务网关。生产常见 Nginx → Gateway 两层。' },
      ],
    },
    {
      q: '熔断、限流、降级有什么区别？',
      tag: '必答',
      a: '限流是「主动拒绝超出容量的请求」，保护自己；熔断是「下游持续失败时快速失败」，避免线程被拖死；降级是「出事时返回兜底结果」，保证核心链路可用。三者常组合：限流挡流量，熔断断依赖，降级给兜底。',
      follow: [
        { q: 'Sentinel 熔断的三态？', a: '关闭 → 打开（达到阈值，直接拒绝）→ 半开（放行一个探针，成功则关闭，失败则继续打开）。' },
        { q: '线程池隔离和信号量隔离怎么选？', a: '线程池隔离隔离性好、支持超时，但有线程切换开销；信号量隔离轻量，但调用线程仍会被慢依赖占住。强依赖用线程池，轻量场景用信号量。' },
      ],
    },
    {
      q: '线上一次请求变慢，微服务链路怎么排查？',
      tag: '实战',
      a: '先看 TraceID 串起来的调用链，定位是哪一跳慢；再看这一跳的指标：入口 QPS/RT、下游 RT、线程池活跃数、DB 慢查询、GC。常见根因是某个下游没有超时导致线程堆积，或者连接池被打满。',
      follow: [
        { q: '没有链路追踪怎么办？', a: '至少在网关生成 requestId 放进 MDC，通过 HTTP header 透传，日志里打印；再配合各服务的 P99 监控逐段定位。' },
        { q: '超时时间怎么设置？', a: '上游超时必须大于下游，逐层递减；重试次数要算进总超时，避免「重试放大流量」。' },
      ],
    },
  ],
  code: {
    label: 'Gateway 路由 + Sentinel 熔断（配置片段）',
    src: `spring:
  cloud:
    gateway:
      routes:
        - id: order-service
          uri: lb://order-service
          predicates:
            - Path=/api/order/**
          filters:
            - StripPrefix=1
            - name: CircuitBreaker
              args:
                name: orderCB
                fallbackUri: forward:/fallback/order

resilience4j.circuitbreaker:
  instances:
    orderCB:
      slidingWindowSize: 20
      failureRateThreshold: 50          # 失败率 50% 打开
      waitDurationInOpenState: 10s      # 10s 后进入半开
      permittedNumberOfCallsInHalfOpenState: 3

# Sentinel 规则（代码或控制台）
# 流控：QPS > 100 直接拒绝
# 熔断：慢调用比例 > 50% 且 RT > 500ms，持续 10s`,
  },
  traps: [
    '把「微服务」等同于「用了 Spring Cloud」，说不出拆分边界和代价。',
    '认为熔断等于限流，两者触发条件和目的都不同。',
    '只背组件名，答不出「没有链路追踪时怎么定位跨服务慢请求」。',
  ],
  links: [
    { t: 'Spring Cloud Gateway · 官方文档', y: '4.x', url: 'https://docs.spring.io/spring-cloud-gateway/reference/' },
    { t: 'Nacos · 注册中心设计', y: '2.x', url: 'https://nacos.io/docs/latest/overview/' },
    { t: 'Sentinel · 熔断降级', y: '1.8', url: 'https://sentinelguard.io/zh-cn/docs/circuit-breaking.html' },
  ],
  quiz: [
    {
      q: 'Nacos 的临时实例默认多久没心跳会被剔除？',
      options: ['5 秒', '15 秒标记不健康，30 秒剔除', '60 秒', '永不剔除'],
      answer: 1,
      why: '心跳 5s，15s 未收到标记不健康，30s 未收到剔除实例。',
    },
    {
      q: '熔断器的「半开」状态作用是？',
      options: ['直接拒绝所有请求', '放行少量探针请求，判断下游是否恢复', '永久关闭', '重置统计'],
      answer: 1,
      why: '半开只放少量请求试探，成功则关闭熔断，失败则继续打开。',
    },
    {
      q: '服务雪崩最直接的成因是？',
      options: ['下游变慢导致上游线程池耗尽，逐级放大', '数据库连接数太少', '网关配置错误', '注册中心宕机'],
      answer: 0,
      why: '慢依赖占满上游线程，上游又拖垮更上游，形成级联失败。',
    },
  ],
};

export const D5 = {
  id: 'zk-rpc',
  track: 'D',
  num: 'D5',
  title: 'ZooKeeper 与 Dubbo',
  kicker: 'ZAB · 临时节点 · RPC 链路',
  sub: 'ZK 是分布式协调的底座，Dubbo 是一次 RPC 的完整链路',
  scene: 'zk',
  altScenes: [{ id: 'zk', label: 'ZK 模型' }, { id: 'governance', label: '服务治理' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'ZK 的题最后都落在<em>临时顺序节点 + watch</em>：锁、选主、注册中心都是它的组合。Dubbo 的题最后都落在<em>一次调用从代理到网络再到反序列化</em>的链路上。把这两条链画出来，细节自己会挂上去。',
  numbers: [
    { v: 'ZAB', l: 'ZK 的一致性协议' },
    { v: '5', l: '种集群容错' },
    { v: '3', l: '类节点类型' },
    { v: '10', l: 'Dubbo 分层' },
  ],
  mechanism: [
    'ZK 数据模型：znode 树，节点类型有持久、临时（会话断开即删）、顺序（自动加序号）；watch 是一次性的，触发后要重新注册。',
    'ZK 分布式锁：创建临时顺序节点，判断自己是不是最小的；不是就 watch 前一个节点。这样只唤醒一个等待者，避免羊群效应。',
    'ZAB 协议：崩溃恢复（选主，需过半票）+ 消息广播（Leader 收到写请求，广播给 Follower，过半 ack 后提交）。',
    'CAP：ZK 是 CP，选举期间不可写；Eureka 是 AP，宁可返回旧数据也要可用；Nacos 可按实例类型在两者间取舍。',
    'RPC 一次调用：客户端代理 → 序列化 → 网络传输 → 服务端反序列化 → 反射调用 → 返回结果。核心优化点全在序列化、连接复用、线程模型上。',
    'Dubbo 架构：Provider / Consumer / Registry / Monitor 四大角色；调用链依次经过 Proxy → Cluster（容错）→ Router（路由）→ LoadBalance → Codec → Transport。',
    'Dubbo SPI：key-value 形式按需加载，支持 <code>@Adaptive</code>（自适应扩展，运行时按 URL 参数选实现）和 <code>@Activate</code>（自动激活），比 JDK SPI 一次加载全部实现更可控。',
    '集群容错：failover（失败重试，默认）、failfast（快速失败）、failsafe（忽略异常）、forking（并行调用取最快）、broadcast（广播全部）。',
    '负载均衡：random（加权随机，默认）、roundrobin（平滑加权轮询）、leastactive（最少活跃）、consistenthash（一致性哈希，同参数落同节点）。',
    '序列化：Dubbo 默认 hessian2，跨语言用 protobuf 或 fastjson2（JSON 文本可读），追求性能可用 Kryo；序列化协议要和注册中心里的服务版本一起管。',
  ],
  qa: [
    {
      q: 'ZooKeeper 怎么实现分布式锁？',
      tag: '必答',
      a: '在锁节点下创建<strong>临时顺序节点</strong>，拿到序号；判断自己是不是最小的，是就获得锁；不是就 watch 前一个节点，等它删除再判断。释放锁就是删除节点（或会话断开自动删除）。临时节点保证客户端挂了锁会自动释放。',
      follow: [
        { q: '为什么不用「所有节点都 watch 锁节点」？', a: '那样锁释放会唤醒所有等待者，产生羊群效应；watch 前一个节点只唤醒一个。' },
        { q: 'ZK 锁和 Redis 锁怎么选？', a: 'ZK 是 CP，强一致但性能低、依赖会话；Redis 是 AP，性能高但主从切换可能丢锁。强一致场景选 ZK/etcd，高吞吐场景选 Redis + 业务幂等兜底。' },
      ],
    },
    {
      q: 'ZK 为什么是 CP？选主期间不可用怎么办？',
      tag: '高频',
      a: 'ZK 的写请求必须由 Leader 处理并经过过半（多数派）Follower 确认，Leader 挂掉后要重新选主，这期间整个集群不处理写请求，所以是 CP。业务上要接受「短暂不可写」，读请求仍可走 Follower（可能读到旧数据）。',
      follow: [
        { q: '那注册中心为什么更爱用 AP？', a: '注册中心的核心诉求是「服务发现不能停」，短暂返回旧实例列表比不可用更好，所以 Eureka/Nacos 临时实例选 AP。' },
        { q: 'ZK 的脑裂怎么防？', a: '过半机制：只有拿到超过半数票的节点才能当 Leader，少数派分区无法写入。' },
      ],
    },
    {
      q: '讲一下 Dubbo 的一次调用过程。',
      tag: '必答',
      a: '消费端拿到的接口其实是代理对象，调用时经过 Cluster（选容错策略）→ Router（按标签/条件路由）→ LoadBalance（选一个 Invoker）→ 序列化 → 通过 Netty 发给 Provider；Provider 反序列化后找到 Exporter，用反射调用真实实现，再把结果原路返回。',
      follow: [
        { q: 'Dubbo 的 SPI 和 JDK SPI 的区别？', a: 'JDK SPI 一次实例化所有实现，无法按需选择；Dubbo SPI 用 key-value 配置、按需加载，还支持 @Adaptive 和 @Activate，扩展点更可控。' },
        { q: 'Dubbo 怎么保证高可用？', a: '集群容错（failover 重试）+ 负载均衡 + 超时 + 失败 Mock + 注册中心本地缓存；重试要注意接口幂等。' },
      ],
    },
    {
      q: '一致性哈希在 RPC 里怎么用？',
      tag: '进阶',
      a: '把服务节点和请求参数（比如 userId）哈希到一个环上，请求顺时针找第一个节点。节点增减时只影响相邻区间，大部分请求仍然命中原节点。虚拟节点用来解决数据倾斜。',
      follow: [
        { q: '普通哈希取模有什么问题？', a: '节点数变化时几乎所有 key 都要重新映射，缓存和会话会大面积失效。' },
        { q: '什么场景适合一致性哈希？', a: '有状态服务、本地缓存、分库分表路由；无状态服务用随机/轮询更简单。' },
      ],
    },
  ],
  code: {
    label: 'ZK 分布式锁的核心逻辑（Curator 简化）',
    src: `// 1. 创建临时顺序节点
String path = client.create()
    .creatingParentsIfNeeded()
    .withMode(CreateMode.EPHEMERAL_SEQUENTIAL)
    .forPath("/lock/order-");

// 2. 取所有子节点排序，判断自己是否最小
List<String> children = client.getChildren().forPath("/lock");
Collections.sort(children);
if (path.endsWith(children.get(0))) {
    return; // 拿到锁
}

// 3. 否则 watch 前一个节点
int index = children.indexOf(path.substring("/lock/".length()));
String prev = "/lock/" + children.get(index - 1);
CountDownLatch latch = new CountDownLatch(1);
client.getData().usingWatcher((Watcher) e -> latch.countDown()).forPath(prev);
latch.await();   // 前一个释放后继续竞争

// 4. 业务结束删除节点（或会话断开自动删除）`,
  },
  traps: [
    '说「ZK 是 AP」——它是 CP，选主期间不可写。',
    '用「所有等待者 watch 同一个节点」实现锁，产生羊群效应。',
    '把 Dubbo 当成纯 HTTP 调用，答不出序列化、连接复用和线程模型。',
  ],
  links: [
    { t: 'Apache ZooKeeper · Programmer\'s Guide', y: '3.9', url: 'https://zookeeper.apache.org/doc/current/zookeeperProgrammers.html' },
    { t: 'Apache Dubbo · 架构设计', y: '3.x', url: 'https://dubbo.apache.org/zh/docs3-v2/java-sdk/concepts-and-architecture/' },
  ],
  quiz: [
    {
      q: 'ZK 分布式锁用的节点类型是？',
      options: ['持久节点', '临时顺序节点', '持久顺序节点', '临时节点'],
      answer: 1,
      why: '临时保证断连自动释放，顺序保证能判断谁先来、只 watch 前一个。',
    },
    {
      q: 'ZAB 协议中，写请求提交需要？',
      options: ['Leader 自己确认即可', '过半节点 ack', '全部节点 ack', '任意一个 Follower ack'],
      answer: 1,
      why: '过半确认即可提交，保证多数派一致；这也是 CP 的代价来源。',
    },
    {
      q: 'Dubbo 默认的集群容错策略是？',
      options: ['failfast', 'failover', 'failsafe', 'forking'],
      answer: 1,
      why: 'failover 失败自动切换重试，默认重试 2 次（共 3 次），要求接口幂等。',
    },
  ],
};
