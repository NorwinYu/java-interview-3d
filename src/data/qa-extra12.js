export const QA_EXTRA12 = {
  'mysql-index': [
    { q: 'B+ 树的页分裂和合并是怎么发生的？', tag: '必考', a: '叶子页写满后按中间键分裂成两页，中间键上移到父页；父页满继续向上，根分裂时树高 +1。删除后利用率过低会合并或向兄弟借键。随机插入（如 UUID）最易分裂，自增主键顺序写能显著减少。', follow: [{ q: '分裂对性能的影响？', a: '随机插入导致页分裂与碎片，自增主键顺序插入更友好。' }, { q: '为什么自增主键好？', a: '顺序写入，减少分裂与页迁移。' }] },
    { q: '覆盖索引为什么能避免回表？什么时候失效？', tag: '必考', a: '查询列全在索引叶子里，存储引擎直接返回、不用回聚簇索引；一旦 select 或 where 出现索引外的列，或写成 select *，覆盖就失效。', follow: [{ q: 'Using index 就是覆盖索引吗？', a: '是，表示只读索引；Using index condition 是 ICP，仍要回表。' }, { q: '覆盖索引有什么代价？', a: '索引更宽、写入与内存开销变大，列顺序要按查询设计。' }, { q: '怎么验证真的没回表？', a: '对比 handler_read_* 计数或看 explain 的 Extra/rows，再结合 profiling 的 IO 次数。' }] },
  ],
  'net-io': [
    { q: 'epoll 的三个系统调用和原理？', tag: '必考', a: 'epoll_create 建实例（红黑树 + 就绪链表）；epoll_ctl 注册/修改/删除 fd；epoll_wait 阻塞等待，就绪 fd 由内核放入链表并 copy 到用户态，O(1) 取事件。', follow: [{ q: '和 select/poll 比？', a: '无 1024 限制、不用每次全量拷贝、不用 O(n) 轮询。' }, { q: '水平触发和边缘触发？', a: 'LT 没读完会一直通知；ET 只通知一次，必须一次读完。' }] },
  ],
  'spring-ioc': [
    { q: 'Bean 的完整生命周期？', tag: '必考', a: '实例化 → 填充属性 → Aware 回调 → BeanPostProcessor 前置 → 初始化（@PostConstruct/afterPropertiesSet/init-method）→ BPP 后置（AOP 代理）→ 使用 → 销毁。', follow: [{ q: 'AOP 代理在哪一步？', a: 'BPP 后置 postProcessAfterInitialization。' }, { q: '循环依赖在哪一步？', a: '实例化后、填充属性前提前暴露。' }] },
  ],
};
