import { absoluteSiteUrl, casePath, getProject } from "../seo";

export const fdeNotes = [
  {
    slug: "pack-size",
    project: "scm",
    topic: "供应链",
    title: "一箱从 12 瓶改成 10 瓶，旧单退一箱扣几瓶？",
    summary: "沿着下单、收货和退货算一笔账，解释为什么明细显示 44 瓶，期间汇总却是负 12 瓶。",
    en: ["Supply chain", "The case size changed. How many bottles do we deduct for a return on an older order?"],
  },
  {
    slug: "customer-handover",
    project: "crm",
    topic: "CRM 客户管理",
    title: "销售离职了，客户和明天的回访都交给谁？",
    summary: "从两位客户的不同归属出发，拆开客户负责人、待办执行人、历史记录作者和草稿持有人的责任。",
    en: ["CRM", "A salesperson leaves. Who takes the account and who makes tomorrow’s call?"],
  },
  {
    slug: "product-research",
    project: "ecommerce-research-agent",
    topic: "电商选品",
    title: "一条热门评论，值得拿来选品吗？",
    summary: "用通勤杯做一次选品推演，区分购买需求、使用问题和内容选题，让运营能回到原帖检查建议。",
    en: ["E-commerce", "When is a popular comment a useful signal for a product decision?"],
  },
  {
    slug: "ticket-dispatch",
    project: "bot",
    topic: "DeepSeek Bot",
    title: "工单派到一半中断，重启后还要再派吗？",
    summary: "跟着一张缺陷单走完筛选、建卡和启动，分别处理排队、已开工、失败和回执丢失。",
    en: ["DeepSeek Bot", "The dispatcher crashed after creating a task. Should it send it again?"],
  },
  {
    slug: "live-schedule",
    project: "arena",
    topic: "赛事系统",
    title: "临时换桌，手机为何又显示旧桌号？",
    summary: "两位运营同时改赛程，手机又收到了迟到的响应。逐步推演从暂存、发布到小程序更新的过程。",
    en: ["Live events", "How do we keep a late response from sending players back to the wrong table?"],
  },
  {
    slug: "factory-qa",
    project: "enterprise-rag-mcp-assistant",
    topic: "制造业问答",
    title: "手册、订单和库存，分别怎么查？",
    summary: "拆解车间的一句提问，分别找出操作依据、订单缺口和库存口径，说明什么时候还不能承诺交货。",
    en: ["Manufacturing", "How should one assistant answer questions about manuals, orders and stock?"],
  },
] as const;

export const vibeNote = {
  slug: "verification-loop",
  topic: "Vibe Coding",
  title: "我为什么把 Skill 放进项目仓库？",
  summary: "我装好了 Java 和架构设计 Skill，团队合并代码时却碰上了几套写法。后来我们把共用的 Skill 和工程规范放进 CRM 仓库，产品经理也把需求和验收用例放了进来。",
  en: ["Vibe Coding", "Why I moved AI skills from my laptop into the project repository"],
} as const;

export const notes = [...fdeNotes, vibeNote];
export type Note = (typeof notes)[number];

export function notePath(note: Note) {
  return `/field-notes/${note.slug}/`;
}

export function noteForProject(id: string) {
  return fdeNotes.find((note) => note.project === id);
}

export function projectPath(note: (typeof fdeNotes)[number]) {
  return getProject("zh", note.project) ? casePath(note.project) : `/#project-${note.project}`;
}

export function noteMetadata(note: Note) {
  const series = note.slug === vibeNote.slug ? "Vibe Coding 实战复盘" : "FDE 实战复盘";
  return {
    title: `${note.title}｜${series} · 风雨`,
    description: note.summary,
    canonical: absoluteSiteUrl(notePath(note)),
    image: absoluteSiteUrl("/og-fde-brand.png"),
    series,
  };
}
