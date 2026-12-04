import Link from "next/link";
import LiveAgent from "@/components/LiveAgent";

export const metadata = { title: "Generating guide · OAuth Atlas" };

export default async function GeneratePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <Link href="/" className="text-sm text-muted hover:text-white">← Library</Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">Researching “{q}”</h1>
      <p className="mt-2 text-sm text-zinc-400">Reads official docs → probes real endpoints → writes the guide → audits every citation.</p>
      <div className="mt-6">{q ? <LiveAgent query={q} /> : <p className="text-sm">Add <code>?q=app-name</code> to the URL.</p>}</div>
    </div>
  );
}
