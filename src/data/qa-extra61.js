export const QA_EXTRA61 = {
  'java-new': [
    { q: '结构化并发是什么，和普通线程池什么区别？', tag: '高频', a: 'StructuredTaskScope（到 JDK 25 仍是预览 API，需 --enable-preview；JDK 25 起改用 StructuredTaskScope.open() 静态工厂创建）把一组子任务当成一个单元：任一失败就取消其余，全部完成才返回；相比线程池的「提交后不管」，它保证生命周期与错误传播，配合虚拟线程写起来像同步代码。', follow: [{ q: '和 CompletableFuture 区别？', a: 'CF 组合异步但取消/错误传播要手写；结构化并发由作用域统一管理。' }, { q: '适合什么场景？', a: '一个请求并行调多个下游，任一失败就快速返回。' }, { q: '注意什么？', a: '异常聚合与超时设置，避免子任务泄漏。' }] },
    { q: 'FFM API 解决什么问题？', tag: '进阶', a: 'JDK 22 正式：MemorySegment 管理堆外内存、Linker 调本地库，替代 JNI 更安全（边界检查、自动释放），适合高性能与本地库集成。', follow: [{ q: '和 ByteBuffer 区别？', a: 'FFM 支持任意大小与生命周期管理，不受 2GB 限制。' }, { q: '安全在哪？', a: '越界检查、Arena 作用域自动释放，减少悬垂指针。' }, { q: '生产可用吗？', a: 'JDK 22+ 正式，注意版本与本地库兼容。' }] },
  ],
  'testing': [
    { q: '集成测试怎么做得可重复？', tag: '高频', a: 'Testcontainers 起真实 MySQL/Kafka/Redis 容器，测试后销毁；固定镜像版本、数据初始化脚本、随机端口，CI 与本地一致。', follow: [{ q: '为什么不用 H2？', a: 'SQL 方言与行为差异大，测试通过线上仍可能挂。' }, { q: '太慢怎么办？', a: '复用容器、只跑核心链路、分层执行。' }, { q: '数据隔离？', a: '每用例事务回滚或独立 schema。' }] },
    { q: '覆盖率够高就说明测试好吗？', tag: '进阶', a: '不够。行覆盖率可能全是断言缺失的「跑过」；用变异测试（PIT）看测试能否发现故意注入的缺陷，核心模块更可信。', follow: [{ q: '变异测试原理？', a: '改坏代码（取反/删调用），测试仍通过说明覆盖无效。' }, { q: '成本？', a: '计算量大，适合核心模块与增量。' }, { q: '指标怎么定？', a: '核心链路变异杀死率 + 关键用例评审。' }] },
  ],
  'boot': [
    { q: 'Spring Boot 3 升级要注意什么？', tag: '高频', a: 'Java EE 的 javax.*（servlet/persistence/validation 等）改 jakarta.*（JDK 自带的 javax.sql、javax.crypto 不变）、JDK 17 基线、配置属性与 Actuator 端点变化、GraalVM 原生镜像支持；升级前查依赖兼容与第三方 starter。', follow: [{ q: '最常见的坑？', a: '老依赖仍用 javax，运行时报 ClassNotFound。' }, { q: '怎么渐进升级？', a: '先升到 JDK 17 和 Boot 2.7 最新版并清掉废弃 API，再升 3.0 并在同一步把 javax 换成 jakarta（可用 OpenRewrite 批量改），之后逐个小版本往上升。' }, { q: '原生镜像值得吗？', a: '启动快、内存低，但反射/动态代理要配置。' }] },
  ],
};
