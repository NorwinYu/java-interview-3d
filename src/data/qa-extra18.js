export const QA_EXTRA18 = {
  redis: [
    { q: 'maxmemory 该设多少？设小了会怎样？', tag: '必考', a: '按物理内存的 60%–70% 设，给 fork 复制、碎片和连接缓冲留余量；设太小会导致频繁淘汰甚至写入 OOM，设太大则 fork 与 RDB 时可能触发 swap 拖垮实例。', follow: [{ q: '怎么判断设得合不合适？', a: '看 used_memory 峰值、evicted_keys 速率与 mem_fragmentation_ratio，淘汰持续偏高就扩容。' }, { q: '主从环境下要注意什么？', a: '从库的 maxmemory 也要设，且留更多余量给复制缓冲，否则主库能写、从库被淘汰。' }, { q: '设成 noeviction 会怎样？', a: '内存满后写入直接报错，读不受影响；适合不能丢数据的场景，但要配水位告警。' }] },
  ],
  'jvm-memory': [
    { q: '为什么 JDK 8 用元空间替换永久代？', tag: '必考', a: '永久代在堆内、大小受 -XX:MaxPermSize 限制，容易 PermGen OOM；元空间改用本地内存、按需扩展，类卸载后能回收，也不再和老年代 GC 耦合。', follow: [{ q: '元空间还会 OOM 吗？', a: '会，本地内存耗尽时报 OutOfMemoryError: Metaspace；用 -XX:MaxMetaspaceSize 设上限并排查类加载器泄漏。' }, { q: '字符串常量池去哪了？', a: 'JDK 7 起移到堆里，intern 的字符串受堆大小限制，不再占永久代。' }, { q: '永久代参数还能用吗？', a: 'JDK 8~16 里 -XX:PermSize/-XX:MaxPermSize 被忽略并打印警告，JDK 17 起直接报 Unrecognized VM option、启动失败；改用 -XX:MetaspaceSize/-XX:MaxMetaspaceSize。' }] },
  ],
  pool: [
    { q: '线程池提交任务的流程？', tag: '必考', a: '核心未满建核心线程；核心满入队列；队列满扩到最大；最大也满触发拒绝策略。先入队再扩容是为了避免线程暴涨，所以队列容量直接决定什么时候扩到 max——无界队列会让 maximumPoolSize 形同虚设。', follow: [{ q: '为什么先入队？', a: '队列是缓冲，先扩容会频繁创建销毁线程。' }, { q: '拒绝策略怎么选？', a: '核心业务 CallerRuns/自定义，非核心 Discard。' }] },
  ],
};
