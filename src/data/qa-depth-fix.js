/** 把「一句话补记」的必考/高频点升级为问答卡（2026-11-10） */
export const QA_DEPTH_FIX = {
  redis: [
    {
      q: 'Redis 主从同步怎么做的？',
      tag: '必考',
      a: '首次全量：从库发 PSYNC，主库生成 RDB + 缓冲增量；之后增量：主库把写命令写入 repl_backlog，从库按 offset 拉取。断线重连用 offset 续传，超出 backlog 才全量。主从是异步复制，读从库可能读到旧值；哨兵/集群负责故障切换。',
      follow: [
        { q: '主从延迟怎么发现？', a: '看 INFO replication 的 master_repl_offset 与从库 offset 差值；延迟大时读己之写会失效。' },
        { q: '全量同步为什么 fork？', a: 'fork 子进程写 RDB，利用 COW 不阻塞主线程；大实例 fork 有停顿风险。' },
      ],
    },
    {
      q: 'quicklist 和 intset 是什么？',
      tag: '高频',
      a: 'quicklist 是 Redis List 的底层：双向链表 + 每个节点一个 listpack（7.0 起替代 ziplist），兼顾内存与插入；list-max-listpack-size 控制节点大小。intset 是 Set 全为整数时的有序整数数组，查找二分；元素超出范围或加入字符串会升级为 hashtable，且不降级。',
      follow: [
        { q: '为什么 quicklist 不直接用 ziplist？', a: '大 ziplist 插入/删除要整体搬移，链表中和小节点能限制单次开销。' },
        { q: 'intset 升级后还能回去吗？', a: '不能自动降级，删除大元素后仍保持 hashtable，重建才恢复。' },
      ],
    },
  ],
  cache: [
    {
      q: '缓存穿透、击穿、雪崩的区别与解法？',
      tag: '必考',
      a: '穿透：查不存在的数据，缓存不命中打到 DB——布隆过滤器/空值缓存。击穿：热点 key 过期瞬间大量请求打 DB——互斥锁重建/逻辑过期。雪崩：大量 key 同时过期或缓存宕机——随机 TTL/多级缓存/熔断降级/集群高可用。',
      follow: [
        { q: '空值缓存要注意什么？', a: '设短 TTL，避免脏数据长期占位；写入时主动删空值。' },
        { q: '逻辑过期怎么实现？', a: 'value 里存过期时间，发现过期异步重建，旧值先返回，保证可用性。' },
      ],
    },
  ],
  linux: [
    {
      q: '线上问题排查路线怎么走？',
      tag: '必考',
      a: '先定层次：负载/CPU（uptime、top、pidstat）→ 内存（free、vmstat、OOM 日志）→ 磁盘 IO（iostat、iotop）→ 网络（ss、netstat、tcpdump）→ 进程/系统调用（strace、perf）。应用侧再看 GC、线程栈、慢 SQL、依赖超时；最后用火焰图定位热点。',
      follow: [
        { q: 'CPU 高但业务 QPS 不高？', a: '先看 GC/线程自旋/锁竞争，再抓栈（jstack、arthas）看热点方法。' },
        { q: 'load 高但 CPU 不高？', a: '多半是 IO 等待或大量不可中断进程，看 iostat/vmstat 的 wa 与 D 状态进程数。' },
      ],
    },
  ],
  mvc: [
    {
      q: 'DispatcherServlet 里的九大组件分别干什么？',
      a: '记住三段：找（HandlerMapping）、执行（HandlerAdapter）、异常（HandlerExceptionResolver）；其余是渲染（ViewResolver）、上传（MultipartResolver）、国际化（LocaleResolver）、主题（ThemeResolver，Spring 7 已移除）、视图名兜底与重定向参数（FlashMapManager）。面试讲前三个就够，其余点名即可。',
      follow: [
        { q: '最常被问到哪三个？', a: 'HandlerMapping、HandlerAdapter、HandlerExceptionResolver，其余多用于定制。' },
        { q: '能替换这些组件吗？', a: '能，在容器里声明同类型的 Bean（MultipartResolver、LocaleResolver 等要用约定的 Bean 名）就会替换 DispatcherServlet.properties 里的默认实现，常用定制走 WebMvcConfigurer；DispatcherServlet 本身没有对应的 setXxx。' },
        { q: '参数解析属于哪个组件？', a: 'HandlerAdapter 内部调 HandlerMethodArgumentResolver，不属于九大组件。' },
      ],
    },
  ],
  'jvm-adv': [
    {
      q: 'JVM 工具链怎么选？',
      tag: '高频',
      a: 'jps 看进程、jstat 看 GC、jmap 看堆/dump、jstack 看线程、jcmd 综合诊断；线上更常用 arthas（watch/trace/thread）与 MAT 分析 dump。先看指标再抓现场，别一上来就 dump。',
      follow: [
        { q: 'OOM 后第一件事？', a: '保留 dump 与 GC 日志，再看是堆、元空间还是直接内存；别急着重启覆盖现场。' },
        { q: 'CPU 100% 怎么定位？', a: 'top -H 找线程，printf %x 转十六进制（JDK 17 及之前；新版如 JDK 25 的 nid 已是十进制，不用转），jstack 里搜 nid 对应栈。' },
      ],
    },
  ],
  nginx: [
    {
      q: '限流的 key 按什么维度选？',
      a: '按 IP 防刷、按用户/租户保护后端配额、按接口做差异化阈值；Nginx 里用 limit_req_zone 的 key 表达式（$binary_remote_addr、$http_x_tenant）分别建桶，多层限流叠加时注意阈值是「与」关系。',
      follow: [
        { q: '多层限流会互相影响吗？', a: '会，请求要同时满足每层阈值，最严的那层决定实际放行量。' },
        { q: '按 URL 限流怎么写？', a: 'key 用 $binary_remote_addr$uri 或 $server_name$uri，不同接口各自建桶。' },
        { q: 'IP 后面有代理怎么办？', a: '配 set_real_ip_from + real_ip_header 取真实 IP，否则全按代理 IP 限。' },
      ],
    },
  ],
};
