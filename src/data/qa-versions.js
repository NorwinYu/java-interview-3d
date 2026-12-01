/** 版本现状卡（核对于 2026-11-10） */
export const QA_VERSIONS = {
  'java-new': [
    {
      q: 'Java 版本现状（2026-11）是什么？',
      tag: '高频',
      a: '当前 LTS 是 Java 25（2025-09），上一代 LTS 是 21；Java 26（2026-03）、27（2026-09）都是非 LTS，当前最新版本是 27。面试常问：虚拟线程（21 正式）、record patterns、switch 模式匹配、分代 ZGC、以及 25 的语言/API 增量。回答时先说「LTS 25 / 上一代 21」，再说特性和迁移成本。',
      follow: [
        { q: '为什么面试还常问 Java 21？', a: '大量公司在 21 上，虚拟线程、record patterns 与 switch 模式匹配是 21 转正的特性（record 本身 16 就转正了）；25 是升级目标。' },
        { q: 'LTS 节奏是什么？', a: '每两年一个 LTS（21→25→29），中间是非 LTS 的半年版本。' },
      ],
    },
  ],
  boot: [
    {
      q: 'Spring Boot 4 与 Spring AI 2 的现状？',
      tag: '高频',
      a: 'Spring Boot 4.1 已 GA（Spring Framework 7 基线，Java 17+）；Spring AI 2.0 已 GA（2026-06），2.1 在 RC。Java 侧做 Agent 的常见组合是 Boot 4 + Spring AI 2 / LangChain4j 1.x。回答时给版本区间，不要背具体小版本号。',
      follow: [
        { q: 'Boot 3 还能用吗？', a: '能，3.5 仍在支持期；新项目优先 4，老系统看升级成本。' },
        { q: 'Spring AI 和 LangChain4j 怎么选？', a: 'Spring 体系优先 Spring AI；要更全的 RAG/Agent 抽象看 LangChain4j。' },
      ],
    },
  ],
  'ai-eng': [
    {
      q: 'AI 生态版本现状（2026-11）怎么答？',
      tag: '高频',
      a: 'MCP 规范最新为 2026-07-28；推理侧 vLLM 0.32（仍 0.x 快速迭代）、SGLang、TensorRT-LLM 并行；Java 侧 LangChain4j 1.23、Spring AI 2.x。面试不要背死小版本，讲「主线 + 如何验证」：看官方 release notes 与兼容矩阵。',
      follow: [
        { q: '版本更新这么快，怎么保证不落伍？', a: '跟主线的 breaking change（协议版本、API 大版本），小版本看 release notes。' },
        { q: 'MCP 版本差异影响什么？', a: '鉴权、传输、工具发现的能力；客户端/服务端要按规范版本协商。' },
      ],
    },
  ],
};
