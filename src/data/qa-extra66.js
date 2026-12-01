export const QA_EXTRA66 = {
  'cache': [
    { q: '常见缓存读写策略有哪些？怎么选？', tag: '高频', a: 'Cache-Aside（旁路，最常用）、Read-Through（缓存层代查）、Write-Through（同步写缓存+库）、Write-Behind（异步刷库，吞吐高但有丢数据风险）；按一致性与写入量选。', follow: [{ q: '为什么 Cache-Aside 要删缓存不更新？', a: '并发下更新缓存易产生脏数据，删除更安全。' }, { q: 'Write-Behind 风险？', a: '缓存宕机未刷盘会丢数据，需持久化与补偿。' }, { q: 'Read-Through 好处？', a: '业务代码不感知回源逻辑，统一在缓存层。' }] },
  ],
};
