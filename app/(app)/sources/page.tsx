import { redirect } from "next/navigation";

import { canAccessAdmin } from "../../../lib/auth/navigation";
import { getUserSession } from "../../../lib/session/user-session";
import { DEFAULT_DATA_ROOT } from "../../../lib/store/default-data-root";
import { getSourcesView } from "../../../lib/store/selectors";

export default async function SourcesPage() {
  const session = await getUserSession();
  if (!session || !canAccessAdmin(session.role)) {
    redirect("/workspace");
  }

  const view = getSourcesView(DEFAULT_DATA_ROOT);

  return (
    <div className="space-y-4">
      <section className="grid gap-4 md:grid-cols-4">
        {[
          { label: "Sources", value: view.kpis.sourceCount },
          { label: "Chunks", value: view.kpis.chunkCount },
          { label: "Indexed", value: view.kpis.indexedCount },
          { label: "Stale", value: view.kpis.staleCount },
        ].map((kpi) => (
          <article
            key={kpi.label}
            className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-5"
          >
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              {kpi.label}
            </p>
            <p className="mt-3 text-3xl font-semibold tracking-[-0.02em]">{kpi.value}</p>
          </article>
        ))}
      </section>

      <section className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Source management
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">Knowledge corpus</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
            Re-ingest číta lokálne markdown zdroje, nanovo buduje search index a zapisuje audit stopu.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          {view.sources.map((source) => (
            <article
              key={source.id}
              className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold">{source.title}</h3>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] ${
                        source.status === "stale"
                          ? "bg-[var(--danger-soft)] text-[var(--danger-text)]"
                          : "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                      }`}
                    >
                      {source.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    {source.department} · {source.owner} · {source.sourceType}
                  </p>
                </div>

                <form action="/api/sources/reingest" method="post">
                  <input type="hidden" name="sourceId" value={source.id} />
                  <input type="hidden" name="returnTo" value="/sources" />
                  <button
                    type="submit"
                    className="rounded-[18px] bg-[var(--accent-strong)] px-4 py-3 text-sm font-medium text-white"
                  >
                    Re-ingest source
                  </button>
                </form>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
                <dl className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-4 text-sm">
                  <div className="flex items-center justify-between gap-4 py-2">
                    <dt className="text-[var(--text-muted)]">Source ID</dt>
                    <dd className="font-medium">{source.id}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2">
                    <dt className="text-[var(--text-muted)]">Chunk count</dt>
                    <dd className="font-medium">{source.chunkCount}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2">
                    <dt className="text-[var(--text-muted)]">Valid from</dt>
                    <dd className="font-medium">{source.validFrom}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-2">
                    <dt className="text-[var(--text-muted)]">Last ingest</dt>
                    <dd className="font-medium">{source.lastIngestedAt.slice(0, 16)}</dd>
                  </div>
                </dl>

                <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-4">
                  <p className="text-sm font-semibold">Audit note</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{source.lastAuditMessage}</p>
                  <div className="mt-4 grid gap-3 md:grid-cols-3">
                    {source.sampleChunks.map((chunk) => (
                      <article
                        key={chunk.id}
                        className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4"
                      >
                        <p className="text-sm font-semibold">{chunk.heading}</p>
                        <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                          {chunk.text.slice(0, 150)}
                          {chunk.text.length > 150 ? "..." : ""}
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
