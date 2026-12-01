export const QA_EXTRA40 = {
  'java-basic': [
    { q: '@Autowired 和 @Resource 有什么区别？', tag: '必考', a: '@Autowired 是 Spring 的，默认按类型注入，可用 @Qualifier 指定名称；@Resource 是 JSR-250，默认按名称，找不到再按类型。', follow: [{ q: '多个同类型 Bean？', a: '@Qualifier 或字段名匹配。' }, { q: 'required=false？', a: '允许为空。' }] },
    { q: '@Async 和 @EventListener 怎么用？', tag: '高频', a: '@Async 把方法提交到线程池异步执行，需 @EnableAsync，纯 Spring 下容器里找不到 TaskExecutor 时退回 SimpleAsyncTaskExecutor（每次新建线程、不复用）；Spring Boot 则自动配置了 ThreadPoolTaskExecutor（核心 8、队列无界），仍建议自定义池；@EventListener 监听应用事件，可配 @Async 异步处理。', follow: [{ q: '@Async 失效？', a: '自调用（不走代理）、private 方法、没加 @EnableAsync，或类没交给 Spring 管理。' }, { q: '事务事件？', a: '@TransactionalEventListener。' }] },
    { q: '@Conditional 和 @Import 怎么配合？', tag: '高频', a: '@Conditional 按条件决定是否注册 Bean；@Import 导入配置类/普通类/ImportSelector/ImportBeanDefinitionRegistrar，是自动配置的核心。', follow: [{ q: '常见条件？', a: 'OnClass/OnMissingBean/OnProperty。' }, { q: 'Boot 怎么用？', a: 'AutoConfiguration.imports。' }] },
  ],
  'jvm-adv': [
    { q: 'Buffered 流为什么快？', tag: '高频', a: 'BufferedInputStream/OutputStream 用缓冲区减少系统调用次数，默认 8KB；小 IO 频繁时提升明显，记得 flush/close。', follow: [{ q: '缓冲越大越好？', a: '不是，占内存且可能增加延迟。' }, { q: '和 NIO Buffer？', a: '一个是流装饰，一个是通道缓冲。' }] },
    { q: 'MappedByteBuffer 怎么用？有什么坑？', tag: '进阶', a: 'FileChannel.map 把文件映射到内存，读写像数组，适合大文件随机访问；坑：释放依赖 GC/Cleaner、修改会写回磁盘、文件被占用时删除失败。', follow: [{ q: '怎么强制刷盘？', a: 'force()。' }, { q: '和 mmap 区别？', a: '就是 mmap 的 Java 封装。' }] },
  ],
  hashmap: [
    { q: 'LinkedHashSet 和 HashSet、TreeSet 的区别？', tag: '高频', a: 'HashSet 无序；LinkedHashSet 用链表维护插入顺序；TreeSet 红黑树排序（Comparable/Comparator），O(log n)。', follow: [{ q: '怎么选？', a: '去重 HashSet，保序 LinkedHashSet，排序 TreeSet。' }, { q: 'TreeSet 能放 null？', a: '不能（比较时 NPE）。' }] },
  ],
};
