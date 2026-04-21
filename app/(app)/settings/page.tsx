import { DEFAULT_DATA_ROOT } from "../../../lib/store/default-data-root";
import { readWorkspaceState } from "../../../lib/store/workspace-store";
import { getUserSession } from "../../../lib/session/user-session";

export default async function SettingsPage() {
  const session = await getUserSession();
  const state = readWorkspaceState(DEFAULT_DATA_ROOT);

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_0.8fr]">
      <section className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-6">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
          Session settings
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">Mock profil a role switch</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
          Táto stránka mení rovnaké cookies, ktoré používajú route handlery. Zmena role okamžite ovplyvní navigáciu aj prístup k admin sekciám.
        </p>

        <form action="/api/settings/session" method="post" className="mt-6 space-y-5">
          <input type="hidden" name="intent" value="login" />
          <input type="hidden" name="returnTo" value="/settings" />

          <label className="block text-sm font-medium">
            Meno
            <input
              name="name"
              defaultValue={session?.name ?? state.profile.name}
              className="mt-2 w-full rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3"
            />
          </label>

          <div className="grid gap-4 md:grid-cols-3">
            <label className="block text-sm font-medium">
              Rola
              <select
                name="role"
                defaultValue={session?.role ?? state.profile.role}
                className="mt-2 w-full rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3"
              >
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <label className="block text-sm font-medium">
              Jazyk
              <select
                name="language"
                defaultValue={session?.language ?? state.profile.language}
                className="mt-2 w-full rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3"
              >
                <option value="sk">Slovenčina</option>
                <option value="en">English</option>
              </select>
            </label>
            <label className="block text-sm font-medium">
              Téma
              <select
                name="theme"
                defaultValue={session?.theme ?? state.profile.theme}
                className="mt-2 w-full rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-[20px] bg-[var(--accent-strong)] px-5 py-3 text-sm font-medium text-white"
            >
              Uložiť session
            </button>
          </div>
        </form>

        <form action="/api/settings/session" method="post" className="mt-4">
          <input type="hidden" name="intent" value="logout" />
          <input type="hidden" name="returnTo" value="/login" />
          <button
            type="submit"
            className="rounded-[20px] border border-[var(--border-subtle)] px-5 py-3 text-sm font-medium text-[var(--text-secondary)]"
          >
            Odhlásiť sa
          </button>
        </form>
      </section>

      <div className="space-y-4">
        <section className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-5">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Active session
          </p>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Name</dt>
              <dd className="font-medium">{session?.name ?? state.profile.name}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Role</dt>
              <dd className="font-medium">{session?.role ?? state.profile.role}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Language</dt>
              <dd className="font-medium">{session?.language ?? state.profile.language}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Theme</dt>
              <dd className="font-medium">{session?.theme ?? state.profile.theme}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-5">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Governance summary
          </p>
          <div className="mt-4 space-y-3">
            <article className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4">
              <p className="text-sm font-semibold">Lokálny corpus</p>
              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                Dáta sú uložené v markdown dokumentoch a runtime JSON store. Žiadne externé API kľúče ani vendor lock-in.
              </p>
            </article>
            <article className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4">
              <p className="text-sm font-semibold">Deterministická odpoveď</p>
              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                Retrieval je lexikálny, top 3 chunks, bez generatívneho modelu. To je zámerné zjednodušenie pre spoľahlivý demo flow.
              </p>
            </article>
            <article className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4">
              <p className="text-sm font-semibold">Admin gating</p>
              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                Employee vidí Workspace, History a Settings. Admin navyše Sources a Insights.
              </p>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
