import { build, N, E } from '../core/diagram.js';

/* H6 手写组件 */
const handwrite = {
  title: '四个手写题，四套数据结构',
  nodes: [
    N('lru', 'LRU', -4.8, 1.9, '哈希 + 双向链表', { w: 2.4, h: 0.9, fill: 'yellow' }),
    N('pool', '线程池', -1.8, 1.9, '队列 + ctl + 拒绝', { w: 2.4, h: 0.9 }),
    N('rate', '限流器', 1.2, 1.9, '令牌桶 / 漏桶', { w: 2.2, h: 0.9 }),
    N('hash', '一致性哈希', 4.4, 1.9, '环 + 虚拟节点', { w: 2.4, h: 0.9 }),
    N('bloom', '布隆过滤器', -1.8, 0.3, '位数组 + k 哈希', { w: 2.4, h: 0.8 }),
    N('skip', '跳表', 1.2, 0.3, '多层链表 + 随机层高', { w: 2.4, h: 0.8 }),
    N('queue', '阻塞队列', 4.4, 0.3, '锁 + 两个条件变量', { w: 2.6, h: 0.8 }),
  ],
  edges: [
    E('lru', 'bloom', { dashed: true, color: 'faint' }),
    E('pool', 'bloom', { dashed: true, color: 'faint' }),
    E('rate', 'skip', { dashed: true, color: 'faint' }),
    E('hash', 'queue', { dashed: true, color: 'faint' }),
  ],
  steps: [
    { title: 'LRU：哈希 + 双向链表', text: 'get 命中移到头部，put 超容量删尾部；两个结构配合才能 O(1)。', focus: ['lru'], states: { lru: { fill: 'yellow' } } },
    { title: '线程池：队列 + 状态机', text: '先讲 core→队列→max→拒绝，再讲 ctl 与 Worker 的创建回收。', focus: ['pool'] },
    { title: '限流器：令牌桶', text: '按时间差补令牌，取不到就拒绝；懒计算避免定时器。', focus: ['rate'] },
    { title: '一致性哈希：环 + 虚拟节点', text: 'TreeMap.ceilingEntry 找顺时针节点；虚拟节点解决倾斜。', focus: ['hash'] },
    { title: '布隆 / 跳表 / 阻塞队列', text: '布隆判存在、跳表做有序索引、阻塞队列用锁 + 条件变量。', focus: ['bloom', 'skip', 'queue'] },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '缓存类', ids: ['lru'] },
    { color: '#2f5b8f', dot: true, label: '并发类', ids: ['pool', 'queue'] },
    { color: '#3d7a52', dot: true, label: '路由 / 索引', ids: ['hash', 'skip', 'bloom'] },
  ],
};

/* D12 Spring 源码 */
const springsrc = {
  title: 'refresh() 里，循环依赖与 AOP 各在哪一步',
  nodes: [
    N('cfg', '配置解析', -5.4, 1.4, 'ConfigurationClassPostProcessor', { w: 2.8, h: 0.85 }),
    N('bpp', '注册 BPP', -2.4, 1.4, 'registerBeanPostProcessors', { w: 2.6, h: 0.85 }),
    N('init', '实例化单例', 0.4, 1.4, 'finishBeanFactoryInitialization', { w: 3.0, h: 0.85, fill: 'yellow' }),
    N('cycle', '三级缓存', 2.6, 2.4, 'getSingleton / addSingletonFactory', { w: 3.0, h: 0.8 }),
    N('aop', 'AOP 代理', 2.6, 0.3, 'postProcessAfterInitialization', { w: 3.0, h: 0.8 }),
    N('boot', '启动容器', 5.2, 1.4, 'onRefresh / finishRefresh', { w: 2.6, h: 0.85, fill: 'green' }),
  ],
  edges: [
    E('cfg', 'bpp'), E('bpp', 'init'), E('init', 'cycle'), E('init', 'aop'), E('init', 'boot'),
  ],
  steps: [
    { title: '解析配置，注册 BeanDefinition', text: 'ConfigurationClassPostProcessor 处理 @Configuration/@Bean/@Import。', focus: ['cfg'], states: { cfg: { fill: 'yellow' } } },
    { title: '注册 BeanPostProcessor', text: '后置处理器先就位，后面实例化才能用上。', focus: ['bpp'] },
    { title: '实例化所有单例', text: 'finishBeanFactoryInitialization 里创建非懒加载单例。', focus: ['init'] },
    { title: '循环依赖：三级缓存', text: '实例化后放 ObjectFactory 到三级；被依赖时 getEarlyBeanReference 提前暴露。', focus: ['cycle'], states: { cycle: { fill: 'blue', textColor: '#fff' } } },
    { title: 'AOP 代理：初始化后', text: 'AbstractAutoProxyCreator 在 postProcessAfterInitialization 决定是否代理。', focus: ['aop'] },
    { title: '启动内嵌容器', text: 'onRefresh 创建 Tomcat/Netty，finishRefresh 发布事件。', focus: ['boot'], states: { boot: { fill: 'green', textColor: '#fff' } } },
  ],
  legend: [
    { color: '#f0cf68', dot: true, label: '定义阶段', ids: ['cfg', 'bpp'] },
    { color: '#2f5b8f', dot: true, label: '实例化阶段', ids: ['init', 'cycle', 'aop'] },
    { color: '#3d7a52', dot: true, label: '启动阶段', ids: ['boot'] },
  ],
};

export const SCENES = {
  handwrite: (c) => build(c, handwrite),
  springsrc: (c) => build(c, springsrc),
};
