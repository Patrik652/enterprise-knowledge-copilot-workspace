import { redirect } from "next/navigation";

import { canAccessAdmin } from "../../../lib/auth/navigation";
import { getUserSession } from "../../../lib/session/user-session";
import { DEFAULT_DATA_ROOT } from "../../../lib/store/default-data-root";
import { getInsightsView } from "../../../lib/store/selectors";

export default async function InsightsPage() {
  const session = await getUserSession();
  if (!session || !canAccessAdmin(session.role)) {
    redirect("/workspace");
  }

  const insights = getInsightsView(DEFAULT_DATA_ROOT);

  return (
    <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
      <section className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {insights.kpis.map((kpi) => (
            <article
              key={kpi.id}
              className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-5"
            >
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
                {kpi.label}
              </p>
              <p className="mt-3 text-3xl font-semibold tracking-[-0.02em]">{kpi.value}</p>
            </article>
          ))}
        </div>

        <section className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-5">
          <h2 className="text-xl font-semibold">Top questions</h2>
          <div className="mt-5 space-y-3">
            {insights.topQuestions.map((item) => (
              <article
                key={item.question}
                className="flex items-center justify-between gap-4 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4"
              >
                <p className="text-sm leading-6 text-[var(--text-primary)]">{item.question}</p>
                <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-sm font-medium text-[var(--accent-strong)]">
                  {item.count}x
                </span>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-5">
          <h2 className="text-xl font-semibold">Unanswered gaps</h2>
          <div className="mt-5 space-y-3">
            {insights.unansweredQuestions.length === 0 ? (
              <p className="rounded-[18px] border border-dashed border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4 text-sm text-[var(--text-secondary)]">
                V aktuálnych auditoch nie sú zachytené žiadne unanswered otázky.
              </p>
            ) : (
              insights.unansweredQuestions.map((item) => (
                <article
                  key={item.question}
                  className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4"
                >
                  <p className="text-sm leading-6 text-[var(--text-primary)]">{item.question}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    Potrebuje doplniť knowledge corpus alebo routing na expert tím.
                  </p>
                </article>
              ))
            )}
          </div>
        </section>
      </section>

      <div className="space-y-4">
        <section className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-5">
          <h2 className="text-xl font-semibold">Feedback summary</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <article className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">Thumbs up</p>
              <p className="mt-3 text-3xl font-semibold">{insights.feedbackSummary.up}</p>
            </article>
            <article className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">Thumbs down</p>
              <p className="mt-3 text-3xl font-semibold">{insights.feedbackSummary.down}</p>
            </article>
          </div>
        </section>

        <section className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-5">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Demo eval
          </p>
          <h2 className="mt-2 text-xl font-semibold">{insights.demoEval.label}</h2>
          <div className="mt-5 space-y-3">
            <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4">
              <p className="text-sm text-[var(--text-secondary)]">Passed checks</p>
              <p className="mt-2 text-3xl font-semibold">
                {insights.demoEval.passed}/{insights.demoEval.total}
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4">
                <p className="text-sm text-[var(--text-secondary)]">Regressions</p>
                <p className="mt-2 text-2xl font-semibold">{insights.demoEval.regressions}</p>
              </div>
              <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4">
                <p className="text-sm text-[var(--text-secondary)]">Unresolved</p>
                <p className="mt-2 text-2xl font-semibold">{insights.demoEval.unresolved}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
