/**
 * 章节地图：入口 + 7 条轨道 / 37 章。
 */
import { overview } from './entry.js';
import { A0 } from './track-a0.js';
import { A1, A2, A3 } from './track-a.js';
import { A4, A5, B4 } from './track-a3.js';
import { B1, B2, B3 } from './track-b.js';
import { C1, C2, C3 } from './track-c.js';
import { C4, C5 } from './track-c2.js';
import { C6, E9, M3, H5, D11 } from './track-n1.js';
import { D1, D2, D3 } from './track-d.js';
import { D4, D5 } from './track-d2.js';
import { D7, D8, D9, D10 } from './track-d4.js';
import { H6, D12 } from './track-n2.js';
import { E10, I3, E11 } from './track-n3.js';
import { D13, D14, I4 } from './track-n4.js';
import { G2, G3 } from './track-g2.js';
import { E1, E3 } from './track-e.js';
import { E2, E4 } from './track-e2.js';
import { D6, E5, F1, F2 } from './track-extra.js';
import { E6, E7, E8, F3, G1 } from './track-extra2.js';
import { H1, H2, H3, H4 } from './track-h.js';
import { I1, J1, J2 } from './track-i.js';
import { K1, K2, L1, L2, M1, M2 } from './track-klm.js';

export const TRACKS = [
  { id: '0', name: '入口', hint: '先看全貌' },
  { id: 'A', name: '轨道 A · 语言与运行时', hint: '基础 / 集合 / JVM' },
  { id: 'B', name: '轨道 B · 并发', hint: 'JMM / 锁 / JUC' },
  { id: 'C', name: '轨道 C · 数据', hint: 'MySQL / Redis / 缓存' },
  { id: 'D', name: '轨道 D · 框架与分布式', hint: 'Spring / MQ / 微服务' },
  { id: 'E', name: '轨道 E · 网络 · 工程 · 场景', hint: 'TCP / 排查 / 设计题' },
  { id: 'F', name: '轨道 F · 计算机基础', hint: 'OS / 数据结构 / 算法' },
  { id: 'G', name: '轨道 G · 大数据', hint: 'HDFS / Spark / Flink' },
  { id: 'H', name: '轨道 H · 算法进阶', hint: '数组 / 树图 / DP / 海量' },
  { id: 'I', name: '轨道 I · 系统设计', hint: '方法论 / 案例' },
  { id: 'J', name: '轨道 J · 跨语言', hint: 'Go / C++ / Python' },
  { id: 'K', name: '轨道 K · 工程与行为', hint: '测试 / STAR' },
  { id: 'L', name: '轨道 L · AI 应用', hint: 'LLM / RAG / Agent' },
];

export const CHAPTERS = [
  overview,
  A0, A1, A2, A3, A4, A5,
  B1, B2, B3, B4,
  C1, C2, C3, C4, C5, C6,
  D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14,
  E1, E2, E3, E4, E5, E6, E7, E8, E9, E10, E11,
  F1, F2, F3, I1,
  G1, G2, G3,
  H1, H2, H3, H4, H5, H6,
  I3, I4,
  J1, J2,
  K1, K2,
  L1, L2,
  M1, M2, M3,
];

export const chapterById = (id) => CHAPTERS.find((c) => c.id === id);
export const chapterIndex = (id) => CHAPTERS.findIndex((c) => c.id === id);
