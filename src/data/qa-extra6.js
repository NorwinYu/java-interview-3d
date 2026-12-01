/** 最后一轮补漏：count、Redis 为什么快、Linux 命令、SYN/tcp_tw_reuse */
export const QA_EXTRA6 = {
  'mysql-kernel': [
    {
      q: 'count(*)、count(1)、count(列) 有什么区别？哪个快？',
      tag: '必考',
      a: 'count(*) 和 count(1) 统计行数，InnoDB 会选最小的二级索引扫描，性能基本一致；count(列) 只统计非 NULL，需要读该列，列上有索引也不一定更快，NULL 多时结果不同。',
      follow: [
        { q: '为什么 InnoDB 不存总行数？', a: 'MVCC 下不同事务看到的行数不同，无法维护一个全局值。' },
        { q: '大表 count 怎么优化？', a: '用近似值、计数表、或只统计索引列。' },
      ],
    },
  ],
  redis: [
    {
      q: 'Redis 6.0 的多线程改了什么？',
      a: '只把网络读写（解析与回包）交给 IO 线程，命令执行仍是单线程串行，所以不需要考虑命令级并发；开启 io-threads 4 左右对高并发读有明显收益。',
      follow: [
        { q: '为什么命令执行不做多线程？', a: '数据结构与命令不是线程安全的，加锁会引入竞争与复杂度，收益也有限。' },
        { q: 'io-threads 设多少？', a: '一般 2–4，接近核数即可；再大反而因同步开销下降。' },
        { q: '多线程后还有单线程瓶颈吗？', a: '有，O(n) 命令、大 key 删除、Lua 长脚本仍会阻塞主线程。' },
      ],
    },
  ],
  linux: [
    {
      q: '怎么查端口占用、socket 状态、结束进程？',
      tag: '高频',
      a: 'ss -lntp / lsof -i :8080 查端口；ss -tanp 看连接状态；kill -15 PID 优雅退出、kill -9 强杀；ps -ef | grep 名字 找进程。',
      follow: [
        { q: 'kill -15 和 -9 区别？', a: '15 发 SIGTERM 可被捕获做清理，9 不可捕获。' },
        { q: '为什么 ss 比 netstat 快？', a: '直接读内核统计，不走 /proc 全量解析。' },
      ],
    },
  ],
  'net-io': [
    {
      q: '什么是「合法」的 SYN？tcp_tw_reuse 是什么？',
      tag: '进阶',
      a: '合法 SYN 要四元组、序列号、窗口在合理范围，且不在已有连接中；SYN Flood 用伪造源地址耗尽半连接队列，靠 syncookies 缓解。tcp_tw_reuse 允许复用 TIME_WAIT 连接发起新连接（仅客户端、时间戳递增时安全）。',
      follow: [
        { q: 'tcp_tw_recycle 为什么被移除？', a: 'NAT 下时间戳判断会误杀连接，Linux 4.12 移除。' },
        { q: 'syncookies 的代价？', a: '丢失部分 TCP 选项（如窗口缩放）。' },
      ],
    },
  ],
};
