/** 轨道 E · 网络 / OS 与场景设计 */

export const E1 = {
  id: 'net-io',
  track: 'E',
  num: 'E1',
  title: 'TCP / IO 模型 / 零拷贝',
  kicker: '三次握手 · epoll · sendfile',
  sub: '所有高并发服务，最后都在拼「少一次拷贝、少一次上下文切换」',
  scene: 'net',
  altScenes: [{ id: 'tcp', label: '握手/挥手' }, { id: 'epoll', label: 'epoll 流程' }, { id: 'cwnd', label: '拥塞窗口' }, { id: 'flow', label: '滑动窗口' }, { id: 'layers', label: '网络分层' }, { id: 'sticky', label: '粘包拆包' }, { id: 'synq', label: '半连接队列' }, { id: 'pipeline', label: 'Netty Pipeline' }, { id: 'serialize', label: '序列化对比' }, { id: 'protocols', label: '协议全景' }, { id: 'netty', label: 'Netty 组件' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '从 TCP 握手到 epoll 再到零拷贝，主线只有一条：<em>一次网络请求的成本 = 上下文切换 + 数据拷贝</em>。所有优化——多路复用、边缘触发、sendfile、Reactor——都是在减少这两样东西。',
  numbers: [
    { v: '3 / 4', l: '握手 / 挥手' },
    { v: '2MSL', l: 'TIME_WAIT 时长' },
    { v: '4', l: '次拷贝（传统）' },
    { v: '0', l: '次 CPU 拷贝（sendfile）' },
  ],
  mechanism: [
    '三次握手：SYN → SYN+ACK → ACK。目的是同步双方序列号、确认收发能力，并防止历史连接被误建立。',
    '四次挥手：FIN → ACK → FIN → ACK。因为 TCP 全双工，一方说完另一方可能还有数据要发，所以中间两次通常分开（被动方也没有数据时可合并，挥手可以是三次）。',
    'TIME_WAIT 持续 2MSL：保证最后一个 ACK 能到达（丢了可重发），并让旧连接的数据包在网络中消散，避免串到新连接。',
    'HTTP/1.1：队头阻塞（一个连接串行处理）；HTTP/2：多路复用、头部压缩、二进制分帧，但 TCP 层仍可能队头阻塞；HTTP/3：基于 QUIC（UDP），彻底绕开 TCP 队头阻塞。',
    '五种 IO 模型：阻塞、非阻塞、IO 多路复用、信号驱动、异步 IO。Linux 下高性能服务基本都用 epoll。',
    'epoll 三件套：<code>epoll_create</code> 建实例，<code>epoll_ctl</code> 注册 fd（红黑树），<code>epoll_wait</code> 返回就绪链表。相比 select 没有 1024 限制、不用每次全量拷贝、不用 O(n) 轮询。',
    'LT / ET：水平触发只要缓冲区有数据就一直通知，编程简单；边缘触发只在状态变化时通知一次，必须配合非阻塞 IO 一次读到 EAGAIN，否则会丢事件。',
    '零拷贝：传统 read+write 有 4 次拷贝（2 次 DMA + 2 次 CPU）和 4 次上下文切换；mmap+write 省一次 CPU 拷贝；sendfile 直接在内核态把页缓存送到 socket：普通网卡仍有 1 次 CPU 拷贝（页缓存到 socket 缓冲区），网卡支持 SG-DMA 时才只剩 2 次 DMA 拷贝。',
    'Reactor 模式：单 Reactor 单线程、单 Reactor 多线程、主从 Reactor（Netty 的 bossGroup / workerGroup）。',
    'Netty 关键设计：EventLoop 绑定固定线程、Pipeline 责任链、ByteBuf 池化与堆外内存、零拷贝的 CompositeByteBuf。',
  ],
  qa: [
    {
      q: '为什么 TCP 是三次握手，不是两次或四次？',
      tag: '必答',
      a: '两次不够：服务端收到 SYN 后无法确认客户端是否收到了自己的 SYN+ACK，也无法防止「历史连接」的 SYN 突然到达导致服务端白建连接。三次刚好让双方都确认「我发得出、你收得到、你发得出、我收得到」，并同步序列号。四次则多余，SYN+ACK 可以合并。',
      follow: [
        { q: '为什么挥手要四次？', a: '全双工，A 的 FIN 只表示 A 不再发数据，B 可能还有数据要发，所以 B 先 ACK，等自己数据发完再发 FIN，两次不能合并。' },
        { q: 'TIME_WAIT 为什么是 2MSL？', a: 'MSL 是报文最大生存时间。2MSL 保证最后那个 ACK 如果丢了，对方重发的 FIN 还能被收到并重发 ACK；同时让旧连接的迷路报文过期。' },
        { q: 'SYN Flood 怎么防？', a: 'SYN Cookie（不立即分配资源，把状态编码进序列号）、增大半连接队列、缩短 SYN 超时、限流/清洗。' },
      ],
    },
    {
      q: 'epoll 为什么比 select 高效？',
      tag: '必答',
      a: '三点：① select 每次调用都要把 fd 集合从用户态拷到内核态，epoll 只在 ctl 时注册一次；② select 返回后要 O(n) 遍历找就绪的 fd，epoll 直接返回就绪链表，O(1)；③ select 有 1024 上限，epoll 只受系统 fd 上限约束。',
      follow: [
        { q: 'LT 和 ET 怎么选？', a: 'LT 编程简单、不容易丢事件，适合大多数场景；ET 减少系统调用次数，但必须配合非阻塞 IO 循环读到 EAGAIN，适合高并发（Nginx、Netty 默认 ET）。' },
        { q: 'epoll 的惊群问题？', a: '多个进程/线程同时 wait 同一个 epoll，事件到来时全被唤醒但只有一个能处理。Linux 4.5+ 的 EPOLLEXCLUSIVE 可以缓解；Nginx 用 accept_mutex 规避。' },
      ],
    },
    {
      q: '零拷贝是什么？sendfile 省掉了什么？',
      tag: '高频',
      a: '传统 read + write 要 4 次拷贝：磁盘 → 内核页缓存（DMA）、页缓存 → 用户缓冲区（CPU）、用户缓冲区 → socket 缓冲区（CPU）、socket 缓冲区 → 网卡（DMA），外加 4 次上下文切换。sendfile 让数据不经过用户态，直接在内核里从页缓存送到 socket，省掉 2 次 CPU 拷贝和 2 次上下文切换。',
      follow: [
        { q: 'Kafka 用的是什么？', a: 'Kafka 用 sendfile（Java 的 FileChannel.transferTo），配合页缓存和批量发送，这是它高吞吐的关键之一。' },
        { q: 'mmap + write 和 sendfile 的区别？', a: 'mmap 省掉「页缓存 → 用户缓冲区」这一次拷贝，但仍有「用户缓冲区 → socket」；sendfile 完全绕过用户态，但应用无法修改数据内容。' },
      ],
    },
    {
      q: 'HTTPS 的握手过程？',
      tag: '高频',
      a: 'TLS 1.2：ClientHello（支持的套件、随机数）→ ServerHello + 证书 + 密钥交换参数 → 客户端验证证书后协商预主密钥：RSA 模式用服务器公钥加密传输，ECDHE 模式由双方参数各自算出 → 双方用随机数推导会话密钥 → Finished 验证。之后用对称加密通信。TLS 1.3 把握手压缩到 1-RTT，删掉了 RSA 密钥交换，只保留前向安全的 ECDHE。',
      follow: [
        { q: '为什么要用非对称加密交换对称密钥？', a: '非对称加密安全但慢，只用来协商会话密钥；后续大量数据用对称加密，兼顾安全与性能。' },
        { q: '证书链是干什么的？', a: '浏览器用内置根证书验证服务器证书的签名链，确认服务器身份；中间 CA 的存在是为了保护根证书私钥。' },
      ],
    },
  ],
  code: {
    label: 'Reactor 主从模型（Netty 的线程模型）',
    src: `// 主从 Reactor：bossGroup 只负责 accept，workerGroup 负责读写
EventLoopGroup boss   = new NioEventLoopGroup(1);
EventLoopGroup worker = new NioEventLoopGroup();

ServerBootstrap b = new ServerBootstrap();
b.group(boss, worker)
 .channel(NioServerSocketChannel.class)
 .childHandler(new ChannelInitializer<SocketChannel>() {
     protected void initChannel(SocketChannel ch) {
         ch.pipeline()
           .addLast(new LengthFieldBasedFrameDecoder(65535, 0, 4, 0, 4)) // 拆包
           .addLast(new IdleStateHandler(0, 0, 60))                       // 心跳
           .addLast(new BusinessHandler());
     }
 });
b.bind(8080).sync();

// 一个 Channel 绑定一个 EventLoop（单线程），
// 所以同一个连接的读写天然串行，无需加锁。`,
  },
  traps: [
    '说「三次握手是为了防止 SYN 攻击」——它是为了确认双方收发能力与序列号，SYN 攻击是副作用。',
    '把「零拷贝」理解成「一次拷贝都没有」——sendfile 仍有 2 次 DMA 拷贝，省的是 CPU 拷贝。',
    '说 HTTP/2 解决了队头阻塞——只解决了 HTTP 层，TCP 层重传仍会阻塞所有流。',
  ],
  links: [
    { t: 'RFC 9293 · Transmission Control Protocol', y: '2022', url: 'https://www.rfc-editor.org/rfc/rfc9293' },
    { t: 'Linux man-pages · epoll(7)', y: 'man', url: 'https://man7.org/linux/man-pages/man7/epoll.7.html' },
    { t: 'Linux man-pages · sendfile(2)', y: 'man', url: 'https://man7.org/linux/man-pages/man2/sendfile.2.html' },
  ],
  quiz: [
    {
      q: 'TCP 挥手时出现 TIME_WAIT 的是哪一方？',
      options: ['主动关闭方', '被动关闭方', '双方都有', '没有'],
      answer: 0,
      why: '主动关闭方发完最后一个 ACK 后进入 TIME_WAIT，等待 2MSL。',
    },
    {
      q: 'epoll 相比 select，最大的优势不包括？',
      options: ['没有 1024 限制', '不用每次全量拷贝 fd', '就绪事件 O(1) 返回', '支持 UDP'],
      answer: 3,
      why: 'epoll 监听的是 fd，与传输层协议无关；select 也支持 UDP。前三项才是 epoll 的优势。',
    },
    {
      q: 'sendfile 相比 read+write 省掉了？',
      options: ['两次 DMA 拷贝', '两次 CPU 拷贝和两次上下文切换', '所有拷贝', '一次系统调用'],
      answer: 1,
      why: '数据不再经过用户态，省掉页缓存→用户、用户→socket 两次 CPU 拷贝，以及对应的上下文切换。',
    },
  ],
};

export const E3 = {
  id: 'design',
  track: 'E',
  num: 'E3',
  title: '场景设计题',
  kicker: '秒杀 · 幂等 · 短链 · 排行榜',
  sub: '场景题不考「知不知道」，考「哪一层兜底」',
  scene: 'design',
  altScenes: [{ id: 'ranking', label: '排行榜' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '场景题的评分点从来不是「你想到了 Redis」，而是<em>分层</em>：每层做什么、扛不住时下一层怎么兜、数据不一致怎么补偿。先画漏斗，再填组件，最后讲故障与降级。',
  numbers: [
    { v: '4', l: '层漏斗' },
    { v: 'Lua', l: '原子扣减' },
    { v: 'MQ', l: '削峰' },
    { v: 'Base62', l: '短链编码' },
  ],
  mechanism: [
    '秒杀四层漏斗：前端（按钮置灰、限流、验证码）→ 网关/Nginx（限流、黑名单）→ 应用（Redis 预扣、MQ 异步下单）→ DB（最终落库、唯一索引兜底）。',
    'Redis 预扣库存：用 Lua 脚本把「判断库存 → 扣减 → 记录用户」做成原子操作，避免超卖；库存预热在活动开始前完成。',
    'MQ 削峰：预扣成功后发消息异步创建订单，DB 按自己的节奏消费；消息要保证不丢（确认 + 重试 + 本地消息表）。',
    '防超卖：Redis 原子扣减 + DB 乐观锁（<code>stock = stock - 1 where stock &gt; 0</code>）双保险；防少卖：超时未支付回补库存，用延迟队列。',
    '幂等：下单接口用「用户 ID + 商品 ID + 活动 ID」做唯一键，或发 token 一次性校验；支付回调用订单号唯一索引。',
    '短链：发号器生成自增 ID → Base62 编码 → 存映射；跳转用 302（可统计）而不是 301（被浏览器缓存）；防恶意遍历用布隆过滤器或签名。',
    '排行榜：Redis ZSet，<code>ZINCRBY</code> 加分、<code>ZREVRANGE</code> 取 Top N；亿级用户按榜单维度分片，或定时把冷数据落 DB。',
    '延迟队列：Redis ZSet（score 为到期时间）+ 定时轮询、RocketMQ 延时消息、时间轮（Netty HashedWheelTimer）。',
    '分布式锁在场景题里的位置：只在「必须串行」的短临界区用，比如库存回补、状态流转；不要用它替代幂等。',
  ],
  qa: [
    {
      q: '设计一个秒杀系统，说说你的思路。',
      tag: '必答',
      a: '先分层：前端限流 + 按钮防重；网关做 IP/用户级限流和黑名单；应用层用 Redis Lua 原子预扣库存，扣成功才发 MQ；消费端异步创建订单、扣 DB 库存（乐观锁）；DB 用唯一索引防重复下单。再讲兜底：库存回补、超卖对账、降级开关、压测容量；读流量用商品详情页静态化 + CDN 扛。',
      follow: [
        { q: '怎么防超卖？', a: 'Redis Lua 原子扣减是第一道；DB 层 <code>update stock set num = num - 1 where id = ? and num &gt; 0</code> 是第二道；两者都过了才可能超卖，概率极低。' },
        { q: '怎么防少卖？', a: '下单后超时未支付，用延迟队列回补库存；回补也要幂等，避免重复加库存。' },
        { q: 'Redis 扣了但 MQ 发失败怎么办？', a: '本地消息表或事务消息：先落「扣减记录」，再发消息，失败重试；对账任务兜底。' },
      ],
    },
    {
      q: '接口幂等怎么设计？',
      tag: '必答',
      a: '四层：① 前端防重（按钮置灰、token）；② 网关/应用层用 Redis setnx 做短期去重；③ 业务层状态机，只允许合法状态流转；④ DB 唯一索引兜底。最可靠的是 ④，因为它是并发的最后一道闸。',
      follow: [
        { q: '幂等和去重的区别？', a: '幂等是「同一请求执行多次结果一致」，去重是「只执行一次」。幂等更强，不依赖存储去重。' },
        { q: '并发重复请求怎么处理？', a: '唯一索引插入成功才继续，失败直接返回；或分布式锁 + 状态检查，注意锁的粒度和超时。' },
      ],
    },
    {
      q: '设计一个短链系统。',
      tag: '高频',
      a: '核心是「长链 → 短码 → 映射」。发号器（号段/雪花）生成唯一 ID，Base62 编码成 6~7 位短码，存 MySQL + Redis 缓存；跳转时查缓存，未命中查 DB 并回填，302 重定向。防遍历用布隆过滤器或签名校验，统计用异步埋点。',
      follow: [
        { q: '为什么用 302 不用 301？', a: '301 会被浏览器永久缓存，之后不再请求服务端，统计和失效控制都做不了；302 每次都回来，可控。' },
        { q: '短码冲突怎么办？', a: '发号器保证 ID 唯一，Base62 是双射，不会冲突；如果自己 hash 截断，就需查重并加盐重试。' },
      ],
    },
    {
      q: '排行榜怎么设计？',
      tag: '高频',
      a: 'Redis ZSet 天然适合：<code>ZINCRBY</code> 更新分数，<code>ZREVRANGE</code> 取 Top N，<code>ZREVRANK</code> ZREVRANK 查排名是 O(log n)，ZREVRANGE 取 N 条是 O(log n + N)。数据量大时按榜单维度分 key（日榜/周榜/总榜），定时任务把历史榜单落库，Redis 只存热数据。',
      follow: [
        { q: '亿级用户怎么办？', a: '分片 ZSet（按用户 ID 哈希），查询时合并各分片 Top N；或只维护 Top 1000 的近似榜，全量榜异步算。' },
        { q: '同分怎么排序？', a: 'ZSet 的 score 相同时按 member 字典序；可以把「分数 + 倒置时间戳」编码成一个 score，保证先到先排（直接拼原时间戳会变成后到先排）。' },
      ],
    },
  ],
  code: {
    label: '秒杀：Redis Lua 原子预扣',
    src: `-- KEYS[1] = 库存 key, KEYS[2] = 用户去重 key
-- ARGV[1] = 用户 ID, ARGV[2] = 扣减数量
local stock = tonumber(redis.call('get', KEYS[1]))
if stock == nil or stock < tonumber(ARGV[2]) then
    return -1                                  -- 库存不足
end
if redis.call('sismember', KEYS[2], ARGV[1]) == 1 then
    return -2                                  -- 重复下单
end
redis.call('decrby', KEYS[1], ARGV[2])
redis.call('sadd', KEYS[2], ARGV[1])
return stock - tonumber(ARGV[2])               -- 剩余库存

-- 应用层
Long remain = redis.eval(LUA, keys, userId, 1);
if (remain >= 0) mq.send(new OrderMsg(userId, skuId));   // 异步落库`,
  },
  traps: [
    '只讲 Redis 不提 DB 兜底——面试官会追问「Redis 挂了怎么办」「消息丢了怎么办」。',
    '把分布式锁当成幂等方案——锁只能防并发，不能防重复提交后的重复执行。',
    '场景题上来就堆组件，没有先讲容量估算和分层。',
  ],
  links: [
    { t: 'Redis · Lua scripting', y: '7.x', url: 'https://redis.io/docs/latest/develop/interact/programmability/eval-intro/' },
    { t: 'Sentinel · 流量控制', y: '1.8', url: 'https://sentinelguard.io/zh-cn/docs/flow-control.html' },
  ],
  quiz: [
    {
      q: '秒杀防超卖最可靠的一道防线是？',
      options: ['前端按钮置灰', 'Redis 预扣库存', 'DB 乐观锁 + 唯一索引', 'MQ 削峰'],
      answer: 2,
      why: 'Redis 可能因故障/网络问题失准，DB 的 <code>where stock &gt; 0</code> 和唯一索引是最终一致性的底线。',
    },
    {
      q: '短链跳转为什么常用 302？',
      options: ['302 更快', '301 会被浏览器缓存，无法统计和控制', '302 更安全', '301 不支持 HTTPS'],
      answer: 1,
      why: '301 永久重定向会被浏览器缓存，后续请求不经过服务端，统计和失效都做不了。',
    },
    {
      q: '排行榜最适合的 Redis 结构是？',
      options: ['List', 'Hash', 'ZSet', 'Set'],
      answer: 2,
      why: 'ZSet 按 score 排序，ZINCRBY/ZREVRANK 是 O(log n)，ZREVRANGE 取 N 条是 O(log n + N)，天然适合榜单。',
    },
  ],
};
