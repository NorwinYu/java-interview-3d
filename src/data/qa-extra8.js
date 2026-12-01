/** 继续补：Redis 内存、OS 内存、JVM 工具、SQL 分析、网络丢包、集合细节 */
export const QA_EXTRA8 = {
  redis: [
    {
      q: 'Redis 内存满了会发生什么？淘汰策略怎么选？',
      tag: '必考',
      a: '达到 maxmemory 后按 maxmemory-policy 淘汰：noeviction 拒绝写、allkeys-lru/lfu、volatile-lru/lfu、random、ttl。纯缓存用 allkeys-lru，持久数据用 noeviction。',
      follow: [
        { q: 'LRU 和 LFU 区别？', a: 'LRU 看最近使用，LFU 看访问频率；LFU 更适合热点稳定。' },
        { q: '为什么是近似 LRU？', a: '采样若干 key 选最久未用，省内存与时间。' },
      ],
    },
    {
      q: '执行快照时数据能被修改吗？',
      tag: '高频',
      a: '能。bgsave fork 子进程，写时复制：父进程改页时复制一份，子进程读旧页，所以快照是一致旧数据；写多时内存会翻倍。',
      follow: [
        { q: 'fork 会阻塞吗？', a: 'fork 本身短暂阻塞，复制页表；大内存实例要关注。' },
        { q: 'COW 的代价？', a: '写多时内存涨，可能触发 OOM。' },
      ],
    },
  ],
  os: [
    {
      q: '4GB 物理内存的机器申请 8G 会怎样？',
      tag: '高频',
      a: 'Linux 默认允许 overcommit，malloc 成功但只是虚拟地址；真正写入时缺页才分配物理页，内存不够触发 OOM Killer。可用 vm.overcommit_memory 控制。',
      follow: [
        { q: '为什么允许 overcommit？', a: '程序常申请大块但只用一部分。' },
        { q: 'OOM Killer 怎么选进程？', a: '按 oom_score，可调 oom_score_adj。' },
      ],
    },
    {
      q: 'Linux 是怎么管理内存的？',
      tag: '高频',
      a: '虚拟内存 + 多级页表 + 伙伴系统（物理页）+ slab（内核对象）+ 页缓存；缺页中断按需加载，Swap 兜底。',
      follow: [
        { q: '伙伴系统解决什么？', a: '外部碎片，按 2 的幂分配合并。' },
        { q: 'slab 解决什么？', a: '内核小对象频繁分配，复用缓存。' },
      ],
    },
    {
      q: '键盘敲下 A 键，操作系统期间发生了什么？',
      tag: '高频',
      a: '键盘中断 → 驱动读扫描码 → 转键码放入输入缓冲 → 终端/窗口系统分发 → 应用 read；涉及中断处理、调度与用户态/内核态切换。',
      follow: [
        { q: '为什么要有输入缓冲？', a: '解耦硬件速度与应用读取速度。' },
        { q: '中断上半部和下半部？', a: '硬中断快速应答，耗时逻辑放软中断/工作队列。' },
      ],
    },
    {
      q: '32 位和 64 位操作系统有什么区别？',
      tag: '高频',
      a: '地址空间 4GB vs 更大；寄存器与指针宽度不同；64 位可兼容跑 32 位程序；内存寻址、性能与驱动生态不同。',
      follow: [
        { q: '为什么 32 位只能 4G？', a: '地址总线 32 位，2^32 字节。' },
        { q: '对 Java 的影响？', a: '堆上限与指针压缩（CompressedOops）。' },
      ],
    },
  ],
  'jvm-memory': [
    {
      q: 'JVM 的冷热数据怎么划分？',
      tag: '高频',
      a: '按对象存活时间：新生代（Eden + Survivor）放朝生夕死对象，老年代放长期存活与大对象；GC 按代收集，热数据晋升老年代。',
      follow: [
        { q: '为什么分代？', a: '不同存活率用不同回收算法，提升效率。' },
        { q: '晋升阈值？', a: 'MaxTenuringThreshold=15 + 动态年龄判定。' },
      ],
    },
  ],
  'jvm-adv': [
    {
      q: 'jps、jstat、jinfo、jmap、jstack、jcmd 分别查什么？',
      tag: '高频',
      a: 'jps 看进程；jstat 看 GC 与内存；jinfo 看参数；jmap 看堆与 dump；jstack 看线程栈；jcmd 综合（可替代多数，线上更安全）。',
      follow: [
        { q: 'jmap dump 会停顿吗？', a: '会 STW，大堆要谨慎；jcmd GC.heap_dump 走的是同一套 HeapDumper，同样 STW，且默认只 dump 存活对象、会先触发一次 Full GC（加 -all 可跳过），所以都要先摘流量再做。' },
        { q: '线上推荐？', a: 'arthas / jcmd，少用 jmap -histo:live。' },
      ],
    },
  ],
  'mysql-index': [
    {
      q: '如何分析一条 SQL 的性能？',
      tag: '必考',
      a: '慢日志找 SQL → explain 看 type/rows/Extra → optimizer_trace 看代价 → performance_schema/profile 看各阶段耗时 → 对比索引与执行计划。',
      follow: [
        { q: 'type 哪些算好？', a: 'const / eq_ref / ref / range；ALL 是全表扫描。' },
        { q: 'Extra 警惕什么？', a: 'Using filesort / Using temporary / Using join buffer。' },
      ],
    },
    {
      q: '什么是预读失效？',
      tag: '进阶',
      a: 'InnoDB 线性预读按顺序读页，若访问不连续，预读的页用不上，浪费 IO 与 Buffer Pool；可用 random read ahead 或调 innodb_random_read_ahead。',
      follow: [
        { q: '怎么判断？', a: '看 Innodb_buffer_pool_read_ahead 与命中率。' },
        { q: '影响大吗？', a: '大表随机访问时明显。' },
      ],
    },
  ],
  'net-io': [
    {
      q: 'TCP 丢包和 UDP 丢包分别会怎样？',
      tag: '高频',
      a: 'TCP 丢包触发重传（快速重传/超时），保证可靠但延迟上升；UDP 不重传，丢了就丢了，靠应用层重试或 FEC。',
      follow: [
        { q: '怎么发现丢包？', a: 'netstat -s / ss -i 看重传与丢包计数。' },
        { q: 'QUIC 怎么处理？', a: '用户态重传 + 多路复用，不受 TCP 队头阻塞。' },
      ],
    },
    {
      q: 'TCP Fast Open 是什么？为什么没普及？',
      tag: '进阶',
      a: '允许在 SYN 里携带数据，省一次 RTT；需要客户端与服务端都支持并用 cookie 防滥用，中间设备可能不支持。',
      follow: [
        { q: '和 TLS 1.3 一起用？', a: '可以 0-RTT，但有重放风险。' },
        { q: '为什么没普及？', a: '兼容性与安全策略，收益有限。' },
      ],
    },
  ],
  hashmap: [
    {
      q: 'HashSet 怎么检查重复？',
      tag: '高频',
      a: '先 hashCode 定位桶，再 equals 比较；都相同视为重复，add 返回 false。所以自定义对象必须重写这两个方法。',
      follow: [
        { q: '只重写 hashCode 行吗？', a: '不行，equals 仍是默认的 == 比较，内容相同的两个对象落进同一个桶也会被当成不同元素，去重失效。' },
        { q: 'null 能放吗？', a: '可以，最多一个。' },
      ],
    },
  ],
  'java-basic': [
    {
      q: '可变长参数是什么？怎么实现的？',
      tag: '高频',
      a: '编译期把实参打包成数组，方法内按数组访问；只能放参数列表最后，且不能与「同类型数组」参数重载（否则编译报错）。线上注意 foo(null) 的歧义：既可能是 null 数组，也可能是单个 null 元素，调用方要显式传 (Object[]) null。',
      follow: [
        { q: '传 null 会怎样？', a: '可能被当成数组 null，方法内 NPE。' },
        { q: '有性能开销吗？', a: '每次调用创建数组，热路径慎用。' },
      ],
    },
  ],
};
