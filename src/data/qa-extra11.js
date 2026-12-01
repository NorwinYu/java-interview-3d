export const QA_EXTRA11 = {
  'mysql-index': [
    { q: '隐式转换为什么会导致索引失效？', tag: '必考', a: '列是字符串却用数字比较（where phone = 138xxx），MySQL 把列转成数字再比，索引失效；反之列是数字、条件传字符串时，转换发生在常量一侧，索引仍可用；但建议统一类型、用字符串字面量。', follow: [{ q: '怎么发现？', a: 'explain 看 type=ALL、key=NULL。' }, { q: '还有哪些隐式转换？', a: '字符集不同、函数包裹列、or 混用。' }] },
    { q: '索引下推（ICP）是什么？', tag: '高频', a: '在索引遍历时就先用索引列过滤，减少回表次数；Extra 显示 Using index condition。只对二级索引有效。', follow: [{ q: '和覆盖索引区别？', a: 'ICP 减少回表，覆盖索引完全不回表。' }, { q: '什么时候失效？', a: '子查询、函数、部分范围条件。' }] },
    { q: 'MRR（Multi-Range Read）是什么？', tag: '进阶', a: '把二级索引查出的主键排序后再批量回表，把随机 IO 变成顺序 IO；optimizer_switch 的 mrr=on。', follow: [{ q: '适合什么？', a: '范围查询回表多、磁盘随机 IO 贵。' }, { q: '代价？', a: '额外排序与内存。' }] },
  ],
  'db-adv': [
    { q: '大表 DDL 怎么做才不锁表？', tag: '高频', a: 'MySQL 5.6+ 支持 Online DDL（ALGORITHM=INPLACE）；或用 gh-ost/pt-osc 影子表 + binlog 同步 + 切换。避开业务高峰，控制并发。', follow: [{ q: '为什么直接 alter 危险？', a: '旧版本会锁表/拷贝全表。' }, { q: 'gh-ost 原理？', a: '影子表 + binlog 回放 + 原子 rename。' }] },
  ],
  'net-io': [
    { q: 'SYN Flood 怎么防？', tag: '必考', a: '先开 syncookies（无状态应答，半连接不占内存），再调小半连接队列超时、限制单 IP 速率，前端加清洗或 CDN；syn cookies 开启后部分 TCP 选项会丢失。', follow: [{ q: '怎么判断正在被 SYN Flood？', a: 'ss -s 看半连接数暴涨、netstat 的 SYN_RECV 堆积，同时 CPU 软中断升高。' }, { q: 'syncookies 有什么副作用？', a: '不保存半连接状态，MSS/窗口缩放等选项可能丢失，吞吐略有影响。' }, { q: '为什么不能只调大 backlog？', a: '队列再大也会被打满，只是把攻击成本转移，治标不治本。' }] },
    { q: '为什么 TIME_WAIT 要等 2MSL？', tag: '必考', a: '保证最后一个 ACK 能到达（丢了可重传），并让旧连接的重复报文在网络中消失，避免影响新连接。线上看到大量 TIME_WAIT，多半是主动关闭的短连接，改长连接/连接池即可，不要动 tcp_tw_recycle。', follow: [{ q: 'TIME_WAIT 太多怎么办？', a: 'tcp_tw_reuse、调大端口范围、短连接改长连接。' }, { q: '能彻底消除吗？', a: '不能，只能缓解。' }] },
    { q: '半连接队列和全连接队列满了会怎样？', tag: '高频', a: '半连接队列满：新 SYN 被丢弃（或 syncookies）；全连接队列满：服务端不回 ACK 或丢弃，客户端超时/重传。', follow: [{ q: '怎么查？', a: 'ss -lnt 看 Send-Q/Recv-Q，netstat -s 看溢出计数。' }, { q: '怎么调？', a: 'somaxconn、tcp_max_syn_backlog。' }] },
  ],
  gc: [
    { q: 'GC 日志怎么看？常用参数有哪些？', tag: '高频', a: '-Xlog:gc* 看每次 GC 的原因、前后占用、停顿；关注 Full GC 次数、晋升失败、并发模式失败；参数按停顿目标调，不要照抄。', follow: [{ q: '什么信号危险？', a: 'Full GC 频繁、老年代降不下来。' }, { q: '日志太大？', a: '滚动 + 限制大小，或只开关键标签。' }] },
  ],
  'jvm-adv': [
    { q: 'Metaspace 怎么调？为什么会 OOM？', tag: '高频', a: 'Metaspace 存类元数据，默认无上限（受物理内存限制）；用 -XX:MaxMetaspaceSize 限制。-XX:MetaspaceSize（默认约 21MB）不是初始容量，是首次触发 GC（Metadata GC Threshold）的水位线，可适当调大。OOM 常见于动态生成类（CGLIB/反射/热部署）泄漏。', follow: [{ q: '怎么排查？', a: 'jstat -gcmetacapacity、dump 看 ClassLoader。' }, { q: '和永久代区别？', a: 'JDK8 移除永久代，元空间在本地内存。' }] },
  ],
};
