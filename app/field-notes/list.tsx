import { Icon } from "../portfolio";
import type { Locale } from "../site-copy";
import { fdeNotes, hasDemo, notePath, vibeNotes, type Note } from "./catalog";

function ReadingList({ items, zh }: { items: readonly Note[]; zh: boolean }) {
  return (
    <ol className="notes-list">
      {items.map((note) => (
        <li key={note.slug}>
          <a href={notePath(note)} hrefLang="zh-CN">
            <span>{zh ? note.topic : note.en[0]}</span>
            <strong>{zh ? note.title : note.en[1]}</strong>
            <small>{note.minutes}{zh ? " 分钟" : " min"}</small>
            <Icon name="right" />
          </a>
        </li>
      ))}
    </ol>
  );
}

export function FieldNotes({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return (
    <>
      <section id="field-notes" className="wrap notes-index" aria-labelledby="notes-title">
        <div className="notes-intro">
          <h2 id="notes-title">{zh ? "FDE 实战复盘" : "FDE field notes"}</h2>
          <p>{zh
            ? "一笔退货、一次交接，换一个条件，结果会怎样？先用虚构数据试一遍，再看我如何设计规则、验证结果。"
            : "Change one condition, see the result, then read the reasoning. Demos use fictional data. Articles and demos are in Chinese."}</p>
          <div className="notes-demos">
            {fdeNotes.filter(hasDemo).map((note) => (
              <a key={note.slug} href={notePath(note) + "#demo"} hrefLang="zh-CN">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M10 7.5v9l7-4.5z" fill="currentColor"/></svg>
                {note.project === "scm"
                  ? zh ? "供应链演示 · 退货与拆单" : "Try returns & split orders"
                  : zh ? "CRM 演示 · 交接与分配" : "Try the CRM handover"}
                <Icon name="right" />
              </a>
            ))}
          </div>
        </div>
        <ReadingList items={fdeNotes} zh={zh} />
      </section>
      <section id="vibe-coding" className="wrap notes-index" aria-labelledby="vibe-title">
        <div className="notes-intro">
          <h2 id="vibe-title">{zh ? "Vibe Coding 实战复盘" : "Vibe Coding notes"}</h2>
          <p>{zh
            ? "我给自己的电脑装了 Skill，团队合并代码时却出现了几套写法。后来，我们把 CRM 的开发规则、产品需求和验收用例放进同一个仓库。"
            : "How our CRM team moved from personal AI skills to shared rules, product specs and acceptance tests. Articles in Chinese."}</p>
          <a className="note-case-link" href={notePath(vibeNotes[0])} hrefLang="zh-CN">
            {zh ? "从第一篇开始读" : "Start with the first note"}<Icon name="right" />
          </a>
        </div>
        <ReadingList items={vibeNotes} zh={zh} />
      </section>
    </>
  );
}
