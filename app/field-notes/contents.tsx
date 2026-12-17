"use client";

export function Contents({ entries }: { entries: { id: string; title: string }[] }) {
  const links = (
    <ol>
      {entries.map(({ id, title }) => (
        <li key={id}>
          <a href={"#" + id} onClick={(event) => {
            const menu = event.currentTarget.closest("details");
            if (menu) menu.open = false;
          }}>{title}</a>
        </li>
      ))}
    </ol>
  );
  return (
    <nav className="note-contents" aria-label="本文目录">
      <div>
        <strong>本文目录</strong>
        {links}
      </div>
      <details>
        <summary>本文目录</summary>
        {links}
      </details>
    </nav>
  );
}
