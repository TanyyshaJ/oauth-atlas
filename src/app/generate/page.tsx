import Link from "next/link";
import LiveAgent from "@/components/LiveAgent";

export const metadata = { title: "Generating guide · OAuth Atlas" };

export default async function GeneratePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <Link href="/" className="text-sm text-muted hover:text-white">← Library</Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">Researching “{q}”</h1>
      <p className="mt-2 max-w-2xl text-sm text-zinc-400">
        The agent reads the provider&apos;s official docs, checks Composio&apos;s toolkit directory, probes the real OAuth endpoints with a dummy client,
        writes the guide, then a deterministic auditor downgrades any claim whose source it never actually retrieved. You&apos;ll be taken to the guide when it&apos;s done.
      </p>
      <div className="mt-6">{q ? <LiveAgent query={q} /> : <p className="text-sm">Add <code>?q=app-name</code> to the URL.</p>}</div>
    </div>
  );
}
