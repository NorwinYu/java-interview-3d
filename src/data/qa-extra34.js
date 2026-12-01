export const QA_EXTRA34 = {
  os: [
    { q: '惊群、活锁、饥饿分别是什么？', tag: '高频', a: '惊群：多个进程/线程同时被唤醒抢一个事件，只有一个成功，其余白醒；活锁：都在让路导致无法推进；饥饿：某线程长期抢不到资源。解决：惊群用 EPOLLEXCLUSIVE/单线程 accept，活锁加随机退避，饥饿用公平锁/排队。', follow: [{ q: '活锁和死锁区别？', a: '死锁互相等，活锁一直在动但没进展。' }, { q: '怎么发现饥饿？', a: '看线程等待时间分布。' }] },
    { q: '进程和线程的上下文切换差在哪？', tag: '必考', a: '进程切换要换页表、刷 TLB，线程切换共享地址空间不换页表，所以更便宜；协程在用户态切换最便宜。线程数超过核数后，切换成本开始吃掉吞吐，压测能明显看到 P99 抬升。', follow: [{ q: '怎么减少？', a: '协程/异步、批量化、减少锁竞争。' }, { q: '观测？', a: 'vmstat cs、pidstat -w。' }] },
  ],
  'jvm-adv': [
    { q: 'TLAB 是什么？为什么能加速分配？', tag: '高频', a: 'Thread Local Allocation Buffer，每个线程在 Eden 里预分一小块，分配对象先在自己的 TLAB 里指针碰撞，避免多线程抢同一块；TLAB 用完再申请。', follow: [{ q: 'TLAB 太小？', a: '调 -XX:TLABSize 或让 JVM 自适应。' }, { q: '大对象？', a: '直接走共享 Eden 或老年代。' }] },
  ],
  'net-io': [
    { q: '粘包拆包怎么解决？', tag: '必考', a: 'TCP 是字节流没有边界：用长度字段（LengthFieldBasedFrameDecoder）、分隔符（LineBased）、或定长；先划边界再解码。', follow: [{ q: 'UDP 会吗？', a: '不会，UDP 有消息边界。' }, { q: 'HTTP 怎么解决？', a: 'Content-Length/chunked。' }] },
    { q: 'Protobuf 和 JSON 怎么选？', tag: '高频', a: 'Protobuf 二进制、体积小、序列化快，但可读性差、要 schema；JSON 可读、通用、调试方便。内部 RPC 用 Protobuf，对外 API 用 JSON。', follow: [{ q: 'Thrift 呢？', a: '自带 RPC 框架与 IDL，跨语言。' }, { q: '兼容性？', a: 'Protobuf 字段编号别复用。' }] },
    { q: 'Netty 的 EventLoop 和 Pipeline 怎么工作？', tag: '高频', a: 'Boss 接连接、Worker 处理 IO；一个 EventLoop 单线程管多个 Channel，串行无锁；Pipeline 是 Inbound/Outbound Handler 链，解码后进业务 Handler。', follow: [{ q: '耗时任务放哪？', a: '业务线程池，别阻塞 EventLoop。' }, { q: '粘包在哪解？', a: 'Pipeline 里加解码器。' }] },
  ],
  cloud: [
    { q: '服务发现和负载均衡怎么做？', tag: '高频', a: '服务启动注册到注册中心（Nacos/ZK），客户端拉/推实例列表；负载均衡轮询/加权/一致性哈希/最少连接；健康检查摘除坏实例。', follow: [{ q: '客户端 vs 服务端 LB？', a: '客户端少一跳，服务端集中管控。' }, { q: '怎么避免雪崩？', a: '熔断+限流+重试预算。' }] },
  ],
  devops: [
    { q: '蓝绿、金丝雀、两地三中心分别是什么？', tag: '高频', a: '蓝绿：两套环境切流量，回滚快成本高；金丝雀：小比例放量观察；两地三中心：同城双活 + 异地灾备，兼顾 RTO/RPO。', follow: [{ q: '灰度怎么回滚？', a: '开关/权重秒级切回。' }, { q: '两地三中心难点？', a: '数据同步与切换回追。' }] },
  ],
  'db-adv': [
    { q: '分布式 ID 怎么选？', tag: '必考', a: '雪花：时间+机器+序列，趋势递增但要处理时钟回拨；号段：批量取号，DB 压力小；基因法：ID 里带分片位，路由不用二次查询。', follow: [{ q: 'UUID 为什么不用？', a: '无序、占空间、索引分裂。' }, { q: '时钟回拨？', a: '等/换机器/用历史最大。' }] },
  ],
  redis: [
    { q: '热 key 和大 key 怎么发现、怎么处理？', tag: '必考', a: '热 key：--hotkeys/monitor 抽样，用本地缓存、key 打散、读写分离；大 key：--bigkeys、MEMORY USAGE，拆分、压缩、UNLINK 异步删。', follow: [{ q: '热 key 打散怎么聚合？', a: '读时合并，写按分片。' }, { q: '大 key 为什么不能 DEL？', a: '阻塞主线程。' }] },
    { q: '双写和延迟双删是什么？', tag: '高频', a: '双写是更新 DB 同时更新缓存，两笔写非原子，并发下容易互相覆盖；延迟双删先删缓存再更 DB，延迟约 500ms–1s（覆盖一次读回填）再删一次。更稳的是订阅 binlog 异步删缓存，把竞态交给重试与对账。', follow: [{ q: '更好方案？', a: 'binlog 订阅（canal）异步删。' }, { q: '延迟多久？', a: '大于一次读耗时，500ms-1s。' }] },
    { q: 'Cluster 的 gossip 和槽迁移？', tag: '高频', a: '节点间 gossip 交换槽与状态，故障判定；迁移时源节点 MIGRATING、目标 IMPORTING，客户端收 ASK 临时重定向，迁完 MOVED。', follow: [{ q: '为什么 16384 槽？', a: '心跳包大小与集群规模的平衡。' }, { q: '迁移影响？', a: '短暂 ASK 跳转，注意大 key。' }] },
  ],
  'mysql-kernel': [
    { q: 'GTID 是什么？有什么好处？', tag: '高频', a: '全局事务 ID（server_uuid:事务号），主从按 GTID 自动定位位点，切换不用算 binlog 位置；配合 MASTER_AUTO_POSITION 简化故障转移。', follow: [{ q: '和 binlog 位点？', a: 'GTID 更稳，位点易错。' }, { q: '限制？', a: '部分工具兼容性。' }] },
  ],
  ops: [
    { q: 'SLI 和 SLO 怎么定？', tag: '高频', a: 'SLI 是可测指标（成功率、P99 延迟），SLO 是目标值（如 99.9%）；错误预算 = 1-SLO，用完冻结发布。', follow: [{ q: '怎么选 SLI？', a: '用户可感知的关键路径。' }, { q: '错误预算好处？', a: '稳定与迭代平衡。' }] },
  ],
};
