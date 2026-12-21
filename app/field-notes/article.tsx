import { ResumeDownload } from "../resume-download";
import { WeChatID } from "../contact-copy";
import { absoluteSiteUrl, jsonLd, localePaths } from "../seo";
import { fdeNotes, hasDemo, noteMetadata, notePath, projectPath, vibeNotes, type Note } from "./catalog";
import { packSize } from "./pack-size";
import { customerHandover } from "./customer-handover";
import { ticketDispatch } from "./ticket-dispatch";
import { liveSchedule } from "./live-schedule";
import { productResearch } from "./product-research";
import { factoryQA } from "./factory-qa";
import { verificationLoop } from "./verification-loop";
import { projectConstitution } from "./project-constitution";
import { productContext } from "./product-context";
import { pairedReview } from "./paired-review";
import { permissionCheck } from "./permission-check";
import { botWorkflow } from "./bot-workflow";
import { Simulation } from "./simulations";
import { Contents } from "./contents";
import type { Story } from "./types";

const stories: Record<Note["slug"], Story> = {
  "pack-size": packSize,
  "customer-handover": customerHandover,
  "ticket-dispatch": ticketDispatch,
  "live-schedule": liveSchedule,
  "product-research": productResearch,
  "factory-qa": factoryQA,
  "verification-loop": verificationLoop,
  "project-constitution": projectConstitution,
  "product-context": productContext,
  "paired-review": pairedReview,
  "permission-check": permissionCheck,
  "bot-workflow": botWorkflow,
};

export default function FieldNote({ note }: { note: Note }) {
  const story = stories[note.slug];
  const meta = noteMetadata(note);
  const fde = "project" in note;
  const series = fde ? fdeNotes : vibeNotes;
  const position = series.findIndex((entry) => entry.slug === note.slug);
  const next = series[position + 1] ?? (fde ? vibeNotes[0] : fdeNotes[0]);
  const indexPath = fde ? "/#field-notes" : "/#vibe-coding";
  const related = {
    "pack-size": ["再试一次跨供应商拆单", "#split"],
    "customer-handover": ["权限复盘 · 为什么不能把客户分给自己？", "/field-notes/permission-check/"],
    "ticket-dispatch": ["协作复盘 · 一张工单怎么分给多个智能体？", "/field-notes/bot-workflow/"],
    "permission-check": ["动手试一试 · 公海分配", "/field-notes/customer-handover/#assignment"],
    "product-context": ["动手试一试 · 离职时提醒交给谁？", "/field-notes/customer-handover/#demo"],
    "paired-review": ["赛事复盘 · 手机为何又显示旧桌号？", "/field-notes/live-schedule/"],
    "bot-workflow": ["运行记录 · Bot 回报完成，代表什么？", "/field-notes/ticket-dispatch/#part-5"],
    "live-schedule": ["交叉评审 · 如何复现一次迟到的响应？", "/field-notes/paired-review/"],
  } as Partial<Record<Note["slug"], [string, string]>>;
  const link = related[note.slug];
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: note.title,
    description: note.summary,
    inLanguage: "zh-CN",
    mainEntityOfPage: meta.canonical,
    image: meta.image,
    author: { "@type": "Person", name: "风雨", url: absoluteSiteUrl("/") },
    articleSection: meta.series,
  };
  return (
    <main className="field-note" lang="zh-CN" id="start">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <header className="note-bar">
        <div className="wrap">
          <a href={localePaths.zh} aria-label="风雨首页">风雨</a>
          <a href={indexPath}>{meta.series}</a>
          <a href={"project" in note ? projectPath(note) : "/#field-notes"}>
            {"project" in note ? "项目概览" : "FDE 复盘"}
          </a>
          <WeChatID locale="zh" />
        </div>
      </header>
      <article className="wrap note-article">
        <header className="note-heading">
          <h1>{note.title}</h1>
          <p className="note-meta">
            <span>{note.topic} · 第 {position + 1} / {series.length} 篇</span>
            <span>约 {note.minutes} 分钟</span>
            <span>{story.role}</span>
          </p>
          <p className="note-lead">{story.lead}</p>
        </header>
        {hasDemo(note) && <Simulation supply={note.slug === "pack-size"} />}
        {note.slug === "permission-check" && link && <a className="note-case-link" href={link[1]}>{link[0]} →</a>}
        <div className="note-layout">
          <Contents entries={[
            ...(hasDemo(note) ? [{ id: "demo", title: "交互式业务演示" }] : []),
            ...story.chapters.map((chapter, i) => ({ id: "part-" + (i + 1), title: chapter.title })),
            { id: "checks", title: "验收推演" },
            { id: "reflection", title: "复盘与取舍" },
          ]} />
          <div className="note-copy">
            {story.chapters.map(({ title, paragraphs, table }, i) => (
              <section key={title} id={`part-${i + 1}`}>
                <h2>{title}</h2>
                {paragraphs.map((p) => <p key={p}>{p}</p>)}
                {table && (
                  <table>
                    <caption>{table.caption}</caption>
                    <thead><tr>{table.columns.map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
                    <tbody>
                      {table.rows.map(([key, value, result]) => (
                        <tr key={key}><th scope="row">{key}</th><td data-label={table.columns[1]}>{value}</td><td data-label={table.columns[2]}>{result}</td></tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            ))}
            <section id="checks">
              <h2>验收推演</h2>
              {story.checks.map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </section>
            <section id="reflection">
              <h2>复盘与取舍</h2>
              <p>{story.lesson}</p>
              <p className="note-evidence">{story.evidence}</p>
              {link && <a className="note-case-link" href={link[1]}>{link[0]} →</a>}
            </section>
            <div className="note-end">
              <a href={indexPath}>返回 {meta.series}</a>
              <ResumeDownload locale="zh" article />
              <a href="#start">回到顶部</a>
            </div>
            <a className="note-next" href={notePath(next)}>
              <span>下一篇 · {next.topic}</span>
              <strong>{next.title}</strong>
            </a>
          </div>
        </div>
      </article>
    </main>
  );
}
