export const QA_EXTRA25 = {
  mvc: [
    { q: '一次 HTTP 请求在 Spring MVC 里怎么走完？', tag: '必考', a: 'Tomcat 接连接 → DispatcherServlet → HandlerMapping 找 handler → HandlerAdapter 解析参数并执行 → 返回值处理器写 JSON/视图 → 异常解析器兜底。', follow: [{ q: '拦截器在哪？', a: 'HandlerExecutionChain 里，Controller 前后。' }, { q: '参数谁解析？', a: 'HandlerMethodArgumentResolver。' }] },
    { q: 'Filter 里能注入 Spring Bean 吗？', tag: '高频', a: '能，但要拿到容器：实现 Filter 时用构造注入（注册成 Bean），或在 init 里用 WebApplicationContextUtils 取；直接 new 出来的 Filter 不受容器管理，@Autowired 不生效。', follow: [{ q: 'Filter 和 Interceptor 执行顺序？', a: 'Filter（wrapper）→ DispatcherServlet → Interceptor.preHandle → Controller。' }, { q: 'Filter 能改响应体吗？', a: '能，包装 HttpServletResponse 缓存输出后改写，注意 Content-Length 与压缩。' }, { q: '为什么 Filter 里拿不到 @RequestBody？', a: '请求体还没被解析，读一次就没了，要么包装可重复读的 Request。' }] },
  ],
  'spring-src': [
    { q: 'refresh() 里哪一步最容易出问题？', tag: '必考', a: 'invokeBeanFactoryPostProcessors 与 finishBeanFactoryInitialization 最容易踩坑：前者决定扫描与代理，后者触发所有单例的实例化与 AOP，循环依赖、@PostConstruct 异常都在这里暴露。', follow: [{ q: '循环依赖在哪一步解决？', a: 'getSingleton 的三级缓存，发生在 finishBeanFactoryInitialization 期间。' }, { q: 'BFPP 里能做哪些危险操作？', a: '改 BeanDefinition、提前 getBean 会破坏生命周期顺序，甚至导致代理失效。' }, { q: 'refresh 抛异常后容器会怎样？', a: '销毁已创建的单例并关闭容器，启动直接失败。' }] },
  ],
  nginx: [
    { q: 'Nginx 的进程模型是怎样的？', tag: '高频', a: 'master 负责读配置、管理 worker，worker 各自监听同一端口（由内核唤醒，accept_mutex 或 EPOLLEXCLUSIVE 缓解惊群），单 worker 单线程跑 epoll 事件循环。', follow: [{ q: 'reload 时 worker 怎么换？', a: 'master 启动新 worker 并通知旧 worker 优雅退出，连接处理完才退。' }, { q: 'worker 崩了怎么办？', a: 'master 检测到后拉起新 worker；worker 之间不共享状态，所以不要放本地会话。' }, { q: '惊群怎么缓解？', a: '开 accept_mutex 或让内核用 EPOLLEXCLUSIVE 只唤醒一个 worker。' }] },
    { q: 'ip_hash 有什么坑？', tag: '高频', a: '按 IPv4 前三段哈希，NAT/代理后大量用户会落到同一台；节点摘除后会话漂移，扩容时也会重排。会话粘滞优先考虑一致性哈希或集中式 session。', follow: [{ q: '一致性哈希怎么配？', a: 'upstream 里用 hash $request_uri consistent，或按业务 key 做一致性哈希。' }, { q: 'least_conn 适合什么？', a: '后端处理时长差异大、长连接多时更均衡。' }, { q: '会话粘滞一般怎么替代？', a: '把 session 放 Redis，应用无状态，粘滞只作为兜底。' }] },
  ],
  'algo-array': [
    { q: '双指针和滑动窗口怎么用？', tag: '必考', a: '有序数组求和用左右指针（大了右移、小了左移）；子串/子数组用滑动窗口维护区间与计数，右扩左缩。', follow: [{ q: '什么时候不能用？', a: '无单调性时窗口不成立。' }, { q: '快慢指针呢？', a: '判环、找中点、去重。' }] },
  ],
};
