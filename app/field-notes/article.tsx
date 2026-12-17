import { absoluteSiteUrl, jsonLd, localePaths } from "../seo";
import { noteMetadata, notePath, notes, projectPath, vibeNote, type Note } from "./catalog";
import { packSize } from "./pack-size";
import { customerHandover } from "./customer-handover";
import { ticketDispatch } from "./ticket-dispatch";
import { liveSchedule } from "./live-schedule";
import { productResearch } from "./product-research";
import { factoryQA } from "./factory-qa";
import { verificationLoop } from "./verification-loop";
import type { Story } from "./types";

const stories: Record<Note["slug"], Story> = {
  "pack-size": packSize,
  "customer-handover": customerHandover,
  "ticket-dispatch": ticketDispatch,
  "live-schedule": liveSchedule,
  "product-research": productResearch,
  "factory-qa": factoryQA,
  "verification-loop": verificationLoop,
};

export default function FieldNote({ note }: { note: Note }) {
  const story = stories[note.slug];
  const meta = noteMetadata(note);
  const next = notes[(notes.findIndex((entry) => entry.slug === note.slug) + 1) % notes.length];
  const indexPath = note.slug === vibeNote.slug ? "/#vibe-coding" : "/#field-notes";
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
        </div>
      </header>
      <article className="wrap note-article">
        <header className="note-heading">
          <h1>{note.title}</h1>
          <p>{note.topic} / {story.role}</p>
        </header>
        <div className="note-layout">
          <p className="note-lead">{story.lead}</p>
          <nav aria-label="本文目录" className="note-contents">
            <strong>本文目录</strong>
            <ol>
              {story.chapters.map((chapter, i) => (
                <li key={chapter.title}><a href={`#part-${i + 1}`}>{chapter.title}</a></li>
              ))}
              <li><a href="#checks">验收推演</a></li>
              <li><a href="#reflection">复盘与取舍</a></li>
            </ol>
          </nav>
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
                        <tr key={key}><th scope="row">{key}</th><td>{value}</td><td>{result}</td></tr>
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
            </section>
            <div className="note-end">
              <a href={indexPath}>返回 {meta.series}</a>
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
