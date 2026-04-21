import { redirect } from "next/navigation";

import { getUserSession } from "../../lib/session/user-session";

export default async function LoginPage() {
  const session = await getUserSession();
  if (session) {
    redirect("/workspace");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-10">
      <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[1.2fr_0.9fr]">
        <section className="rounded-[32px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-8 shadow-[0_24px_60px_rgba(15,23,42,0.08)] backdrop-blur">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
            UNIQA demo workspace
          </p>
          <h1 className="display-serif mt-4 max-w-2xl text-5xl leading-tight tracking-[-0.03em]">
            Enterprise knowledge copilot, ktorý sa opiera o zdroje a vie spustiť reálnu akciu.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[var(--text-secondary)]">
            Toto MVP ukazuje citation-first odpovede nad lokálnym knowledge corpusom, role-based
            navigáciu, správu zdrojov s re-ingestom a jednu workflow akciu pre služobnú cestu.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <article className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-5">
              <p className="text-sm font-semibold">Grounded answers</p>
              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                Odpoveď sa skladá len z top 3 interných dokumentov a každý blok má dohľadateľnú citáciu.
              </p>
            </article>
            <article className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-5">
              <p className="text-sm font-semibold">Workflow action</p>
              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                Z kontextu otázky sa otvorí formulár pre žiadosť o služobnú cestu s request ID.
              </p>
            </article>
            <article className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-5">
              <p className="text-sm font-semibold">Admin governance</p>
              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                Admin vidí Sources a Insights, vie spustiť re-ingest a sledovať gaps v knowledge base.
              </p>
            </article>
          </div>
        </section>

        <section className="rounded-[32px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-8 shadow-[0_24px_60px_rgba(15,23,42,0.08)] backdrop-blur">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
            Demo access
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em]">Vyberte si rolu a vstúpte</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
            Session je lokálna cookie. Role switch v Settings mení rovnaký cookie model bez externého auth stacku.
          </p>

          <form action="/api/settings/session" method="post" className="mt-8 space-y-5">
            <input type="hidden" name="intent" value="login" />
            <input type="hidden" name="returnTo" value="/workspace" />

            <label className="block text-sm font-medium">
              Meno
              <input
                name="name"
                defaultValue="Lucia Kováčová"
                className="mt-2 w-full rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3"
              />
            </label>

            <label className="block text-sm font-medium">
              Rola
              <select
                name="role"
                defaultValue="employee"
                className="mt-2 w-full rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3"
              >
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </select>
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm font-medium">
                Jazyk
                <select
                  name="language"
                  defaultValue="sk"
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
                  defaultValue="light"
                  className="mt-2 w-full rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </label>
            </div>

            <button
              type="submit"
              className="w-full rounded-[22px] bg-[var(--accent-strong)] px-5 py-3 text-sm font-medium text-white"
            >
              Vstúpiť do workspace
            </button>
          </form>

          <div className="mt-8 rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-5">
            <p className="text-sm font-semibold">Odporúčaný demo vstup</p>
            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
              Začnite ako Employee, položte otázku o služobnej ceste a vytvorte request. Potom sa v
              Settings prepnite na Admin a ukážte Sources + Insights.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
