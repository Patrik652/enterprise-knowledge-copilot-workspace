import Link from "next/link";

import { DEFAULT_DATA_ROOT } from "../../../lib/store/default-data-root";
import { getWorkspaceView } from "../../../lib/store/selectors";
import type { AuditEntry, ConversationMessage, TravelRequestRecord } from "../../../lib/types";

export default function HistoryPage() {
  const { state, threads } = getWorkspaceView(DEFAULT_DATA_ROOT);
  const recentTravelRequests = state.travelRequests.slice(0, 5);
  const recentAudit = state.auditEntries.slice(0, 8);

  return (
    <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Conversation history
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">Uložené vlákna</h2>
          </div>
          <Link
            href="/workspace"
            className="rounded-full border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)]"
          >
            Otvoriť workspace
          </Link>
        </div>

        <div className="mt-6 space-y-3">
          {threads.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-[var(--border-subtle)] bg-[var(--surface-muted)] p-5 text-sm leading-6 text-[var(--text-secondary)]">
              Zatiaľ neexistuje žiadne vlákno. Po prvej otázke sa sem uloží thread, odpoveď aj prípadná workflow akcia.
            </div>
          ) : (
            threads.map((thread) => (
              <article
                key={thread.id}
                className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold">{thread.title}</h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      {thread.messages.length} správ · {thread.actionCount} workflow akcií
                    </p>
                  </div>
                  <Link
                    href={`/workspace?thread=${thread.id}`}
                    className="rounded-full bg-[var(--accent-soft)] px-4 py-2 text-sm font-medium text-[var(--accent-strong)]"
                  >
                    Obnoviť kontext
                  </Link>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  {thread.messages.slice(-3).map((message: ConversationMessage) => (
                    <div key={message.id} className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-4">
                      <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">{message.role}</p>
                      <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                        {message.text.slice(0, 140)}
                        {message.text.length > 140 ? "..." : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <div className="space-y-4">
        <section className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-5">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Travel requests
          </p>
          <h2 className="mt-2 text-xl font-semibold">Naposledy vytvorené akcie</h2>
          <div className="mt-5 space-y-3">
            {recentTravelRequests.length === 0 ? (
              <p className="rounded-[18px] border border-dashed border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4 text-sm text-[var(--text-secondary)]">
                Ešte nebola vytvorená žiadna žiadosť. Otvorte vo workspace travel action kartu a pošlite request.
              </p>
            ) : (
              recentTravelRequests.map((request: TravelRequestRecord) => (
                <article
                  key={request.id}
                  className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-semibold">{request.id}</p>
                    <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-strong)]">
                      {request.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    {request.destination} · {request.startDate} až {request.endDate}
                  </p>
                </article>
              ))
            )}
          </div>
        </section>

        <section className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-5">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Recent audit trail
          </p>
          <div className="mt-5 space-y-3">
            {recentAudit.map((entry: AuditEntry) => (
              <article
                key={entry.id}
                className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm font-semibold">{entry.type}</p>
                  <span className="text-xs text-[var(--text-muted)]">{entry.createdAt.slice(0, 16)}</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{entry.detail}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
