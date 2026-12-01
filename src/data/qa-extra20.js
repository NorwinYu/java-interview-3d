export const QA_EXTRA20 = {
  'mysql-index': [
    { q: '索引合并（intersect/union）是什么？什么时候用？', tag: '进阶', a: '优化器把多个单列索引的结果做交集或并集：等值条件用 intersect，or 条件用 union。出现它通常说明缺联合索引；合并要额外排序/回表，不一定比全表快。', follow: [{ q: '怎么避免？', a: '建合适的联合索引，让一次索引扫描完成。' }, { q: '怎么确认？', a: 'explain 的 Extra 显示 Using intersect/union。' }] },
  ],
  redis: [
    { q: 'AOF 重写是怎么做的？会阻塞吗？', tag: '必考', a: 'fork 子进程按当前数据集写新 AOF，主进程同时把新命令写入 aof_buf 和重写缓冲；子进程完成后主进程把增量追加到新文件并原子替换。fork 短暂阻塞，重写本身不阻塞主线程。', follow: [{ q: '重写期间内存涨？', a: 'COW + 重写缓冲，写多时内存翻倍。' }, { q: '怎么触发？', a: 'auto-aof-rewrite-percentage/min-size 或手动 bgrewriteaof。' }] },
  ],
  gc: [
    { q: '卡表和写屏障是干什么的？', tag: '高频', a: '跨代引用（老年代→新生代）如果每次 Minor GC 都扫老年代太慢；写屏障在赋值时把对应卡页标记为脏，卡表记录脏卡，Minor GC 只扫脏卡里的对象作为额外 GC Roots。', follow: [{ q: '卡页多大？', a: '通常 512B。' }, { q: '写屏障有性能开销吗？', a: '有，但远小于全量扫描老年代。' }] },
  ],
  pool: [
    { q: '线程池 Worker 的生命周期？', tag: '高频', a: 'addWorker 用 CAS 增加 workerCount 并创建 Worker（封装 Thread），启动后 runWorker 先跑首任务，再循环 getTask；poll 超时返回 null 就退出，workerCount 减一。', follow: [{ q: 'Worker 为什么继承 AQS？', a: '用不可重入锁标识是否可中断，shutdown 时 tryLock 判断空闲。' }, { q: '核心线程会回收吗？', a: '默认不回收，allowCoreThreadTimeOut 可开。' }] },
  ],
};
