import { build, N, E } from '../core/diagram.js';

/* ---------------- E1 epoll ---------------- */
const net = {
  title: 'epoll：红黑树存 fd，就绪链表给结果',
  nodes: [
    N('wait', 'epoll_wait', -5.2, 1.3, '阻塞等待', { w: 2.0, h: 0.85 }),
    N('rb', '红黑树', -2.2, 2.3, '注册的 fd', { w: 1.8, h: 0.8 }),
    N('ready', '就绪链表', 1.0, 2.3, '内核回调插入', { w: 2.0, h: 0.8, fill: 'yellow' }),
    N('loop', '事件循环', 4.2, 1.3, '处理就绪事件', { w: 2.0, h: 0.85 }),
    N('fd1', 'fd 3', -2.9, 0.6, 'socket', { w: 1.2, h: 0.6, kind: 'box' }),
    N('fd2', 'fd 4', -1.5, 0.6, 'socket', { w: 1.2, h: 0.6, kind: 'box' }),
    N('fd3', 'fd 5', -0.1, 0.6, 'socket', { w: 1.2, h: 0.6, kind: 'box' }),
  ],
  edges: [
    E('fd1', 'rb'), E('fd2', 'rb'), E('fd3', 'rb'),
    E('rb', 'ready', { label: '就绪' }), E('ready', 'loop'), E('wait', 'loop', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '注册：epoll_ctl 插入红黑树', text: '每个 fd 只注册一次，内核用红黑树管理，增删都是 O(log n)。', focus: ['fd1', 'fd2', 'fd3', 'rb'] },
    { title: '等待：epoll_wait 不轮询', text: '没有就绪事件时线程挂起，不消耗 CPU——这是它和 select 最大的区别。', focus: ['wait'], states: { wait: { fill: 'blue', textColor: '#fff' } } },
    { title: '就绪：回调插入链表', text: '网卡中断 → 内核回调把 fd 放进就绪链表，epoll_wait 直接拿走，O(1)。', focus: ['ready'], states: { ready: { fill: 'green', textColor: '#fff' } } },
    { title: '返回：只给就绪的 fd', text: '不像 select 要遍历全部 fd 找哪个就绪，也没有 1024 上限。', focus: ['loop'] },
    { title: 'LT vs ET', text: 'LT 有数据就一直通知，编程简单；ET 只在变化时通知一次，必须非阻塞读到 EAGAIN。', focus: ['ready', 'loop'] },
  ],
};

/* ---------------- E2 Linux 排查 ---------------- */
const linux = {
  title: '四步收敛：全局 → 进程 → 线程 → 代码',
  nodes: [
    N('top', 'top', -5.0, 1.4, '找进程', { w: 1.7, h: 0.85 }),
    N('pid', 'top -Hp', -2.6, 1.4, '找线程', { w: 2.0, h: 0.85 }),
    N('hex', 'printf %x', -0.1, 1.4, '转 16 进制（≤JDK17）', { w: 2.2, h: 0.85 }),
    N('stack', 'jstack', 2.5, 1.4, '搜 nid=0x…', { w: 1.8, h: 0.85 }),
    N('code', '定位代码', 4.9, 1.4, '行号 / 栈帧', { w: 1.8, h: 0.85, fill: 'green' }),
    N('arthas', 'arthas', 2.5, -0.3, 'trace / watch / profiler', { w: 2.4, h: 0.8, fill: 'yellow' }),
    N('mem', 'jstat -gcutil', -2.6, -0.3, 'GC 视角', { w: 2.2, h: 0.8 }),
    N('dump', 'jmap + MAT', 0.0, -0.3, '内存视角', { w: 2.0, h: 0.8 }),
  ],
  edges: [
    E('top', 'pid'), E('pid', 'hex'), E('hex', 'stack'), E('stack', 'code'),
    E('mem', 'dump', { dashed: true, color: 'faint' }),
    E('stack', 'arthas', { dashed: true, color: 'blue' }),
  ],
  steps: [
    { title: '第一步：top 找进程', text: '看 load、CPU、内存，锁定是哪个进程在烧。', focus: ['top'] },
    { title: '第二步：top -Hp 找线程', text: '同一个进程里，哪个线程最忙；记下线程 ID。', focus: ['pid'], states: { pid: { fill: 'blue', textColor: '#fff' } } },
    { title: '第三步：转十六进制', text: 'JDK 17 及之前 jstack 的 nid 是十六进制，新版是十进制，直接用十进制搜。', focus: ['hex'] },
    { title: '第四步：jstack 定位栈', text: '搜 nid=0x… 看到具体方法；如果是 GC 线程，转去看 jstat。', focus: ['stack', 'code'], states: { code: { fill: 'green', textColor: '#fff' } } },
    { title: '加餐：arthas', text: 'trace 看耗时、watch 看入参出参、profiler 出火焰图，不用重启。', focus: ['arthas'], states: { arthas: { fill: 'yellow' } } },
  ],
};

/* ---------------- E3 秒杀 ---------------- */
const design = {
  title: '秒杀：四层漏斗 + 两道库存闸门',
  nodes: [
    N('fe', '前端', -5.4, 1.5, '置灰 / 验证码', { w: 1.7, h: 0.8 }),
    N('gw', '网关', -3.6, 1.5, '限流 / 黑名单', { w: 1.7, h: 0.8 }),
    N('redis', 'Redis 预扣', -1.4, 1.5, 'Lua 原子扣减', { w: 2.0, h: 0.85, fill: 'yellow' }),
    N('mq', 'MQ', 0.9, 1.5, '异步下单', { w: 1.3, h: 0.8 }),
    N('db', 'MySQL', 2.9, 1.5, '乐观锁 + 唯一索引', { w: 2.2, h: 0.85 }),
    N('back', '库存回补', 2.9, -0.2, '延迟队列 / 对账', { w: 2.2, h: 0.8, fill: 'red' }),
  ],
  edges: [
    E('fe', 'gw'), E('gw', 'redis'), E('redis', 'mq', { label: '扣成功' }),
    E('mq', 'db'), E('db', 'back', { dashed: true, color: 'red' }),
  ],
  steps: [
    { title: '前端先挡一层', text: '按钮置灰、验证码、答题，把机器流量挡在门外。', focus: ['fe'] },
    { title: '网关限流', text: '按 IP / 用户 / 接口限流，黑名单直接拒绝。', focus: ['gw'], states: { gw: { fill: 'blue', textColor: '#fff' } } },
    { title: 'Redis Lua 原子预扣', text: '判断库存、扣减、记录用户在一个 Lua 里完成，防超卖。', focus: ['redis'], states: { redis: { fill: 'yellow' } } },
    { title: 'MQ 削峰', text: '预扣成功才发消息，DB 按自己的节奏消费。', focus: ['mq'] },
    { title: 'DB 兜底 + 回补', text: '乐观锁 where stock > 0、唯一索引防重复；超时未支付用延迟队列回补。', focus: ['db', 'back'], states: { db: { fill: 'green', textColor: '#fff' } } },
  ],
};

/* ---------------- E4 策略 + 工厂 ---------------- */
const patterns = {
  title: '策略 + Map：新增渠道不改老代码',
  nodes: [
    N('iface', 'PayStrategy', 0, 2.6, 'pay(amount)', { w: 2.2, h: 0.8, fill: 'yellow' }),
    N('ali', 'AliPay', -3.6, 1.2, '$component("ALIPAY")', { w: 2.0, h: 0.8 }),
    N('wx', 'WechatPay', 0, 1.2, '$component("WECHAT")', { w: 2.1, h: 0.8 }),
    N('bank', 'BankPay', 3.6, 1.2, '$component("BANK")', { w: 2.0, h: 0.8 }),
    N('map', 'Map<String, PayStrategy>', 0, -0.2, 'Spring 自动注入', { w: 2.8, h: 0.8, fill: 'blue' }),
    N('add', '新增渠道', 3.6, -0.2, '只加一个 @Component', { w: 2.0, h: 0.8, fill: 'green' }),
  ],
  edges: [
    E('ali', 'iface', { dashed: true }), E('wx', 'iface', { dashed: true }), E('bank', 'iface', { dashed: true }),
    E('ali', 'map', { color: 'faint' }), E('wx', 'map', { color: 'faint' }), E('bank', 'map', { color: 'faint' }),
    E('add', 'map', { dashed: true, color: 'green' }),
  ],
  steps: [
    { title: '把变化点抽成接口', text: '支付渠道会变，抽成 PayStrategy；调用方只依赖接口。', focus: ['iface'], states: { iface: { fill: 'yellow' } } },
    { title: '每个渠道一个实现', text: 'AliPay / WechatPay / BankPay，各自实现 pay()。', focus: ['ali', 'wx', 'bank'] },
    { title: '注册到 Map', text: 'Spring 把同类型 Bean 注入成 Map，key 是 bean 名。', focus: ['map'], states: { map: { fill: 'blue', textColor: '#fff' } } },
    { title: '运行时按 key 路由', text: '<code>strategies.get(channel).pay()</code>，没有 if-else。', focus: ['map'] },
    { title: '新增渠道：开闭原则', text: '只加一个 @Component，PayService 一行不改。', focus: ['add'], states: { add: { fill: 'green', textColor: '#fff' } } },
  ],
};

/* ---------------- E5 安全与认证 ---------------- */
const security = {
  title: 'JWT 的一条链路：签发 → 携带 → 验签 → 授权',
  nodes: [
    N('login', '登录', -5.2, 1.3, '账号密码 / 验证码', { w: 1.9, h: 0.8 }),
    N('sign', '签发 JWT', -2.8, 1.3, 'Header.Payload.Signature', { w: 2.6, h: 0.8, fill: 'yellow' }),
    N('client', '客户端携带', 0.2, 1.3, 'Authorization: Bearer', { w: 2.4, h: 0.8 }),
    N('verify', '验签 + 黑名单', 3.0, 1.3, '固定算法 / jti', { w: 2.3, h: 0.8 }),
    N('authz', '越权校验', 5.6, 1.3, '资源归属进 SQL', { w: 2.0, h: 0.8, fill: 'green' }),
    N('leak', 'Payload 不是加密', 0.2, -0.2, '不能放敏感信息', { w: 2.4, h: 0.8, fill: 'red' }),
  ],
  edges: [
    E('login', 'sign'), E('sign', 'client'), E('client', 'verify'), E('verify', 'authz'),
    E('client', 'leak', { dashed: true, color: 'red' }),
  ],
  steps: [
    { title: '登录换令牌', text: '校验账号密码后签发 JWT；短 TTL + 刷新令牌。', focus: ['login', 'sign'] },
    { title: 'Payload 可被解码', text: 'JWT 只签名不加密，Payload 里不能放手机号、权限等敏感信息。', focus: ['leak'], states: { leak: { fill: 'red', textColor: '#fff' } } },
    { title: '每次请求携带', text: '放在 Authorization 头；跨域注意不要存 localStorage（XSS 可读）。', focus: ['client'] },
    { title: '验签 + 吊销', text: '固定算法防 alg=none；登出/改密用 Redis 黑名单（jti）让令牌提前失效。', focus: ['verify'], states: { verify: { fill: 'blue', textColor: '#fff' } } },
    { title: '认证之后还要授权', text: '越权是最高频漏洞：按 id 操作资源必须校验归属，不能只靠前端藏按钮。', focus: ['authz'], states: { authz: { fill: 'green', textColor: '#fff' } } },
  ],
};

/* ---------------- F1 操作系统 ---------------- */
const os = {
  title: 'OS 的四个抽象，对应 JVM 的四个问题',
  nodes: [
    N('proc', '进程 / 线程', -3.4, 1.8, '调度单位 · 地址空间', { w: 2.6, h: 0.85 }),
    N('vm', '虚拟内存', 1.4, 1.8, '页表 · 缺页 · TLB', { w: 2.6, h: 0.85 }),
    N('io', 'IO 模型', -3.4, 0.2, '阻塞 / 多路复用 / 异步', { w: 2.8, h: 0.85 }),
    N('lock', '死锁', 1.4, 0.2, '四条件 · 顺序加锁', { w: 2.6, h: 0.85 }),
    N('call', '系统调用', -1.0, -1.1, '用户态 ↔ 内核态', { w: 2.6, h: 0.8, fill: 'yellow' }),
  ],
  edges: [
    E('proc', 'vm', { label: '地址空间' }), E('io', 'lock', { dashed: true, color: 'faint' }),
    E('proc', 'call', { dashed: true, color: 'blue' }), E('io', 'call', { dashed: true, color: 'blue' }),
  ],
  steps: [
    { title: '进程与线程', text: '进程是资源分配单位，线程是调度单位；线程切换不换页表，所以更便宜。', focus: ['proc'] },
    { title: '虚拟内存', text: '每个进程独立地址空间，页表映射到物理页；TLB 缓存页表项，缺页才换入。', focus: ['vm'], states: { vm: { fill: 'blue', textColor: '#fff' } } },
    { title: 'IO 模型与死锁', text: 'epoll 用红黑树 + 就绪链表；死锁四条件破坏其一即可。', focus: ['io', 'lock'] },
    { title: '系统调用是分界线', text: '用户态到内核态要保存上下文、切换栈；高频小 IO 会被系统调用拖死。', focus: ['call'], states: { call: { fill: 'yellow' } } },
    { title: '调度与切换', text: '调度器按虚拟时间公平分 CPU：6.6 之前是 CFS，6.6 起换成 EEVDF；线程数远超核数时，上下文切换会明显吃掉吞吐。', focus: ['proc', 'call'] },
    { title: '页缓存与零拷贝', text: '读写文件先走页缓存；sendfile/mmap 减少拷贝，Kafka/静态服务器都靠它。', focus: ['io'] },
  ],
};

/* ---------------- F2 跳表 ---------------- */
const skip = {
  title: '跳表：用多层索引把链表查找降到 O(log n)',
  nodes: [
    N('w1', '1', -3.6, 2.9, '', { w: 0.55, h: 0.5 }),
    N('w5', '5', 1.2, 2.9, '', { w: 0.55, h: 0.5 }),
    N('u1', '1', -3.6, 1.8, '', { w: 0.55, h: 0.5 }),
    N('u3', '3', -1.2, 1.8, '', { w: 0.55, h: 0.5 }),
    N('u5', '5', 1.2, 1.8, '', { w: 0.55, h: 0.5 }),
    N('u7', '7', 3.6, 1.8, '', { w: 0.55, h: 0.5 }),
    N('v1', '1', -3.6, 0.7, '', { w: 0.55, h: 0.5 }),
    N('v2', '2', -2.4, 0.7, '', { w: 0.55, h: 0.5 }),
    N('v3', '3', -1.2, 0.7, '', { w: 0.55, h: 0.5 }),
    N('v4', '4', 0.0, 0.7, '', { w: 0.55, h: 0.5 }),
    N('v5', '5', 1.2, 0.7, '', { w: 0.55, h: 0.5 }),
    N('v6', '6', 2.4, 0.7, '', { w: 0.55, h: 0.5 }),
    N('v7', '7', 3.6, 0.7, '', { w: 0.55, h: 0.5 }),
  ],
  edges: [
    E('w1', 'w5'), E('u1', 'u3'), E('u3', 'u5'), E('u5', 'u7'),
    E('v1', 'v2'), E('v2', 'v3'), E('v3', 'v4'), E('v4', 'v5'), E('v5', 'v6'), E('v6', 'v7'),
    E('w1', 'u1', { dashed: true, color: 'faint' }), E('w5', 'u5', { dashed: true, color: 'faint' }),
    E('u1', 'v1', { dashed: true, color: 'faint' }), E('u3', 'v3', { dashed: true, color: 'faint' }),
    E('u5', 'v5', { dashed: true, color: 'faint' }), E('u7', 'v7', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: '三层索引', text: '最底层是完整有序链表，上面每层是下层的「稀疏索引」，平均每节点约 2 个指针。', focus: ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7'] },
    { title: '从最高层开始', text: '查找 6：L2 上 1 → 5，5 的下一个是空，停。', focus: ['w1', 'w5'], states: { w5: { fill: 'blue', textColor: '#fff' } } },
    { title: '下降一层继续', text: '从 5 降到 L1，5 的下一个是 7 > 6，停。', focus: ['u5'], states: { u5: { fill: 'blue', textColor: '#fff' } } },
    { title: '落到 L0 找到 6', text: '从 5 降到最底层，沿链表走一步就是 6。', focus: ['v5', 'v6'], states: { v6: { fill: 'green', textColor: '#fff' } } },
    { title: '为什么 Redis 用它', text: '实现比红黑树简单、范围查询天然有序、并发下只需局部调整。', focus: ['v4', 'v5', 'v6'] },
  ],
};

export const SCENES = {
  net: (c) => build(c, net),
  linux: (c) => build(c, linux),
  design: (c) => build(c, design),
  patterns: (c) => build(c, patterns),
  security: (c) => build(c, security),
  os: (c) => build(c, os),
  ds: (c) => build(c, skip),
};
