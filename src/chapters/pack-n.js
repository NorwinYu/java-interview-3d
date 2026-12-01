import { build, N, E } from '../core/diagram.js';

/* C6 InnoDB 内核 */
const innodb = {
  title: '一条 update：内存、三份日志、两次提交',
  legend: [
    { color: '#f0cf68', dot: true, label: '内存（Buffer Pool）', ids: ['bp', 'page'] },
    { color: '#2f5b8f', dot: true, label: '日志', ids: ['redo', 'undo', 'binlog'] },
    { color: '#3d7a52', dot: true, label: '磁盘', ids: ['disk'] },
  ],
  nodes: [
    N('sql', 'UPDATE', -5.4, 1.4, 'SQL 线程', { w: 1.6, h: 0.8 }),
    N('bp', 'Buffer Pool', -3.0, 1.4, '数据页 / 索引页', { w: 2.4, h: 0.9, fill: 'yellow' }),
    N('page', '脏页', -0.4, 2.3, '等待刷盘', { w: 1.6, h: 0.75, kind: 'box' }),
    N('redo', 'redo log', -0.4, 1.3, '物理 · 循环写 · prepare', { w: 2.4, h: 0.8, fill: 'blue' }),
    N('undo', 'undo log', -0.4, 0.3, '旧值 · 回滚 + MVCC', { w: 2.2, h: 0.8 }),
    N('binlog', 'binlog', 2.6, 1.3, '逻辑 · 追加写 · 复制', { w: 2.2, h: 0.8, fill: 'green' }),
    N('disk', '数据文件', 3.0, 0.2, '随机写', { w: 2.0, h: 0.8 }),
  ],
  edges: [
    E('sql', 'bp', { label: '定位页' }), E('bp', 'page', { label: '修改' }),
    E('bp', 'undo', { label: '写旧值' }), E('bp', 'redo', { label: 'WAL' }),
    E('redo', 'binlog', { label: '两阶段提交' }), E('page', 'disk', { dashed: true, label: '刷脏' }),
  ],
  steps: [
    { title: '先读页进 Buffer Pool', text: '命中就直接用；没命中从磁盘读 16KB 页，按分代 LRU 管理。', focus: ['sql', 'bp'], states: { bp: { fill: 'yellow' } } },
    { title: '写 undo，改内存页', text: '旧值进 undo（回滚 + MVCC），Buffer Pool 里的页变成脏页。', focus: ['undo', 'page'] },
    { title: '写 redo（prepare）', text: 'WAL：先顺序写 redo，事务提交才算数；崩溃时用它重放。', focus: ['redo'], states: { redo: { fill: 'blue', textColor: '#fff' } } },
    { title: '写 binlog，再 commit', text: 'binlog 给复制和备份；两阶段提交保证两份日志一致。', focus: ['binlog'], states: { binlog: { fill: 'green', textColor: '#fff' } } },
    { title: '后台刷脏', text: 'checkpoint 推进、脏页比例过高时刷盘；刷太快/太慢都会抖。', focus: ['disk', 'page'] },
  ],
};

/* E9 Web 基础 */
const web = {
  title: '从输入 URL 到拿到页面',
  legend: [
    { color: '#f0cf68', dot: true, label: '解析', ids: ['browser', 'dns'] },
    { color: '#2f5b8f', dot: true, label: '传输', ids: ['tcp', 'server'] },
    { color: '#3d7a52', dot: true, label: '缓存 / 长连接', ids: ['cache', 'ws'] },
  ],
  nodes: [
    N('browser', '浏览器', -5.4, 1.4, '输入 URL', { w: 1.6, h: 0.8 }),
    N('dns', 'DNS', -3.2, 2.3, '域名 → IP', { w: 1.6, h: 0.8, fill: 'yellow' }),
    N('tcp', 'TCP / TLS', -3.2, 0.5, '三次握手 / 证书', { w: 1.9, h: 0.8 }),
    N('cache', 'HTTP 缓存', -0.6, 1.4, '强缓存 / 协商缓存', { w: 2.4, h: 0.85 }),
    N('server', '服务端', 2.0, 1.4, 'Nginx / Tomcat', { w: 1.9, h: 0.8 }),
    N('ws', 'WebSocket', 4.4, 1.4, '101 升级 · 全双工', { w: 2.1, h: 0.85, fill: 'green' }),
  ],
  edges: [
    E('browser', 'dns', { label: '解析' }), E('dns', 'tcp', { label: '拿到 IP' }),
    E('tcp', 'cache', { label: '请求' }), E('cache', 'server', { label: '未命中' }),
    E('server', 'ws', { dashed: true, label: 'Upgrade' }),
  ],
  steps: [
    { title: 'DNS：域名换 IP', text: '浏览器 → hosts → 本地 DNS → 根/顶级/权威，递归 + 迭代；TTL 决定切换生效时间。', focus: ['browser', 'dns'], states: { dns: { fill: 'yellow' } } },
    { title: 'TCP + TLS', text: '三次握手建连接；HTTPS 再走 TLS 握手校验证书、协商会话密钥（1.3 只需 1-RTT）。', focus: ['tcp'] },
    { title: '缓存先挡一道', text: '强缓存命中不发请求；过期后带 ETag 协商，304 直接用本地副本。', focus: ['cache'], states: { cache: { fill: 'blue', textColor: '#fff' } } },
    { title: '长连接走 WebSocket', text: 'HTTP 101 升级后全双工；心跳、重连、消息有序要自己做。', focus: ['ws'], states: { ws: { fill: 'green', textColor: '#fff' } } },
    { title: 'HTTP/2 与 HTTP/3', text: '2 多路复用解决应用层队头阻塞，3 走 QUIC 解决 TCP 层；弱网与移动切换收益明显。', focus: ['tcp'] },
    { title: 'CDN 与就近接入', text: '静态资源走边缘节点，按缓存头回源；动态请求用专线/Anycast 加速。', focus: ['cache', 'dns'] },
  ],
};

/* M3 AI 工程 */
const aieng = {
  title: '模型之外：Prompt、工具、检索、评估',
  nodes: [
    N('prompt', 'Prompt', -5.4, 1.4, '角色 / 约束 / few-shot', { w: 2.4, h: 0.85 }),
    N('tools', 'Function Calling / MCP', -2.6, 1.4, '工具与数据的标准插头', { w: 2.8, h: 0.85, fill: 'yellow' }),
    N('rag', '检索增强', 0.2, 2.3, 'Query 改写 + 多路召回', { w: 2.4, h: 0.85 }),
    N('llm', '模型', 0.2, 0.5, '路由 / LoRA / 缓存', { w: 2.0, h: 0.85 }),
    N('eval', '评估', 2.8, 1.4, '黄金集 / 在线反馈', { w: 2.0, h: 0.85 }),
    N('cost', '成本与可观测', 5.2, 1.4, 'token / 延迟 / trace', { w: 2.2, h: 0.85, fill: 'green' }),
  ],
  edges: [
    E('prompt', 'tools'), E('tools', 'rag'), E('tools', 'llm'),
    E('rag', 'eval', { dashed: true }), E('llm', 'eval', { dashed: true }), E('eval', 'cost', { label: '迭代' }),
  ],
  steps: [
    { title: 'Prompt 先把边界说清', text: '角色 + 任务 + 约束 + 示例 + 输出格式；结构化用 JSON Schema。', focus: ['prompt'] },
    { title: '工具：FC 与 MCP', text: 'Function Calling 让模型输出调用意图；MCP 把工具/资源标准化，一次实现多处复用。', focus: ['tools'], states: { tools: { fill: 'yellow' } } },
    { title: '知识：改写 + 多路召回', text: 'Query 改写、向量 + BM25、rerank；检索不到就说不知道。', focus: ['rag'] },
    { title: '模型：路由 / LoRA / 缓存', text: '大小模型路由、语义缓存、LoRA 低成本微调。', focus: ['llm'] },
    { title: '评估与成本闭环', text: '离线黄金集 + 在线采纳率；监控 token、延迟、失败率。', focus: ['eval', 'cost'], states: { cost: { fill: 'green', textColor: '#fff' } } },
  ],
};

/* H5 算法模板 */
const algotpl = {
  title: '四个模板，覆盖一大半进阶题',
  nodes: [
    N('mono', '单调栈 / 队列', -4.4, 1.9, '下一个更大 / 窗口最值', { w: 2.8, h: 0.85, fill: 'yellow' }),
    N('trie', 'Trie', -1.4, 1.9, '前缀匹配 / 敏感词', { w: 2.2, h: 0.85 }),
    N('greedy', '贪心', 1.4, 1.9, '局部最优 + 证明', { w: 2.0, h: 0.85 }),
    N('bit', '树状数组 / 线段树', 4.2, 1.9, '区间更新 / 查询', { w: 2.8, h: 0.85 }),
    N('when', '什么时候用？', 0.0, 0.3, '看「下一个/前缀/区间/最值」', { w: 3.6, h: 0.8, fill: 'green' }),
  ],
  edges: [
    E('mono', 'when', { dashed: true, color: 'faint' }),
    E('trie', 'when', { dashed: true, color: 'faint' }),
    E('greedy', 'when', { dashed: true, color: 'faint' }),
    E('bit', 'when', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '找「下一个更大/更小」→ 单调栈', text: '元素弹出时就是遇到更大值的时刻；每个元素进出各一次，O(n)。', focus: ['mono'], states: { mono: { fill: 'yellow' } } },
    { title: '前缀/词典 → Trie', text: '按字符分层，查询 O(L)；精确查找用哈希更快。', focus: ['trie'] },
    { title: '局部最优可证 → 贪心', text: '交换论证证不出来就用 DP。', focus: ['greedy'] },
    { title: '区间操作 → 树状数组/线段树', text: '单点更新+前缀和用树状数组；区间更新/查询用线段树。', focus: ['bit'] },
    { title: '先判断题型，再选模板', text: '看关键词：下一个、前缀、区间、最值。', focus: ['when'], states: { when: { fill: 'green', textColor: '#fff' } } },
  ],
};

/* D11 Spring MVC */
const mvc = {
  title: '一次 HTTP 请求，怎么落到你的方法上',
  legend: [
    { color: '#2f5b8f', dot: true, label: '容器', ids: ['tomcat'] },
    { color: '#f0cf68', dot: true, label: '分发', ids: ['ds', 'hm', 'ha'] },
    { color: '#3d7a52', dot: true, label: '业务 / 响应', ids: ['ctrl', 'conv'] },
  ],
  nodes: [
    N('tomcat', 'Tomcat', -5.4, 1.4, 'Connector + Container', { w: 2.2, h: 0.85 }),
    N('ds', 'DispatcherServlet', -2.8, 1.4, '前端控制器', { w: 2.4, h: 0.85, fill: 'yellow' }),
    N('hm', 'HandlerMapping', -0.2, 2.3, '找 Handler + 拦截器', { w: 2.2, h: 0.8 }),
    N('ha', 'HandlerAdapter', -0.2, 0.5, '适配执行', { w: 2.0, h: 0.8 }),
    N('ctrl', 'Controller', 2.2, 1.4, '参数绑定 / 校验', { w: 2.0, h: 0.85 }),
    N('conv', '返回值处理', 4.6, 1.4, '@ResponseBody → JSON', { w: 2.2, h: 0.85, fill: 'green' }),
  ],
  edges: [
    E('tomcat', 'ds'), E('ds', 'hm', { label: 'getHandler' }), E('ds', 'ha', { label: 'getAdapter' }),
    E('ha', 'ctrl'), E('ctrl', 'conv', { label: 'return' }),
  ],
  steps: [
    { title: 'Tomcat 收连接', text: 'Acceptor 接连接、Poller 监听读写、Worker 线程池执行；默认 NIO。', focus: ['tomcat'] },
    { title: 'DispatcherServlet 分发', text: 'doDispatch 是总入口；HandlerMapping 找 Handler 与拦截器链。', focus: ['ds'], states: { ds: { fill: 'yellow' } } },
    { title: 'HandlerAdapter 执行', text: '参数绑定、校验、调用 Controller 方法。', focus: ['ha', 'ctrl'] },
    { title: '返回值与消息转换', text: '@ResponseBody 走 HttpMessageConverter（Jackson）序列化；视图走 ViewResolver。', focus: ['conv'], states: { conv: { fill: 'green', textColor: '#fff' } } },
    { title: '拦截器 vs 过滤器', text: 'Filter 在 Servlet 层，Interceptor 在 MVC 层；顺序 Filter → preHandle → Controller。', focus: ['ds', 'tomcat'] },
  ],
};

export const SCENES = {
  innodb: (c) => build(c, innodb),
  web: (c) => build(c, web),
  aieng: (c) => build(c, aieng),
  algotpl: (c) => build(c, algotpl),
  mvc: (c) => build(c, mvc),
};
