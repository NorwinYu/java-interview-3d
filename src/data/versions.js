/** 版本登记表：只登记「主线版本」，每季度核对一次 */
export const VERSIONS = [
  { name: 'Java LTS', value: '25（上一代 21；26 非 LTS）', verifiedAt: '2026-11-10', source: 'https://www.azul.com/glossary/java-versions/' },
  { name: 'Spring Boot', value: '4.1 GA', verifiedAt: '2026-11-10', source: 'https://github.com/spring-projects/spring-boot/releases/tag/v4.1.0' },
  { name: 'Spring AI', value: '2.0 GA / 2.1 RC', verifiedAt: '2026-11-10', source: 'https://spring.io/blog/2026/11/09/spring-ai-2-1-0-RC2-available-now' },
  { name: 'LangChain4j', value: '1.23', verifiedAt: '2026-11-10', source: 'https://newreleases.io/project/github/langchain4j/langchain4j/release/1.23.0' },
  { name: 'MCP 规范', value: '2026-07-28', verifiedAt: '2026-11-10', source: 'https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning' },
  { name: 'vLLM', value: '0.32', verifiedAt: '2026-11-10', source: 'https://newreleases.io/project/pypi/vllm/release/0.32.0' },
];
