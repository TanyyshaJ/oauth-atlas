import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getGuide } from "@/lib/store";
import { findApp } from "@/data/apps";
import GuideView from "@/components/GuideView";
import { ManagedBadge } from "@/components/bits";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const g = await getGuide(slug);
  return g ? { title: `${g.name} OAuth setup guide · OAuth Atlas`, description: g.oneLiner } : { title: "OAuth Atlas" };
}

export default async function AppPage({ params }: P) {
  await connection();
  const { slug } = await params;
  const g = await getGuide(slug);
  if (g) return <GuideView g={g} />;
  const app = findApp(slug);
  if (!app) notFound();
  return (
    <div className="mx-auto max-w-2xl px-5 py-20 text-center">
      <div className="mb-3 flex justify-center"><ManagedBadge m={app.managed} /></div>
      <h1 className="text-2xl font-semibold">{app.name}: no guide yet</h1>
      <p className="mt-2 text-sm text-zinc-400">This app is in the 100-app library index but its guide hasn&apos;t been generated. The agent can research it now (1–3 min) and the result gets a permanent, shareable link.</p>
      <Link href={`/generate?q=${encodeURIComponent(app.name)}`} className="btn-primary mt-6">Generate the {app.name} guide →</Link>
    </div>
  );
}
