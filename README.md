# 八股图谱 · Java 后端 3D 复习站

把 Java 后端面试的知识点画成**可交互的 3D 场景**，配 30 秒问答卡、三层追问和专项路线。不是题库搬运，而是把「一个知识点为什么成立、代价是什么、线上怎么坏」讲清楚。

[在线访问](https://norwinyu.github.io/java-interview-3d/) · [AI 复习站](https://norwinyu.github.io/ai-relearn-3d/) · [来源与许可](https://norwinyu.github.io/java-interview-3d/notice.html)

![预览](preview.jpg)

## 内容规模

- **66 章**、**12 条轨道**、**1484 个知识点**、**1113 张问答卡**（每张 3 层追问）
- **191 张图解**：每章一个主场景，部分章节可切换专题图
- **9 套专项路线**：锁机制、GC、并发基础、MySQL、Redis、MQ、分布式、系统设计、支付
- 知识点可 ref：点击跳转并高亮；⌘K 全局搜索知识点、问答卡与正文

## 功能

- **3D 场景**：拖拽旋转、滚轮缩放、点节点跳步骤；移动端上下滑翻页、左右拖旋转
- **问答卡**：30 秒答案 + 3 层追问，可一键复制为 Markdown
- **专项路线**：按主题把散落在不同章节的知识点串成阅读顺序
- **本章知识点**：按频率列出全部知识点，点击定位到机制 / 问答 / 代码
- **手机适配**：竖屏、横屏、平板各自调整页签与画布布局
- **可访问性**：键盘操作、跳过链接、`aria-live` 步骤播报、对比度检查

## 本地运行

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # 产物在 dist/
npm run preview    # 预览构建产物
```

局域网手机访问：

```bash
npx vite --host 0.0.0.0 --port 5173
# 手机打开 http://<电脑局域网 IP>:5173/
```

## 部署到 GitHub Pages

仓库已带 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)，推送到 `main` 即自动构建并发布。

首次使用：

1. 在 GitHub 新建仓库（例如 `java-interview-3d`），推送本仓库；
2. 打开 **Settings → Pages**，把 **Source** 设为 **GitHub Actions**；
3. 等 Actions 里的 `Deploy to GitHub Pages` 跑完，访问 `https://<用户名>.github.io/java-interview-3d/`。

构建使用相对路径（`base: './'`），所以用户页（`<用户名>.github.io`）和项目页（`<用户名>.github.io/repo/`）都能直接跑；路由是 hash（`#/chapter`），不需要 404 回退。

## 技术栈

- Vite 5 + 原生 ES Modules
- Three.js 0.169（MIT）
- 无框架、无后端、无第三方统计；数据全部打包为静态 JS
- 3D 场景用 Canvas 绘制，不依赖外部图片或字体 CDN

## 目录

```text
src/
  core/         场景、图解引擎、搜索、导航、引导
  data/         章节数据、知识点、问答卡、引用、专项路线
  chapters/     各章 3D 场景
public/         许可页、robots、.nojekyll
.github/        GitHub Pages 自动部署
```

## 内容说明

- 本站是个人学习笔记与可视化实验，**不是官方资料**；“必考 / 高频”只是复习优先级，不是考试承诺。
- 部分段落由 AI 辅助起草并经人工校对，仍可能存在错误或版本差异；事实以官方文档为准。
- 文中提到的公司、产品与商标归各自权利人所有，本站与它们没有隶属或背书关系。
- 本站不收录、不转发他人的完整文章、面经正文或付费课程内容。

完整声明见 [NOTICE.md](NOTICE.md)，第三方许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 相关站点

- [AI 复习站](https://norwinyu.github.io/ai-relearn-3d/)：AI / RAG / Agent 主题的独立 3D 图解站
