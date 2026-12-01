export const QA_EXTRA17 = {
  cloud: [
    { q: 'Spring Cloud Gateway 的核心流程是什么？', tag: '高频', a: '请求进 Gateway，按 Predicate 匹配路由，Filter 链做鉴权/限流/改写，再转发到后端服务；基于 WebFlux 非阻塞。', follow: [{ q: '和 Nginx 分工？', a: 'Nginx 四/七层入口与静态，Gateway 业务路由鉴权。' }, { q: '自定义过滤器？', a: '实现 GlobalFilter + Ordered。' }] },
  ],
  devops: [
    { q: 'K8s 的 Pod 调度流程？', tag: '高频', a: 'API Server 创建 Pod → Scheduler 过滤（资源/亲和/污点）→ 打分选节点 → 绑定 nodeName → kubelet 拉镜像启动。', follow: [{ q: '调度失败怎么办？', a: '看 Pod 事件与节点资源，调整 requests/亲和。' }, { q: '怎么打散？', a: 'podAntiAffinity 或 topologySpreadConstraints。' }] },
  ],
  'jvm-adv': [
    { q: 'JVM 调优的步骤是什么？', tag: '必考', a: '先度量（P99/GC 日志/堆占用/链路）→ 火焰图定位 → 分层排除 JVM/DB/缓存 → 只改一个参数或代码 → 复测对比。', follow: [{ q: '先调参数还是改代码？', a: '多数问题是代码（无界集合/大对象），先改代码。' }, { q: '怎么验证？', a: '压测 + GC 日志 + 监控对比。' }] },
  ],
  'mysql-index': [
    { q: '优化器选错索引怎么办？', tag: '高频', a: 'analyze table 更新统计、force index 验证、改写 SQL 减少回表、建更合适的联合/覆盖索引；用 optimizer_trace 看代价。', follow: [{ q: 'force index 能长期用吗？', a: '不建议，数据分布变化后要复核。' }, { q: '统计信息为什么不更新？', a: '采样页少或变更量大，可调 innodb_stats_persistent_sample_pages。' }] },
  ],
};
