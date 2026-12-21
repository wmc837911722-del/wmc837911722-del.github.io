export type Locale = "zh" | "en";

export const siteCopy = {
  zh: {
    seo: {
      title: "风雨｜杭州 FDE 求职简历 · 企业 AI 应用",
      description: "风雨，求职杭州全职 FDE（前沿部署工程师）。独立开发并上线供应链、CRM 和赛事系统，覆盖约 800 家门店、约 20 名销售和约 1 万名参赛者。可查看业务演示、AI 应用案例和简历。",
    },
    preferences: {
      group: "语言与主题设置",
      switchToEnglish: "Switch to English",
      switchToChinese: "切换为中文",
      switchToLight: "切换至日间模式",
      switchToDark: "切换至夜间模式",
      changedToEnglish: "Language changed to English",
      changedToChinese: "语言已切换为中文",
    },
    header: {
      home: "风雨首页",
      navLabel: "主导航",
      caseStudy: "往期项目",
      about: "关于",
      fdeLearning: "FDE 教程",
    },
    caseStudy: {
      label: "SELECTED WORK",
      labelLocal: "项目实战",
      kicker: "AI APPLICATIONS / PLATFORM ENGINEERING",
      title: ["真实项目不只看界面，", "更要看它如何落地。"],
      intro:
        "每个案例都说明它解决什么问题、系统如何运行、关键工程难点在哪里，以及我在项目中的角色。展开项目可查看技术栈与具体工作。",
      roleLabel: "DELIVERY SCOPE / 交付范围",
      disclosure:
        "为保护客户隐私，案例省略了客户资料和内部业务数据。",
      projects: [
        {
          id: "interior-design-ai-platform",
          number: "CASE 01",
          year: "2026.04—2026.07",
          category: "AI SaaS / 室内设计",
          purpose: "室内设计 AI 出图与工作流",
          imageSrc: "/cases/interior-design-ai-platform-live.webp",
          imageAlt: "室内设计 AI 出图平台公开灵感广场的匿名化实机截图，展示作品搜索、分类筛选与设计作品瀑布流",
          imageWidth: 1600,
          imageHeight: 900,
          imageNote: "公开「灵感广场」页面实机截图（品牌信息已匿名化） · 截取于 2026-08-18",
          title: "室内设计 AI 出图与工作流平台",
          overview: "设计师导入参考图，生成不同风格的效果图，在画布中继续编辑。",
          contribution: "独立开发设计工作台、运营后台和 Java 服务。接入 30 多个模型及服务商，统一处理任务提交、进度查询和结果回写。",
          summary:
            "面向室内设计师，将参考图导入、风格化出图、AI 生图/生视频、图像编辑、素材管理与 Agent 工作流放进统一 SaaS 产品。",
          facts: [
            {
              id: "flow",
              label: "系统链路",
              value:
                "室内设计需求与参考图 → 30+ 模型/厂商 Provider 适配 → 任务提交 → Redis Stream 异步调度 → 结果回写 → 素材库与运营管理。",
            },
            {
              id: "focus",
              label: "工程重点",
              value:
                "独立完成用户端、运营管理端和 Java 后端，统一模型参数、任务状态与异常处理，并接通积分、VIP 与权益发放链路。",
            },
            {
              id: "evidence",
              label: "项目记录",
              value:
                "覆盖 AI 出图/生视频、图像编辑、模板中心、素材库与 Agent 工作流，并接通积分、VIP 与权益发放链路。",
            },
            {
              id: "stack",
              label: "技术栈",
              value: "Java 17 / Spring Boot 3 / Redis Stream / MySQL / Vue 3 / Pinia / Ant Design Vue",
            },
          ],
          role: "独立全栈开发",
          roleNote: "交付范围：独立完成用户端、运营管理端与 Java 后端开发，并负责需求拆解、接口设计、联调排错、测试补全和交付。",
          tagsLabel: "室内设计 AI 出图平台项目技术标签",
          tags: ["AI SAAS", "MODEL PROVIDER", "REDIS STREAM", "VUE 3"],
        },
        {
          id: "ecommerce-research-agent",
          number: "CASE 02",
          year: "2026.03—2026.04",
          category: "AI Agent / 电商研究",
          purpose: "跨平台选品与内容机会发现",
          imageSrc: "/cases/ecommerce-research-agent-concept.webp",
          imageAlt: "电商选品与内容自动化 Agent 概念视觉，展示多平台信号汇聚、分析处理、机会输出与证据回溯链路",
          imageWidth: 1600,
          imageHeight: 900,
          imageNote: "基于案例说明生成的概念视觉 · 非真实产品截图",
          title: "电商选品与内容自动化 Agent",
          overview: "从多平台的用户讨论中提炼选品机会，生成可追溯到原帖的报告。",
          contribution: "独立实现关键词扩展、跨平台采集和机会评分。报告保留原帖标题、用户评论和来源，方便运营核实判断依据。",
          summary:
            "从多平台用户讨论与长尾关键词中识别选品机会、用户痛点和内容方向，输出保留来源证据的 HTML/JSON 结构化报告。",
          facts: [
            {
              id: "flow",
              label: "Agent 流程",
              value:
                "关键词扩展 → 抖音、微博、小红书、知乎等平台数据采集 → 原始数据清洗 → 需求信号识别 → 机会评分 → HTML/JSON 报告。",
            },
            {
              id: "focus",
              label: "工程重点",
              value:
                "将选品机会、内容选题、用户痛点、证据来源与运营建议定义为结构化输出，并保留标题、评论、上下文和平台来源以便追溯。",
            },
            {
              id: "stack",
              label: "技术栈",
              value: "Python / Codex / Playwright / CloakBrowser / JSON / HTML Report / Keyword Strategy",
            },
          ],
          role: "独立开发",
          roleNote: "交付范围：将 needs-collector 改造为 Codex 驱动的自动化 Agent，并独立实现多平台研究工作流、长尾关键词策略、Agent 分析结构和自动化报告输出。",
          tagsLabel: "电商研究 Agent 项目技术标签",
          tags: ["AI AGENT", "RESEARCH PIPELINE", "EVIDENCE", "HTML REPORT"],
        },
        {
          id: "enterprise-rag-mcp-assistant",
          number: "CASE 03",
          year: "2025.12—2026.02",
          category: "企业 AI / RAG + MCP",
          purpose: "文档与 ERP/WMS 统一问答",
          imageSrc: "/cases/enterprise-rag-mcp-assistant-concept.webp",
          imageAlt: "复能助手企业级 RAG 与 MCP Agent 概念视觉，展示文档检索、业务工具调用、中央编排与引用溯源",
          imageWidth: 1600,
          imageHeight: 900,
          imageNote: "基于案例说明生成的概念视觉 · 非真实产品截图",
          title: "复能助手：企业级 RAG + MCP Agent",
          overview: "生产人员在同一个对话框里查设备手册、订单进度和仓库库存。",
          contribution: "参与文档检索和业务数据查询开发。用 Milvus 检索手册，通过 MCP 查询 ERP 与 WMS，在流式回答中展示原文依据。",
          summary:
            "将企业文档、ERP 订单、WMS 库存与报表数据接入统一问答链路，支持业务查询、知识溯源和分析报告生成。",
          facts: [
            {
              id: "flow",
              label: "系统链路",
              value:
                "PDF 文档解析与 Milvus 检索 + MCP 数据库工具查询 ERP/WMS → Spring AI 编排 → Qwen3-72B 生成 → Vue 3 流式展示与引用溯源。",
            },
            {
              id: "evidence",
              label: "项目记录",
              value:
                "接入 20 份 PDF，使用 5000 条业务样本完成 LoRA 微调；支持流式问答、引用溯源与分析报告生成。微调样本不等于独立评测集。",
            },
            {
              id: "stack",
              label: "技术栈",
              value: "Java / Spring Boot / Spring AI / MCP / Milvus / Qwen3-72B / LLaMA-Factory / LoRA / Vue 3",
            },
          ],
          role: "全栈开发 / AI 应用开发",
          roleNote: "参与范围：Spring AI 接入、RAG 检索、MCP 数据库工具、流式回答、模型微调部署与企业业务问答链路开发。",
          tagsLabel: "企业 RAG + MCP 助手项目技术标签",
          tags: ["RAG", "MCP", "MILVUS", "QWEN3-72B"],
        },
        {
          id: "mental-health-platform",
          number: "CASE 04",
          year: "2026",
          category: "行业 SaaS / AI 应用",
          purpose: "心理服务数字化闭环",
          imageSrc: "/cases/mental-health-platform.png",
          imageAlt: "大白 AI 心理健康平台项目宣传图，展示 AI 咨询、组织心理画像、风险预警与快速筛查",
          imageWidth: 903,
          imageHeight: 502,
          imageNote: "已授权项目宣传图",
          title: "大白 AI 心理健康平台",
          overview: "用户从在线测评进入咨询，服务人员可以跟踪风险提醒和订单状态。",
          contribution: "主导测评、咨询与交易流程的开发，协调会话状态和支付回调的处理，避免超时和重复回调造成订单状态不一致。",
          summary:
            "把咨询、测评、风险预警与交易串成一套可持续服务闭环，让用户体验与运营状态在同一系统中推进。",
          facts: [
            {
              id: "flow",
              label: "系统链路",
              value:
                "服务发现与网关 → 用户及会话状态 → SSE 流式 AI 对话 → 测评与报告 → 咨询、交易及支付 → 持续交付。",
            },
            {
              id: "focus",
              label: "工程重点",
              value:
                "让对话、测评、咨询和交易共享可追踪状态，并处理异步回调、超时、支付幂等、发布检查与回滚。",
            },
            {
              id: "stack",
              label: "技术栈",
              value: "Spring Cloud / SSE / MongoDB / Payment / Vue 3 / CI/CD",
            },
          ],
          role: "项目主导者",
          roleNote: "风雨确认担任项目主导者，推动业务目标、工程方案与交付节奏对齐；敏感信息按授权范围披露。",
          tagsLabel: "大白 AI 项目技术标签",
          tags: ["AI CONSULTATION", "SSE", "TRANSACTION STATE", "CI/CD"],
        },
        {
          id: "industrial-compliance-platform",
          number: "CASE 05",
          year: "2025—2026",
          category: "私有 AI / RAG 平台",
          purpose: "私有知识检索与溯源",
          imageSrc: "/cases/industrial-compliance-platform.png",
          imageAlt: "工业合规知识平台界面截图，展示区域风险趋势、风险分布热力图与雷达图",
          imageWidth: 1859,
          imageHeight: 912,
          imageNote: "已授权项目界面截图",
          title: "工业合规知识平台",
          overview: "一线人员在内网检索合规条款，从回答直接回到原始文件。",
          contribution: "主导内网检索与模型部署。将文档解析、向量化和检索分开处理，让中断的索引任务可以恢复。",
          summary:
            "让分散且敏感的合规资料在内网中可搜索、可追溯、可更新，为一线判断提供有来源的答案。",
          facts: [
            {
              id: "flow",
              label: "系统链路",
              value:
                "文档接入 → 解析、清洗与分块 → 异步向量化 → 混合检索与重排 → 本地模型生成 → 原文追溯。",
            },
            {
              id: "focus",
              label: "工程重点",
              value:
                "构建可重跑的文档流水线、可恢复的异步向量任务，以及内网模型部署、依赖降级和答案溯源能力。",
            },
            {
              id: "stack",
              label: "技术栈",
              value: "Java 17 / RAG / Redis Stream / Vector Search / Local LLM / Kubernetes",
            },
          ],
          role: "项目主导者",
          roleNote: "风雨确认担任项目主导者，推动业务目标、工程方案与交付节奏对齐；敏感信息按授权范围披露。",
          tagsLabel: "工业合规项目技术标签",
          tags: ["PRIVATE AI", "HYBRID SEARCH", "LOCAL LLM", "KUBERNETES"],
        },
        {
          id: "sre-copilot",
          number: "CASE 06",
          year: "2025",
          category: "AI Agent / 可观测性",
          purpose: "可审计的智能故障诊断",
          imageSrc: "/cases/sre-copilot.png",
          imageAlt: "智能 SRE 运维助手界面截图，展示 Kubernetes 调查时间线、日志与支持证据",
          imageWidth: 1859,
          imageHeight: 903,
          imageNote: "已授权项目界面截图",
          title: "智能 SRE 运维助手",
          overview: "运维人员把故障指标、日志和集群事件放在一起核对，追查异常原因。",
          contribution: "主导故障排查流程设计。限制工具可查询的集群、命名空间和时间范围，逐步记录调查依据，支持人工中止。",
          summary:
            "把指标、日志与集群事件串成可追踪的调查链路，帮助运维团队更快聚焦线索，同时保留人工判断与工具边界。",
          facts: [
            {
              id: "flow",
              label: "系统链路",
              value:
                "问题输入 → 调查计划 → 工具作用域校验 → 指标、日志与 Kubernetes 查询 → 流式证据 → 诊断总结。",
            },
            {
              id: "focus",
              label: "工程重点",
              value:
                "明确集群、命名空间与时间窗口边界，将计划和工具调用保存为可观察事件，并支持中断、执行上限与模型降级。",
            },
            {
              id: "stack",
              label: "技术栈",
              value: "Spring Boot 3 / React / AI Agent / MCP / Prometheus / Kubernetes",
            },
          ],
          role: "项目主导者",
          roleNote: "风雨确认担任项目主导者，推动业务目标、工程方案与交付节奏对齐；敏感信息按授权范围披露。",
          tagsLabel: "SRE 助手项目技术标签",
          tags: ["AI AGENT", "MCP", "PROMETHEUS", "KUBERNETES"],
        },
        {
          id: "content-orchestration",
          number: "CASE 07",
          year: "2025—2026",
          category: "AIGC 基础设施 / 任务编排",
          purpose: "规模化内容生产调度",
          imageSrc: "/cases/content-orchestration-schematic.png",
          imageAlt: "生成式内容调度平台的任务接入、优先级队列、模型网关与实时进度链路示意图，非实机截图",
          imageWidth: 1600,
          imageHeight: 900,
          imageNote: "本站调度链路示意图 · 非实机截图",
          title: "生成式内容调度平台",
          overview: "运营人员批量导入表格，跟踪生成进度，重试失败任务并导出结果。",
          contribution: "主导任务调度与模型接入，统一校验模板变量，按优先级排队，通过 WebSocket 向工作台推送执行进度。",
          summary:
            "把分散的批量生成任务集中到统一工作台，统一输入、模型、队列与进度，降低规模化生产的操作复杂度。",
          facts: [
            {
              id: "flow",
              label: "系统链路",
              value:
                "表格导入 → 模板变量与任务校验 → 分级队列 → 多模型网关 → 重试与状态流转 → WebSocket 进度 → 结果导出。",
            },
            {
              id: "focus",
              label: "工程重点",
              value:
                "统一输入校验和任务标准，管理优先级、队列积压与失败重试，隔离模型供应方差异并实时反馈进度。",
            },
            {
              id: "stack",
              label: "技术栈",
              value: "NestJS / TypeScript / Redis Stream / WebSocket / Vue 3 / Docker",
            },
          ],
          role: "项目主导者",
          roleNote: "风雨确认担任项目主导者，推动业务目标、工程方案与交付节奏对齐；敏感信息按授权范围披露。",
          tagsLabel: "生成式内容调度项目技术标签",
          tags: ["TASK QUEUE", "MODEL GATEWAY", "WEBSOCKET", "DOCKER"],
        },
      ],
    },
    fdeLearning: {
      resourceName: "FDE 成长手册",
      intro: "用企业问答助手练习需求访谈、检索评测和上线验收。",
      primaryCta: "阅读教程",
      repositoryCta: "获取模板",
      newWindow: "在新窗口打开",
    },
    contact: {
      emailListLabel: "联系邮箱",
      emailAria: "发送岗位邮件到",
      wechatLabel: "WECHAT / 个人微信",
      wechatTitle: "扫码添加个人微信",
      wechatNote: "可直接扫码，或保存图片后在微信中识别。",
      wechatImageAlt: "风雨的个人微信二维码",
      mailSubject: "杭州 FDE 岗位沟通",
    },
    footer: {
      backToTop: "返回顶部 ↑",
    },
  },
  en: {
    seo: {
      title: "Fengyu | FDE Resume · Hangzhou",
      description: "Fengyu is seeking a full-time Forward Deployed Engineer (FDE) role in Hangzhou. Explore independently shipped enterprise applications, AI agents, interactive demos and a downloadable resume.",
    },
    preferences: {
      group: "Language and theme settings",
      switchToEnglish: "Switch to English",
      switchToChinese: "切换为中文",
      switchToLight: "Switch to light mode",
      switchToDark: "Switch to dark mode",
      changedToEnglish: "Language changed to English",
      changedToChinese: "语言已切换为中文",
    },
    header: {
      home: "Fengyu home",
      navLabel: "Primary navigation",
      caseStudy: "Archive",
      about: "About",
      fdeLearning: "FDE guide",
    },
    caseStudy: {
      label: "SELECTED WORK",
      labelLocal: "Case studies",
      kicker: "AI APPLICATIONS / PLATFORM ENGINEERING",
      title: ["Real projects are more than screens.", "See how they reach production."],
      intro:
        "Each case explains the problem it solves, how the system works, where the engineering gets hard, and my role in delivery. Expand a project to see my work and the tools used.",
      roleLabel: "DELIVERY SCOPE",
      disclosure:
        "Client details and internal business data are omitted for privacy.",
      projects: [
        {
          id: "interior-design-ai-platform",
          number: "CASE 01",
          year: "2026.04–2026.07",
          category: "AI SaaS / Interior Design",
          purpose: "AI design generation and workflows",
          imageSrc: "/cases/interior-design-ai-platform-live.webp",
          imageAlt: "An anonymized live screenshot of an interior-design AI platform's public inspiration gallery, showing search, category filters and a masonry grid of design work",
          imageWidth: 1600,
          imageHeight: 900,
          imageNote: "Live screenshot of a public inspiration gallery (brand details anonymized) · captured 2026-08-18",
          title: "Interior Design AI Rendering & Workflow Platform",
          overview: "Designers turn reference images into new interiors and refine them on the canvas.",
          contribution: "I built the design workspace, admin console and Java services. I integrated over 30 models and providers behind one interface for submitting jobs, tracking progress and saving results.",
          summary:
            "Bring reference import, style-controlled generation, AI image and video creation, image editing, asset management and Agent workflows into one SaaS product for interior designers.",
          facts: [
            {
              id: "flow",
              label: "System flow",
              value:
                "Interior design brief and reference → adapters for 30+ models and vendors → task submission → Redis Stream orchestration → result persistence → asset and operations management.",
            },
            {
              id: "focus",
              label: "Engineering focus",
              value:
                "Independently delivered the user app, operations console and Java backend, normalizing model parameters, task state and failure handling while connecting points, VIP and entitlement flows.",
            },
            {
              id: "evidence",
              label: "Project record",
              value:
                "Delivered AI image/video generation, image editing, a template center, an asset library and Agent workflows, with credits, VIP and entitlement delivery.",
            },
            {
              id: "stack",
              label: "Technology",
              value: "Java 17 / Spring Boot 3 / Redis Stream / MySQL / Vue 3 / Pinia / Ant Design Vue",
            },
          ],
          role: "Independent full-stack developer",
          roleNote: "Delivery scope: independently delivered the user app, operations console and Java backend, including requirements breakdown, API design, integration debugging, test completion and delivery.",
          tagsLabel: "Interior-design AI platform technology tags",
          tags: ["AI SAAS", "MODEL PROVIDER", "REDIS STREAM", "VUE 3"],
        },
        {
          id: "ecommerce-research-agent",
          number: "CASE 02",
          year: "2026.03–2026.04",
          category: "AI Agent / E-commerce Research",
          purpose: "Cross-platform product and content discovery",
          imageSrc: "/cases/ecommerce-research-agent-concept.webp",
          imageAlt: "Concept visual for an e-commerce research Agent showing multi-platform signals, analysis stages, opportunity outputs and traceable evidence paths",
          imageWidth: 1600,
          imageHeight: 900,
          imageNote: "Concept visual based on the documented case description · not a real product screenshot",
          title: "E-commerce Research & Content Agent",
          overview: "Research reports link product opportunities back to the original customer discussions.",
          contribution: "I built keyword expansion, cross-platform collection and opportunity scoring. The reports preserve original titles, comments and sources so the team can check each finding.",
          summary:
            "Identify product opportunities, user pain points and content directions from multi-platform discussions and long-tail keywords, then deliver traceable HTML and JSON reports.",
          facts: [
            {
              id: "flow",
              label: "Agent flow",
              value:
                "Keyword expansion → collection across Douyin, Weibo, Xiaohongshu and Zhihu → raw-data cleaning → demand-signal detection → opportunity scoring → HTML/JSON report.",
            },
            {
              id: "focus",
              label: "Engineering focus",
              value:
                "Define product opportunities, content topics, pain points, evidence sources and operating suggestions as structured outputs while preserving titles, comments, context and platform provenance.",
            },
            {
              id: "stack",
              label: "Technology",
              value: "Python / Codex / Playwright / CloakBrowser / JSON / HTML Report / Keyword Strategy",
            },
          ],
          role: "Independent developer",
          roleNote: "Delivery scope: adapted needs-collector into a Codex-driven e-commerce automation Agent and independently delivered the multi-platform research workflow, long-tail keyword strategy, Agent output structure and automated HTML/JSON reporting.",
          tagsLabel: "E-commerce research Agent technology tags",
          tags: ["AI AGENT", "RESEARCH PIPELINE", "EVIDENCE", "HTML REPORT"],
        },
        {
          id: "enterprise-rag-mcp-assistant",
          number: "CASE 03",
          year: "2025.12–2026.02",
          category: "Enterprise AI / RAG + MCP",
          purpose: "Unified document and ERP/WMS answers",
          imageSrc: "/cases/enterprise-rag-mcp-assistant-concept.webp",
          imageAlt: "Concept visual for 复能助手, an enterprise RAG and MCP Agent, showing document retrieval, business-tool access, central orchestration and citation traceability",
          imageWidth: 1600,
          imageHeight: 900,
          imageNote: "Concept visual based on the documented case description · not a real product screenshot",
          title: "复能助手 — Enterprise RAG + MCP Assistant",
          overview: "Production teams look up manuals, order status and inventory in one conversation.",
          contribution: "I worked on document retrieval and business queries. Milvus retrieves manuals, MCP tools query ERP and WMS data, and the interface streams answers with sources.",
          summary:
            "Connect enterprise documents, ERP orders, WMS inventory and reporting data in one answer flow for business queries, source-traceable answers and analytical reports.",
          facts: [
            {
              id: "flow",
              label: "System flow",
              value:
                "PDF parsing and Milvus retrieval + MCP database tools for ERP/WMS → Spring AI orchestration → Qwen3-72B generation → Vue 3 streaming presentation with source traceability.",
            },
            {
              id: "evidence",
              label: "Project record",
              value:
                "The knowledge base ingested 20 PDFs and LoRA fine-tuning used 5,000 business samples. The workflow supports streaming answers, source traceability and analytical reports. Training samples are not an independent evaluation set.",
            },
            {
              id: "stack",
              label: "Technology",
              value: "Java / Spring Boot / Spring AI / MCP / Milvus / Qwen3-72B / LLaMA-Factory / LoRA / Vue 3",
            },
          ],
          role: "Full-stack / AI application developer",
          roleNote: "Contribution scope: Spring AI integration, RAG retrieval, MCP database tools, streaming answers, model fine-tuning deployment and the enterprise Q&A workflow.",
          tagsLabel: "Enterprise RAG and MCP assistant technology tags",
          tags: ["RAG", "MCP", "MILVUS", "QWEN3-72B"],
        },
        {
          id: "mental-health-platform",
          number: "CASE 04",
          year: "2026",
          category: "Industry SaaS / AI Application",
          purpose: "End-to-end mental health services",
          imageSrc: "/cases/mental-health-platform.png",
          imageAlt: "Dabai AI mental health platform project visual showing AI consultation, organizational wellbeing profiles, risk alerts and rapid screening",
          imageWidth: 903,
          imageHeight: 502,
          imageNote: "Authorized project promotional visual",
          title: "Dabai AI Mental Health Platform",
          overview: "Assessments lead into consultations, with risk alerts and order tracking for staff.",
          contribution: "I led development across assessment, consultation and payment flows, including how order state is handled when payment callbacks arrive late or more than once.",
          summary:
            "Connect consultation, assessment, risk alerts and transactions in one service loop, keeping the user experience and operational state in the same system.",
          facts: [
            {
              id: "flow",
              label: "System flow",
              value:
                "Service discovery and gateway → user and session state → SSE-based AI conversations → assessments and reports → consultation, transaction and payment → continuous delivery.",
            },
            {
              id: "focus",
              label: "Engineering focus",
              value:
                "Traceable state across conversations, assessments, consultations and transactions, with asynchronous callbacks, timeout handling, payment idempotency, release checks and rollback readiness.",
            },
            {
              id: "stack",
              label: "Technology",
              value: "Spring Cloud / SSE / MongoDB / Payment / Vue 3 / CI/CD",
            },
          ],
          role: "Project lead",
          roleNote: "Fengyu confirms serving as project lead, aligning business goals, engineering decisions and delivery cadence; sensitive details follow agreed disclosure boundaries.",
          tagsLabel: "Dabai AI project technology tags",
          tags: ["AI CONSULTATION", "SSE", "TRANSACTION STATE", "CI/CD"],
        },
        {
          id: "industrial-compliance-platform",
          number: "CASE 05",
          year: "2025–2026",
          category: "Private AI / RAG Platform",
          purpose: "Private knowledge retrieval and traceability",
          imageSrc: "/cases/industrial-compliance-platform.png",
          imageAlt: "Industrial compliance knowledge platform interface showing regional risk trends, a risk heat map and radar chart",
          imageWidth: 1859,
          imageHeight: 912,
          imageNote: "Authorized project interface capture",
          title: "Industrial Compliance Knowledge Platform",
          overview: "Staff search private compliance documents and trace answers to the original clauses.",
          contribution: "I led the design of on-premise search and model deployment. Separating parsing, embedding and retrieval lets the team recover interrupted indexing jobs.",
          summary:
            "Make fragmented, sensitive compliance material searchable, traceable and maintainable inside the private environment, with source-backed answers for frontline decisions.",
          facts: [
            {
              id: "flow",
              label: "System flow",
              value:
                "Document ingestion → parsing, cleaning and chunking → asynchronous embedding → hybrid retrieval and reranking → local-model generation → source traceability.",
            },
            {
              id: "focus",
              label: "Engineering focus",
              value:
                "Re-runnable document pipelines, recoverable asynchronous embedding tasks, private model deployment, graceful degradation and source-backed answers.",
            },
            {
              id: "stack",
              label: "Technology",
              value: "Java 17 / RAG / Redis Stream / Vector Search / Local LLM / Kubernetes",
            },
          ],
          role: "Project lead",
          roleNote: "Fengyu confirms serving as project lead, aligning business goals, engineering decisions and delivery cadence; sensitive details follow agreed disclosure boundaries.",
          tagsLabel: "Industrial compliance project technology tags",
          tags: ["PRIVATE AI", "HYBRID SEARCH", "LOCAL LLM", "KUBERNETES"],
        },
        {
          id: "sre-copilot",
          number: "CASE 06",
          year: "2025",
          category: "AI Agent / Observability",
          purpose: "Auditable incident diagnosis",
          imageSrc: "/cases/sre-copilot.png",
          imageAlt: "Intelligent SRE operations assistant interface showing a Kubernetes investigation timeline, logs and supporting evidence",
          imageWidth: 1859,
          imageHeight: 903,
          imageNote: "Authorized project interface capture",
          title: "Intelligent SRE Operations Assistant",
          overview: "Engineers investigate incidents using metrics, logs and cluster events together.",
          contribution: "I led the investigation workflow, limiting tools to a defined cluster, namespace and time range. Engineers can inspect the evidence and stop an investigation at any step.",
          summary:
            "Turn metrics, logs and cluster events into a traceable investigation flow that narrows the search faster while preserving human judgment and tool boundaries.",
          facts: [
            {
              id: "flow",
              label: "System flow",
              value:
                "User question → investigation plan → tool-scope validation → metrics, logs and Kubernetes queries → streamed evidence → diagnostic summary.",
            },
            {
              id: "focus",
              label: "Engineering focus",
              value:
                "Explicit cluster, namespace and time-window boundaries, observable tool events, interruption, execution limits and model fallback.",
            },
            {
              id: "stack",
              label: "Technology",
              value: "Spring Boot 3 / React / AI Agent / MCP / Prometheus / Kubernetes",
            },
          ],
          role: "Project lead",
          roleNote: "Fengyu confirms serving as project lead, aligning business goals, engineering decisions and delivery cadence; sensitive details follow agreed disclosure boundaries.",
          tagsLabel: "SRE assistant project technology tags",
          tags: ["AI AGENT", "MCP", "PROMETHEUS", "KUBERNETES"],
        },
        {
          id: "content-orchestration",
          number: "CASE 07",
          year: "2025–2026",
          category: "AIGC Infrastructure / Orchestration",
          purpose: "Content production at scale",
          imageSrc: "/cases/content-orchestration-schematic.png",
          imageAlt: "Non-production schematic of task intake, priority queues, a model gateway and live progress for the generative content orchestration platform",
          imageWidth: 1600,
          imageHeight: 900,
          imageNote: "On-site orchestration schematic · not a production screenshot",
          title: "Generative Content Orchestration Platform",
          overview: "Teams import a spreadsheet, track generation jobs, retry failures and export results.",
          contribution: "I led job scheduling and model integration, with template validation, priority queues and live progress updates over WebSocket.",
          summary:
            "Bring fragmented batch-generation work into one workspace, standardizing inputs, model access, queues and progress while reducing operational complexity at scale.",
          facts: [
            {
              id: "flow",
              label: "System flow",
              value:
                "Spreadsheet import → template variables and validation → priority queues → multi-model gateway → retries and state transitions → WebSocket progress → export.",
            },
            {
              id: "focus",
              label: "Engineering focus",
              value:
                "Standardized validation and task definitions, queue pressure and retry management, provider abstraction and real-time execution feedback.",
            },
            {
              id: "stack",
              label: "Technology",
              value: "NestJS / TypeScript / Redis Stream / WebSocket / Vue 3 / Docker",
            },
          ],
          role: "Project lead",
          roleNote: "Fengyu confirms serving as project lead, aligning business goals, engineering decisions and delivery cadence; sensitive details follow agreed disclosure boundaries.",
          tagsLabel: "Generative content orchestration technology tags",
          tags: ["TASK QUEUE", "MODEL GATEWAY", "WEBSOCKET", "DOCKER"],
        },
      ],
    },
    fdeLearning: {
      resourceName: "FDE Learning Guide",
      intro: "Build an enterprise Q&A assistant to practice user interviews, retrieval evaluation and launch checks.",
      primaryCta: "Read in Chinese",
      repositoryCta: "Get templates",
      newWindow: "Opens in a new window",
    },
    contact: {
      emailListLabel: "Contact email addresses",
      emailAria: "Email a job opportunity to",
      wechatLabel: "WECHAT / PERSONAL CONTACT",
      wechatTitle: "Add my personal WeChat",
      wechatNote: "Scan the code or save the image and open it in WeChat.",
      wechatImageAlt: "Personal WeChat QR code for Fengyu",
      mailSubject: "FDE interview invitation | Hangzhou",
    },
    footer: {
      backToTop: "BACK TO TOP ↑",
    },
  },
} as const;
