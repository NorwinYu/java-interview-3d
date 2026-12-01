export const QA_EXTRA48 = {
  'linux': [
    { q: 'Arthas 的 watch 和 trace 分别怎么用？', tag: '高频', a: 'watch 类名 方法名 "{params,returnObj,throwExp}" -x 3 看入参/返回值/异常；trace 类名 方法名 看调用链每层耗时，加 --skipJDKMethod false 可下钻 JDK 方法。', follow: [{ q: '线上怎么找到类名？', a: 'sc -d 类名 或 jad 反编译；Spring 代理类用 sc *Controller 模糊匹配。' }, { q: 'trace 能看条件吗？', a: '支持 --condition-express 按入参过滤，只看慢请求。' }, { q: '开销大吗？', a: 'watch/trace 会增强字节码，按次采样、用完 stop；高 QPS 方法慎用。' }] },
    { q: 'tt、ognl、profiler 各解决什么问题？', tag: '高频', a: 'tt 记录调用现场（入参/返回）可回放复现；ognl 执行表达式查或改静态字段、拿 Spring Bean；profiler 采 CPU 生成火焰图定位热点。', follow: [{ q: 'tt 和 watch 区别？', a: 'watch 实时看一次调用，tt 把多次调用存下来，可按 index 重放。' }, { q: 'ognl 能改配置吗？', a: '能改静态字段/Bean 属性，生产要谨慎，改完记得还原。' }, { q: 'profiler 和 async-profiler？', a: 'Arthas profiler 底层就是 async-profiler，支持 cpu/alloc/lock 事件。' }] },
  ],
  'devops': [
    { q: 'kubectl 排障四件套怎么用？', tag: '必考', a: 'get pods -o wide 看状态与所在节点；describe pod 看 Events 与重启原因；logs -f --previous 看上次崩溃日志；exec -it 进容器查环境。', follow: [{ q: 'Pod 一直 Pending？', a: 'describe 看 Events：资源不足、亲和性不满足、PVC 未绑定、镜像拉取失败。' }, { q: 'CrashLoopBackOff 怎么查？', a: 'logs --previous 看上一次退出日志，describe 看 exit code 与 OOMKilled。' }, { q: '多容器 Pod？', a: 'logs -c 容器名；exec -c 指定容器。' }] },
    { q: 'K8s 事件和节点问题怎么排查？', tag: '高频', a: 'kubectl get events --sort-by=.lastTimestamp 按时间看集群事件；节点问题 describe node 看 Conditions、DiskPressure、MemoryPressure；再看 requests/limits 与 QoS。', follow: [{ q: 'ImagePullBackOff？', a: '镜像名/标签错、私有仓库 secret 未配、网络不通。' }, { q: 'OOMKilled 怎么看？', a: 'describe pod 的 Last State 显示 OOMKilled，调 limits 或查内存泄漏。' }, { q: '事件很快过期？', a: '默认保留 1 小时，重要事件接事件中心或告警。' }] },
  ],
  'mq': [
    { q: 'RocketMQ mqadmin 常用命令有哪些？', tag: '高频', a: 'mqadmin -n namesrv：updateTopic 建/改主题、topicStatus 看队列与位点、consumerProgress 看堆积、resetOffsetByTime 按时间重置位点、deleteTopic 删除。', follow: [{ q: '消费堆积怎么确认？', a: 'consumerProgress 看 diff；再查消费者线程数与下游耗时。' }, { q: '重置位点注意什么？', a: '先停消费者，确认时间点，重置后从该时间重新消费，注意幂等。' }, { q: '命令连不上？', a: '检查 -n namesrv 地址、网络与 ACL（accessKey/secretKey）。' }] },
    { q: 'RocketMQ 消息查不到怎么定位？', tag: '高频', a: 'queryMsgById / queryMsgByKey / queryMsgByUniqueKey 查存储；开启 msgTrace 看生产→存储→消费轨迹，区分没发出去、存了没消费、消费失败。', follow: [{ q: '轨迹能看什么？', a: '各阶段时间戳与状态，定位是生产端、Broker 还是消费端慢。' }, { q: '按 key 查不到？', a: 'key 未设置或哈希索引未命中；用 msgId 精确查。' }, { q: '消息过期了？', a: '超过 retention 会被删除，只能查消费位点与日志。' }] },
  ],
  'es-deep': [
    { q: '_cluster/health 的 green/yellow/red 分别代表什么？', tag: '高频', a: 'green 主副分片都分配；yellow 主分片正常但副本未分配（单节点常见）；red 至少一个主分片缺失，部分数据不可查。', follow: [{ q: 'yellow 要处理吗？', a: '单节点集群正常；多节点要查 unassigned_shards 原因（磁盘水位、分配规则）。' }, { q: 'red 怎么救？', a: '看 _cat/shards 找 UNASSIGNED 主分片，尝试 reroute 或从快照恢复。' }, { q: '还看哪些字段？', a: 'active_shards_percent、number_of_pending_tasks、relocating_shards。' }] },
    { q: '_cat/indices 和 _cat/shards 能看出什么？', tag: '高频', a: '_cat/indices?v&s=store.size:desc 看索引健康、文档数、大小、主副分片数；_cat/shards 看分片落在哪个节点、是否 UNASSIGNED；_nodes/stats 看 JVM 堆与磁盘。', follow: [{ q: '索引突然变大？', a: '看段合并、副本数、是否写入放大；用 _cat/segments 看段数量。' }, { q: '分片不均？', a: '分片数设计或节点容量差异，必要时 reroute 或重建索引。' }, { q: '慢查询怎么查？', a: '_tasks 看长任务，hot_threads 看线程热点，慢日志按索引开启。' }] },
  ],
};
