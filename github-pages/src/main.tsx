import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import CaseDetail from "../../app/case-detail";
import Home from "../../app/home";
import { getProject } from "../../app/seo";
import "../../app/globals.css";
import "./github-pages.css";
import "../../app/portfolio.css";
import "../../app/field-notes.css";
import { notes, notePath } from "../../app/field-notes/catalog";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Missing #root element");
}

const path = window.location.pathname.replace(/\/index\.html$/, "/").replace(/\/+$/, "") || "/";
const caseMatch = path.match(/^\/cases\/([^/]+)$/);
const caseId = caseMatch?.[1];
const note = notes.find((item) => notePath(item) === path + "/");

const render = (page: React.ReactElement) => {
  const app = <StrictMode>{page}</StrictMode>;
  if (rootElement.hasChildNodes()) {
    hydrateRoot(rootElement, app);
  } else {
    createRoot(rootElement).render(app);
  }
};

if (note) {
  void import("../../app/field-notes/article").then(({ default: FieldNote }) => {
    render(<FieldNote note={note} />);
  });
} else {
  render(caseId && getProject("zh", caseId)
    ? <CaseDetail caseId={caseId} locale="zh" />
    : <Home initialLocale={path === "/en" ? "en" : "zh"} />);
}
