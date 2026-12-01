/** 补充：MySQL 内核 / Web 基础 / AI 工程 / 算法模板 / Spring MVC */

export const C6 = {
  id: 'mysql-kernel',
  track: 'C',
  num: 'C6',
  title: 'MySQL 内核与复制',
  kicker: 'Buffer Pool · 刷脏 · 主从',
  sub: '面试深水区：一条更新到底写了几次磁盘',
  scene: 'innodb',
  altScenes: [{ id: 'twopc', label: '两阶段提交' }, { id: 'logs', label: '三种日志' }, { id: 'replication', label: '主从复制' }, { id: 'gtid', label: 'GTID' }, { id: 'mysqlconn', label: '连接与线程' }, { id: 'bufferpool', label: 'Buffer Pool' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'InnoDB 的性能秘密在<em>内存与磁盘的解耦</em>：读写都先经过 Buffer Pool，脏页异步刷盘，redo 保证崩溃恢复。一条 update 至少碰 redo、undo、binlog 三份日志——顺序写换随机写，这就是 WAL。',
  numbers: [
    { v: '128MB', l: 'Buffer Pool 默认大小' },
    { v: '90%', l: '脏页比例阈值（8.0 起）' },
    { v: '4', l: '复制线程：dump/IO/SQL/worker' },
    { v: '2', l: '阶段提交：prepare/commit' },
  ],
  mechanism: [
    'Buffer Pool：缓存数据页与索引页，读写都先改内存；按「页」管理，默认 16KB。',
    'LRU 分代：young（热）与 old（冷）区，新页先进 old 区，避免全表扫描把热数据冲掉。',
    'Change Buffer：非唯一二级索引的写先记录在内存，等页被读入时合并，减少随机 IO。',
    '刷脏：后台线程按比例刷脏页；redo 写满或 checkpoint 推进时也会触发，避免「抖」一下。',
    'Doublewrite：脏页先写 doublewrite buffer 再写数据文件，防止页断裂导致无法恢复。',
    'WAL：先写 redo（顺序）再改页（随机）；崩溃恢复用 redo 重放 + undo 回滚未提交事务。',
    '两阶段提交：redo prepare → binlog → redo commit；保证 redo 与 binlog 一致。',
    '主从复制：主库 dump 线程发 binlog → 从库 IO 线程写 relay log → SQL 线程回放；5.7+ 支持并行复制。',
  ],
  qa: [
    {
      q: 'Buffer Pool 的 LRU 为什么要分代？',
      tag: '必答',
      a: '普通 LRU 下，一次全表扫描会把大量冷页塞到链表头，把真正的热页挤出去。InnoDB 把 LRU 分成 young（约 5/8）和 old（约 3/8），新页先插到 old 区头部，只有在 old 区再次被访问、且距首次访问超过 innodb_old_blocks_time（默认 1s）才晋升到 young，避免扫描污染。',
      follow: [
        { q: '预读失效是什么？', a: '线性预读把相邻页提前读入，但可能根本用不到；分代 LRU 让这些页停留在 old 区，很快被淘汰。' },
        { q: '脏页什么时候刷？', a: '后台线程定期刷、redo 空间不足、checkpoint 推进、正常关闭时；刷脏过慢会导致「抖」。' },
      ],
    },
    {
      q: 'redo log 的刷盘时机？',
      tag: '必答',
      a: '由 <code>innodb_flush_log_at_trx_commit</code> 控制：1 每次提交都 fsync（最安全）、2 写 OS cache 每秒刷、0 每秒写+刷。生产一般 1；对性能极敏感且能容忍丢 1 秒才用 2。',
      follow: [
        { q: 'redo 和 binlog 有什么区别？', a: 'redo 是 InnoDB 物理日志、循环写、用于崩溃恢复；binlog 是 Server 层逻辑日志、追加写、用于复制与备份。' },
        { q: '为什么需要两阶段提交？', a: '两份日志必须同时成功或失败；先 prepare 再写 binlog 再 commit，崩溃时按规则决定提交还是回滚。' },
      ],
    },
    {
      q: '主从复制的原理与延迟原因？',
      tag: '必答',
      a: '主库 dump 线程读 binlog 发给从库；从库 IO 线程写 relay log，SQL 线程回放。延迟常见于：大事务、从库单线程回放、从库配置低、网络抖动、无主键表导致全表扫描。',
      follow: [
        { q: '怎么减少延迟？', a: '并行复制（按库/组提交）、拆大事务、提升从库配置、半同步复制。' },
        { q: '半同步和异步的区别？', a: '半同步至少一个从库确认收到 binlog 才返回；异步立即返回，可能丢数据。' },
      ],
    },
    {
      q: '一条 SQL 从连接到执行，MySQL 内部经过哪些阶段？',
      tag: '必答',
      a: '连接器（认证/权限/连接池）→ 解析器（词法/语法）→ 预处理器/优化器（重写、选索引、join 顺序、成本）→ 执行器（调 handler API）→ InnoDB（索引、锁、MVCC）→ 返回结果。',
      follow: [
        { q: '连接器阶段能做什么优化？', a: '连接复用、权限缓存、连接数/超时；连接器不做 SQL 优化。' },
        { q: '优化器主要决策？', a: '访问路径（索引/全表）、join 顺序、条件下推、是否临时表/排序；基于成本估算。' },
        { q: '执行器与引擎怎么分工？', a: '执行器按执行计划调 handler API；InnoDB 负责索引查找、行锁、MVCC、事务。' },
      ],
    },
    {
      q: '什么是组提交（group commit）？解决了什么问题？',
      tag: '高频',
      a: '多个事务提交时，把 redo fsync、binlog fsync、引擎提交合并成批，减少磁盘 fsync 次数；MySQL 5.6+ 支持 binlog group commit，5.7+ 有 redo group commit。提升高并发写入吞吐，提交延迟略增。',
      follow: [
        { q: 'binlog group commit 三阶段？', a: 'flush（写 binlog 文件）、sync（fsync binlog）、commit（引擎提交）；队列排队，leader 代大家刷盘。' },
        { q: 'redo group commit？', a: '多个事务的 redo 一起 fsync；与 binlog 组提交配合，减少两次刷盘。' },
        { q: '组提交会影响持久性吗？', a: '不会，提交返回前该做的 fsync 仍完成；只是合并批次。' },
      ],
    },
    {
      q: 'MySQL 备份和 PITR 怎么做？',
      tag: '高频',
      a: '逻辑备份 mysqldump（可读、慢、一致性快照）；物理备份 xtrabackup（热备、快、适合大库）；PITR = 全量备份 + binlog 回放到指定时间点。备份要验证恢复、保留 binlog、定期演练。',
      follow: [
        { q: 'mysqldump 怎么保证一致性？', a: '--single-transaction（InnoDB 快照）+ --master-data=2 记录 binlog 位点。' },
        { q: 'xtrabackup 为什么热备？', a: '拷贝数据文件 + redo 追平，prepare 后一致；不锁全表。' },
        { q: 'PITR 步骤？', a: '恢复全量 → 应用 binlog 到误操作前 → 跳过/回滚误操作 → 校验。' },
      ],
    },
    {
      q: 'GTID 主从切换怎么做？',
      tag: '高频',
      a: '从库执行完 relay log 后，选 GTID 最全/延迟最小的从库；确认 Executed_Gtid_Set 覆盖主库，CHANGE REPLICATION SOURCE TO 指向新主，SET GLOBAL gtid_purged 对齐，再让其他从库跟随。',
      follow: [
        { q: 'GTID 切换比位点简单在哪？', a: '不用算 binlog file/pos，按 GTID 集合自动找缺失事务。' },
        { q: '怎么防丢事务？', a: '切换前确认从库已执行所有 GTID；必要时停写/等待半同步。' },
        { q: 'gtid_purged 冲突？', a: '新主/从库 GTID 集合不一致会报错；用备份+binlog 对齐或重建从库。' },
      ],
    },
  ],
  code: {
    label: '一条 update 的日志顺序',
    src: `UPDATE account SET balance = balance - 100 WHERE id = 1;

1. Buffer Pool 中找到页（没命中先从磁盘读）
2. 写 undo log（旧值，用于回滚 + MVCC）
3. 修改 Buffer Pool 中的页（脏页）
4. 写 redo log，状态 prepare
5. 写 binlog
6. redo log 状态 commit
7. 后台线程择机把脏页刷回磁盘（checkpoint）

// 崩溃恢复规则
// redo prepare + binlog 完整 → 提交
// redo prepare + binlog 缺失 → 回滚
// redo commit → 已提交，重放

// 关键参数
innodb_buffer_pool_size = 8G
innodb_flush_log_at_trx_commit = 1
sync_binlog = 1
innodb_io_capacity = 2000`,
  },
  traps: [
    '说「update 直接写磁盘」，讲不出 Buffer Pool 与 WAL。',
    'redo 和 binlog 的层次/用途混淆。',
    '主从延迟只归因于网络，漏掉大事务与单线程回放。',
  ],
  links: [
    { t: 'MySQL · InnoDB Buffer Pool', y: '8.0', url: 'https://dev.mysql.com/doc/refman/8.0/en/innodb-buffer-pool.html' },
    { t: '小林coding · 图解 MySQL', y: '2025', url: 'https://www.xiaolincoding.com/mysql/' },
  ],
  quiz: [
    {
      q: 'Buffer Pool 的 LRU 分代是为了解决？',
      options: ['内存不足', '全表扫描污染热数据', '锁竞争', '日志过大'],
      answer: 1,
      why: '新页先进 old 区，避免扫描把热页挤出。',
    },
    {
      q: 'redo log 属于？',
      options: ['Server 层逻辑日志', 'InnoDB 物理日志', '二进制日志', '错误日志'],
      answer: 1,
      why: 'redo 记录页的物理修改，用于崩溃恢复。',
    },
    {
      q: '两阶段提交的顺序是？',
      options: ['binlog → redo', 'redo prepare → binlog → redo commit', 'undo → redo', 'binlog → undo'],
      answer: 1,
      why: '先 prepare 再写 binlog，最后 commit。',
    },
  ],
};

export const E9 = {
  id: 'web',
  track: 'E',
  num: 'E9',
  title: 'Web 基础',
  kicker: 'HTTP 缓存 · DNS · WebSocket',
  sub: '后端也要懂的那部分前端知识',
  scene: 'web',
  altScenes: [{ id: 'tls', label: 'HTTPS 握手' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'Web 基础题集中在三处：<em>缓存怎么生效</em>（强缓存/协商缓存）、<em>域名怎么变成 IP</em>（DNS）、<em>长连接怎么建</em>（WebSocket）。再加一个跨域，就是后端面试的全部 Web 常识。',
  numbers: [
    { v: '304', l: '协商缓存命中' },
    { v: 'Cache-Control', l: '强缓存首选项' },
    { v: '13', l: '根域名服务器' },
    { v: '101', l: 'WebSocket 切换协议' },
  ],
  mechanism: [
    'HTTP 报文：请求行/头/体，响应行/头/体；方法 GET/POST/PUT/DELETE/PATCH；状态码 2xx/3xx/4xx/5xx。',
    '强缓存：<code>Cache-Control: max-age</code>（优先级高）或 Expires；命中则不发请求。',
    '协商缓存：<code>ETag/If-None-Match</code> 或 <code>Last-Modified/If-Modified-Since</code>；命中返回 304，不传 body。',
    'DNS：浏览器缓存 → 系统 hosts → 本地 DNS → 根 → 顶级域 → 权威；UDP 53 端口，递归 + 迭代。',
    'TCP vs UDP：TCP 可靠、有序、有拥塞控制；UDP 无连接、快，适合音视频/DNS/QUIC。',
    'WebSocket：HTTP 升级（101）后全双工；适合 IM、实时推送；心跳 + 重连要自己做。',
    '跨域：同源策略限制；CORS（服务端 Access-Control-Allow-Origin）、JSONP（历史方案）、反向代理。',
    'Cookie/Session/Token：Cookie 存客户端、Session 存服务端、Token 无状态；SameSite 防 CSRF，不写时现代浏览器默认按 Lax 处理（Chrome 80 起）。',
  ],
  qa: [
    {
      q: '强缓存和协商缓存的区别？',
      tag: '必答',
      a: '强缓存由 <code>Cache-Control/Expires</code> 控制，命中时不发请求，直接用本地副本；协商缓存在强缓存过期后带 <code>If-None-Match/If-Modified-Since</code> 问服务端，没变返回 304（不传 body），变了返回 200 新内容。',
      follow: [
        { q: 'ETag 和 Last-Modified 怎么选？', a: 'ETag 更精确（内容哈希），但计算有开销；静态资源常用「内容哈希文件名 + 长强缓存」。' },
        { q: '为什么静态资源常用 hash 文件名？', a: '内容变则文件名变，可以设一年强缓存，发布即失效。' },
      ],
    },
    {
      q: 'DNS 解析的完整过程？',
      tag: '高频',
      a: '浏览器缓存 → 操作系统 hosts/缓存 → 本地 DNS 服务器 → 根域名服务器（返回顶级域地址）→ 顶级域服务器（返回权威服务器）→ 权威服务器（返回 IP）。本地 DNS 用递归，根/顶级用迭代。',
      follow: [
        { q: '为什么用 UDP？', a: '查询小、要求快；丢包由应用层重试。大响应或 DNSSEC 会走 TCP。' },
        { q: 'DNS 劫持怎么防？', a: 'DoH/DoT 加密、DNSSEC 签名校验。' },
      ],
    },
    {
      q: 'WebSocket 和轮询怎么选？',
      tag: '高频',
      a: 'WebSocket 全双工、服务端可主动推，适合 IM、行情、协作；轮询实现简单但有延迟与无效请求，长轮询折中。WebSocket 要自己做心跳、断线重连、消息有序。',
      follow: [
        { q: 'WebSocket 怎么建立？', a: 'HTTP Upgrade 请求，服务端返回 101 后切换协议，之后是帧传输。' },
        { q: '网关/代理要注意什么？', a: '需要支持 Upgrade 与长连接超时；Nginx 要配 proxy_set_header Upgrade。' },
      ],
    },
  ],
  code: {
    label: '缓存头与跨域配置',
    src: `# 强缓存 + 协商缓存
Cache-Control: public, max-age=31536000, immutable   # 带 hash 的静态资源
ETag: "abc123"
If-None-Match: "abc123"        # 请求头
HTTP/1.1 304 Not Modified      # 命中协商缓存

# 接口禁用缓存
Cache-Control: no-store

# CORS
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Methods: GET,POST,PUT,DELETE
Access-Control-Allow-Headers: Content-Type,Authorization
Access-Control-Allow-Credentials: true

# Nginx 反代 WebSocket
proxy_http_version 1.1;
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection "upgrade";`,
  },
  traps: [
    '把 ETag 说成强缓存。',
    'DNS 只答「查域名」，讲不出递归/迭代与缓存层级。',
    '跨域只说 JSONP，不知道 CORS 预检。',
  ],
  links: [
    { t: 'MDN · HTTP Caching', y: '2025', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching' },
    { t: '小林coding · 图解网络', y: '2025', url: 'https://www.xiaolincoding.com/network/' },
  ],
  quiz: [
    {
      q: '协商缓存命中返回？',
      options: ['200', '301', '304', '404'],
      answer: 2,
      why: '304 Not Modified，不传响应体。',
    },
    {
      q: 'DNS 查询默认使用？',
      options: ['TCP', 'UDP', 'ICMP', 'HTTP'],
      answer: 1,
      why: 'UDP 53，快且查询小；大响应走 TCP。',
    },
    {
      q: 'WebSocket 握手返回的状态码是？',
      options: ['200', '101', '301', '426'],
      answer: 1,
      why: '101 Switching Protocols。',
    },
  ],
};

export const M3 = {
  id: 'ai-eng',
  track: 'L',
  num: 'L3',
  title: 'AI 工程',
  kicker: 'Prompt · MCP · 向量库 · LoRA',
  sub: '大模型应用岗：模型之外的 80%',
  scene: 'aieng',
  altScenes: [{ id: 'rageng', label: 'AI 工程链路' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'AI 工程题不考训练，考<em>怎么把模型接进系统</em>：Prompt 怎么约束、工具怎么调（Function Calling / MCP）、知识怎么检（向量库 + 多路召回）、模型怎么省（LoRA、缓存、路由）、效果怎么评。<br><span class="ai-crosslink">AI 专题的完整图解见 <a href="https://norwinyu.github.io/ai-relearn-3d/" target="_blank" rel="noopener">AI 复习站</a>。</span>',
  numbers: [
    { v: 'JSON Schema', l: 'Function Calling 的契约' },
    { v: 'MCP', l: '工具/数据的标准插头' },
    { v: 'HNSW', l: '向量索引' },
    { v: 'LoRA', l: '低秩微调' },
  ],
  mechanism: [
    'Prompt 工程：角色 + 任务 + 约束 + 示例（few-shot）+ 输出格式；结构化输出用 JSON Schema 约束。',
    'Function Calling：把工具描述成 JSON Schema，模型返回调用意图与参数，宿主执行后把结果写回。',
    'MCP：Model Context Protocol，把工具/资源/提示词标准化，模型客户端可以复用同一套服务端。',
    '向量数据库：HNSW/IVF 索引，存 embedding；选型看规模、过滤条件、延迟、运维成本（Milvus/Qdrant/pgvector）；HNSW 召回高延迟低但吃内存，IVF/PQ 省内存适合超大规模、代价是召回损失。',
    '检索增强：Query 改写（多 query、HyDE）、多路召回（向量 + BM25）、rerank、上下文压缩。',
    '微调：全参微调贵；LoRA 冻结原权重、只训练低秩矩阵，显存小、可多任务切换。',
    'AI 系统设计：网关（路由/限流/成本）、缓存（语义缓存）、评估（离线集 + 在线反馈）、可观测（trace/成本）。',
    '上下文管理：摘要、裁剪、外部记忆；长上下文不是免费午餐。',
  ],
  qa: [
    {
      q: 'MCP 解决什么问题？',
      tag: '必答',
      a: '模型要调外部工具/数据时，每个客户端都要为每个工具写一遍适配。MCP 把「工具/资源/提示词」抽象成标准协议，服务端实现一次，任何支持 MCP 的客户端都能用，类似 USB-C 的定位。',
      follow: [
        { q: 'MCP 和 Function Calling 的关系？', a: 'Function Calling 是模型能力（输出调用意图），MCP 是工具接入的协议标准；可以一起用。' },
        { q: 'MCP 的安全边界？', a: '工具由 MCP server 执行，宿主侧要做权限、参数校验、审计；不要给模型直接执行危险操作的能力。' },
      ],
    },
    {
      q: 'LoRA 的原理？',
      tag: '高频',
      a: '冻结预训练权重，在每层旁路加两个低秩矩阵 A、B（秩 r 远小于维度），只训练它们；推理时把 BA 加回原权重。显存和存储都小，可插拔切换任务。',
      follow: [
        { q: 'LoRA 和全参微调怎么选？', a: '数据少、多任务、算力有限用 LoRA；追求极致效果且数据充足才全参。' },
        { q: 'r 怎么选？', a: '常用 8-64；越大容量越强但越容易过拟合、显存越高。' },
      ],
    },
    {
      q: 'AI 应用怎么做系统设计？',
      tag: '高频',
      a: '接入层做鉴权/限流/成本控制；模型层做路由（大小模型）、缓存（语义缓存）、降级；能力层是 RAG + 工具 + Agent；再配评估（黄金集/在线反馈）与可观测（trace、token 成本、延迟）。',
      follow: [
        { q: '怎么控成本？', a: '缓存、模型路由、Prompt 压缩、流式输出、批量请求。' },
        { q: '怎么做灰度？', a: '按用户/流量切模型或 Prompt 版本，指标对比后放量。' },
      ],
    },
  ],
  code: {
    label: 'Function Calling 与 MCP 配置',
    src: `// 工具定义（JSON Schema）
{
  "name": "get_order",
  "description": "按订单号查询订单状态",
  "parameters": {
    "type": "object",
    "properties": { "orderId": { "type": "string" } },
    "required": ["orderId"]
  }
}

// 模型返回
{ "tool_calls": [{ "name": "get_order", "arguments": { "orderId": "10086" } }] }

// 宿主执行后写回
{ "role": "tool", "tool_call_id": "...", "content": "{\\"status\\":\\"PAID\\"}" }

// MCP server 暴露工具（示意）
{ "mcpServers": { "order": { "command": "node", "args": ["order-mcp.js"] } } }`,
  },
  traps: [
    '把 MCP 说成「另一种 Function Calling」，讲不清协议与能力的区别。',
    'LoRA 说成「量化」。',
    'AI 系统设计只讲模型，不讲成本、评估、可观测。',
  ],
  links: [
    { t: 'Model Context Protocol', y: '2025', url: 'https://modelcontextprotocol.io/' },
    { t: 'LoRA · 原始论文', y: '2021', url: 'https://arxiv.org/abs/2106.09685' },
  ],
  quiz: [
    {
      q: 'LoRA 训练的是？',
      options: ['全部权重', '低秩旁路矩阵', '词表', 'LayerNorm'],
      answer: 1,
      why: '冻结原权重，只训练 A/B 两个低秩矩阵。',
    },
    {
      q: 'MCP 的定位是？',
      options: ['模型训练框架', '工具/数据的标准协议', '向量数据库', '推理引擎'],
      answer: 1,
      why: '统一工具与上下文的接入方式。',
    },
    {
      q: '向量检索常用的索引是？',
      options: ['B+ 树', 'HNSW', 'LSM', '倒排'],
      answer: 1,
      why: 'HNSW 是近似最近邻的图索引，召回高、延迟低。',
    },
  ],
};

export const H5 = {
  id: 'algo-tpl',
  track: 'H',
  num: 'H5',
  title: '算法模板进阶',
  kicker: '单调栈 · Trie · 贪心 · 分治',
  sub: '这些模板，面试官默认你会',
  scene: 'algotpl',
  altScenes: [{ id: 'monostack', label: '单调栈' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '进阶模板的共同点是<em>用结构换时间</em>：单调栈把「下一个更大元素」压到 O(n)，Trie 把前缀查询变成 O(L)，树状数组把区间修改/查询压到 O(log n)。记住「什么时候用」，比背代码重要。',
  numbers: [
    { v: 'O(n)', l: '单调栈/队列' },
    { v: 'O(L)', l: 'Trie 查询' },
    { v: 'O(log n)', l: '树状数组' },
    { v: 'O(n log n)', l: '分治/归并' },
  ],
  mechanism: [
    '单调栈：求「下一个更大/更小元素」「柱状图最大矩形」；栈内保持单调，弹出时结算。',
    '单调队列：滑动窗口最大值；队头维护窗口内最大值，队尾入队前弹出更小的。',
    'Trie：前缀树，按字符分层；适合前缀匹配、自动补全、敏感词过滤（AC 自动机是进阶）。',
    '贪心：每步取局部最优；要能证明「贪心选择 + 最优子结构」，否则用 DP。',
    '分治：拆成子问题、分别求解、合并；归并排序、快速幂、大整数乘法。',
    '树状数组：单点更新 + 前缀和查询 O(log n)；线段树支持区间更新/查询，更通用但常数大。',
    '字符串哈希：O(1) 判子串相等；注意冲突（双哈希）与溢出。',
    '单调栈/队列的关键是「弹出时结算」：栈里存下标而不是值，方便算宽度；柱状图最大矩形、接雨水、窗口最大值是同一套模板。',
    '并查集用路径压缩 + 按秩合并后近似 O(1)；维护连通分量个数时在 union 成功时减一，别每次重新统计。',
    '树状数组 vs 线段树：单点改 + 前缀和用前者（代码短、常数小），区间改/区间查用后者；懒标记要写 pushDown 且注意合并顺序。',
  ],
  qa: [
    {
      q: '单调栈适合什么题？',
      tag: '必答',
      a: '需要找「每个元素左边/右边第一个比它大/小」的题：下一个更大元素、接雨水、柱状图最大矩形、每日温度。核心是维护一个单调栈，元素弹出时就是它遇到「更大/更小」的时刻。',
      follow: [
        { q: '为什么是 O(n)？', a: '每个元素最多入栈、出栈各一次。' },
        { q: '和单调队列的区别？', a: '栈解决「下一个更大」，队列解决「窗口内最值」，队列要配合滑动窗口淘汰队头。' },
      ],
    },
    {
      q: 'Trie 的适用场景？',
      tag: '高频',
      a: '前缀匹配（搜索联想）、单词查找、敏感词过滤、IP 路由。插入/查询 O(L)，L 为字符串长度；空间换时间，节点多时可用双数组 Trie 压缩。',
      follow: [
        { q: 'Trie 和哈希表怎么选？', a: '精确查找哈希更快；前缀/模糊匹配用 Trie。' },
      ],
    },
    {
      q: '贪心怎么证明？',
      tag: '高频',
      a: '两步：贪心选择性质（局部最优能推出全局最优）+ 最优子结构。常用交换论证：假设最优解不用贪心选择，交换后不更差。证不出来就老实 DP。',
      follow: [
        { q: '贪心和 DP 的区别？', a: '贪心每步只保留一个状态、不回退；DP 保留所有可能的最优子结构。' },
      ],
    },
  ],
  code: {
    label: '单调栈 + Trie + 树状数组',
    src: `// 下一个更大元素
int[] nextGreater(int[] a) {
    int n = a.length; int[] res = new int[n];
    Arrays.fill(res, -1);
    Deque<Integer> st = new ArrayDeque<>();   // 存下标
    for (int i = 0; i < n; i++) {
        while (!st.isEmpty() && a[st.peek()] < a[i]) res[st.pop()] = a[i];
        st.push(i);
    }
    return res;
}

// Trie
class Trie {
    Trie[] next = new Trie[26];
    boolean end;
    void insert(String w) {
        Trie t = this;
        for (char c : w.toCharArray()) {
            if (t.next[c - 'a'] == null) t.next[c - 'a'] = new Trie();
            t = t.next[c - 'a'];
        }
        t.end = true;
    }
}

// 树状数组：单点加 + 前缀和
void add(int i, int v) { for (; i <= n; i += i & -i) tree[i] += v; }
int sum(int i) { int s = 0; for (; i > 0; i -= i & -i) s += tree[i]; return s; }`,
  },
  traps: [
    '单调栈存值而不是下标，算不出距离。',
    'Trie 节点数组开太大，内存爆。',
    '贪心不做证明，样例过了就交。',
  ],
  links: [
    { t: 'LeetCode · 单调栈专题', y: '2025', url: 'https://leetcode.cn/tag/monotonic-stack/' },
    { t: 'Hello 算法 · 栈与队列', y: '2024', url: 'https://www.hello-algo.com/chapter_stack_and_queue/' },
  ],
  quiz: [
    {
      q: '「下一个更大元素」用？',
      options: ['单调栈', '单调队列', '并查集', '线段树'],
      answer: 0,
      why: '维护递减栈，遇到更大值弹出结算。',
    },
    {
      q: '前缀匹配最适合？',
      options: ['哈希表', 'Trie', '数组', '堆'],
      answer: 1,
      why: 'Trie 按字符分层，天然支持前缀。',
    },
    {
      q: '树状数组单点更新的复杂度？',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      answer: 1,
      why: '沿 lowbit 向上更新。',
    },
  ],
};

export const D11 = {
  id: 'mvc',
  track: 'D',
  num: 'D11',
  title: 'Spring MVC 与 Tomcat',
  kicker: 'DispatcherServlet · 九大组件 · NIO',
  sub: '一次 HTTP 请求，怎么变成你的 Controller 方法',
  scene: 'mvc',
  altScenes: [{ id: 'reqflow', label: '请求链路' }, { id: 'tomcat', label: 'Tomcat 组件' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'Spring MVC 的题只需要背一条链路：<em>Tomcat 收连接 → DispatcherServlet 分发 → HandlerMapping 找方法 → HandlerAdapter 执行 → 参数绑定/返回值处理</em>。Tomcat 的题则落在 Connector 的 NIO 与线程池。',
  numbers: [
    { v: '9', l: 'DispatcherServlet 组件（Spring 7 起 8 个）' },
    { v: '1', l: 'Servlet 实例（单例）' },
    { v: 'NIO', l: 'Tomcat 默认 Connector' },
    { v: '200', l: '默认最大线程数' },
  ],
  mechanism: [
    'Tomcat：Connector（监听端口、NIO 读写）+ Container（Engine/Host/Context/Wrapper）；一个请求对应一个 Processor。',
    '线程模型：Acceptor 接收连接 → Poller 监听读写 → Worker 线程池执行业务（默认 maxThreads=200）。',
    'Servlet 生命周期：init → service（doGet/doPost）→ destroy；默认单例，且默认第一次请求时才创建并 init（load-on-startup ≥ 0 则容器启动时初始化），成员变量不要存请求状态。',
    'DispatcherServlet 九大组件（Spring 6 及以前；7.0 移除 ThemeResolver 后剩八个）：MultipartResolver、LocaleResolver、ThemeResolver、HandlerMapping、HandlerAdapter、HandlerExceptionResolver、RequestToViewNameTranslator、ViewResolver、FlashMapManager。',
    '请求流程：doDispatch → getHandler（HandlerMapping）→ getHandlerAdapter → 拦截器 preHandle → 参数绑定 → 执行 Controller → 返回值处理 → 视图渲染/消息转换。',
    '参数绑定：@RequestParam/@PathVariable/@RequestBody/@ModelAttribute；类型转换用 Converter，校验用 Validator。',
    '拦截器 vs 过滤器：Filter 在 Servlet 容器层、能改 request/response；Interceptor 在 Spring MVC 层、能拿到 Handler 与 ModelAndView。',
  ],
  qa: [
    {
      q: '一次请求在 Spring MVC 里的完整流程？',
      tag: '必答',
      a: 'Tomcat → DispatcherServlet.doDispatch → HandlerMapping 找 HandlerExecutionChain → 拦截器 preHandle → HandlerAdapter 执行（ArgumentResolver 解析参数、反射调用方法）→ ReturnValueHandler/MessageConverter 写出 → postHandle/afterCompletion。',
      follow: [
        { q: 'HandlerMapping 和 HandlerAdapter 为什么分开？', a: '一个负责「找」，一个负责「调」，支持不同风格的 Handler（注解/函数式）。' },
        { q: '@ResponseBody 怎么变成 JSON？', a: 'RequestResponseBodyMethodProcessor 调用 HttpMessageConverter（Jackson）序列化。' },
      ],
    },
    {
      q: '拦截器和过滤器的区别？',
      tag: '高频',
      a: 'Filter 是 Servlet 规范、在 DispatcherServlet 之前，能包装 request/response；Interceptor 是 Spring MVC、能拿到 Handler、preHandle 返 false 可中断。顺序：Filter → preHandle → Controller → postHandle → afterCompletion → 回到 Filter；后两个按拦截器倒序执行，afterCompletion 只对 preHandle 已返回 true 的拦截器触发。',
      follow: [
        { q: '哪个能改响应体？', a: 'Filter 可以用 HttpServletResponseWrapper 包装响应再改写；Interceptor 虽然拿得到 HttpServletResponse，但不能替换它，且 @ResponseBody 的内容在 postHandle 之前已写出，改响应体要用 Filter 或 ResponseBodyAdvice。' },
      ],
    },
    {
      q: 'Tomcat 为什么用 NIO？',
      tag: '高频',
      a: 'BIO 一个连接一个线程，连接数一多线程就爆；NIO 用少量线程 + 多路复用处理大量连接，适合长连接与高并发。Tomcat 8 起默认 NIO（8.5 移除 BIO），另可选 NIO2；APR 连接器已在 10.1 移除。',
      follow: [
        { q: 'maxThreads 调大就行吗？', a: '不行，线程太多上下文切换和内存开销大；要结合业务类型与下游容量。' },
      ],
    },
  ],
  code: {
    label: 'DispatcherServlet 的核心链路（简化）',
    src: `protected void doDispatch(HttpServletRequest request, HttpServletResponse response) {
    HandlerExecutionChain chain = getHandler(request);        // HandlerMapping
    HandlerAdapter adapter = getHandlerAdapter(chain.getHandler());
    if (!chain.applyPreHandle(request, response)) return;     // 拦截器
    ModelAndView mv = adapter.handle(request, response, chain.getHandler());
    chain.applyPostHandle(request, response, mv);
    processDispatchResult(request, response, mv, null);       // 异常解析 + 视图渲染；@ResponseBody 已在 adapter.handle 里写出
    chain.triggerAfterCompletion(request, response, null);
}

// 常用注解
@RestController
@RequestMapping("/orders")
class OrderController {
    @GetMapping("/{id}")
    public Order get(@PathVariable Long id) { ... }

    @PostMapping
    public Order create(@RequestBody @Valid OrderReq req) { ... }
}`,
  },
  traps: [
    '把拦截器和过滤器混为一谈。',
    '说 Servlet 是每次请求 new 一个（默认单例）。',
    'Tomcat 线程模型只会说「线程池」，讲不出 Acceptor/Poller/Worker。',
  ],
  links: [
    { t: 'Spring Framework · DispatcherServlet', y: '6.x', url: 'https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet.html' },
    { t: 'Tomcat · Architecture', y: '10', url: 'https://tomcat.apache.org/tomcat-10.1-doc/architecture/overview.html' },
  ],
  quiz: [
    {
      q: 'DispatcherServlet 负责找 Controller 的组件是？',
      options: ['HandlerAdapter', 'HandlerMapping', 'ViewResolver', 'MultipartResolver'],
      answer: 1,
      why: 'HandlerMapping 根据 URL 找到 Handler 与拦截器链。',
    },
    {
      q: 'Servlet 默认是？',
      options: ['每次请求 new', '单例', '每线程一个', '每个连接一个'],
      answer: 1,
      why: '容器里通常只有一个实例，所以成员变量线程不安全。',
    },
    {
      q: 'Tomcat 默认的 Connector 是？',
      options: ['BIO', 'NIO', 'APR', 'AIO'],
      answer: 1,
      why: 'Tomcat 8 起默认 NIO。',
    },
  ],
};
