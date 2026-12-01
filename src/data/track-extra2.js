/** E6 高可用 / E7 场景进阶 / E8 工程化 / F3 算法 / G1 大数据与 NoSQL */

export const E6 = {
  id: 'ha',
  track: 'E',
  num: 'E6',
  title: '高可用与性能',
  kicker: '限流 · 熔断 · 隔离 · 多活',
  sub: '高可用不是「不出故障」，是「故障时还能用」',
  scene: 'ha',
  altScenes: [{ id: 'circuit', label: '熔断' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '高可用体系只有三件事：<em>挡住超量流量（限流）、切断坏依赖（熔断/隔离）、出事有兜底（降级/多活）</em>。所有组件都是这三件事的实现方式，区别只在粒度与代价。',
  numbers: [
    { v: '4', l: '限流算法' },
    { v: '3', l: '熔断三态' },
    { v: '2', l: '隔离：线程池/信号量' },
    { v: '99.99%', l: '≈ 52 分钟/年' },
  ],
  mechanism: [
    '限流：计数器（临界双倍）、滑动窗口（Sentinel）、漏桶（恒定流出）、令牌桶（允许突发，Guava RateLimiter）。',
    '熔断：统计窗口内失败率/慢调用比例超阈值 → 打开 → 半开放探针 → 成功则关闭。',
    '隔离：线程池隔离（强隔离、有切换开销）、信号量隔离（轻量、调用线程仍被占）；舱壁模式按依赖拆分资源。',
    '超时与重试：超时必须小于上游；重试要退避 + 幂等 + 次数上限，避免重试风暴。',
    '降级：返回兜底数据、关闭非核心功能、只读降级；降级要有开关，能一键切。',
    '负载均衡：轮询/加权/最少连接/一致性哈希；四层（LVS）与七层（Nginx）配合。',
    '多活：同城双活（延迟低）、异地多活（单元化 + 数据同步 + 流量调度），核心是「数据怎么同步、冲突怎么解」。',
    '容量规划：按峰值 QPS × 单请求资源消耗估算，留 30%~50% 余量；定期压测与故障演练。',
  ],
  qa: [
    {
      q: '四种限流算法怎么选？',
      tag: '必答',
      a: '计数器最简单但有临界突刺；滑动窗口把窗口切细，精度高（Sentinel 用）；漏桶恒定速率流出，适合保护下游；令牌桶允许一定突发，适合面向用户的接口（Guava RateLimiter）。',
      follow: [
        { q: '分布式限流怎么做？', a: 'Redis + Lua 做滑动窗口，或 Sentinel 集群流控；注意 Redis 本身成为瓶颈。' },
        { q: '限流和降级的区别？', a: '限流是主动拒绝超额请求，降级是功能/数据层面的兜底。' },
      ],
    },
    {
      q: '超时和重试怎么设计？',
      tag: '高频',
      a: '超时逐层递减（上游 > 下游），重试只对幂等操作、有限次数、指数退避 + 抖动；重试要算进总超时，避免「重试把下游打死」。',
      follow: [
        { q: '什么情况不该重试？', a: '非幂等写、业务校验失败、4xx 类错误；只对网络超时/5xx 重试。' },
        { q: '重试风暴怎么防？', a: '退避 + 抖动、熔断、重试预算（全局比例），必要时只允许一层重试。' },
      ],
    },
    {
      q: '异地多活怎么做？',
      tag: '进阶',
      a: '单元化：按用户/地域分单元，每个单元闭环（应用 + 数据）；数据同步用 DRC/Canal，冲突按「最后写入优先/业务规则」解决；流量按 DNS/GSLB 调度，故障时切流。',
      follow: [
        { q: '为什么难？', a: '跨单元数据一致性、延迟、冲突合并、切换时的数据回追。' },
      ],
    },
  ],
  code: {
    label: 'Sentinel 规则（流控 + 熔断）',
    src: `// 流控：QPS 超过 100 直接拒绝
FlowRule flow = new FlowRule();
flow.setResource("createOrder");
flow.setGrade(RuleConstant.FLOW_GRADE_QPS);
flow.setCount(100);
FlowRuleManager.loadRules(List.of(flow));

// 熔断：慢调用比例 > 50% 且 RT > 500ms，熔断 10s
DegradeRule degrade = new DegradeRule("createOrder")
    .setGrade(CircuitBreakerStrategy.SLOW_REQUEST_RATIO.getType())
    .setCount(500)
    .setSlowRatioThreshold(0.5)
    .setTimeWindow(10);
DegradeRuleManager.loadRules(List.of(degrade));

// 降级兜底
@SentinelResource(value = "createOrder", blockHandler = "fallback")
public Order create(Req req) { ... }
public Order fallback(Req req, BlockException e) {
    return Order.busy();   // 返回兜底，不抛给用户
}`,
  },
  traps: [
    '只讲限流算法，讲不出「限流保护谁、熔断保护谁」。',
    '重试不设上限/不退避，造成雪崩。',
    '多活只讲「部署两套」，讲不出数据同步与冲突。',
  ],
  links: [
    { t: 'Sentinel · 流量控制', y: '1.8', url: 'https://sentinelguard.io/zh-cn/docs/flow-control.html' },
    { t: 'Google SRE · Handling Overload', y: 'SRE', url: 'https://sre.google/sre-book/handling-overload/' },
  ],
  quiz: [
    {
      q: '允许突发流量的限流算法是？',
      options: ['计数器', '漏桶', '令牌桶', '滑动窗口'],
      answer: 2,
      why: '令牌桶攒令牌，允许短时间突发；漏桶恒定流出。',
    },
    {
      q: '线程池隔离相比信号量隔离的优势？',
      options: ['更轻量', '支持超时、隔离更彻底', '不需要线程', '没有切换开销'],
      answer: 1,
      why: '独立线程池可以超时、拒绝，且不占用调用线程；代价是切换开销。',
    },
    {
      q: '重试设计最关键的是？',
      options: ['次数越多越好', '退避 + 幂等 + 超时预算', '只重试写操作', '不设上限'],
      answer: 1,
      why: '没有退避和幂等的重试会放大故障。',
    },
  ],
};

export const E7 = {
  id: 'design-adv',
  track: 'E',
  num: 'E7',
  title: '场景设计进阶',
  kicker: '短链 · IM · Feed · 支付',
  sub: '场景题的通用骨架：入口 → 存储 → 一致性 → 容量',
  scene: 'design2',
  altScenes: [{ id: 'pay', label: '支付链路' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '所有场景题都能套同一个骨架：<em>先估算容量，再画读写路径，然后找瓶颈，最后讲故障与降级</em>。短链考「发号 + 缓存」、IM 考「连接 + 有序 + 离线」、Feed 考「推拉结合」、支付考「幂等 + 对账」。',
  numbers: [
    { v: 'Base62', l: '短链编码' },
    { v: '3', l: 'IM：连接/有序/离线' },
    { v: '推拉', l: 'Feed 两种模式' },
    { v: 'T+1', l: '支付对账' },
  ],
  mechanism: [
    '短链：发号器（号段/雪花）→ Base62 → 映射表（MySQL + Redis）；302 跳转便于统计；布隆过滤器防遍历。',
    'IM：长连接（Netty/WebSocket）+ 心跳；消息有序靠「会话内单调递增 seq」；离线消息存收件箱；已读回执。',
    'Feed：推模式（写扩散，读快写慢）、拉模式（读扩散，写快读慢）、推拉结合（大 V 拉、普通用户推）。',
    '支付：下单幂等（业务单号唯一索引）、状态机（待支付→支付中→成功/失败）、回调验签、对账（T+1 核对渠道流水）。',
    '库存：预扣 + 确认 + 回补；超卖用乐观锁/唯一索引；少卖用延迟队列回补。',
    '延迟队列：Redis ZSet / RocketMQ 延时消息 / 时间轮；用于订单超时、定时任务。',
    '抽奖：概率表 + 库存 + 保底；高并发用 Redis 预扣 + 异步落库。',
  ],
  qa: [
    {
      q: '设计一个短链系统。',
      tag: '必答',
      a: '发号器生成唯一 ID → Base62 编码成短码 → 存 MySQL（短码唯一索引）+ Redis 缓存 → 302 跳转并异步埋点。防遍历用布隆过滤器或签名；容量按「日新增 × 保留天数」估算。',
      follow: [
        { q: '为什么用 302 不用 301？', a: '301 会被浏览器缓存，统计和失效都做不了。' },
        { q: '短码冲突怎么办？', a: '发号器保证唯一，Base62 是双射；若用 hash 截断则需查重重试。' },
      ],
    },
    {
      q: 'IM 怎么保证消息不丢、不乱序？',
      tag: '必答',
      a: '不丢：客户端 ACK + 服务端持久化 + 离线消息表；不乱序：会话内用单调递增 seq，客户端按 seq 排序、缺号拉取。在线走长连接推送，离线落收件箱，上线后拉取。',
      follow: [
        { q: '多端同步怎么做？', a: '每端维护自己的已读位点，服务端按位点增量同步。' },
        { q: '消息重复怎么办？', a: '客户端按 msgId 去重；服务端幂等写入。' },
      ],
    },
    {
      q: 'Feed 流推拉怎么选？',
      tag: '高频',
      a: '推模式写扩散：发一条写所有粉丝的收件箱，读快写慢，适合粉丝少的普通用户；拉模式读扩散：读时聚合关注列表，写快读慢，适合大 V。工程上用推拉结合：普通用户推、大 V 拉；分页用时间戳游标，别用 offset（数据在变会漏或重）。',
      follow: [
        { q: '怎么处理删除/编辑？', a: '收件箱存 ID 不存内容，读时回表；删除用逻辑删除 + 过滤。' },
      ],
    },
    {
      q: '支付系统怎么保证幂等和对账？',
      tag: '高频',
      a: '幂等：业务单号唯一索引 + 状态机（只允许合法流转）+ 回调验签 + 分布式锁。对账：T+1 拉渠道流水与本地流水逐笔核对，差异进差错池人工/自动处理。',
      follow: [
        { q: '回调重复/丢失怎么办？', a: '重复靠幂等；丢失靠主动查询 + 定时补偿。' },
      ],
    },
    {
      q: '收银台的核心是什么？支付路由怎么设计？',
      tag: '必答',
      a: '收银台 = 支付方式路由 + 状态机。路由按可用性、费率、限额、成功率打分，支持权重/熔断/降级/灰度；状态机 INIT→PAYING→SUCCESS/FAIL/CLOSED，退款/拒付单独状态。同步返回只展示，以回调/查询为准。',
      follow: [
        { q: '路由怎么做到可解释、可回放？', a: '每次决策落库：候选通道、分数、命中规则、最终选择；回放用同一输入复算，差异可定位。' },
        { q: '某通道故障怎么办？', a: '熔断 + 切备用 + 告警；在途交易靠查询/对账收敛，不能直接重试扣款。' },
        { q: '多支付方式怎么抽象？', a: '统一报文 + 适配器，渠道差异收敛在适配层，核心链路只认状态机。' },
      ],
    },
    {
      q: '支付回调丢了、重复了、乱序了怎么办？',
      tag: '必答',
      a: '回调不是唯一真相，渠道对账单才是。丢失去主动查询 + 对账补偿；重复靠幂等键/状态机；乱序按状态机丢弃旧事件，只允许前进。支付中超时要主动查一次，避免「其实成功了」。',
      follow: [
        { q: '为什么不能只依赖回调？', a: '回调会丢、会重、会乱序；网络、渠道、消费都可能出问题。' },
        { q: '回调验签做什么？', a: '防伪造；验签后再做幂等和金额/订单校验。' },
        { q: '在途交易怎么收敛？', a: '定时查询渠道 + T+1 对账，状态以渠道为准修正。' },
      ],
    },
    {
      q: '退款怎么设计？部分退款、多次退款怎么处理？',
      tag: '必答',
      a: '原路退回；退款单独立幂等键（退款单号），支持部分退、多次退，累计退款额不能超过支付额；退款失败重试 + 人工，退款回调更新状态；退款要改订单/账务并对账。',
      follow: [
        { q: '退款失败怎么办？', a: '重试 + 人工，绝不重复退；以渠道退款单状态为准。' },
        { q: '部分退款怎么算？', a: '按退款单累计，校验剩余可退金额；手续费/汇率要单独记。' },
        { q: '退款和拒付区别？', a: '退款商户主动；拒付是发卡行发起，资金先被扣回。' },
      ],
    },
    {
      q: '拒付（chargeback）怎么处理？',
      tag: '高频',
      a: '发卡行发起，资金先扣回；商户在举证期内提交证据（订单、日志、签收、IP），可能追回；要更新订单/账务状态、进入争议流程、可对账。拒付率和原因码要监控。',
      follow: [
        { q: '拒付和退款区别？', a: '退款是商户主动退；拒付是持卡人/发卡行发起，可能伴随罚金。' },
        { q: '怎么降低拒付？', a: '风控、3DS/验证、清晰账单描述、及时退款、证据留存。' },
        { q: '拒付后账务怎么记？', a: '冲回收入 + 记争议/损失科目，和渠道对账。' },
      ],
    },
    {
      q: '支付渠道接入怎么做？',
      tag: '必答',
      a: '先定报文映射与状态机（授权/捕获/退款/拒付/终态），再做幂等键、重复回调处理，然后配额限流，最后对账与退款；渠道差异收敛在适配层，新渠道只写适配器 + 配置。',
      follow: [
        { q: '授权和捕获区别？', a: '授权冻结额度，捕获才真正扣款；有的渠道一步完成。' },
        { q: '签名/验签怎么做？', a: '按渠道规范排序参数、加签；密钥轮换和证书管理。' },
        { q: '新渠道要改核心链路吗？', a: '不改，适配器 + 配置；核心只认统一状态机。' },
      ],
    },
    {
      q: '支付系统怎么防资损？',
      tag: '必答',
      a: '四层：入口幂等、状态机约束、对账（订单/账务 vs 渠道）、资损监控告警；再加只读诊断、冲正/回滚预案。发现晚了按写入日志定位影响范围，能冲正就冲正。',
      follow: [
        { q: '资损常见来源？', a: '重复扣款、金额/币种错、退款重复、渠道状态不同步、人工操作。' },
        { q: '监控看什么？', a: '订单-渠道状态差异、金额汇总差异、退款率/拒付率、对账差异数。' },
        { q: '为什么对账是最后防线？', a: '前面都可能漏/错，渠道对账单是资金真相。' },
      ],
    },
  ],
  code: {
    label: '短链发号与跳转（伪代码）',
    src: `// 发号：号段模式，一次取 1000 个
long id = idGenerator.next();          // 全局唯一、趋势递增
String code = Base62.encode(id);       // 6 位可表示 568 亿

// 存储：唯一索引兜底
INSERT INTO short_link(code, url, created_at) VALUES (?, ?, NOW());

// 跳转
@GetMapping("/{code}")
public ResponseEntity<Void> redirect(@PathVariable String code) {
    String url = cache.get(code, () -> db.findUrl(code));
    if (url == null) return ResponseEntity.notFound().build();
    return ResponseEntity.status(302).location(URI.create(url)).build();
}
// 异步埋点：点击量、来源、地域`,
  },
  traps: [
    '不做容量估算直接堆组件。',
    'IM 只讲 WebSocket，讲不出有序与离线。',
    '支付只讲「加锁」，讲不出状态机和对账。',
  ],
  links: [
    { t: 'System Design Primer', y: 'GitHub', url: 'https://github.com/donnemartin/system-design-primer' },
    { t: 'ByteByteGo · System Design 101', y: '2024', url: 'https://github.com/ByteByteGoHq/system-design-101' },
  ],
  quiz: [
    {
      q: '短链跳转用 302 的主要原因是？',
      options: ['更快', '可统计、可失效', '更安全', '兼容性好'],
      answer: 1,
      why: '301 被浏览器缓存后不再请求服务端，统计和失效都做不了。',
    },
    {
      q: 'IM 消息顺序靠什么保证？',
      options: ['时间戳', '会话内单调递增 seq', '数据库自增主键', '客户端排序'],
      answer: 1,
      why: '服务端为每个会话分配递增 seq，客户端按 seq 排序并补洞。',
    },
    {
      q: '大 V 的 Feed 更适合？',
      options: ['推模式', '拉模式', '不推送', '随机'],
      answer: 1,
      why: '大 V 粉丝多，写扩散成本高；读时拉取更划算。',
    },
  ],
};

export const E8 = {
  id: 'devops',
  track: 'E',
  num: 'E8',
  title: '工程化与云原生',
  kicker: 'Maven · Git · Docker · K8s',
  sub: '资深岗会问：你怎么把代码安全地送到线上',
  scene: 'devops',
  altScenes: [{ id: 'k8s', label: 'K8s 调度' }, { id: 'release', label: '灰度/蓝绿' }, { id: 'dr', label: '两地三中心' }, { id: 'k8sobj', label: 'K8s 对象' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '工程化题考的是<em>交付链路</em>：代码怎么构建（Maven）、怎么协作（Git）、怎么打包（Docker）、怎么调度（K8s）、怎么发布（CI/CD）。每一环都对应一类线上事故。',
  numbers: [
    { v: '3', l: 'Maven 生命周期' },
    { v: '2', l: 'Docker：镜像 / 容器' },
    { v: '3', l: 'K8s 探针：liveness/readiness/startup' },
    { v: '1', l: '滚动更新 maxSurge' },
  ],
  mechanism: [
    'Maven：clean/validate/compile/test/package/verify/install/deploy 生命周期；依赖冲突用 <code>dependency:tree</code> + exclusions 或 dependencyManagement 统一版本。',
    'Git：feature/release/hotfix 分支模型；rebase 保持线性、merge 保留历史；冲突解决后要跑测试。',
    'Docker：镜像分层（每条指令一层，层可复用）；多阶段构建减小体积；容器 = 镜像 + 可写层。',
    'K8s：Pod 是最小调度单位；Deployment 管副本与滚动更新；Service 做服务发现（ClusterIP/NodePort/LoadBalancer，kube-proxy 走 iptables 或 IPVS）；Ingress 做入口。',
    '探针：liveness（死了重启）、readiness（没准备好不接流量）、startup（启动慢时保护）。',
    '发布：滚动更新（maxSurge/maxUnavailable）、蓝绿、金丝雀；回滚靠镜像版本。',
    'CI/CD：构建 → 单测 → 镜像 → 预发 → 灰度 → 全量；流水线要可重复、可回滚。',
  ],
  qa: [
    {
      q: 'Maven 依赖冲突怎么解决？',
      tag: '必答',
      a: '先用 <code>mvn dependency:tree</code> 找到冲突路径；原则是「路径最短优先、声明顺序优先」。解决：exclusions 排除传递依赖、dependencyManagement 锁定版本、或升级到兼容版本。',
      follow: [
        { q: 'NoSuchMethodError 一般是？', a: '运行时加载了旧版本依赖，编译期和运行期版本不一致。' },
      ],
    },
    {
      q: 'Docker 镜像为什么分层？',
      tag: '高频',
      a: '每条 Dockerfile 指令生成一层，层只读且可复用；多个镜像共享基础层，节省存储与传输。容器启动时在镜像上叠加可写层。多阶段构建可以把编译环境和运行环境分开，减小最终镜像。',
      follow: [
        { q: '怎么减小镜像？', a: '多阶段构建、alpine/slim 基础镜像、合并 RUN、清理缓存、只拷贝产物。' },
      ],
    },
    {
      q: 'K8s 的滚动更新和探针怎么配合？',
      tag: '高频',
      a: 'Deployment 按 maxSurge/maxUnavailable 逐步替换 Pod；readiness 探针失败时 Pod 不接流量，liveness 失败会重启，startup 保护慢启动应用。更新卡住时用 rollout undo 回滚。',
      follow: [
        { q: '滚动更新时流量会丢吗？', a: 'readiness 通过才加 Endpoints，配合 preStop 优雅下线，基本不丢。' },
      ],
    },
  ],
  code: {
    label: '多阶段构建 + K8s 探针',
    src: `# 构建阶段
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q package -DskipTests

# 运行阶段（只带 JRE 和 jar）
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/app.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]

---
apiVersion: apps/v1
kind: Deployment
spec:
  strategy:
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  template:
    spec:
      containers:
        - name: app
          image: registry/app:1.2.3
          readinessProbe:
            httpGet: { path: /actuator/health/readiness, port: 8080 }
          livenessProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }`,
  },
  traps: [
    '依赖冲突只会删依赖，不会用 dependencyManagement。',
    '镜像直接用 latest 标签，回滚时找不到版本。',
    'K8s 只讲 Pod，讲不出探针和滚动更新。',
  ],
  links: [
    { t: 'Maven · Dependency Mechanism', y: '3.9', url: 'https://maven.apache.org/guides/introduction/introduction-to-dependency-mechanism.html' },
    { t: 'Kubernetes · Deployments', y: '1.30', url: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/' },
  ],
  quiz: [
    {
      q: 'Maven 依赖冲突的默认调解原则是？',
      options: ['版本最高优先', '路径最短优先', '字母序', '随机'],
      answer: 1,
      why: '路径最短优先，其次声明顺序优先。',
    },
    {
      q: '容器启动时镜像层是？',
      options: ['可写的', '只读的，上面加可写层', '全部复制到内存', '不存在'],
      answer: 1,
      why: '镜像层只读共享，容器在顶部加一层可写层。',
    },
    {
      q: 'Pod 还没准备好接收流量，应该用哪个探针？',
      options: ['liveness', 'readiness', 'startup', '都没有'],
      answer: 1,
      why: 'readiness 失败会从 Service Endpoints 摘除，不接流量。',
    },
  ],
};

export const F3 = {
  id: 'algo',
  track: 'F',
  num: 'F3',
  title: '算法基础与模板',
  kicker: '复杂度 · 排序 · DP · 海量数据',
  sub: '面试算法考的是「能不能把思路讲清楚」',
  scene: 'algo',
  altScenes: [{ id: 'twoptr', label: '双指针' }],
  status: 'ready',
  freq: '必考',
  intuition:
    '手撕题的评价标准不是「写完」，而是<em>先讲复杂度、再讲边界、最后写代码</em>。社招更常考「思路题」：TopK、海量数据去重、一致性哈希、限流器实现，本质都是数据结构选型。',
  numbers: [
    { v: 'O(n log n)', l: '比较排序下界' },
    { v: 'O(log n)', l: '二分/平衡树' },
    { v: 'O(n)', l: '快选平均' },
    { v: 'K', l: 'TopK 堆大小' },
  ],
  mechanism: [
    '复杂度：先看数据规模选算法；O(n²) 在 1e5 会超时，O(n log n) 是常态目标。',
    '排序：快排平均 O(n log n)、最坏 O(n²)（随机化/三数取中规避）、不稳定；归并稳定、需要额外空间；堆排原地、不稳定。',
    '二分：有序 + 单调性；注意边界（left<=right 还是 <）和死循环。',
    '双指针/滑动窗口：有序数组两数之和、最长无重复子串、最小覆盖子串。',
    '链表：反转、快慢指针找环、合并有序链表、K 个一组翻转。',
    '树：递归遍历、层序 BFS、BST 中序有序、最近公共祖先。',
    'DP：定义状态 → 转移方程 → 初始化 → 遍历顺序；背包、LIS、编辑距离、股票买卖。',
    '回溯：排列/组合/子集/N 皇后，注意剪枝与去重。',
    '海量数据：TopK 用小顶堆、去重用布隆/位图、排序用外排、计数用分治哈希。',
  ],
  qa: [
    {
      q: '快排的最坏情况怎么避免？',
      tag: '必答',
      a: '最坏是每次选到最大/最小元素（已排序数组 + 固定选首元素），退化成 O(n²)。优化：随机选 pivot、三数取中、小区间用插入排序、三路划分处理重复元素。',
      follow: [
        { q: '快排和归并怎么选？', a: '快排原地、缓存友好、平均更快；归并稳定、适合链表和外部排序。' },
      ],
    },
    {
      q: '链表怎么判断有环、找入口？',
      tag: '必答',
      a: '快慢指针：慢走 1、快走 2，相遇则有环。找入口：相遇后一个指针回 head，两指针同速前进，再次相遇即入口（数学可证）。',
      follow: [
        { q: '怎么找中点？', a: '快慢指针，快到头时慢在中点；注意偶数个节点的取法。' },
      ],
    },
    {
      q: 'DP 怎么定义状态？',
      tag: '高频',
      a: '先问「最后一步是什么」，把问题拆成子问题；状态要能覆盖所有情况且无后效性。比如打家劫舍：dp[i] = max(dp[i-1], dp[i-2]+nums[i])；背包：dp[j] 表示容量 j 的最大价值。',
      follow: [
        { q: '怎么优化空间？', a: '如果只依赖前一两行/前几个状态，用滚动数组或一维数组倒序更新。' },
      ],
    },
    {
      q: '海量数据 TopK 怎么做？',
      tag: '必答',
      a: '单机：维护大小 K 的小顶堆，O(n log k)。分布式：各节点算局部 TopK，汇总再算一次。若数据无法一次读入，分片后各自 TopK 再归并。',
      follow: [
        { q: '求中位数呢？', a: '两个堆（大顶堆存小半、小顶堆存大半）或分桶计数。' },
      ],
    },
  ],
  code: {
    label: '三个高频手撕模板',
    src: `// 1. 快排（随机 pivot + 三路划分）
void quickSort(int[] a, int l, int r) {
    if (l >= r) return;
    int p = a[l + ThreadLocalRandom.current().nextInt(r - l + 1)];
    int i = l, lt = l, gt = r;
    while (i <= gt) {
        if (a[i] < p) swap(a, lt++, i++);
        else if (a[i] > p) swap(a, i, gt--);
        else i++;
    }
    quickSort(a, l, lt - 1);
    quickSort(a, gt + 1, r);
}

// 2. 链表找环入口
ListNode detectCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next; fast = fast.next.next;
        if (slow == fast) {
            ListNode p = head;
            while (p != slow) { p = p.next; slow = slow.next; }
            return p;
        }
    }
    return null;
}

// 3. 最长递增子序列 O(n log n)
int lengthOfLIS(int[] nums) {
    int[] tails = new int[nums.length];
    int len = 0;
    for (int x : nums) {
        int i = Arrays.binarySearch(tails, 0, len, x);
        if (i < 0) i = -(i + 1);
        tails[i] = x;
        if (i == len) len++;
    }
    return len;
}`,
  },
  traps: [
    '上来就写代码，不讲思路和复杂度。',
    '边界不处理：空数组、单元素、整数溢出。',
    'DP 状态定义有后效性，转移写不出来。',
  ],
  links: [
    { t: 'LeetCode · Top Interview 150', y: '2024', url: 'https://leetcode.cn/studyplan/top-interview-150/' },
    { t: 'Hello 算法', y: '2024', url: 'https://www.hello-algo.com/' },
  ],
  quiz: [
    {
      q: '比较排序的时间下界是？',
      options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
      answer: 1,
      why: '基于比较的排序下界是 Ω(n log n)。',
    },
    {
      q: '快排最坏 O(n²) 的典型触发条件是？',
      options: ['随机数据', '已排序 + 固定选首元素', '全部相同', '数据量小'],
      answer: 1,
      why: '每次划分极不平衡，递归深度 n。',
    },
    {
      q: '单机海量数据求 TopK，最优空间是？',
      options: ['O(n)', 'O(k)', 'O(n log n)', 'O(1)'],
      answer: 1,
      why: '维护大小为 k 的堆，空间 O(k)。',
    },
  ],
};

export const G1 = {
  id: 'bigdata',
  track: 'G',
  num: 'G1',
  title: '大数据与 NoSQL',
  kicker: 'HDFS · Spark · Flink · HBase',
  sub: '数据平台岗的入场券：批流一体与存储选型',
  scene: 'bigdata',
  altScenes: [{ id: 'lake', label: '批流湖' }],
  status: 'ready',
  freq: '进阶',
  intuition:
    '大数据组件看似多，其实就三件事：<em>怎么存（HDFS/HBase/对象存储）、怎么算（MapReduce/Spark/Flink）、怎么调度（YARN/K8s）</em>。NoSQL 则是「用一致性换扩展性」的不同姿势。',
  numbers: [
    { v: '128MB', l: 'HDFS 块大小' },
    { v: 'RDD', l: 'Spark 弹性分布式数据集' },
    { v: 'Checkpoint', l: 'Flink 容错' },
    { v: 'LSM', l: 'HBase 写优化' },
  ],
  mechanism: [
    'HDFS：NameNode 存元数据、DataNode 存块（默认 3 副本）；适合一次写多次读的大文件，不适合小文件与随机写。',
    'YARN：ResourceManager 管资源、NodeManager 管节点、ApplicationMaster 管单个任务。',
    'MapReduce：map → shuffle → reduce；磁盘落盘多，慢。',
    'Spark：RDD 不可变、血统容错；DAG 划分 stage，窄依赖不 shuffle、宽依赖要 shuffle；内存计算比 MR 快一个量级。',
    'Flink：真正的流处理，事件时间 + watermark 处理乱序；checkpoint（Chandy-Lamport）做 exactly-once；窗口（滚动/滑动/会话）。',
    '数仓分层：ODS（原始）→ DWD（明细）→ DWS（汇总）→ ADS（应用）；维度建模（星型/雪花）。',
    'HBase：LSM 树 + Region 按 rowkey 范围切分；rowkey 设计要避免热点（加盐/哈希/反转）。',
    'MongoDB：文档模型、副本集（Raft 选主）、分片（shard key）；适合半结构化、快速迭代。',
  ],
  qa: [
    {
      q: 'Spark 为什么比 MapReduce 快？',
      tag: '必答',
      a: 'MR 每个 job 都落盘，多个 job 之间靠 HDFS 串联；Spark 用内存 RDD + DAG 优化，窄依赖可以流水线执行，减少落盘和 shuffle 次数。',
      follow: [
        { q: 'shuffle 为什么慢？', a: '要落盘、跨节点传输、排序聚合；能避免就避免（broadcast join、预聚合）。' },
        { q: 'RDD 的容错？', a: '血统（lineage）重算；checkpoint 截断血统。' },
      ],
    },
    {
      q: 'Flink 怎么保证 exactly-once？',
      tag: '高频',
      a: 'checkpoint 基于 barrier 对齐做分布式快照，状态后端存 RocksDB/HDFS；source 可重放（Kafka offset）、sink 两阶段提交（幂等/事务）。',
      follow: [
        { q: 'watermark 解决什么？', a: '事件时间乱序：用 watermark 表示「比它早的数据都到了」，触发窗口计算。' },
        { q: 'checkpoint 和 savepoint 区别？', a: 'checkpoint 自动、轻量；savepoint 手动、用于升级/迁移。' },
      ],
    },
    {
      q: 'HBase 的 rowkey 怎么设计？',
      tag: '高频',
      a: 'rowkey 决定 Region 分布：要避免单调递增导致热点，常用加盐（hash 前缀）、反转、或时间戳倒序；同时把查询频率高的字段放前面，利用前缀扫描。',
      follow: [
        { q: '为什么 HBase 写快？', a: 'LSM：先写 WAL + MemStore，顺序写；后台 compaction 合并。' },
      ],
    },
    {
      q: 'MongoDB 和 MySQL 怎么选？',
      tag: '高频',
      a: '强事务、复杂 join、结构化数据选 MySQL；半结构化、字段多变、水平扩展、文档聚合选 MongoDB。MongoDB 4.0+ 支持多文档事务，但跨分片事务代价高。',
      follow: [
        { q: 'MongoDB 分片键怎么选？', a: '高基数、分布均匀、查询常带；避免单调递增导致热点。' },
      ],
    },
  ],
  code: {
    label: 'Spark 与 Flink 的最小骨架',
    src: `// Spark：WordCount（RDD）
val counts = sc.textFile("hdfs:///input")
  .flatMap(_.split(" "))
  .map((_, 1))
  .reduceByKey(_ + _)
counts.saveAsTextFile("hdfs:///output")

// Flink：事件时间窗口 + checkpoint
StreamExecutionEnvironment env = StreamExecutionEnvironment.getExecutionEnvironment();
env.enableCheckpointing(10_000);
DataStream<Event> stream = env
    .addSource(new FlinkKafkaConsumer<>("events", schema, props))
    .assignTimestampsAndWatermarks(
        WatermarkStrategy.<Event>forBoundedOutOfOrderness(Duration.ofSeconds(5))
            .withTimestampAssigner((e, ts) -> e.getTs()));
stream.keyBy(Event::getUserId)
      .window(TumblingEventTimeWindows.of(Time.minutes(1)))
      .sum("amount")
      .addSink(new TwoPhaseCommitSink());`,
  },
  traps: [
    '把 Spark 说成「纯内存」，忽略 shuffle 落盘。',
    'Flink exactly-once 只讲 checkpoint，漏掉 source 可重放和 sink 两阶段提交。',
    'HBase rowkey 用自增 ID，造成热点。',
  ],
  links: [
    { t: 'Flink · Checkpointing', y: '1.19', url: 'https://nightlies.apache.org/flink/flink-docs-stable/docs/ops/state/checkpoints/' },
    { t: 'Spark · RDD Programming Guide', y: '3.5', url: 'https://spark.apache.org/docs/latest/rdd-programming-guide.html' },
  ],
  quiz: [
    {
      q: 'Spark 中会产生 shuffle 的依赖是？',
      options: ['窄依赖', '宽依赖', '都没有', '只有 join'],
      answer: 1,
      why: '宽依赖需要跨分区重分布，触发 shuffle。',
    },
    {
      q: 'Flink 保证 exactly-once 的关键组合是？',
      options: ['checkpoint + 可重放 source + 两阶段提交 sink', '只用 checkpoint', '只用事务', '只用幂等'],
      answer: 0,
      why: '三者缺一不可，端到端 exactly-once。',
    },
    {
      q: 'HBase 避免写热点的常用手段是？',
      options: ['自增 rowkey', 'rowkey 加盐/反转', '减少 Region', '关闭 WAL'],
      answer: 1,
      why: '打散 rowkey 前缀，让写入分散到不同 Region。',
    },
  ],
};
