type Alternate = "#split" | "#assignment";

// Reading a chapter or expanding the table of contents should leave the worksheet intact.
export function selectAlternate(hash: string, alternate: Alternate, current: boolean) {
  if (hash === alternate) return true;
  if (hash === "#demo") return false;
  return current;
}

export function readingTarget(alternate: Alternate, selected: boolean) {
  if (!selected) return "#part-1";
  return alternate === "#split" ? "#part-5" : "/field-notes/permission-check/";
}
