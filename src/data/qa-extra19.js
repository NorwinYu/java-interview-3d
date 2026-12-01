export const QA_EXTRA19 = {
  'spring-tx': [
    { q: '事务隔离级别有哪些？Spring 怎么配？', tag: '必考', a: 'RU/RC/RR/Serializable，对应脏读、不可重复读、幻读；Spring 用 @Transactional(isolation=...) 或 XML，默认跟随数据库（MySQL RR）。', follow: [{ q: 'RC 和 RR 怎么选？', a: 'RC 并发高但不可重复读；RR 一致性好但间隙锁多。' }, { q: '隔离级别能解决幻读吗？', a: 'RR 靠 Next-Key 缓解，Serializable 才彻底。' }] },
  ],
  redis: [
    { q: 'Redis Cluster 的 MOVED 和 ASK 有什么区别？', tag: '高频', a: 'MOVED 表示槽已经永久迁到别处，客户端要更新本地槽表再重试；ASK 表示槽正在迁移中、这个 key 暂时不在这，客户端只临时跳转并先发 ASKING，不能更新缓存。', follow: [{ q: '迁移过程中访问会报错吗？', a: '不会，ASKING 后单次查询可落到目标节点；批量操作可能部分 key 被重定向。' }, { q: '客户端槽表多久更新？', a: '收到 MOVED 立即更新；也可定期拉 CLUSTER SLOTS 兜底。' }, { q: '槽迁移失败会怎样？', a: '槽处于 migrating/importing 状态，需 CLUSTER SETSLOT 修复，期间该槽不可用。' }] },
  ],
  'mysql-kernel': [
    { q: 'redo、undo、binlog 分别干什么？', tag: '必考', a: 'redo 崩溃恢复（物理页修改），undo 回滚与 MVCC 旧版本，binlog 主从复制与归档（逻辑变更）；三者配合两阶段提交保证一致。', follow: [{ q: '组提交是什么？', a: '多个事务合并 fsync，减少刷盘次数。' }, { q: '能只留 binlog 吗？', a: '不行，崩溃恢复要靠 redo。' }] },
  ],
  'jvm-adv': [
    { q: 'Class 文件的结构是什么？', tag: '高频', a: '魔数 CAFEBABE、版本号、常量池、访问标志、字段表、方法表、属性表；方法里的 Code 属性存字节码指令、异常表、行号表。', follow: [{ q: '常量池存什么？', a: '字面量与符号引用，解析阶段转直接引用。' }, { q: '怎么反编译看？', a: 'javap -c -v。' }] },
  ],
  web: [
    { q: 'HTTP 缓存有哪些头？强缓存和协商缓存怎么配合？', tag: '高频', a: '强缓存 Cache-Control/Expires 不过期不发请求；协商缓存 ETag/If-None-Match、Last-Modified/If-Modified-Since，命中返回 304。静态资源用内容哈希 + 长缓存。', follow: [{ q: '为什么用 ETag？', a: '比时间更精确，内容不变就不变。' }, { q: '怎么避免旧缓存？', a: '文件名带 hash，HTML 不缓存。' }] },
  ],
  pool: [
    { q: '线程池拒绝策略怎么选？', tag: '高频', a: 'AbortPolicy 抛异常、CallerRunsPolicy 调用线程执行（降速）、DiscardPolicy 丢弃、DiscardOldestPolicy 丢最老；核心业务自定义落库/降级。', follow: [{ q: '为什么不用 Discard？', a: '静默丢任务，难排查。' }, { q: '怎么监控拒绝？', a: '自定义 handler 计数 + 告警。' }] },
  ],
};
