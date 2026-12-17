import { Icon } from "../portfolio";
import type { Locale } from "../site-copy";
import { fdeNotes, notePath, vibeNote } from "./catalog";

export function FieldNotes({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return (
    <>
      <section id="field-notes" className="wrap notes-index" aria-labelledby="notes-title">
        <div className="notes-intro">
          <h2 id="notes-title">{zh ? "FDE 实战复盘" : "FDE field notes"}</h2>
          <p>{zh
            ? "从具体问题出发，写下我如何判断业务规则、处理例外、验证结果。示例使用虚构的人物和数据。"
            : "The decisions behind my projects, with worked examples and acceptance scenarios. Articles in Chinese."}</p>
        </div>
        <ul className="notes-list">
          {fdeNotes.map((note) => (
            <li key={note.slug}>
              <a href={notePath(note)} hrefLang="zh-CN">
                <span>{zh ? note.topic : note.en[0]}</span>
                <strong>{zh ? note.title : note.en[1]}</strong>
                <Icon name="right" />
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section id="vibe-coding" className="wrap notes-index" aria-labelledby="vibe-title">
        <div className="notes-intro">
          <h2 id="vibe-title">{zh ? "Vibe Coding 实战复盘" : "Vibe Coding notes"}</h2>
        </div>
        <a className="notes-feature" href={notePath(vibeNote)} hrefLang="zh-CN">
          <strong>{zh ? vibeNote.title : vibeNote.en[1]}</strong>
          <p>{zh ? vibeNote.summary : "My local Java and architecture skills helped me write consistent code. Our CRM team took it further by keeping shared skills, engineering rules, product requirements and acceptance cases in the same repository. Article in Chinese."}</p>
          <span>{zh ? "阅读完整复盘" : "Read in Chinese"}<Icon name="right" /></span>
        </a>
      </section>
    </>
  );
}
