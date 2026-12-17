import { useCallback, useEffect, useRef, useState } from "react";
import { hasDemo, noteForProject, notePath } from "./field-notes/catalog";
import type { Locale } from "./site-copy";

const symbols = {
  arrow: "M5 19 19 5M5 5h14v14",
  right: "M4 12h16m-7-7 7 7-7 7",
  unfold: "M6 8l6-5 6 5M6 16l6 5 6-5",
  fold: "M6 4l6 5 6-5M6 20l6-5 6 5",
  down: "M12 3v17m-7-7 7 7 7-7",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
  pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  moon: "M20.8 14.3A9.25 9.25 0 0 1 9.7 3.2a9.2 9.2 0 1 0 11.1 11.1Z",
  sun: "M12 2v2m7 1-1.4 1.4M22 12h-2m-1 7-1.4-1.4M12 22v-2m-7-1 1.4-1.4M2 12h2m1-7 1.4 1.4M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z",
  close: "M5 5l14 14M19 5 5 19",
  menu: "M2 7h20M2 17h20",
  copy: "M8 8h12v13H8zM15 4V3H3v13h1",
  check: "M4 12.5l5 5L20 6",
};
export function Icon({ name }: { name: keyof typeof symbols }) {
  return (
    <svg
      className="glyph"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={symbols[name]} />
    </svg>
  );
}

export function Mark() {
  return (
    <svg className="brand-mark-fy" viewBox="0 0 48 40" aria-hidden="true" fill="currentColor">
      <path d="M0 26C12 24 14 1 29 3c7 1 9 7 18 4-11 9-15-1-22 5C17 19 13 30 0 26Z" />
      <path d="M0 32c18 2 20-19 31-18 6 0 9 3 17 0-7 8-12 3-18 8-8 7-15 19-30 10Z" />
      <path d="M20 36c10-4 10-13 24-13-7 2-8 15-24 13Z" />
    </svg>
  );
}

const projects = [
  {
    id: "bot",
    stack: "Python · Node.js · SQLite",
    source: "https://github.com/wmc837911722-del/deepseek-harness-custom",
    zh: [
      "DeepSeek Bot",
      "个人项目 · 源码公开",
      "从飞书工单到独立开发环境，让多个智能体分工处理需求和缺陷。",
      "同时处理几张工单时，聊天记录、代码改动和验证结果很容易混到一起。",
      "基于 DeepSeek Harness 扩展工单分派。按负责人、状态筛选任务，按编号去重，每单创建独立的 Git 工作树。开发 Codex CLI 适配器，分开日常对话和工单上下文。",
      "用 SQLite 保存通知状态，发送结果未知时暂停重试。消息和 Codex CLI 模块通过 306 项离线测试，升级后复核了 13 个 Bot 的配置。",
    ],
    en: [
      "DeepSeek Bot",
      "Personal · Public code",
      "Parallel coding agents, each with its own ticket, workspace and tests.",
      "Parallel tickets can easily mix conversation history, edits and test results.",
      "Extended DeepSeek Harness to filter and deduplicate Feishu tickets. Each gets a separate Git worktree. A Codex CLI adapter separates everyday conversations from background tasks.",
      "SQLite tracks pending notifications without blindly resending them. The messaging and Codex CLI modules passed 306 offline tests. I also verified 13 bot configurations after an upgrade.",
    ],
  },
  {
    id: "scm",
    stack: "Python · FastAPI · PostgreSQL · Vue 3",
    zh: [
      "供应链管理系统",
      "独立开发 · 企业内网已上线",
      "连接供应商与门店，处理多种包装规格下的商品、采购与订单核对。",
      "同一款商品按箱进货、按件核对，供应商更换箱规后，老订单还得按原来的比例计算。",
      "把基础 SKU 和供货包装分开建模，在订单中保存成交时的换算比例。门店加购和下单时，按需复查商品状态。",
      "批量上下架每次支持 100 条记录。网络中断时，供应商可以先查回执，确认哪些操作已成功，再决定是否重试。",
    ],
    en: [
      "Supply chain",
      "Solo build · Live on intranet",
      "Orders and packaging conversions across stores and suppliers.",
      "A product is ordered by the case and counted by the unit. Packing changes must never alter historical orders.",
      "Separated base SKUs from supplier packaging and saved the conversion rate with each order. Rechecked products at cart and checkout.",
      "Suppliers can change availability for up to 100 records per batch and retrieve the original receipt before retrying an interrupted operation.",
    ],
  },
  {
    id: "crm",
    stack: "Java · Spring Boot · MySQL · Vue 3",
    zh: [
      "客户关系管理 CRM",
      "独立开发 · 企业内网已上线",
      "把客户建档、跟进提醒、离职交接和 ERP 档案同步放在同一个流程里。",
      "销售离职时，客户档案能转给新同事，未完成的提醒和待办也需要有人接手。",
      "停用账号时，向具备接收资格的上级移交客户和未完成的跟进安排，保留历史记录。跨系统建档超时时暂停重发，按预留编码核对远端档案。",
      "为 Excel 导入设计了 5,000 条模拟门店数据的集成测试。同一批次按相同选项重复确认时，系统返回原回执。与产品经理在同一仓库维护需求、原型和验收用例，让开发和测试按同一版本核对看板如何区分零回款、数据不全和无权查看。",
    ],
    en: [
      "Customer CRM",
      "Solo build · Live on intranet",
      "Customer onboarding, follow-ups, account handovers and ERP sync.",
      "When a salesperson leaves, open reminders and ERP tasks need a new owner along with the customer account.",
      "On deactivation an eligible manager receives the accounts and open follow-ups. History stays intact. After an ERP timeout, new attempts are paused while the reserved customer code is checked.",
      "Designed an Excel import test with 5,000 simulated stores. A repeat confirmation of the same batch with identical options returns its original receipt. I worked with product to version requirements, prototypes and acceptance cases together so developers and QA could distinguish zero collections from missing or restricted data.",
    ],
  },
  {
    id: "arena",
    stack: "Java · uni-app · Vue 3 · IM",
    zh: [
      "台球赛事系统",
      "独立开发 · 已上线",
      "从报名、分轮对阵到积分结算，让选手在小程序里及时看到赛程变动。",
      "现场临时换桌或调整对手时，选手手机里的旧赛程可能比新通知更晚返回。",
      "后台发出即时消息后，小程序拉取最新赛程，按版本过滤旧响应。断线重连时，主动补拉最新安排。",
      "设计预发验收场景，覆盖两人同时修改赛程、断线重连、漏收通知和跨门店访问等情况。",
    ],
    en: [
      "Billiards events",
      "Solo build · Live",
      "Registration, round pairings and live schedule changes in a mini app.",
      "A change of table or opponent can cause stale schedule responses to arrive after newer ones.",
      "The mini app fetches a new schedule on each message, ignores stale versions and refetches after reconnecting.",
      "Designed pre-release acceptance scenarios covering concurrent edits, reconnection, lost notifications and cross-venue access.",
    ],
  },
];

export function SelectedWork({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(projects[0]);
  const showProject = useCallback((project: (typeof projects)[number]) => {
    setActive(project);
    const modal = dialog.current;
    if (!modal) return;
    modal.setAttribute("closedby", "any");
    if (!modal.open) modal.showModal();
    modal.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    function syncProject() {
      const match = projects.find((item) => window.location.hash === "#project-" + item.id);
      if (match) showProject(match);
      else dialog.current?.close();
    }
    const frame = requestAnimationFrame(syncProject);
    window.addEventListener("hashchange", syncProject);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", syncProject);
    };
  }, [showProject]);

  const detail = active[locale];
  const note = noteForProject(active.id);
  const labels = zh
    ? ["业务问题", "我的实现", "交付与验证"]
    : ["The problem", "My approach", "Delivery and testing"];
  return (
    <section className="folio wrap" id="featured-work" aria-labelledby="featured-work-title">
      <div className="folio-title">
        <h2 id="featured-work-title">{zh ? "精选项目" : "Selected projects"}</h2>
        <a href="#case-study">
          {zh ? "更多案例" : "More work"}
          <Icon name="down" />
        </a>
      </div>
      <div className="folio-grid">
        {projects.map((project) => {
          const [name, status, intro] = project[locale];
          const story = noteForProject(project.id);
          const interactive = story && hasDemo(story);
          const action = interactive ? zh ? "业务演示" : "Try demo" : zh ? "实战复盘" : "Read notes";
          return (
            <article id={"project-" + project.id} className="featured-work-card" key={project.id}>
              <div className="folio-art">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img width="760" height="400" alt="" src={"/art/" + project.id + ".svg"} />
              </div>
              <h3>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => showProject(project)}
                >
                  {name}
                  <Icon name="arrow" />
                </button>
              </h3>
              <p>{intro}</p>
              <div className="folio-foot">
                <small>{status}</small>
                {story && (
                  <a href={notePath(story) + (interactive ? "#demo" : "")} hrefLang="zh-CN"
                    aria-label={action + " · " + name + (zh ? "" : " (in Chinese)")}>
                    {action}
                    <Icon name="right" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <dialog
        ref={dialog}
        className="project-dialog"
        aria-labelledby="focus-title"
        onClose={() => {
          if (!dialog.current?.open && window.location.hash === "#project-" + active.id) {
            window.history.replaceState(window.history.state, "", "#featured-work");
          }
        }}
      >
        <div className="detail-sheet">
          <button
            type="button"
            className="close-dialog"
            aria-label={zh ? "关闭详情" : "Close"}
            onClick={() => dialog.current?.close()}
          >
            <Icon name="close" />
          </button>
          <h2 id="focus-title">{detail[0]}</h2>
          <p>{detail[1]}</p>
          <dl>
            {labels.map((label, i) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{detail[3 + i]}</dd>
              </div>
            ))}
          </dl>
          <p>{active.stack}</p>
          {note && hasDemo(note) && (
            <a href={notePath(note) + "#demo"} hrefLang="zh-CN" className="text-action">
              {zh ? "打开交互式业务演示" : "Try the demo in Chinese"}<Icon name="right" />
            </a>
          )}
          {note && (
            <a href={notePath(note)} hrefLang="zh-CN" className="text-action">
              {zh ? "阅读 FDE 实战复盘" : "Read field notes in Chinese"}<Icon name="right" />
            </a>
          )}
          {active.source && (
            <a className="fy-action strong" href={active.source} target="_blank" rel="noopener noreferrer">
              {zh ? "查看 GitHub 源码" : "Source on GitHub"}
              <Icon name="arrow" />
            </a>
          )}
        </div>
      </dialog>
    </section>
  );
}

const timeline = [
  [
    "2025.08",
    "Vibe Coding 工程师",
    "独立开发并上线供应链、CRM 和台球赛事系统，负责需求梳理、系统联调和验收。将项目级 Skill 纳入 CRM 仓库，通过 AGENTS.md 引用前后端项目宪法，统一多人协作时对代码分层和权限校验的审查标准。",
    "Vibe Coding Engineer",
    "Independently shipped a supply chain system, a CRM and a billiards platform. I versioned shared AI skills in the CRM repository and linked frontend and backend engineering rules from AGENTS.md so reviewers could apply the same checks for service boundaries and authorization.",
  ],
  [
    "2024.09 – 2025.07",
    "Java 全栈 & AI 应用开发工程师",
    "参与短剧与漫剧创作平台开发，接入图像和视频生成模型，处理异步任务并将生成素材关联到作品。",
    "Java Full-Stack & AI Application Engineer",
    "Worked on a platform for short dramas and motion comics. I integrated image and video models, processed jobs asynchronously and linked generated assets to projects.",
  ],
];
export function Experience({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return (
    <section className="experience wrap" id="experience">
      <div>
        <h2>{zh ? "工作经历" : "Experience"}</h2>
        <a className="text-action" href="/fengyu-fde.pdf" download>
          {zh ? "下载简历" : "Download CV (中文)"}
          <Icon name="download" />
        </a>
      </div>
      <ol>
        {timeline.map(([dates, zhTitle, zhBody, enTitle, enBody], i) => (
          <li key={dates}>
            <div>
              <h3>{zh ? zhTitle : enTitle}</h3>
              <span>
                {dates}
                {i === 0 ? (zh ? " – 至今" : " – Present") : ""}
              </span>
            </div>
            <p>{zh ? zhBody : enBody}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function EmailCopy({ address, locale }: { address: string; locale: Locale }) {
  const [result, setResult] = useState<"idle" | "ok" | "error">("idle");
  const zh = locale === "zh";
  const label =
    result === "ok"
      ? zh
        ? "已复制"
        : "Copied"
      : result === "error"
        ? zh
          ? "请手动复制"
          : "Copy manually"
        : zh
          ? "复制邮箱"
          : "Copy email";
  return (
    <button
      type="button"
      className="copy-email"
      title={label}
      aria-label={label + " " + address}
      onBlur={() => setResult("idle")}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(address);
          setResult("ok");
        } catch {
          setResult("error");
        }
      }}
    >
      <Icon name={result === "ok" ? "check" : "copy"} />
      <span role="status">{result !== "idle" ? label : ""}</span>
    </button>
  );
}
