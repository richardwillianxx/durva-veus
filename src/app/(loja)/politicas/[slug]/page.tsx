import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Prose } from "@/components/loja/prose";
import { policies } from "@/content/politicas";

export function generateStaticParams() {
  return Object.keys(policies).map((slug) => ({ slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/politicas/[slug]">): Promise<Metadata> {
  const p = policies[(await params).slug];
  return p
    ? {
        title: p.title,
        description: p.description,
        alternates: { canonical: `/politicas/${(await params).slug}` },
      }
    : {};
}

export default async function PoliticaPage({ params }: PageProps<"/politicas/[slug]">) {
  const p = policies[(await params).slug];
  if (!p) notFound();
  return <Prose title={p.title}>{p.body}</Prose>;
}
