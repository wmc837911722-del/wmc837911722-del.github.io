import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FieldNote from "../../../field-notes/article";
import { noteMetadata, notes } from "../../../field-notes/catalog";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return notes.map(({ slug }) => ({ slug }));
}

async function findNote({ params }: Props) {
  const { slug } = await params;
  return notes.find((note) => note.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, description, image, canonical } = noteMetadata(await findNote(props));
  return {
    title, description,
    alternates: { canonical, languages: { "zh-CN": canonical, "x-default": canonical } },
    openGraph: { type: "article", title, description, images: [image], url: canonical, locale: "zh_CN", siteName: "风雨 FDE" },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function FieldNotePage(props: Props) {
  return <FieldNote note={await findNote(props)} />;
}
