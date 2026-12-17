"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import { Mark, Icon, SelectedWork, Experience, EmailCopy } from "./portfolio";
import { FieldNotes } from "./field-notes/list";
import { siteCopy, type Locale } from "./site-copy";
import { contactBrief, contactPath, readContactContext, resolveContactContext, restoreInitialContactAnchor, type ContactContext } from "./contact-context";
import {
  GITHUB_PROFILE_URL,
  FDE_LEARNING_REPOSITORY_URL,
  FDE_LEARNING_URL,
  casePath,
  homeStructuredData,
  jsonLd,
  localePaths,
} from "./seo";

type Theme = "dark" | "light";
type PartnerTile = {
  eyebrow: string;
  kind: string;
  mark: string;
  name: string;
  note: string;
};

const LOCALE_STORAGE_KEY = "fengyu:locale:v1";
const THEME_STORAGE_KEY = "fengyu:theme:v1";
const contactEmails = [
  { label: "QQ MAIL", address: "837911722@qq.com" },
  { label: "GMAIL", address: "wmc837911722@gmail.com" },
];

function refreshScrollLayout() {
  void import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
    ScrollTrigger.refresh(true);
  }).catch(() => {
    // Native links and disclosures remain usable if animation loading fails.
  });
}

function PartnerTileContent({ tile }: { tile: PartnerTile }) {
  return (
    <>
      <span className="brand-eyebrow">{tile.eyebrow}</span>
      <strong className="brand-mark">{tile.mark}</strong>
      <span className="brand-name">{tile.name}</span>
      <small>{tile.note}</small>
      {tile.kind === "cta" ? <span className="brand-arrow" aria-hidden="true">→</span> : null}
    </>
  );
}

function PartnerRibbonTile({ tile }: { tile: PartnerTile }) {
  return (
    <div className="partner-ribbon-tile" data-kind={tile.kind}>
      <strong className="partner-ribbon-mark">{tile.mark}</strong>
      <span className="partner-ribbon-name">{tile.name}</span>
      <span className="sr-only">{tile.note}</span>
    </div>
  );
}

function ProjectArchive({
  locale,
  selectContact,
}: {
  locale: Locale;
  selectContact: (event: MouseEvent<HTMLAnchorElement>, context: ContactContext) => void;
}) {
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
    refreshScrollLayout();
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
                <a
                  className="system-case-cta"
                  href={contactPath(locale, { kind: "case", id: project.id })}
                  onClick={(event) => selectContact(event, { kind: "case", id: project.id })}
                  aria-label={`${copy.caseStudy.discuss} · ${project.title}`}
                >
                  {copy.caseStudy.discuss}<Icon name="right" />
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
  const pageRef = useRef<HTMLElement>(null);
  const copyResetRef = useRef<number | null>(null);
  const copyAttemptRef = useRef(0);
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [theme, setTheme] = useState<Theme>("dark");
  const [preferenceAnnouncement, setPreferenceAnnouncement] = useState("");
  const [isPartnerMarqueePaused, setIsPartnerMarqueePaused] = useState(false);
  const [copyState, setCopyState] = useState<
    "idle" | "copying" | "copied" | "failed"
  >("idle");
  const copy = siteCopy[locale];
  const structuredData = homeStructuredData(locale);
  const [contactContext, setContactContext] = useState<ContactContext | null>(null);
  const selectedContact = resolveContactContext(locale, contactContext);
  const collaborationBrief = contactBrief(locale, contactContext);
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
  const partnerFooterTiles = copy.partners.tiles.filter(
    (tile) => tile.kind === "policy" || tile.kind === "cta",
  );

  const resetBriefStatus = () => {
    copyAttemptRef.current += 1;
    if (copyResetRef.current !== null) {
      window.clearTimeout(copyResetRef.current);
      copyResetRef.current = null;
    }
    setCopyState("idle");
  };

  const selectContact = (event: MouseEvent<HTMLAnchorElement>, context: ContactContext) => {
    // Keep open-in-new-tab, modified clicks and the non-JS link working normally.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    resetBriefStatus();
    setContactContext(context);
    const destination = contactPath(locale, context);
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== destination) {
      window.history.pushState(null, "", destination);
    }
    const section = document.getElementById("contact");
    section?.scrollIntoView({ behavior: "instant", block: "start" });
    document.getElementById("contact-title")?.focus({ preventScroll: true });
  };

  const clearContact = () => {
    resetBriefStatus();
    setContactContext(null);
    window.history.pushState(null, "", contactPath(locale));
    document.getElementById("contact-title")?.focus({ preventScroll: true });
  };

  useEffect(() => {
    const synchronizeContact = () => {
      copyAttemptRef.current += 1;
      if (copyResetRef.current !== null) {
        window.clearTimeout(copyResetRef.current);
        copyResetRef.current = null;
      }
      setContactContext(readContactContext(window.location.search));
      setCopyState("idle");
    };
    if (["#services", "#partners", "#process"].includes(window.location.hash)) {
      const panel = document.querySelector<HTMLDetailsElement>(".cooperation");
      if (panel) panel.open = true;
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({behavior:"instant"});
    }
    const frame = window.requestAnimationFrame(synchronizeContact);
    window.addEventListener("popstate", synchronizeContact);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("popstate", synchronizeContact);
    };
  }, []);

  const copyCollaborationBrief = async () => {
    const attempt = ++copyAttemptRef.current;
    const fallbackCopy = () => {
      const textArea = document.createElement("textarea");
      textArea.value = collaborationBrief;
      textArea.setAttribute("readonly", "");
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";

      try {
        document.body.appendChild(textArea);
        textArea.select();
        return document.execCommand("copy");
      } catch {
        return false;
      } finally {
        textArea.remove();
      }
    };

    setCopyState("copying");
    if (copyResetRef.current !== null) {
      window.clearTimeout(copyResetRef.current);
      copyResetRef.current = null;
    }

    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(collaborationBrief);
        copied = true;
      } else {
        copied = fallbackCopy();
      }
    } catch {
      copied = fallbackCopy();
    }

    if (attempt !== copyAttemptRef.current) return;
    setCopyState(copied ? "copied" : "failed");
    copyResetRef.current = window.setTimeout(() => setCopyState("idle"), 3200);
  };

  const toggleLocale = () => {
    copyAttemptRef.current += 1;
    const nextLocale: Locale = locale === "zh" ? "en" : "zh";
    document.documentElement.lang = nextLocale === "zh" ? "zh-CN" : "en";
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Storage can be unavailable in privacy-restricted browsers.
    }
    if (copyResetRef.current !== null) {
      window.clearTimeout(copyResetRef.current);
      copyResetRef.current = null;
    }
    setCopyState("idle");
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
    const frame = window.requestAnimationFrame(refreshScrollLayout);
    return () => window.cancelAnimationFrame(frame);
  }, [contactContext]);

  useEffect(() => {
    document.title = copy.seo.title;
    const description = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );
    if (description) description.content = copy.seo.description;

    let disposed = false;
    const frame = window.requestAnimationFrame(() => {
      void import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        if (!disposed) ScrollTrigger.refresh();
      });
    });
    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
    };
  }, [copy.seo.description, copy.seo.title, locale]);

  useEffect(
    () => () => {
      if (copyResetRef.current !== null) {
        window.clearTimeout(copyResetRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    let disposed = false;
    let disposeAnimations = () => {};
    let contactFrame: number | null = null;
    const initialUrl = window.location.href;
    let contactNavigationInterrupted = false;
    let removeContactRefreshListener = () => {};
    const scheduleContactLanding = () => {
      if (disposed || contactNavigationInterrupted || window.location.hash !== "#contact" || window.location.href !== initialUrl) return;
      if (contactFrame !== null) window.cancelAnimationFrame(contactFrame);
      contactFrame = window.requestAnimationFrame(() => restoreInitialContactAnchor(initialUrl, contactNavigationInterrupted));
    };
    const contactInterruptEvents = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const stopWatchingContactNavigation = () => {
      contactInterruptEvents.forEach((event) => window.removeEventListener(event, interruptContactNavigation));
      window.removeEventListener("load", scheduleContactLanding);
      window.removeEventListener("pageshow", scheduleContactLanding);
      removeContactRefreshListener();
    };
    const interruptContactNavigation = () => {
      contactNavigationInterrupted = true;
      stopWatchingContactNavigation();
    };
    contactInterruptEvents.forEach((event) => window.addEventListener(event, interruptContactNavigation, { passive: true }));
    window.addEventListener("load", scheduleContactLanding);
    window.addEventListener("pageshow", scheduleContactLanding);

    async function startAnimations() {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);

      if (disposed || !pageRef.current) return;

      document.documentElement.removeAttribute("data-motion");
      gsap.registerPlugin(ScrollTrigger);
      // ScrollTrigger may refresh again on load and restore an earlier scroll
      // position. Keep the initial anchor through those real layout events,
      // stopping as soon as the visitor takes control.
      if (!contactNavigationInterrupted) {
        ScrollTrigger.addEventListener("refresh", scheduleContactLanding);
        removeContactRefreshListener = () => ScrollTrigger.removeEventListener("refresh", scheduleContactLanding);
      }
      const select = gsap.utils.selector(pageRef);
      const media = gsap.matchMedia();

      media.add(
        {
          desktop: "(min-width: 800px)",
          mobile: "(max-width: 799px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { desktop, reduceMotion } = context.conditions as {
            desktop: boolean;
            reduceMotion: boolean;
          };

          if (reduceMotion) return;

          gsap.to(select(".scroll-progress"), {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: pageRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.2,
            },
          });

          gsap.to(select(".ticker-track"), {
            xPercent: -33.333,
            ease: "none",
            scrollTrigger: {
              trigger: select(".ticker")[0],
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          });

          if (desktop) {
            const scene = select(".view-art")[0];
            const drift = gsap.quickTo(scene, "x", { duration: 1.2, ease: "power2.out" });
            const follow = (e: PointerEvent) => {
              if (e.clientY < window.innerHeight && window.scrollY < window.innerHeight) {
                drift(10 * (e.clientX / window.innerWidth - 0.5));
              }
            };
            window.addEventListener("pointermove", follow, { passive: true });
            return () => window.removeEventListener("pointermove", follow);
          }
        },
        pageRef,
      );

      disposeAnimations = () => media.revert();
      ScrollTrigger.refresh();
    }

    void startAnimations().catch(() => {
      document.documentElement.removeAttribute("data-motion");
    }).finally(() => {
      scheduleContactLanding();
    });

    return () => {
      disposed = true;
      if (contactFrame !== null) window.cancelAnimationFrame(contactFrame);
      stopWatchingContactNavigation();
      document.documentElement.removeAttribute("data-motion");
      disposeAnimations();
    };
  }, []);

  return (
    <main className="portfolio" ref={pageRef} lang={locale === "zh" ? "zh-CN" : "en"}>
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
            <a href="#fde-learning">{copy.header.fdeLearning}</a>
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
            <p>{zh ? "我用 Java、Python 和 AI Agent 开发企业应用。独立开发并上线了供应链、CRM 和台球赛事系统。" : "I build practical tools with Java, Python and AI agents. I independently shipped a supply chain system, a CRM and a billiards platform."}</p>
            <div className="intro-actions">
              <a className="fy-action strong" href="#featured-work">{zh?"查看项目":"View projects"}<Icon name="down"/></a>
              <a className="fy-action" href="/fengyu-fde.pdf" download><Icon name="download"/>{zh?"下载简历":"CV (中文)"}</a>
            </div>
          </div>
        </div>
      </section>

      <SelectedWork locale={locale}/>
      <Experience locale={locale}/>
      <FieldNotes locale={locale}/>

      <ProjectArchive locale={locale} selectContact={selectContact} />

      <section className="about" id="about">
        <div className="about-copy">
          <h2>{zh?"关于我":"About me"}</h2>
          <p>{zh?"我是风雨，前沿部署工程师。我的工作是把业务难题拆成可验证的步骤，再把模型接入团队每天使用的系统。比如在制造业助手里，查设备手册要能定位原文，查库存则要从仓储系统取数。两种问题出现在同一个对话框里，背后的数据来源各不相同。":"I’m Fengyu, a forward deployed engineer. In my manufacturing assistant, looking up a machine manual calls for a source citation. A stock check needs fresh data from the warehouse. My work is to make both answers easy to get from one conversation."}</p>
        </div>
        <details className="cooperation" onToggle={refreshScrollLayout}>
          <summary>{zh?"聊聊合作方式与交付范围":"Services and collaboration"}</summary>
          <section className="ticker" aria-label={copy.ticker.aria}>
            <div className="ticker-track">
              {[0, 1, 2].map((group) => (
                <div className="ticker-group" key={group} aria-hidden={group > 0}>
                  {copy.ticker.items.map((item, index) => (
                    <span className="ticker-item" key={`${group}-${index}`}>
                      <span>{item}</span>
                      <i aria-hidden="true" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </section>

          <section className="section services" id="services">
            <h3>{zh?"开发服务":"Services"}</h3>
            <div className="service-list">
              {copy.services.map((service) => (
                <a
                  className="service-card"
                  href={contactPath(locale, { kind: "service", id: service.id })}
                  onClick={(event) => selectContact(event, { kind: "service", id: service.id })}
                  key={service.id}
                  aria-label={`${copy.serviceAria}: ${service.title}`}
                >
                  <div className="service-number">{service.number}</div>
                  <div className="service-main">
                    <p className="service-type">{service.tag}</p>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                  </div>
                  <ul>
                    {service.items.map((item, index) => <li key={index}>{item}</li>)}
                  </ul>
                  <span className="card-arrow" aria-hidden="true">
                    <span className="card-arrow-glyph">↗</span>
                  </span>
                </a>
              ))}
            </div>
          </section>

          <section className="section partners" id="partners" aria-labelledby="partners-title">
            <h3 id="partners-title">{copy.partners.labelLocal}</h3>
            <p className="partner-intro">{copy.partners.intro}</p>
            <div className="partner-marquee-toolbar">
              <button
                className="partner-marquee-toggle"
                type="button"
                aria-controls="experience-ribbon-stack"
                aria-pressed={isPartnerMarqueePaused}
                onClick={() => setIsPartnerMarqueePaused((paused) => !paused)}
              >
                {copy.partners.pauseMotion}
              </button>
            </div>
            <div className="partner-marquee-shell">
              <div
                className={`partner-marquee${isPartnerMarqueePaused ? " is-paused" : ""}`}
                aria-label={copy.partners.aria}
                role="group"
              >
                <div className="partner-ribbon-stack" id="experience-ribbon-stack">
                  {copy.partners.rows.map((row, rowIndex) => (
                    <div
                      className={`partner-ribbon-lane${rowIndex === 1 ? " partner-ribbon-lane--reverse" : ""}`}
                      key={row.id}
                      role="group"
                      aria-label={row.label}
                    >
                      <div className="partner-ribbon-track">
                        {[0, 1].map((groupIndex) => (
                          <ul
                            className="partner-ribbon-group"
                            aria-hidden={groupIndex === 1 ? true : undefined}
                            inert={groupIndex === 1 ? true : undefined}
                            key={groupIndex}
                          >
                            {row.items.map((tile) => (
                              <li className="partner-ribbon-item" key={tile.id}>
                                <PartnerRibbonTile tile={tile} />
                              </li>
                            ))}
                          </ul>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="partner-wall-footer">
              {partnerFooterTiles.map((tile) => tile.kind === "cta" ? (
                <a className="brand-tile brand-tile--cta" href="#contact" key={tile.id}>
                  <PartnerTileContent tile={tile} />
                </a>
              ) : (
                <article className={`brand-tile brand-tile--${tile.kind}`} key={tile.id}>
                  <PartnerTileContent tile={tile} />
                </article>
              ))}
            </div>
          </section>

          <section className="section process" id="process">
            <h3>{zh?"合作方式":"How I work"}</h3>
            <ol className="steps">
              {copy.process.steps.map((step) => (
                <li className="section-reveal" key={step.id}>
                  <span className="step-number">{step.number}</span><span className="step-tag">{step.tag}</span>
                  <div><h3>{step.title}</h3><p>{step.description}</p></div>
                </li>
              ))}
            </ol>
          </section>

        </details>
      </section>

      <section className="section fde-learning" id="fde-learning" aria-labelledby="fde-learning-title">
        <h2 id="fde-learning-title">{zh?"FDE 教程":"FDE field guide"}</h2>
        <p className="fde-learning-intro">{zh?"我把从理解业务到上线验收的过程写成了一套中文教程，包含 3 个递进式项目和可复用的交付模板。":"My Chinese-language guide to field engineering, with three hands-on projects and reusable templates for discovery, evaluation and delivery."}</p>
            <div className="fde-learning-actions">
              <a
                className="fde-learning-link fde-learning-link--primary"
                href={FDE_LEARNING_URL}
                hrefLang="zh-CN"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{copy.fdeLearning.primaryCta}</span>
                <span aria-hidden="true">↗</span>
                <span className="sr-only">{copy.fdeLearning.newWindow}</span>
              </a>
              <a
                className="fde-learning-link"
                href={FDE_LEARNING_REPOSITORY_URL}
                hrefLang="zh-CN"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{copy.fdeLearning.repositoryCta}</span>
                <span aria-hidden="true">↗</span>
                <span className="sr-only">{copy.fdeLearning.newWindow}</span>
              </a>
            </div>
        <details className="fde-learning-details" onToggle={refreshScrollLayout}>
          <summary>{copy.fdeLearning.expandLabel}</summary>
            <p className="fde-learning-audience">
              <strong>{copy.fdeLearning.audienceLabel}</strong>
              <span>{copy.fdeLearning.audience}</span>
            </p>
        <dl className="fde-learning-facts section-reveal">
          {copy.fdeLearning.facts.map((fact) => (
            <div key={fact.id}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>

        <ol className="fde-learning-path" aria-label={copy.fdeLearning.pathLabel}>
          {copy.fdeLearning.stages.map((stage) => (
            <li className="section-reveal" key={stage.id}>
              <span>{stage.number}</span>
              <h3>{stage.title}</h3>
              <p>{stage.description}</p>
            </li>
          ))}
        </ol>

        <article className="fde-learning-capstone section-reveal">
          <div className="fde-learning-capstone-copy">
            <p className="kicker">{copy.fdeLearning.capstoneLabel}</p>
            <h3>{copy.fdeLearning.capstoneTitle}</h3>
            <p>{copy.fdeLearning.capstoneBody}</p>
          </div>
          <div className="fde-learning-proof">
            <strong>{copy.fdeLearning.proofLabel}</strong>
            <p>{copy.fdeLearning.proof}</p>
            <small>{copy.fdeLearning.disclaimer}</small>

          </div>
        </article>
        </details>
      </section>

      <section className="contact" id="contact">
        <h2 id="contact-title" tabIndex={-1}>{zh?"联系我":"Get in touch"}</h2>
        <div className="contact-bottom section-reveal">
          <div className="contact-copy">
            <p>{zh?"欢迎交流 FDE 岗位、AI 应用与项目合作。":"Get in touch about FDE roles, AI applications or project work."}</p>
            {selectedContact ? (
              <div className="contact-context" role="status" aria-live="polite">
                <span>{copy.contact.contextLabel}: <strong>{selectedContact.title}</strong></span>
                <button type="button" onClick={clearContact}>{copy.contact.clearContext}</button>
              </div>
            ) : null}
            <details className="contact-brief-preview" onToggle={refreshScrollLayout}>
              <summary>{copy.contact.previewLabel}</summary>
              <pre>{collaborationBrief}</pre>
            </details>
            <div className="contact-email-list" aria-label={copy.contact.emailListLabel}>
              {contactEmails.map(({ label, address }) => (
                <div className="email-row" key={address}>
                <a
                  className="contact-email"
                  href={`mailto:${address}?subject=${encodeURIComponent(copy.contact.mailSubject)}&body=${encodeURIComponent(collaborationBrief)}`}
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
            <details className="qr-disclosure"><summary>{zh?"微信联系":"WeChat"}</summary>
            <figure className="contact-wechat">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="contact-wechat-qr"
                src="/contact/wechat-fengyu.jpg"
                alt={copy.contact.wechatImageAlt}
                width={888}
                height={1131}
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
            <button className="contact-link" type="button" onClick={copyCollaborationBrief} disabled={copyState === "copying"}>
              <span>{copyState === "copied" ? copy.contact.copyDone : copyState === "failed" ? copy.contact.copyFailed : copyState === "copying" ? copy.contact.copyWorking : copy.contact.copyIdle}</span>
              <span className="contact-action-code" aria-hidden="true">{copyState === "copied" ? copy.contact.copyCodeDone : copyState === "failed" ? copy.contact.copyCodeFailed : copyState === "copying" ? copy.contact.copyCodeWorking : copy.contact.copyCodeIdle}</span>
            </button>
            <span className="sr-only" role="status" aria-live="polite">{copyState === "copied" ? copy.contact.liveDone : copyState === "failed" ? copy.contact.liveFailed : ""}</span>
          </div>
        </div>
      </section>

      <footer>
        <p>© 2026 风雨</p>
        <a href="mailto:837911722@qq.com">837911722@qq.com</a>
        <div className="footer-links">
          <a href={GITHUB_PROFILE_URL} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <a href="#top">{copy.footer.backToTop}</a>
        </div>
      </footer>
    </main>
  );
}
