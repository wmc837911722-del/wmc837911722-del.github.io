# 风雨｜杭州 FDE 求职简历 · 企业 AI 应用

我在杭州寻找企业 AI 应用方向的前沿部署工程师（FDE）全职岗位。我用 Java 和 Python 开发业务系统，把 AI Agent 接入已有的工具和工作流程，负责从需求梳理、开发联调到上线验收的工作。

[个人网站](https://wmc837911722-del.github.io/) · [公开简历 PDF](https://wmc837911722-del.github.io/fengyu-fde.pdf) · [沟通 FDE 岗位](https://wmc837911722-del.github.io/#contact)

## 独立开发并上线的系统

| 项目 | 使用规模 | 业务问题 |
| --- | --- | --- |
| 供应链管理系统 | 约 800 家门店 | [商品包装规格变化后，旧单退货怎样扣库存？](https://wmc837911722-del.github.io/field-notes/pack-size/) |
| 客户关系管理系统 | 约 20 名销售 | [销售离职后，客户和未完成的回访分别由谁接手？](https://wmc837911722-del.github.io/field-notes/customer-handover/) |
| 台球赛事系统 | 约 1 万名参赛者 | [临时换桌时，小程序怎样防止旧赛程覆盖新安排？](https://wmc837911722-del.github.io/field-notes/live-schedule/) |

供应链和 CRM 在企业内网运行。上表只展示汇总规模，交互演示使用虚构数据。案例省略了企业、门店、员工和客户的真实身份及业务明细。

## AI 应用与工程实践

- [DeepSeek Bot](https://wmc837911722-del.github.io/field-notes/ticket-dispatch/) 是我的个人项目。我把飞书工单分给多个智能体，用独立的 Git 工作树隔离改动，并记录中断前的任务状态。
- [企业问答助手](https://wmc837911722-del.github.io/field-notes/factory-qa/) 由团队共同开发。我参与了文档检索、ERP 与 WMS 工具接入和流式回答展示。
- [CRM 团队如何共用 AI 开发规范](https://wmc837911722-del.github.io/field-notes/verification-loop/) 记录了我和团队如何把项目级 Skill、项目宪法、产品需求和验收用例放在一起维护。

[更多项目](https://wmc837911722-del.github.io/#case-study) · [FDE 实战复盘](https://wmc837911722-del.github.io/#field-notes) · [Vibe Coding 实战复盘](https://wmc837911722-del.github.io/#vibe-coding)

## 关于本仓库

这是我的个人求职网站源码。网站使用 React、TypeScript 和 Vite，支持中英文首页，项目案例和复盘以中文发布。GitHub Pages 版本在构建时预渲染，同时保留 OpenAI Sites 的构建支持。

### 本地开发

需要 Node.js `>=22.13.0`。

```bash
npm install
npm run dev:github-pages
```

### 构建与检查

```bash
npm run build:github-pages
npm run preview:github-pages
npm run lint
npm test
```

`app/home.tsx` 与 `app/globals.css` 是两套部署共同使用的页面源码。推送到 `main` 后，GitHub Actions 会自动构建并发布。
