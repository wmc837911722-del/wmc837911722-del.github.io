import { absoluteSiteUrl, casePath, getProject } from "../seo";

export const fdeNotes = [
  {
    slug: "pack-size",
    minutes: 6,
    project: "scm",
    topic: "供应链",
    title: "一箱从 12 瓶改成 10 瓶，旧单退一箱扣几瓶？",
    summary: "沿着下单、收货和退货算一笔账，解释为什么明细显示 44 瓶，期间汇总却是负 12 瓶。",
    en: ["Supply chain", "The case size changed. How many bottles do we deduct for a return on an older order?"],
  },
  {
    slug: "customer-handover",
    minutes: 6,
    project: "crm",
    topic: "CRM 客户管理",
    title: "销售离职了，客户和明天的回访都交给谁？",
    summary: "从两位客户的不同归属出发，拆开客户负责人、待办执行人、历史记录作者和草稿持有人的责任。",
    en: ["CRM", "A salesperson leaves. Who takes the account and who makes tomorrow’s call?"],
  },
  {
    slug: "product-research",
    minutes: 4,
    project: "ecommerce-research-agent",
    topic: "电商选品",
    title: "一条热门评论，值得拿来选品吗？",
    summary: "用通勤杯做一次选品推演，区分购买需求、使用问题和内容选题，让运营能回到原帖检查建议。",
    en: ["E-commerce", "When is a popular comment a useful signal for a product decision?"],
  },
  {
    slug: "ticket-dispatch",
    minutes: 6,
    project: "bot",
    topic: "DeepSeek Bot",
    title: "工单派到一半中断，重启后还要再派吗？",
    summary: "跟着一张缺陷单走完筛选、建卡和启动，分别处理排队、已开工、失败和回执丢失。",
    en: ["DeepSeek Bot", "The dispatcher crashed after creating a task. Should it send it again?"],
  },
  {
    slug: "live-schedule",
    minutes: 5,
    project: "arena",
    topic: "赛事系统",
    title: "临时换桌，手机为何又显示旧桌号？",
    summary: "两位运营同时改赛程，手机又收到了迟到的响应。逐步推演从暂存、发布到小程序更新的过程。",
    en: ["Live events", "How do we keep a late response from sending players back to the wrong table?"],
  },
  {
    slug: "factory-qa",
    minutes: 5,
    project: "enterprise-rag-mcp-assistant",
    topic: "制造业问答",
    title: "手册、订单和库存，分别怎么查？",
    summary: "拆解车间的一句提问，分别找出操作依据、订单缺口和库存口径，说明什么时候还不能承诺交货。",
    en: ["Manufacturing", "How should one assistant answer questions about manuals, orders and stock?"],
  },
] as const;

export const vibeNote = {
  slug: "verification-loop",
  topic: "项目级 Skill",
  minutes: 6,
  title: "我为什么把 Skill 放进项目仓库？",
  summary: "我装好了 Java 和架构设计 Skill，团队合并代码时却碰上了几套写法。后来我们把共用的 Skill 和工程规范放进 CRM 仓库，产品经理也把需求和验收用例放了进来。",
  en: ["Project skills", "Why I moved AI skills from my laptop into the project repository"],
} as const;

export const vibeNotes = [
  vibeNote,
  {
    slug: "project-constitution",
    topic: "项目宪法",
    minutes: 4,
    title: "项目宪法怎样约束 AI 生成的代码？",
    summary: "用客户导入和退出登录两条路径，区分写在文档里的约定、开发时使用的 Skill 和能拦住回归的检查。",
    en: ["Team rules", "Which project rules can actually keep AI-generated code in check?"],
  },
  {
    slug: "product-context",
    topic: "需求与验收",
    minutes: 4,
    title: "产品经理把需求放进仓库后，开发怎么验收？",
    summary: "跟着一条提醒走过三个入口，分清已读、暂存草稿、稍后提醒和正式提交对待办的影响。",
    en: ["Requirements", "How do we turn a product spec into acceptance cases across three clients?"],
  },
  {
    slug: "paired-review",
    topic: "交叉评审",
    minutes: 4,
    title: "Claude Code 写完，Codex 说通过，就能交付吗？",
    summary: "切回个人页后，未读数怎么又从 12 跳到了 99？把实现和审查拆开，再让反例检验两个模型的判断。",
    en: ["Code review", "Claude Code wrote it and Codex approved it. Is it ready to ship?"],
  },
  {
    slug: "permission-check",
    topic: "权限回归",
    minutes: 4,
    title: "能分配客户，为什么不能分给自己？",
    summary: "把分配对象从同事换成自己，验证拒绝后客户归属、版本和分配历史有没有被改写。",
    en: ["Permissions", "Why can I assign an account to a colleague but not to myself?"],
  },
  {
    slug: "bot-workflow",
    topic: "多智能体",
    minutes: 4,
    title: "一张飞书工单，怎样交给多个智能体协作？",
    summary: "从一张列表导出工单出发，讲清任务拆分、工作树隔离，以及谁来核对最后交付的结果。",
    en: ["AI agents", "How do several agents collaborate on a single Feishu ticket?"],
  },
] as const;

export const notes = [...fdeNotes, ...vibeNotes] as const;
export type Note = (typeof notes)[number];

export function notePath(note: Note) {
  return `/field-notes/${note.slug}/`;
}

export function hasDemo(note: Note) {
  return note.slug === "pack-size" || note.slug === "customer-handover";
}

export function noteForProject(id: string) {
  return fdeNotes.find((note) => note.project === id);
}

export function projectPath(note: (typeof fdeNotes)[number]) {
  return getProject("zh", note.project) ? casePath(note.project) : `/#project-${note.project}`;
}

export function noteMetadata(note: Note) {
  const series = "project" in note ? "FDE 实战复盘" : "Vibe Coding 实战复盘";
  return {
    title: `${note.title}｜${series} · 风雨`,
    description: note.summary,
    canonical: absoluteSiteUrl(notePath(note)),
    image: absoluteSiteUrl("/og-fde-brand.png"),
    series,
  };
}
