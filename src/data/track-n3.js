/** 补充：Nginx / 分布式存储 / 性能优化 */

export const E10 = {
  id: 'nginx',
  track: 'E',
  num: 'E10',
  title: 'Nginx 与反向代理',
  kicker: 'master-worker · upstream · 限流',
  sub: '入口层的问题，一半在 Nginx 上',
  scene: 'nginx',
  altScenes: [{ id: 'proxy', label: '反向代理' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'Nginx 的题可以拆成三块：<em>为什么快</em>（多进程 + epoll + 零拷贝）、<em>怎么转发</em>（upstream 与负载均衡）、<em>怎么保护后端</em>（缓存、限流、超时）。能配出来、讲清取舍，就够用了。',
  numbers: [
    { v: '1 master', l: '+ N worker' },
    { v: 'epoll', l: '事件驱动' },
    { v: '5', l: '种 upstream 策略' },
    { v: '2', l: '层限流：req / conn' },
  ],
  mechanism: [
    '进程模型：master 负责读配置、管理 worker；worker 独立处理连接，数量通常等于 CPU 核数。',
    '为什么快：事件驱动（epoll）+ 少量进程 + 零拷贝（sendfile）+ 少上下文切换；静态文件直接走内核。',
    'upstream 负载均衡：轮询、weight 加权、ip_hash、least_conn、hash key（一致性哈希）；配合 max_fails/fail_timeout 做被动健康检查。',
    '反向代理：proxy_pass + proxy_set_header（Host/X-Real-IP/X-Forwarded-For）；WebSocket 要 Upgrade 头。',
    '缓存：proxy_cache_path + proxy_cache；按状态码/TTL 缓存，用 proxy_cache_bypass 控制跳过。',
    '限流：limit_req（漏桶，burst + nodelay）按 QPS；limit_conn 按并发连接数。',
    '动静分离：静态资源 Nginx 直接返回，动态请求转发后端；配合 gzip/brotli 与 keepalive。',
    '与 Gateway 分工：Nginx 做四/七层入口、TLS、静态与粗粒度限流；Gateway 做业务路由、鉴权、灰度。',
  ],
  qa: [
    {
      q: 'Nginx 为什么快？',
      tag: '必答',
      a: '事件驱动 + 多进程：少量 worker 用 epoll 处理大量连接，没有「一连接一线程」的上下文切换；静态文件用 sendfile 零拷贝；内存池减少分配。适合高并发短请求与静态资源。',
      follow: [
        { q: 'worker 数怎么定？', a: '一般等于 CPU 核数；IO 密集可略多，但要结合内存与后端容量。' },
        { q: '为什么不用多线程？', a: '多进程隔离性好、锁少；Nginx 的事件循环本身不需要多线程。' },
      ],
    },
    {
      q: 'upstream 的负载均衡怎么选？',
      tag: '高频',
      a: '无状态服务用轮询/加权轮询；需要会话粘滞用 ip_hash；后端处理能力差异大用 least_conn；要缓存友好用 hash $key（一致性哈希）。再配 max_fails 与 backup 做故障转移。',
      follow: [
        { q: 'ip_hash 的问题？', a: 'NAT 后大量用户同 IP 会倾斜；扩容时映射变化大。' },
        { q: '健康检查怎么做？', a: '开源版靠被动检查（max_fails）；商业版/OpenResty 可主动探测。' },
      ],
    },
    {
      q: 'Nginx 限流怎么配？',
      tag: '高频',
      a: '<code>limit_req_zone $binary_remote_addr zone=req:10m rate=10r/s;</code> 定义漏桶，<code>limit_req zone=req burst=20 nodelay;</code> 允许突发；<code>limit_conn</code> 限制单 IP 并发连接。超限返回 503，可配 limit_req_status。',
      follow: [
        { q: 'burst 和 nodelay 的含义？', a: 'burst 是桶容量；nodelay 让突发请求立即处理而不是排队延迟。' },
        { q: '分布式限流怎么办？', a: 'Nginx 只能单机；集群级用 Redis + Lua 或 Sentinel 集群流控。' },
      ],
    },
  ],
  code: {
    label: '一份常用的 Nginx 配置',
    src: `upstream order_api {
    least_conn;
    server 10.0.0.1:8080 weight=3 max_fails=2 fail_timeout=10s;
    server 10.0.0.2:8080 weight=1;
    keepalive 64;
}

limit_req_zone $binary_remote_addr zone=api:10m rate=20r/s;
limit_conn_zone $binary_remote_addr zone=conn:10m;

server {
    listen 443 ssl;
    http2 on;
    server_name api.example.com;

    location /api/ {
        limit_req zone=api burst=40 nodelay;
        limit_conn conn 20;
        proxy_pass http://order_api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_connect_timeout 1s;
        proxy_read_timeout 3s;
    }

    location /static/ {
        root /data/www;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}`,
  },
  traps: [
    '把 Nginx 说成「多线程」，实际是多进程 + 事件驱动。',
    '限流只讲 limit_req，不知道 burst/nodelay。',
    '分不清 Nginx 与 Gateway 的职责边界。',
  ],
  links: [
    { t: 'Nginx · Admin Guide', y: '1.27', url: 'https://nginx.org/en/docs/' },
    { t: 'Nginx · Load Balancing', y: '1.27', url: 'https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/' },
  ],
  quiz: [
    {
      q: 'Nginx 的进程模型是？',
      options: ['单进程多线程', 'master + 多 worker', '一连接一进程', '多 master'],
      answer: 1,
      why: 'master 管理配置与 worker，worker 独立处理连接。',
    },
    {
      q: 'limit_req 的 burst 表示？',
      options: ['并发连接数', '漏桶容量（允许的突发）', '超时时间', '重试次数'],
      answer: 1,
      why: 'burst 是桶容量，nodelay 让突发立即处理。',
    },
    {
      q: '需要会话粘滞时用？',
      options: ['轮询', 'ip_hash', 'least_conn', '随机'],
      answer: 1,
      why: 'ip_hash 按客户端 IP 固定后端。',
    },
  ],
};

export const I3 = {
  id: 'storage',
  track: 'I',
  num: 'I3',
  title: '分布式存储',
  kicker: '对象存储 · 副本 · 纠删码',
  sub: '海量数据怎么存、怎么不丢、怎么扩容',
  scene: 'storage',
  altScenes: [{ id: 'object', label: '对象存储' }, { id: 'lsm', label: 'LSM vs B+' }, { id: 'ann', label: '向量索引' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '分布式存储的题只有三个问题：<em>元数据放哪</em>（NameNode/元数据服务）、<em>数据怎么不丢</em>（副本/纠删码）、<em>扩容怎么均衡</em>（分片与再平衡）。对象存储、HDFS、Ceph 都是这三问的不同答案。',
  numbers: [
    { v: '3 副本', l: 'HDFS 默认' },
    { v: '1.4x', l: 'EC 的存储开销' },
    { v: '128MB', l: 'HDFS 块' },
    { v: 'S3', l: '对象存储事实标准' },
  ],
  mechanism: [
    '对象存储：bucket + object，扁平命名空间，用 key 直接定位；适合图片/视频/备份，不支持随机写与事务。',
    '分布式文件系统：HDFS 用 NameNode 存元数据、DataNode 存块（默认 3 副本），适合一次写多次读的大文件。',
    '副本 vs 纠删码：3 副本成本 3x、恢复快；EC（如 10+4）成本 1.4x、计算与网络开销大，适合冷数据。',
    '元数据：集中式（HDFS NameNode，有单点）vs 分布式（Ceph MON/MDS）；元数据量决定扩展性。',
    '分片与再平衡：按哈希/范围分片；节点增减时迁移部分数据，配合一致性哈希减少迁移量。',
    '一致性：强一致（写多数派再返回）vs 最终一致（异步复制）；对象存储通常「读己之写」。',
    '小文件问题：每个文件占一个块与元数据，海量小文件会压垮 NameNode；用归档/合并/对象存储解决。',
  ],
  qa: [
    {
      q: '设计一个对象存储，核心是什么？',
      tag: '必答',
      a: '三件事：元数据服务（bucket/key → 位置）、数据分片与副本（多副本或 EC）、接入层（鉴权、限流、分片上传）。大文件用分片上传 + 合并；下载走 CDN；删除用标记 + 异步回收。',
      follow: [
        { q: '怎么保证不丢？', a: '多副本/EC + 定期 scrub 校验 + 跨机房复制；元数据也要持久化与备份。' },
        { q: '怎么支持大文件？', a: '分片上传（multipart），每片独立校验，最后合并；断点续传靠分片记录。' },
      ],
    },
    {
      q: '副本和纠删码怎么选？',
      tag: '高频',
      a: '副本恢复快、实现简单、读性能好，但成本高（3 副本 = 3x）；EC 省空间（10+4 约 1.4x），但重建要读多个块、计算与网络开销大。热数据用副本，冷数据/归档用 EC。',
      follow: [
        { q: 'EC 的缺点？', a: '重建慢、小文件不划算、实现复杂；对延迟敏感的场景不合适。' },
      ],
    },
    {
      q: 'HDFS 为什么不适合小文件？',
      tag: '高频',
      a: '每个文件、目录、块在 NameNode 都占元数据内存；小文件多会导致 NameNode 内存爆炸，且每个文件一个块、寻址开销大。解决：合并成大文件（SequenceFile/HAR）、对象存储、或专门的小文件系统。',
      follow: [
        { q: 'NameNode 单点怎么办？', a: 'HA 双 NameNode + ZK 选主；联邦（Federation）按命名空间分片。' },
      ],
    },
  ],
  code: {
    label: '对象存储的写入路径（伪代码）',
    src: `putObject(bucket, key, stream):
    meta = metadataService.lookup(bucket, key)
    if meta exists: version++

    # 1. 分片
    parts = split(stream, 8MB)
    for p in parts:
        nodes = placement.choose(partHash(p), replicas=3)   # 机架感知
        for n in nodes: n.write(p)                          # 多数派成功即返回
        checksum[p] = crc32(p)

    # 2. 元数据提交（事务）
    metadataService.commit(bucket, key, parts, checksum, version)

    # 3. 异步：跨机房复制、冷热分层、索引更新`,
  },
  traps: [
    '把对象存储当文件系统用，讲不出「不支持随机写」。',
    '只说副本不说成本，或只说 EC 不说重建代价。',
    'HDFS 小文件问题只答「合并」，讲不出 NameNode 元数据内存。',
  ],
  links: [
    { t: 'HDFS Architecture', y: '3.4', url: 'https://hadoop.apache.org/docs/stable/hadoop-project-dist/hadoop-hdfs/HdfsDesign.html' },
    { t: 'Ceph · Architecture', y: '19', url: 'https://docs.ceph.com/en/latest/architecture/' },
  ],
  quiz: [
    {
      q: 'HDFS 默认副本数是？',
      options: ['1', '2', '3', '5'],
      answer: 2,
      why: '默认 3 副本，跨机架放置。',
    },
    {
      q: '纠删码相比 3 副本的优势是？',
      options: ['恢复更快', '存储开销更低', '读延迟更低', '实现更简单'],
      answer: 1,
      why: 'EC 用校验块换空间，10+4 约 1.4x。',
    },
    {
      q: '对象存储不适合？',
      options: ['图片', '视频', '备份', '频繁随机写的小文件'],
      answer: 3,
      why: '对象存储按对象整体读写，不支持随机写。',
    },
  ],
};

export const E11 = {
  id: 'perf',
  track: 'E',
  num: 'E11',
  title: '性能优化实战',
  kicker: '度量 · 定位 · 分层优化',
  sub: '先证明慢在哪，再动手',
  scene: 'perf',
  altScenes: [{ id: 'flame', label: '火焰图' }, { id: 'microbench', label: '微基准' }],
  status: 'ready',
  freq: '必考',
  intuition:
    '性能优化只有一条正确顺序：<em>先度量（P99/火焰图/链路）→ 再分层定位（CPU/IO/锁/GC/DB/网络）→ 最后改一处、验证一处</em>。上来就「加缓存、加机器」的，通常会把问题藏得更深。',
  numbers: [
    { v: 'P99', l: '看长尾不看均值' },
    { v: '4', l: '层：JVM/DB/缓存/网络' },
    { v: '1', l: '次只改一个变量' },
    { v: '3x', l: '压测留余量' },
  ],
  mechanism: [
    '度量：接口 P99、错误率、CPU/内存/IO、GC 停顿、链路每一跳耗时；没有度量就没有优化。',
    'JVM 层：堆大小与 GC 选型、减少对象分配、避免大对象、排查频繁 Full GC 与线程阻塞。',
    'DB 层：索引、慢查询、回表、连接池大小、批量写入、分页优化、读写分离。',
    '缓存层：命中率、热点 key、缓存穿透/击穿、本地缓存挡读。',
    '接口层：串行改并行（CompletableFuture）、批量化、异步化、减少 RPC 跳数。',
    '网络层：连接复用、压缩、HTTP/2、CDN、就近接入。',
    '压测：明确目标（QPS/P99）、逐步加压、观察拐点；压测数据要接近生产。',
    '回归：每次只改一个变量，改完复测，避免「优化了 A 坏了 B」。',
  ],
  qa: [
    {
      q: '接口 P99 突然变高，怎么排查？',
      tag: '必答',
      a: '先看链路找到最慢的一跳，再看这一跳的指标：CPU、GC、线程池、DB 慢查询、下游 RT、网络。常见根因是下游没超时导致线程堆积、慢 SQL、GC 停顿、连接池打满。',
      follow: [
        { q: '没有链路追踪怎么办？', a: '入口生成 requestId 放进 MDC 透传，日志按 requestId 串起来。' },
        { q: '怎么排除 GC？', a: 'jstat -gcutil 看 Full GC 次数与停顿；GC 日志搜 Pause Full。' },
      ],
    },
    {
      q: 'JVM 怎么调优？',
      tag: '高频',
      a: '先定目标（吞吐还是低停顿），再选收集器（G1/ZGC），调堆与新生代比例，最后看 GC 日志验证。多数「调优」其实是改代码：减少大对象、控制缓存、避免无界集合。',
      follow: [
        { q: '堆越大越好吗？', a: '不是，堆大 GC 停顿长、内存成本高；要匹配业务对象生命周期。' },
        { q: '什么时候换 ZGC？', a: '堆很大且要求亚毫秒停顿时；代价是吞吐略降与 JDK 版本要求。' },
      ],
    },
    {
      q: '数据库慢怎么优化？',
      tag: '必答',
      a: '慢日志定位 SQL → explain 看 type/rows/Extra → 加索引/覆盖索引/改写 SQL → 减少回表与排序 → 分页优化/分库分表。连接池与批量写入也是常见瓶颈。',
      follow: [
        { q: '加了索引还是慢？', a: '看是否回表多、区分度低、统计信息过期、锁等待；用 force index 验证。' },
      ],
    },
  ],
  code: {
    label: '一次接口优化的前后对比',
    src: `// 优化前：串行 4 次 RPC，P99 800ms
User u = userService.get(uid);
List<Order> orders = orderService.list(uid);
Coupon c = couponService.best(uid);
Stock s = stockService.get(skuId);
return new Detail(u, orders, c, s);

// 优化后：并行 + 超时 + 兜底，P99 220ms
CompletableFuture<User> fu = async(() -> userService.get(uid), pool);
CompletableFuture<List<Order>> fo = async(() -> orderService.list(uid), pool);
CompletableFuture<Coupon> fc = async(() -> couponService.best(uid), pool);
CompletableFuture<Stock> fs = async(() -> stockService.get(skuId), pool);

return CompletableFuture.allOf(fu, fo, fc, fs)
    .thenApply(v -> new Detail(fu.join(), fo.join(), fc.join(), fs.join()))
    .exceptionally(e -> Detail.fallback(uid))
    .orTimeout(500, TimeUnit.MILLISECONDS)
    .join();`,
  },
  traps: [
    '不度量直接加缓存，把问题藏起来。',
    '一次改五个地方，出问题无法归因。',
    '只看平均 RT，忽略 P99 长尾。',
  ],
  links: [
    { t: 'Google SRE · Handling Overload', y: 'SRE', url: 'https://sre.google/sre-book/handling-overload/' },
    { t: 'Systems Performance (Brendan Gregg)', y: 'Book', url: 'https://www.brendangregg.com/systems-performance-2nd-edition-book.html' },
  ],
  quiz: [
    {
      q: '性能优化第一步应该是？',
      options: ['加缓存', '加机器', '度量与定位', '改代码'],
      answer: 2,
      why: '没有度量就无法判断瓶颈与效果。',
    },
    {
      q: '看长尾延迟应该看？',
      options: ['平均 RT', 'P99/P999', 'QPS', '错误率'],
      answer: 1,
      why: '均值会被大量快请求拉低，长尾看分位数。',
    },
    {
      q: '串行 RPC 改并行，主要降低？',
      options: ['CPU', '总 RT', '内存', '错误率'],
      answer: 1,
      why: '总耗时从累加变成取最大值。',
    },
  ],
};
