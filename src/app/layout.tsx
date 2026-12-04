import type { Metadata } from "next";
import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";


export const metadata: Metadata = {
  title: "OAuth Atlas: know how long until your users can connect",
  description: "Setup and approval guides for provider OAuth apps, for developers building AI agents with Composio. Agent-researched, evidence-labelled, shareable.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <header className="no-print sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-5">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-white font-mono text-xs text-black">OA</span>
              OAuth Atlas
              <span className="label hidden sm:inline">for agent builders</span>
            </Link>
            <nav className="ml-auto flex items-center gap-5 text-sm text-zinc-400">
              <Link href="/#library" className="hover:text-white">Library</Link>
              <Link href="/verification" className="hover:text-white">Verification</Link>
              <Link href="/how-it-works" className="hover:text-white">How it works</Link>
              <a href={process.env.NEXT_PUBLIC_REPO_URL || "https://github.com"} className="hover:text-white hidden sm:inline">GitHub</a>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="no-print border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-6 text-xs text-muted">
            <span>OAuth Atlas · take-home prototype for Composio APM Integrations</span>
            <span>Guides can be wrong or go stale: every claim shows its evidence level.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
