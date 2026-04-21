"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { NavigationItem, Theme } from "../lib/types";

export function AppShell(props: {
  navigation: NavigationItem[];
  role: string;
  userName: string;
  theme: Theme;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const pageMeta = (() => {
    if (pathname.startsWith("/history")) {
      return {
        title: "History",
        description: "Uložené vlákna, počet správ a naviazané workflow akcie.",
      };
    }

    if (pathname.startsWith("/sources")) {
      return {
        title: "Sources",
        description: "Knowledge corpus, owners, ingest status a re-index audit.",
      };
    }

    if (pathname.startsWith("/insights")) {
      return {
        title: "Insights",
        description: "Top questions, unanswered gaps, feedback a demo eval.",
      };
    }

    if (pathname.startsWith("/settings")) {
      return {
        title: "Settings",
        description: "Mock profil, role switch, jazyk, tema a governance summary.",
      };
    }

    return {
      title: "Workspace",
      description: "Citation-first odpovede, workflow actions a context panel pre zdroje.",
    };
  })();

  return (
    <div data-theme={props.theme} className="min-h-screen bg-[var(--app-bg)] text-[var(--text-primary)]">
      <div className="mx-auto grid min-h-screen max-w-[1500px] grid-cols-1 lg:grid-cols-[88px_minmax(0,1fr)]">
        <aside className="border-b border-[var(--border-subtle)] bg-[var(--panel-bg)] px-4 py-5 lg:border-r lg:border-b-0 lg:px-3">
          <div className="flex items-center justify-between lg:block">
            <div className="mb-6 hidden lg:block">
              <div className="mb-2 h-10 w-10 rounded-2xl bg-[var(--accent-soft)]" />
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
                EKCW
              </p>
            </div>
            <nav className="flex gap-2 lg:flex-col">
              {props.navigation.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={`rounded-2xl px-3 py-3 text-sm font-medium transition ${
                      active
                        ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
                    }`}
                    title={item.description}
                  >
                    <span className="hidden xl:inline">{item.label}</span>
                    <span className="xl:hidden">{item.label.slice(0, 1)}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="flex min-h-screen flex-col">
          <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[color:color-mix(in_srgb,var(--panel-bg)_88%,transparent)] px-6 py-4 backdrop-blur">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  Enterprise Knowledge Copilot Workspace
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-[-0.02em]">{pageMeta.title}</h1>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{pageMeta.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                  {props.role}
                </span>
                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
                  Theme {props.theme}
                </span>
                <span className="rounded-full bg-[var(--panel-bg)] px-3 py-1 text-sm font-medium shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
                  {props.userName}
                </span>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-4 sm:px-6 sm:py-6">{props.children}</main>
        </div>
      </div>
    </div>
  );
}
