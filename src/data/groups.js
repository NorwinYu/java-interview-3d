/** 章内知识点分组：只影响「本章知识点」列表的展示，不改变索引与跳转 */
export const POINT_GROUPS = {
  redis: [
    { title: '数据结构与命令', test: /数据结构|编码|quicklist|intset|listpack|压缩列表|整数集合|ZSet|Hash|String|List|Set|GEO|SCAN|MULTI|Lua|事务|pipeline|命令/ },
    { title: '持久化与内存', test: /RDB|AOF|持久化|过期|淘汰|内存|主从|哨兵|复制|快照|写时复制|碎片/ },
    { title: '集群与运维', test: /Cluster|集群|槽|gossip|重定向|key|运维|诊断|慢查询|SLOWLOG|MEMORY|benchmark|Redisson|崩溃|脑裂/ },
  ],
  'jvm-adv': [
    { title: '字节码与类文件', test: /字节码|class 文件|常量池|指令|魔数/ },
    { title: '类加载', test: /类加载|双亲|卸载|隔离|初始化/ },
    { title: '执行引擎与 JIT', test: /JIT|解释|C1|C2|逃逸|内联|去优化|AOT|Graal|编译/ },
    { title: '内存与调优', test: /参数|调优|Metaspace|TLAB|safepoint|GC 日志|OOM|堆|元空间|晋升/ },
    { title: '诊断工具', test: /jps|jstat|jmap|jstack|jcmd|jinfo|jdb|工具|JFR|JMX|jhsdb/ },
  ],
  'mysql-index': [
    { title: '索引原理', test: /B\+|聚簇|回表|覆盖|最左|索引类型|下推|合并|选择|采番|基表/ },
    { title: '执行计划与优化', test: /EXPLAIN|执行计划|优化器|慢|key_len|rows|Extra|LIMIT|分页/ },
    { title: '8.0 与统计', test: /Hash Join|窗口|CTE|不可见|降序|函数索引|原子 DDL|直方图|统计/ },
  ],
  'net-io': [
    { title: 'TCP 与传输', test: /TCP|握手|挥手|拥塞|滑动|粘包|半连接|TIME_WAIT|重传/ },
    { title: 'IO 模型', test: /IO|NIO|AIO|epoll|select|poll|多路复用|Reactor|零拷贝/ },
    { title: 'Netty 与框架', test: /Netty|Channel|Buffer|Selector|Pipeline|EventLoop|ByteBuf/ },
  ],
  mq: [
    { title: '消息语义与可靠性', test: /不丢|幂等|顺序|ack|死信|半消息|回查|位点|积压|延迟/ },
    { title: '事务与一致性', test: /事务消息|分布式事务|TCC|Seata|XA|最大努力/ },
    { title: '架构与选型', test: /Kafka|高性能|选型|mqadmin|轨迹|查询|消费组/ },
    { title: '分布式通用', test: /分布式 ID|限流|熔断|分布式锁|语法糖/ },
  ],
  'mysql-kernel': [
    { title: 'Buffer Pool 与写入', test: /Buffer Pool|Change Buffer|脏页|Doublewrite|行格式|自增锁/ },
    { title: '日志与两阶段提交', test: /redo|undo|binlog|两阶段|三种日志/ },
    { title: '复制与高可用', test: /主从|复制|半同步|GTID|双一/ },
    { title: '连接与线程', test: /processlist|连接|kill|长事务|count/ },
  ],
};
