export const QA_EXTRA43 = {
  linux: [
    { q: 'Linux 排查常用命令怎么分工？', tag: '必考', a: 'CPU：top/ps/pidstat；内存：free/vmstat；磁盘：df/du/iostat；网络：ss/netstat/tcpdump；进程与文件：ps/lsof/strace；系统整体：uptime/sar。', follow: [{ q: 'load 高 CPU 低？', a: '看 iostat 与 vmstat 的 wa。' }, { q: '端口被谁占？', a: 'ss -lntp / lsof -i:端口。' }] },
    { q: 'strace、lsof、sar 分别什么时候用？', tag: '高频', a: 'strace 跟系统调用（卡顿/权限/文件）；lsof 看进程打开的文件与端口；sar 看历史趋势（CPU/IO/网络）。', follow: [{ q: 'strace 会拖慢吗？', a: '会，生产慎用。' }, { q: 'lsof +L1？', a: '找已删除未释放的文件。' }] },
  ],
  devops: [
    { q: 'K8s 常用对象怎么分工？', tag: '必考', a: 'Pod 最小单元；Deployment 无状态、StatefulSet 有状态、DaemonSet 每节点、Job 一次性；Service 稳定访问、Ingress 七层；ConfigMap 配置、PV/PVC 存储、HPA 扩缩、Namespace 隔离。', follow: [{ q: 'StatefulSet 特点？', a: '稳定网络标识+有序部署+持久卷。' }, { q: 'HPA 依据？', a: 'CPU/内存/自定义指标。' }] },
  ],
  mq: [
    { q: '本地消息表和事务消息的区别？', tag: '必考', a: '本地消息表把消息和业务写在同一本地事务，再靠定时任务投递，实现简单但依赖扫表；事务消息由 MQ 提供半消息 + 回查，少一次扫表但要实现回查接口。', follow: [{ q: '本地消息表怎么保证不重复投递？', a: '消息表带状态与唯一键，投递成功才改状态，消费端仍要幂等。' }, { q: '事务消息的回查怎么实现？', a: '按事务 ID 查本地业务表，返回提交/回滚/未知，未知会继续回查若干次。' }, { q: '两者共同的前提是什么？', a: '消费端幂等 + 最终一致可接受，强一致只能 2PC/Seata。' }] },
  ],
  cache: [
    { q: '缓存淘汰算法有哪些？LRU 的缺点是什么？', tag: '高频', a: 'FIFO、LRU、LFU、2Q、ARC、TinyLFU/W-TinyLFU；LRU 对偶发批量扫描不友好（会冲掉热数据），2Q/ARC/TinyLFU 用频次或多队列改进。', follow: [{ q: 'Redis 用哪个？', a: '近似 LRU 采样，可配 LFU。' }, { q: 'TinyLFU 优势？', a: '频次+窗口，命中率更高。' }] },
  ],
};
