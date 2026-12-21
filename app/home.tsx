"use client";

import { useEffect, useRef, useState } from "react";
import { Mark, Icon, SelectedWork, Experience, Reach } from "./portfolio";
import { ResumeDownload } from "./resume-download";
import { EmailCopy, WeChatID } from "./contact-copy";
import { FieldNotes } from "./field-notes/list";
import { siteCopy, type Locale } from "./site-copy";
import { restoreInitialContactAnchor } from "./contact-context";
import {
  GITHUB_PROFILE_URL,
  FDE_TEMPLATES_URL,
  FDE_LEARNING_URL,
  casePath,
  homeStructuredData,
  jsonLd,
  localePaths,
} from "./seo";

type Theme = "dark" | "light";
const LOCALE_STORAGE_KEY = "fengyu:locale:v1";
const THEME_STORAGE_KEY = "fengyu:theme:v1";
const contactEmails = [
  { label: "QQ MAIL", address: "837911722@qq.com" },
  { label: "GMAIL", address: "wmc837911722@gmail.com" },
];

function ProjectArchive({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const copy = siteCopy[locale];
  const readCase = zh ? "查看完整案例" : "Full case in Chinese";
  const archive = useRef<HTMLDivElement>(null);
  const [allOpen, setAllOpen] = useState(false);

  const toggleAll = () => {
    archive.current?.querySelectorAll("details").forEach((entry) => {
      entry.open = !allOpen;
    });
  };

  const syncArchive = () => {
    setAllOpen(!archive.current?.querySelector("details:not([open])"));
  };

  return (
    <section className="section case-study" id="case-study" aria-labelledby="case-study-title">
      <div className="archive-heading">
        <h2 id="case-study-title">{zh ? "往期项目" : "Project archive"}</h2>
        <button type="button" aria-controls="project-archive" onClick={toggleAll}>
          {allOpen ? (zh ? "全部收起" : "Collapse all") : (zh ? "全部展开" : "Expand all")}
          <Icon name={allOpen ? "fold" : "unfold"} />
        </button>
      </div>
      <div className="project-archive" id="project-archive" ref={archive}>
        {copy.caseStudy.projects.map((project) => (
          <details
            className="archive-entry"
            key={project.id}
            data-case-id={project.id}
            id={`case-${project.id}`}
            onToggle={syncArchive}
          >
            <summary>
              <span className="archive-meta">
                <span className="archive-year">{project.year}</span>
                <span className="archive-role">{project.role}</span>
              </span>
              <strong>{project.title}</strong>
              <span className="archive-overview">{project.overview}</span>
              <span className="archive-sign" aria-hidden="true" />
            </summary>
            <div className="archive-body">
              <dl>
                <div>
                  <dt>{zh ? "我的工作" : "My work"}</dt>
                  <dd>{project.contribution}</dd>
                </div>
                <div>
                  <dt>{zh ? "技术栈" : "Stack"}</dt>
                  <dd>{project.facts.find((fact) => fact.id === "stack")?.value}</dd>
                </div>
              </dl>
              <div className="archive-actions">
                <a
                  href={casePath(project.id)}
                  hrefLang="zh-CN"
                  aria-label={`${readCase} · ${project.title}`}
                >
                  {readCase}<Icon name="arrow" />
                </a>
              </div>
            </div>
          </details>
        ))}
      </div>
      <p className="archive-note">{copy.caseStudy.disclosure}</p>
    </section>
  );
}


export type HomeProps = {
  initialLocale?: Locale;
};

export default function Home({ initialLocale = "zh" }: HomeProps) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [theme, setTheme] = useState<Theme>("dark");
  const [preferenceAnnouncement, setPreferenceAnnouncement] = useState("");
  const copy = siteCopy[locale];
  const structuredData = homeStructuredData(locale);
  const zh = locale === "zh";
  const [menuOpen,setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    document.querySelector<HTMLAnchorElement>("#primary-nav a")?.focus({preventScroll:true});
    const dismiss = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== "Escape") return;
      if (event instanceof PointerEvent && (event.target as Element).closest(".fy-header")) return;
      setMenuOpen(false);
      if (event instanceof KeyboardEvent) menuButton.current?.focus();
    };
    const closeOnLink = (event: Event) => {
      if (event.target instanceof Element && event.target.closest("#primary-nav a")) setMenuOpen(false);
    };
    document.addEventListener("click", closeOnLink);
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      document.removeEventListener("click", closeOnLink);
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [menuOpen]);

  const toggleLocale = () => {
    const nextLocale: Locale = locale === "zh" ? "en" : "zh";
    document.documentElement.lang = nextLocale === "zh" ? "zh-CN" : "en";
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Storage can be unavailable in privacy-restricted browsers.
    }
    setLocale(nextLocale);
    setPreferenceAnnouncement(
      siteCopy[nextLocale].preferences[
        nextLocale === "en" ? "changedToEnglish" : "changedToChinese"
      ],
    );
    window.location.assign(`${localePaths[nextLocale]}${window.location.search}${window.location.hash}`);
  };

  const toggleTheme = () => {
    const nextTheme: Theme = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    root.dataset.theme = nextTheme;
    root.style.colorScheme = nextTheme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // The visible theme still changes when persistence is unavailable.
    }
    const themeColor = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    if (themeColor) {
      themeColor.content = nextTheme === "dark" ? "#0c1526" : "#fafbf9";
    }
    setTheme(nextTheme);
  };

  useEffect(() => {
    const root = document.documentElement;
    const frame = window.requestAnimationFrame(() => {
      setTheme(root.dataset.theme === "light" ? "light" : "dark");
      root.lang = initialLocale === "zh" ? "zh-CN" : "en";
    });
    return () => window.cancelAnimationFrame(frame);
  }, [initialLocale]);

  useEffect(() => {
    if (window.location.hash !== "#contact") return;
    const initialUrl = window.location.href;
    const controller = new AbortController();
    const stop = () => controller.abort();
    const options = { signal: controller.signal, once: true };
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
      window.addEventListener(event, stop, options);
    }
    const restore = () => restoreInitialContactAnchor(initialUrl, controller.signal.aborted);
    const frame = window.requestAnimationFrame(restore);
    window.addEventListener("load", restore, options);
    return () => {
      window.cancelAnimationFrame(frame);
      stop();
    };
  }, []);

  return (
    <main className="portfolio" lang={locale === "zh" ? "zh-CN" : "en"}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
      />
      <div className="scroll-progress" aria-hidden="true" />

      <header className="fy-header" onBlur={event=>{
        if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
      }}>
        <div className="wrap fy-bar">
          <a className="fy-brand" href="#top" aria-label={copy.header.home} onClick={()=>setMenuOpen(false)}>
            <Mark/><span>Fengyu</span>
          </a>
          <nav aria-label={copy.header.navLabel} id="primary-nav" data-open={menuOpen}>
            <a href="#featured-work">{zh?"精选项目":"Projects"}</a>
            <a href="#experience">{zh?"工作经历":"Experience"}</a>
            <a href="#field-notes">{zh?"实战复盘":"Field notes"}</a>
            <a href="#vibe-coding">Vibe Coding</a>
            <a href="#case-study">{copy.header.caseStudy}</a>
            <a className="menu-contact" href="#contact">{zh?"联系我":"Contact"}</a>
          </nav>
          <div
            className="header-controls"
            role="group"
            aria-label={copy.preferences.group}
          >
            <button
              className="preference-control language-control"
              type="button"
              onClick={toggleLocale}
              aria-label={
                locale === "zh"
                  ? copy.preferences.switchToEnglish
                  : copy.preferences.switchToChinese
              }
            >
              <span aria-hidden="true" lang={locale === "zh" ? "en" : "zh-CN"}>
                {locale === "zh" ? "EN" : "中"}
              </span>
            </button>
            <button
              className="preference-control theme-control"
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? copy.preferences.switchToLight
                  : copy.preferences.switchToDark
              }
              aria-pressed={theme === "light"}
              title={
                theme === "dark"
                  ? copy.preferences.switchToLight
                  : copy.preferences.switchToDark
              }
            >
              <Icon name={theme==="dark"?"sun":"moon"}/>
            </button>
            <a className="nav-contact" href="#contact" onClick={()=>setMenuOpen(false)}>
              {zh?"联系我":"Contact"}<Icon name="arrow"/>
            </a>
            <button ref={menuButton} type="button" aria-controls="primary-nav" aria-expanded={menuOpen}
              className="nav-toggle" aria-label={zh?"导航菜单":"Navigation menu"} onClick={()=>setMenuOpen(!menuOpen)}>
              <Icon name={menuOpen?"close":"menu"}/>
            </button>
          </div>
        </div>
        <span className="sr-only" role="status" aria-live="polite">
          {preferenceAnnouncement}
        </span>
      </header>

      <section className="intro-view" id="top">
        <div className="view-art" aria-hidden="true"/>
        <div className="wrap">
          <div className="introduction">
            <h1 className="hello">{zh ? <>你好，我是<span>风雨</span></> : <>Hi, I’m <span>Fengyu</span></>}</h1>
            <div className="role-line">
              <strong>{zh ? "前沿部署工程师" : "Forward Deployed Engineer"} <b>FDE</b></strong>
              <span><Icon name="pin"/>{zh?"杭州":"Hangzhou"}</span>
            </div>
            <p>{zh
              ? "正在寻找全职 FDE 岗位。我用 Java、Python 和 AI Agent 开发企业应用，独立完成了供应链、CRM 和赛事系统从需求梳理到上线的工作。"
              : "I’m looking for a full-time FDE role. I build enterprise apps and AI agents with Java and Python. I took three systems from requirements to launch."}</p>
            <Reach locale={locale} />
            <div className="intro-actions">
              <ResumeDownload locale={locale} primary />
              <a className="fy-action" href="#featured-work">{zh?"查看项目":"Projects"}<Icon name="down"/></a>
            </div>
            <WeChatID locale={locale} />
          </div>
        </div>
      </section>

      <SelectedWork locale={locale}/>
      <Experience locale={locale}/>
      <FieldNotes locale={locale}/>

      <ProjectArchive locale={locale} />

      <section className="about" id="about">
        <div className="about-copy">
          <h2>{zh?"关于我":"About me"}</h2>
          <p>{zh?"我是风雨，前沿部署工程师。我的工作是把业务难题拆成可验证的步骤，再把模型接入团队每天使用的系统。比如在制造业助手里，查设备手册要能定位原文，查库存则要从仓储系统取数。两种问题出现在同一个对话框里，背后的数据来源各不相同。":"I’m Fengyu, a forward deployed engineer. In my manufacturing assistant, looking up a machine manual calls for a source citation. A stock check needs fresh data from the warehouse. My work is to make both answers easy to get from one conversation."}</p>
        </div>
      </section>

      <section className="section fde-learning" id="fde-learning" aria-labelledby="fde-learning-title">
        <h2 id="fde-learning-title">{copy.header.fdeLearning}</h2>
        <div>
          <p className="fde-learning-intro">{copy.fdeLearning.intro}</p>
          <div className="fde-learning-actions">
            <a
              className="text-action"
              href={FDE_LEARNING_URL}
              hrefLang="zh-CN"
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.fdeLearning.primaryCta}
              <Icon name="arrow" />
              <span className="sr-only">{copy.fdeLearning.newWindow}</span>
            </a>
            <a
              className="text-action"
              href={FDE_TEMPLATES_URL}
              hrefLang="zh-CN"
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.fdeLearning.repositoryCta}
              <Icon name="arrow" />
              <span className="sr-only">{copy.fdeLearning.newWindow}</span>
            </a>
          </div>
        </div>
      </section>

      <section className="contact" id="contact">
        <h2 id="contact-title" tabIndex={-1}>{zh?"联系我":"Get in touch"}</h2>
        <div className="contact-bottom">
          <div className="contact-copy">
            <p>{zh
              ? "求职意向为杭州全职 FDE，方向是企业 AI 应用与业务系统集成。欢迎通过邮箱或微信发送职位介绍。"
              : "I’m looking for a full-time FDE role in Hangzhou, focused on enterprise AI and systems integration. Send me the job description by email or WeChat."}</p>
            <div className="contact-email-list" aria-label={copy.contact.emailListLabel}>
              {contactEmails.map(({ label, address }) => (
                <div className="email-row" key={address}>
                <a
                  className="contact-email"
                  href={`mailto:${address}?subject=${encodeURIComponent(copy.contact.mailSubject)}`}
                  aria-label={`${copy.contact.emailAria} ${address} (${label})`}
                >
                  <span className="contact-email-label">{label}</span><strong>{address}</strong><span className="contact-email-arrow" aria-hidden="true">↗</span>
                </a>
                <EmailCopy address={address} locale={locale}/>
                </div>
              ))}
            </div>
          </div>
          <div className="contact-actions">
            <WeChatID locale={locale} />
            <details className="qr-disclosure"><summary>{zh?"微信二维码":"WeChat QR code"}</summary>
            <figure className="contact-wechat">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="contact-wechat-qr"
                src="/contact/wechat-fengyu.jpg"
                alt={copy.contact.wechatImageAlt}
                width={752}
                height={752}
                loading="lazy"
                decoding="async"
              />
              <figcaption>
                <span>{copy.contact.wechatLabel}</span>
                <strong>{copy.contact.wechatTitle}</strong>
                <p>{copy.contact.wechatNote}</p>
              </figcaption>
            </figure>
            </details>
          </div>
        </div>
      </section>

      <footer>
        <p>© 2026 风雨</p>
        <a href="mailto:837911722@qq.com">837911722@qq.com</a>
        <div className="footer-links">
          <a href={GITHUB_PROFILE_URL} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <a href="#fde-learning">{copy.header.fdeLearning}</a>
          <a href="#top">{copy.footer.backToTop}</a>
        </div>
      </footer>
    </main>
  );
}
