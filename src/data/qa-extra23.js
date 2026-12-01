export const QA_EXTRA23 = {
  jmm: [
    { q: '内存屏障有哪几种？volatile 怎么用？', tag: '必考', a: 'LoadLoad、StoreStore、LoadStore、StoreLoad 四种；volatile 写前插 StoreStore、写后插 StoreLoad，读后插 LoadLoad/LoadStore，保证可见性与有序性。', follow: [{ q: '哪个最重？', a: 'StoreLoad，要等写缓冲刷空，开销最大；x86 上其余三种都是空操作，只有它会真正生成 <code>lock addl</code> 指令。' }, { q: 'volatile 保证原子吗？', a: '不保证，i++ 仍不安全。' }] },
  ],
  redis: [
    { q: 'Redis 过期键是怎么删除的？', tag: '必考', a: '惰性删除（访问时判断）+ 定期删除（每 100ms 抽样）；内存满时按 maxmemory-policy 淘汰兜底。从库不主动删，等主库 DEL 同步。', follow: [{ q: '为什么不用定时器？', a: '单线程，定时器开销大且不准。' }, { q: '过期会立刻释放内存吗？', a: '惰性/定期删除后才释放。' }] },
  ],
  kafka: [
    { q: 'Kafka 怎么做到 exactly-once？', tag: '高频', a: '幂等生产者（PID+分区+序列号）解决单分区重复；事务（begin/commit/abort + read_committed + 位移原子提交）解决跨分区/重启；消费端仍建议业务幂等。', follow: [{ q: '事务原理？', a: '两阶段提交 + 事务协调器。' }, { q: 'read_committed 作用？', a: '只读已提交消息，过滤未提交/已中止。' }] },
  ],
  'net-io': [
    { q: '滑动窗口和流量控制怎么工作？', tag: '必考', a: '接收方用 rwnd 告知剩余缓冲，发送方实际窗口取 min(rwnd, cwnd)；rwnd=0 时发送方定时窗口探测，避免死锁。', follow: [{ q: '和拥塞控制的区别？', a: '流量控制看接收方，拥塞控制看网络。' }, { q: '零窗口怎么恢复？', a: '窗口探测/更新通知。' }] },
  ],
};
