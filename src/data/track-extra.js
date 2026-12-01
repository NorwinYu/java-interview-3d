import { TREE_CODE } from './tree-code.js';

/** D6 可观测性 / E5 安全 / F1 操作系统 / F2 数据结构 */

export const D6 = {
  id: 'ops',
  track: 'D',
  num: 'D6',
  title: '可观测性与工程化',
  kicker: '日志 · 指标 · 链路 · 灰度',
  sub: '出问题时，你能不能 5 分钟内说清「哪里坏了」',
  scene: 'ops',
  altScenes: [{ id: 'observe', label: '三支柱' }, { id: 'slo', label: 'SLI/SLO' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '可观测性不是「装个监控」，而是让系统在没人懂它的时候还能被诊断：<em>指标告诉你「有没有问题」，链路告诉你「哪里慢」，日志告诉你「为什么」</em>。三者缺一，排查就会退化成猜。',
  numbers: [
    { v: '3', l: '支柱：日志/指标/链路' },
    { v: '4', l: '黄金信号' },
    { v: '1%', l: '灰度比例起点' },
    { v: 'P99', l: '比平均值更该盯' },
  ],
  mechanism: [
    '三大支柱：Metrics（时序数值，便宜、适合告警）、Tracing（一次请求的调用树，定位慢在哪一跳）、Logging（离散事件，解释原因）。',
    '黄金信号：延迟、流量、错误率、饱和度；告警要基于「用户可感知」的指标，而不是 CPU 高就报警。',
    '链路追踪：TraceID 贯穿全链路，SpanID 记录父子关系；跨线程/线程池要手动透传上下文（MDC / TransmittableThreadLocal）。',
    '日志规范：结构化 JSON、固定字段（traceId、userId、耗时、结果码）、采样与分级；不要把大对象整个打进日志。',
    '灰度发布：按用户/流量比例/白名单逐步放量，配合开关与快速回滚；金丝雀实例先承接 1% 流量。',
    '压测：明确目标（QPS/RT/错误率）、预热、逐步加压、观察拐点；压测数据要隔离，避免污染生产。',
    '容量规划：按峰值 QPS × 单请求资源消耗估算，留 30%~50% 余量；定期做故障演练（ chaos ）。',
    'CI/CD：构建 → 单测 → 镜像 → 预发 → 灰度 → 全量；回滚要能在分钟级完成。',
  ],
  qa: [
    {
      q: '线上出问题，你怎么用三大件定位？',
      tag: '必答',
      a: '先看指标：错误率/延迟是否突增，定位到服务与时间点；再用链路找到最慢或报错的那一跳；最后拉这一跳的日志看具体异常。没有链路就用 traceId + 日志时间戳对齐。',
      follow: [
        { q: '指标正常但用户说慢？', a: '可能是指标粒度太粗（平均值掩盖长尾），看 P99/P999；也可能是客户端/网络问题，补前端埋点与拨测。' },
        { q: '日志太多怎么查？', a: '结构化 + traceId 检索；关键路径打点，非关键路径采样；用 Loki/ES 做聚合。' },
      ],
    },
    {
      q: '灰度发布怎么做？',
      tag: '高频',
      a: '按流量比例或用户标签路由到新版本，先 1% → 5% → 50% → 100%；每步观察错误率、延迟、业务指标，异常立即回滚。技术上用网关权重、服务标签路由（Dubbo tag / Nacos metadata）或 Service Mesh。',
      follow: [
        { q: '灰度期间数据怎么兼容？', a: '接口向后兼容、DB 双写或字段兼容；新老版本必须能同时读写同一份数据。' },
        { q: '怎么做到分钟级回滚？', a: '镜像版本可切、配置开关可关、DB 变更向前兼容；回滚演练要常态化。' },
      ],
    },
    {
      q: '压测怎么做才有意义？',
      tag: '实战',
      a: '先定义目标（比如峰值 5000 QPS、P99 < 200ms），准备与生产同构的环境和数据量，从低到高阶梯加压，记录每个阶段的 RT/错误率/资源水位，找到拐点。压测后要能回答「瓶颈在哪、还能撑多少」。',
      follow: [
        { q: '压测数据为什么要隔离？', a: '避免污染生产数据、避免缓存命中率失真；数据量级也要接近生产，否则测不出索引与分页问题。' },
        { q: '全链路压测是什么？', a: '从入口到 DB 的整条链路一起压，用影子表/影子库隔离流量，能暴露下游瓶颈。' },
      ],
    },
  ],
  code: {
    label: '一条可检索的日志该长什么样',
    src: `{
  "ts": "2026-11-06T00:31:22.418+08:00",
  "level": "ERROR",
  "service": "order-service",
  "traceId": "7f3a9c2e1b",
  "spanId": "a1",
  "userId": "10086",
  "path": "/api/order/create",
  "costMs": 1832,
  "code": "STOCK_TIMEOUT",
  "msg": "扣减库存超时",
  "ext": { "skuId": 9001, "retry": 1 }
}
// 检索：traceId="7f3a9c2e1b" 就能拿到整条链路的日志
// 告警：ERROR 比例 > 1% 持续 5 分钟`,
  },
  traps: [
    '只讲「加监控」，说不出指标/链路/日志各自解决什么问题。',
    '告警只盯 CPU/内存，不盯错误率和 P99。',
    '灰度只讲「按比例」，讲不出数据兼容与回滚。',
  ],
  links: [
    { t: 'Google SRE · Monitoring Distributed Systems', y: 'SRE', url: 'https://sre.google/sre-book/monitoring-distributed-systems/' },
    { t: 'OpenTelemetry · Concepts', y: '1.x', url: 'https://opentelemetry.io/docs/concepts/' },
  ],
  quiz: [
    {
      q: '定位「哪一跳慢」最直接的工具是？',
      options: ['指标', '链路追踪', '日志', '告警'],
      answer: 1,
      why: '链路追踪把一次请求拆成调用树，每跳有耗时，能直接定位慢在哪里。',
    },
    {
      q: 'SRE 黄金信号不包括？',
      options: ['延迟', '流量', '错误率', '代码行数'],
      answer: 3,
      why: '黄金信号是延迟、流量、错误、饱和度。',
    },
    {
      q: '灰度发布最关键的前提是？',
      options: ['新老版本数据兼容', '服务器足够多', '代码足够新', '用户足够少'],
      answer: 0,
      why: '新老版本要能同时读写同一份数据，否则灰度期间会出数据问题。',
    },
  ],
};

export const E5 = {
  id: 'security',
  track: 'E',
  num: 'E5',
  title: '安全与认证',
  kicker: 'JWT · OAuth2 · 越权 · 注入',
  sub: '安全题的答案通常是「不信任任何输入」',
  scene: 'security',
  altScenes: [{ id: 'auth', label: '认证授权' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '后端安全只有一条主线：<em>永远不要相信客户端</em>。认证解决「你是谁」，授权解决「你能干什么」，剩下的注入、越权、重放，都是「输入/身份没校验干净」的变体。',
  numbers: [
    { v: '3', l: 'JWT 段：头/载荷/签名' },
    { v: '4', l: 'OAuth2 授权模式' },
    { v: '1', l: '最常被忽略：越权' },
    { v: '0', l: '前端校验的可信度' },
  ],
  mechanism: [
    '认证 vs 授权：认证（Authentication）确认身份，授权（Authorization）确认权限；JWT 只解决认证，权限仍要服务端校验。',
    'Session vs JWT：Session 服务端存储、可主动失效；JWT 无状态、适合分布式，但无法主动吊销（只能靠短 TTL + 黑名单）。',
    'JWT 结构：Header.Payload.Signature，Base64 不是加密；Payload 不能放敏感信息；签名算法要固定，禁止 <code>alg=none</code>。',
    'OAuth2 四种模式：授权码（最安全，配合 PKCE）、客户端凭证仍主流；简化与密码模式已被安全 BCP 废弃，新系统别再用；刷新令牌要妥善保管。',
    '越权：水平越权（改别人的 id）、垂直越权（普通用户调管理员接口）。防法：每个接口都校验「当前用户是否有权操作该资源」，不能只靠前端隐藏按钮。',
    '注入：SQL 用预编译（#{}），命令执行不做字符串拼接，XSS 做输出转义 + CSP（分存储、反射、DOM 三型，存储型危害最大），CSRF 用 SameSite + token。',
    '加密：密码用 bcrypt/argon2 加盐慢哈希，不要 MD5；传输用 HTTPS；敏感字段落库加密。',
    '重放与幂等：时间戳 + nonce + 签名，或一次性 token；支付类接口必须幂等。',
  ],
  qa: [
    {
      q: 'JWT 和 Session 怎么选？',
      tag: '必答',
      a: 'JWT 无状态、适合多服务/跨域，但没法主动失效，只能短 TTL + 黑名单；Session 服务端可控、能强制下线，但要共享存储（Redis）且跨域麻烦。多数业务用「短 JWT + 刷新令牌 + Redis 黑名单」折中。',
      follow: [
        { q: 'JWT 能存敏感信息吗？', a: '不能，Payload 只是 Base64 编码，任何人可解；只放 userId、过期时间等非敏感声明。' },
        { q: '怎么让 JWT 提前失效？', a: '维护 Redis 黑名单（key 为 jti），校验时查一次；或用短 TTL + 刷新令牌轮换。' },
      ],
    },
    {
      q: '越权怎么防？',
      tag: '必答',
      a: '所有「按 id 操作资源」的接口，都要在服务端校验资源归属：<code>where id = ? and user_id = currentUser</code>，而不是只查 id。垂直越权靠统一鉴权（网关/拦截器 + RBAC），别依赖前端隐藏菜单。',
      follow: [
        { q: '为什么前端隐藏按钮不够？', a: '接口可以被直接调用，隐藏只是体验，不是安全边界。' },
        { q: '批量接口怎么防？', a: '逐个校验归属，或在 SQL 层统一加 user_id 条件；批量操作要限数量。' },
      ],
    },
    {
      q: 'OAuth2 授权码模式流程？',
      tag: '高频',
      a: '客户端引导用户到授权服务器 → 用户登录并同意 → 授权服务器回调带 code → 客户端用 code + client_secret 换 access_token → 用 token 访问资源。code 是一次性、短有效的，避免 token 暴露在前端。',
      follow: [
        { q: 'PKCE 解决什么？', a: '公共客户端（SPA/APP）无法安全保存 secret，用 code_verifier/challenge 防止授权码被截获后兑换。' },
        { q: '刷新令牌要注意什么？', a: '长期有效、必须安全存储、可吊销；刷新时最好轮换并检测重放。' },
      ],
    },
    {
      q: 'SQL 注入和 XSS 怎么防？',
      tag: '基础',
      a: 'SQL 注入：一律预编译（MyBatis <code>#{}</code>、PreparedStatement），动态表名/排序用白名单。XSS：输出按上下文转义、CSP、HttpOnly Cookie；富文本用白名单过滤。CSRF：SameSite Cookie + token 校验。',
      follow: [
        { q: '为什么 ${} 危险？', a: '它是字符串拼接，用户输入会变成 SQL 结构的一部分；只有表名/列名这类不能用占位符的地方才用，且必须白名单。' },
      ],
    },
  ],
  code: {
    label: 'JWT 校验与越权防护',
    src: `// 1. 解析并校验签名（固定算法，拒绝 none）
Jws<Claims> jws = Jwts.parserBuilder()
    .setSigningKey(key)
    .build()
    .parseClaimsJws(token);

Long userId = Long.valueOf(jws.getBody().getSubject());

// 2. 黑名单（登出/改密后失效）
if (redis.exists("jwt:black:" + jws.getBody().getId())) {
    throw new UnauthorizedException();
}

// 3. 越权：资源归属必须进 SQL 条件
Order order = orderMapper.selectByIdAndUserId(orderId, userId);
if (order == null) throw new ForbiddenException();

// 4. 密码：bcrypt 加盐慢哈希
String hash = BCrypt.hashpw(rawPassword, BCrypt.gensalt(12));`,
  },
  traps: [
    '说「用了 JWT 就安全了」，忽略吊销、越权和签名算法。',
    '把权限校验放在前端或网关一层，服务内部完全不校验。',
    '密码用 MD5 加盐，或明文存日志。',
  ],
  links: [
    { t: 'OWASP · Top 10', y: '2021', url: 'https://owasp.org/www-project-top-ten/' },
    { t: 'RFC 6749 · OAuth 2.0', y: '2012', url: 'https://www.rfc-editor.org/rfc/rfc6749' },
    { t: 'JWT · Introduction', y: 'RFC 7519', url: 'https://jwt.io/introduction' },
  ],
  quiz: [
    {
      q: 'JWT 的 Payload 是？',
      options: ['加密的', 'Base64 编码，可被解码', '二进制', '哈希值'],
      answer: 1,
      why: 'JWT 只做签名防篡改，不做加密，Payload 任何人都能解出来。',
    },
    {
      q: '水平越权指的是？',
      options: ['普通用户调用管理员接口', '改 id 访问别人的资源', '跨库查询', '越权登录'],
      answer: 1,
      why: '同一角色内访问了不属于自己的资源；垂直越权才是低权限访问高权限接口。',
    },
    {
      q: '防 SQL 注入最根本的手段是？',
      options: ['过滤关键字', '预编译参数化查询', '限制长度', '前端校验'],
      answer: 1,
      why: '预编译让输入只作为值，不参与 SQL 结构拼接。',
    },
  ],
};

export const F1 = {
  id: 'os',
  track: 'F',
  num: 'F1',
  title: '操作系统',
  kicker: '进程 · 内存 · IO · 死锁',
  sub: 'JVM 的所有问题，最后都落在 OS 的抽象上',
  scene: 'os',
  altScenes: [{ id: 'vmem', label: '虚拟内存' }, { id: 'procthread', label: '进程 vs 线程' }, { id: 'paging', label: '页面置换' }, { id: 'inode', label: 'inode' }, { id: 'ctx', label: '上下文切换' }, { id: 'thundering', label: '惊群/活锁' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'OS 面试题和 Java 是同一套东西的两层：线程是 OS 调度的单位，JVM 栈是 OS 栈的映射，GC 的页、缺页、TLB 会影响停顿，epoll 是 IO 模型的落点。把 OS 的抽象和 JVM 对上，答案会厚很多。',
  numbers: [
    { v: '4KB', l: '常见页大小' },
    { v: '4', l: '死锁四条件' },
    { v: '3', l: '态：用户/内核/中断' },
    { v: 'TLB', l: '页表缓存' },
  ],
  mechanism: [
    '进程 vs 线程：进程是资源分配单位（独立地址空间），线程是调度单位（共享地址空间）；线程切换比进程切换便宜，因为不用换页表。',
    '用户态 / 内核态：系统调用、中断、异常会陷入内核；频繁系统调用是性能杀手（零拷贝、批量 IO 都是为了减少它）。',
    '虚拟内存：每个进程有独立虚拟地址空间，通过页表映射到物理页；缺页中断触发换入，页面置换用 LRU/Clock 近似。',
    'TLB：页表的高速缓存，进程切换要刷新（PCID 可缓解）；大页（HugePage）能减少 TLB miss。',
    'IO 模型：阻塞、非阻塞、多路复用、信号驱动、异步；Linux 高性能服务用 epoll（红黑树 + 就绪链表）；select 有 1024 上限且每次全量拷贝，epoll 还分 LT/ET 两种触发模式。',
    '零拷贝：read + write 有 4 次拷贝、4 次上下文切换；sendfile 省掉两次 CPU 拷贝，Kafka/Nginx 靠它扛吞吐。',
    '死锁四条件：互斥、持有并等待、不可剥夺、循环等待；破坏任一即可，工程上常用「固定顺序加锁 + 超时」。',
    '协程：用户态轻量线程，切换不陷内核；Go goroutine / Java 虚拟线程都是这个思路。',
  ],
  qa: [
    {
      q: '进程和线程的区别？',
      tag: '必答',
      a: '进程有独立地址空间，是资源分配单位；线程共享进程地址空间，是 CPU 调度单位。进程切换要换页表、开销大；线程切换只换栈和寄存器，开销小。一个进程崩溃不影响其它进程，一个线程崩溃可能拖垮整个进程。',
      follow: [
        { q: '协程和线程的区别？', a: '协程在用户态调度，切换不陷内核、开销极小；适合 IO 密集，不适合 CPU 密集。' },
        { q: 'Java 线程和 OS 线程？', a: '平台线程是一对一映射到 OS 线程；虚拟线程是 M:N，由 JVM 调度到载体线程。' },
      ],
    },
    {
      q: '什么是虚拟内存？',
      tag: '高频',
      a: '每个进程看到的是连续的虚拟地址空间，由页表映射到物理页。好处：隔离、按需分配、可以比物理内存大。访问未映射的页触发缺页中断，内核换入页面；物理内存不足时按 LRU 近似置换。',
      follow: [
        { q: '缺页中断很慢吗？', a: '分主次：major fault 要走磁盘很慢，minor fault 只在内存里补映射很快；预读、大页能减少 major fault；JVM 的 GC 停顿里也包含页错误的影响。' },
        { q: 'TLB 是什么？', a: '页表项的缓存；进程切换会失效，PCID 可以减少刷新。' },
      ],
    },
    {
      q: '死锁怎么产生、怎么排查？',
      tag: '必答',
      a: '四个条件同时满足：互斥、持有并等待、不可剥夺、循环等待。排查用 <code>jstack</code>（会直接打印 Found one Java-level deadlock）或 <code>jconsole</code>；预防靠固定加锁顺序、tryLock 超时、减少锁粒度。',
      follow: [
        { q: '数据库死锁怎么排查？', a: '<code>show engine innodb status</code> 看 LATEST DETECTED DEADLOCK；按固定顺序更新、缩短事务、加索引减少锁范围。' },
        { q: '活锁和饥饿？', a: '活锁是不断重试但无法推进；饥饿是低优先级线程长期拿不到资源。' },
      ],
    },
    {
      q: '一次系统调用为什么贵？',
      tag: '进阶',
      a: '要从用户态切到内核态：保存上下文、切换栈、执行内核逻辑、再切回来。高频小 IO 会被系统调用拖死，所以有缓冲、批量、epoll、io_uring、零拷贝这些优化。',
      follow: [
        { q: '怎么减少系统调用？', a: '批量读写、缓冲区、mmap、sendfile、io_uring；JVM 侧用直接内存减少一次拷贝。' },
      ],
    },
    {
      q: '僵尸进程和孤儿进程有什么区别？怎么处理？',
      tag: '必答',
      a: '子进程退出但父进程没 wait，残留 PCB 是僵尸；父进程先退出，子进程被 init/systemd 收养是孤儿。僵尸占 PID/PCB，不占 CPU；父进程 wait/waitpid 或忽略 SIGCHLD 可避免。',
      follow: [
        { q: '僵尸进程能 kill 掉吗？', a: '不能，它已经结束；只能让父进程 wait，或杀掉父进程让 init 收养后回收。' },
        { q: '孤儿进程有害吗？', a: '通常无害，被 init 收养后会正常回收；长期出现孤儿说明父进程异常退出。' },
        { q: '容器里的 PID 1 要注意什么？', a: 'PID 1 要负责回收孤儿，否则僵尸堆积；用 tini/dumb-init，或应用自己 wait/waitpid。' },
      ],
    },
  ],
  code: {
    label: '虚拟地址翻译与缺页',
    src: `CPU 发出虚拟地址
   │
   ├─ TLB 命中 → 直接得到物理页框（快）
   │
   └─ TLB miss → 查页表（多级）
          │
          ├─ 页存在 → 装入 TLB，继续
          └─ 页不存在 → 缺页中断
                 │
                 ├─ 物理页有空闲 → 分配、换入
                 └─ 没有空闲 → 页面置换（LRU/Clock）
                        │
                        └─ 若被换出页是脏页 → 先写回磁盘

// 死锁四条件：互斥、持有并等待、不可剥夺、循环等待
// 破坏「循环等待」：所有线程按同一顺序加锁`,
  },
  traps: [
    '把「线程共享堆」说成「线程共享栈」，栈是线程私有的。',
    '认为虚拟内存只是「内存不够时用磁盘」，忽略隔离与按需分配。',
    '死锁只背四个条件，说不出 jstack / innodb status 怎么定位。',
  ],
  links: [
    { t: 'OSTEP · Operating Systems: Three Easy Pieces', y: 'Book', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/' },
    { t: 'Linux man-pages · mmap / epoll', y: 'man', url: 'https://man7.org/linux/man-pages/' },
  ],
  quiz: [
    {
      q: '线程切换比进程切换便宜，主要因为？',
      options: ['线程更小', '不用切换地址空间/页表', '线程不需要栈', '线程不占 CPU'],
      answer: 1,
      why: '同一进程内的线程共享页表，切换时不需要刷新 TLB 和换地址空间。',
    },
    {
      q: '死锁的四个必要条件不包括？',
      options: ['互斥', '持有并等待', '循环等待', '优先级反转'],
      answer: 3,
      why: '四条件是互斥、持有并等待、不可剥夺、循环等待。',
    },
    {
      q: 'TLB 的作用是？',
      options: ['缓存磁盘页', '缓存页表项，加速地址翻译', '缓存指令', '缓存网络包'],
      answer: 1,
      why: 'TLB 是页表的高速缓存，命中就不必走多级页表。',
    },
  ],
};

export const F2 = {
  id: 'ds',
  track: 'F',
  num: 'F2',
  title: '数据结构与算法',
  kicker: '红黑树 · 跳表 · 堆 · 布隆',
  sub: '面试不考手写红黑树，考你「为什么选它」',
  scene: 'ds',
  altScenes: [{ id: 'rb', label: '红黑树' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '数据结构题的高分答案不是「背复杂度」，而是<em>把场景和结构对上</em>：要范围查询选 B+ 树，要并发有序选跳表，要 TopK 选堆，要判存在选布隆。每个结构都是「某种操作特别便宜」的妥协。',
  numbers: [
    { v: 'O(log n)', l: '树/跳表查找' },
    { v: 'O(1)', l: '哈希平均' },
    { v: 'O(n log k)', l: '堆求 TopK' },
    { v: '1%', l: '布隆误判率量级' },
  ],
  mechanism: [
    '数组 vs 链表：随机访问 O(1) vs O(n)，插入删除相反；实际工程里数组（缓存友好）常常更快。',
    '哈希表：平均 O(1)，最坏 O(n)；冲突用链地址/开放寻址；扩容要 rehash，负载因子是关键参数。',
    '平衡树：AVL 严格平衡、查询快但旋转多；红黑树弱平衡、插入删除旋转少，工程里更常用（TreeMap、HashMap 树化）。',
    'B/B+ 树：为磁盘设计，扇出大、树矮；B+ 树叶子链表适合范围查询，是 MySQL 索引的基础。',
    '跳表：多层链表，查找 O(log n)，范围查询天然有序，实现比红黑树简单，Redis ZSet 用它。',
    '堆：完全二叉树，插入/删除 O(log n)，取极值 O(1)；TopK 用大小为 K 的小顶堆，O(n log k)。',
    '布隆过滤器：位数组 + 多个哈希，判断「一定不存在 / 可能存在」，有误判、不能删除；防缓存穿透。',
    '并查集 / 图：连通性、最短路径（Dijkstra）、拓扑排序；面试常考思路而非实现。',
  ],
  qa: [
    {
      q: '红黑树和 AVL 树怎么选？',
      tag: '必答',
      a: 'AVL 严格平衡（左右子树高度差 ≤ 1），查询更快但插入删除旋转多；红黑树是弱平衡，插入最多 2 次旋转、删除最多 3 次，综合性能更好。所以 TreeMap、HashMap 树化、Linux 内核都用红黑树。',
      follow: [
        { q: '红黑树的五条性质？', a: '节点红或黑；根黑；叶子（NIL）黑；红节点的子节点必黑；任一节点到叶子的黑节点数相同。' },
        { q: '为什么 MySQL 不用红黑树？', a: '磁盘 IO 场景要矮胖，红黑树每个节点只存一个键、树高 log₂n；B+ 树一个页存几百个键，树高 3 层就够。' },
      ],
    },
    {
      q: 'Redis 为什么用跳表不用红黑树？',
      tag: '高频',
      a: '跳表实现简单、范围查询友好（底层链表有序）、并发下只需局部调整；红黑树插入删除要旋转、范围查询要中序遍历。ZSet 需要频繁按 score 范围取，跳表更合适。',
      follow: [
        { q: '跳表的复杂度？', a: '平均 O(log n)，最坏 O(n)（概率极低）；空间换时间，p=1/2 时平均每节点约 2 个指针，Redis 取 p=1/4 约 1.33。' },
        { q: '跳表和 B+ 树的区别？', a: '跳表是内存结构、无页概念；B+ 树为磁盘页设计，扇出大。' },
      ],
    },
    {
      q: 'TopK 问题怎么解？',
      tag: '高频',
      a: '数据量不大：排序 O(n log n)。数据量大：维护大小为 K 的小顶堆，遍历一遍 O(n log k)，空间 O(k)。求「第 K 大」还可以用快速选择，平均 O(n)。',
      follow: [
        { q: '为什么是小顶堆？', a: '堆顶是当前 K 个里最小的，新元素比堆顶大就替换，保证堆里始终是最大的 K 个。' },
        { q: '海量数据 + 分布式？', a: '各节点先算局部 TopK，再汇总归并；或用 MapReduce/Spark。' },
      ],
    },
    {
      q: '布隆过滤器的原理和局限？',
      tag: '高频',
      a: '一个位数组 + k 个哈希函数，插入时把 k 个位置置 1；查询时若有一位为 0 则一定不存在，全为 1 则可能存在。误判率随元素增多而上升，不支持删除。',
      follow: [
        { q: '怎么降低误判？', a: '增大位数组、选合适 k（约 0.7 × 位数/元素数）、用计数布隆支持删除。' },
        { q: '用在哪？', a: '缓存穿透拦截、爬虫 URL 去重、黑名单；宁可误判「存在」也不能漏判「不存在」。' },
      ],
    },
    {
      q: '红黑树、B 树、B+ 树的区别是什么？',
      tag: '必答',
      a: '红黑树是内存平衡二叉搜索树，一个节点一个 key，旋转+变色；B 树多路、节点多 key，数据可在内部节点；B+ 树内部只存索引、数据全在叶子且叶子链表相连，扇出更大、更矮、范围查询更快。',
      follow: [
        { q: '为什么 MySQL 用 B+ 不用 B？', a: 'B+ 非叶子只存索引，一页放更多 key、树更矮；范围查询沿叶子链表顺序扫，随机 IO 少。' },
        { q: '红黑树为什么不适合磁盘？', a: '二叉、层数高、节点小、指针跳转多，每次跳转可能是随机 IO；它适合内存有序结构。' },
        { q: 'B 树和 B+ 树查询路径差在哪？', a: 'B 树可能在内部节点命中，路径不稳定；B+ 树一定到叶子，路径稳定，范围查询更顺。' },
      ],
    },
  ],
  code: {
    label: 'TopK：大小为 K 的小顶堆',
    src: `PriorityQueue<Integer> heap = new PriorityQueue<>(k);   // 小顶堆
for (int x : nums) {
    if (heap.size() < k) {
        heap.offer(x);
    } else if (x > heap.peek()) {
        heap.poll();
        heap.offer(x);
    }
}
// heap 里就是最大的 K 个，堆顶是第 K 大
// 时间 O(n log k)，空间 O(k)

// 跳表查找（Redis ZSet 的简化）
// level 从高到低：while (next != null && next.score <= target) cur = next;
// 找不到就降一层，直到第 0 层`,
  },
  moreCode: TREE_CODE,
  traps: [
    '把红黑树说成「严格平衡」，它是弱平衡。',
    '认为布隆过滤器能删除元素（标准布隆不能）。',
    'TopK 用大顶堆，结果留下的是最小的 K 个。',
  ],
  links: [
    { t: 'Redis · Skip list 实现', y: '7.x', url: 'https://redis.io/docs/latest/develop/data-types/sorted-sets/' },
    { t: 'Visualgo · 数据结构可视化', y: '2024', url: 'https://visualgo.net/zh' },
  ],
  quiz: [
    {
      q: '求「最大的 K 个数」应该用？',
      options: ['大顶堆', '小顶堆', '红黑树', '栈'],
      answer: 1,
      why: '小顶堆的堆顶是当前 K 个里最小的，新元素更大就替换。',
    },
    {
      q: 'Redis ZSet 用跳表的主要原因是？',
      options: ['比红黑树快一个量级', '实现简单且范围查询友好', '更省内存', '支持事务'],
      answer: 1,
      why: '跳表实现简单、天然有序、范围查询只需沿底层链表扫。',
    },
    {
      q: '布隆过滤器返回「不存在」时？',
      options: ['可能误判', '一定不存在', '一定存在', '无法判断'],
      answer: 1,
      why: '只要有一位为 0 就说明从未插入过，不存在漏判。',
    },
  ],
};
