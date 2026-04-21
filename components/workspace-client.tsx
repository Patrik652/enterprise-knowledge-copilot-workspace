"use client";

import { startTransition, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import type { ActionCard, Citation, ConversationThread, Role, TravelRequestPayload } from "../lib/types";

function upsertThread(threads: ConversationThread[], nextThread: ConversationThread) {
  const rest = threads.filter((thread) => thread.id !== nextThread.id);
  return [nextThread, ...rest].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

export function WorkspaceClient(props: {
  initialThreads: ConversationThread[];
  initialSelectedThreadId: string | null;
  sampleQuestions: string[];
  role: Role;
  userName: string;
}) {
  const router = useRouter();
  const [threads, setThreads] = useState(props.initialThreads);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(props.initialSelectedThreadId);
  const [draftQuery, setDraftQuery] = useState("");
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [selectedCitation, setSelectedCitation] = useState<Citation | null>(null);
  const [selectedAction, setSelectedAction] = useState<ActionCard | null>(null);
  const [actionResult, setActionResult] = useState<string | null>(null);
  const [travelForm, setTravelForm] = useState<TravelRequestPayload>({
    destination: "",
    purpose: "",
    startDate: "",
    endDate: "",
    estimatedCost: "",
    tripType: "domestic",
  });

  const activeThread = threads.find((thread) => thread.id === selectedThreadId) ?? null;

  function selectThread(threadId: string | null) {
    setSelectedThreadId(threadId);
    setSelectedAction(null);
    setActionResult(null);
    setSelectedCitation(null);
    router.replace(threadId ? `/workspace?thread=${threadId}` : "/workspace");
  }

  async function submitQuery(query: string) {
    const trimmed = query.trim();
    if (!trimmed) return;

    setDraftQuery("");
    setPendingPrompt(trimmed);

    startTransition(async () => {
      const response = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, threadId: activeThread?.id }),
      });

      if (!response.ok) {
        setPendingPrompt(null);
        return;
      }

      const payload = (await response.json()) as {
        threadId: string;
        thread: ConversationThread;
        answer: { citations: Citation[] };
      };

      setThreads((current) => upsertThread(current, payload.thread));
      setPendingPrompt(null);
      setSelectedThreadId(payload.threadId);
      setSelectedCitation(payload.answer.citations[0] ?? null);
      setSelectedAction(null);
      setActionResult(null);
      router.replace(`/workspace?thread=${payload.threadId}`);
    });
  }

  async function submitFeedback(messageId: string, value: "up" | "down") {
    if (!activeThread) return;

    startTransition(async () => {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId: activeThread.id,
          messageId,
          value,
        }),
      });

      if (!response.ok) return;

      setThreads((current) =>
        current.map((thread) =>
          thread.id !== activeThread.id
            ? thread
            : {
                ...thread,
                messages: thread.messages.map((message) =>
                  message.id === messageId ? { ...message, feedback: value } : message,
                ),
              },
        ),
      );
    });
  }

  function openCitation(citation: Citation) {
    setSelectedCitation(citation);
    setSelectedAction(null);
    setActionResult(null);
  }

  function openAction(action: ActionCard) {
    setSelectedAction(action);
    setSelectedCitation(null);
    setActionResult(null);
    setTravelForm({
      destination: "",
      purpose: action.prefill?.purpose ?? "",
      startDate: "",
      endDate: "",
      estimatedCost: "",
      tripType: action.prefill?.tripType === "international" ? "international" : "domestic",
    });
  }

  async function submitTravelRequest() {
    if (!activeThread || !selectedAction) return;

    startTransition(async () => {
      const response = await fetch("/api/travel-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId: activeThread.id,
          form: travelForm,
        }),
      });

      if (!response.ok) return;

      const payload = (await response.json()) as {
        request: { id: string };
        thread: ConversationThread;
      };

      setThreads((current) => upsertThread(current, payload.thread));
      setActionResult(`Žiadosť ${payload.request.id} bola uložená do mock workflow queue.`);
      setSelectedAction(null);
    });
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)_340px]">
      <aside className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
              History rail
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Reálne uložené vlákna a rýchly návrat do kontextu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => selectThread(null)}
            className="rounded-full border border-[var(--border-subtle)] px-3 py-1 text-sm font-medium text-[var(--text-secondary)]"
          >
            Nový chat
          </button>
        </div>

        <div className="space-y-2">
          {threads.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-4 text-sm text-[var(--text-secondary)]">
              Zatiaľ tu nie sú uložené vlákna. Prvé sa vytvorí po položení otázky.
            </div>
          ) : (
            threads.map((thread) => (
              <button
                key={thread.id}
                type="button"
                onClick={() => selectThread(thread.id)}
                className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                  selectedThreadId === thread.id
                    ? "border-[var(--accent-strong)] bg-[var(--accent-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--surface-muted)] hover:border-[var(--accent-border)]"
                }`}
              >
                <p className="text-sm font-semibold">{thread.title}</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {thread.messages.length} správ · {thread.actionCount} akcií
                </p>
              </button>
            ))
          )}
        </div>
      </aside>

      <section className="flex min-h-[72vh] flex-col rounded-[24px] border border-[var(--border-subtle)] bg-[var(--panel-bg)]">
        <div className="border-b border-[var(--border-subtle)] px-5 py-4">
          <p className="text-sm text-[var(--text-secondary)]">
            {props.userName} · {props.role === "admin" ? "Admin" : "Employee"}
          </p>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {!activeThread && !pendingPrompt ? (
            <div className="rounded-[24px] border border-dashed border-[var(--border-subtle)] bg-[var(--surface-muted)] p-8">
              <h2 className="text-2xl font-semibold tracking-[-0.02em]">
                Knowledge Copilot pre dospelú firmu.
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-7 text-[var(--text-secondary)]">
                Spýtajte sa na interné dokumenty, overte si zdroje cez citácie a z odpovede rovno
                spustite workflow akciu.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {props.sampleQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => submitQuery(question)}
                    className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2 text-sm font-medium text-[var(--accent-strong)]"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {activeThread?.messages.map((message) => (
            <article
              key={message.id}
              className={`max-w-4xl rounded-[24px] border px-5 py-4 ${
                message.role === "user"
                  ? "ml-auto border-[var(--accent-border)] bg-[var(--accent-soft)]"
                  : message.role === "system"
                    ? "border-[var(--border-subtle)] bg-[var(--surface-muted)]"
                    : "border-[var(--border-subtle)] bg-[var(--assistant-bg)]"
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
                  {message.role === "assistant"
                    ? "Assistant"
                    : message.role === "system"
                      ? "Workflow"
                      : "You"}
                </p>
                <p className="text-xs text-[var(--text-muted)]">{message.createdAt.slice(0, 16)}</p>
              </div>

              <div className="mt-3 space-y-3 text-[15px] leading-7">
                {message.responseSegments.length > 0
                  ? message.responseSegments.map((segment) => (
                      <p key={segment.id}>
                        {segment.text}
                        {segment.citationNumbers.map((number) => {
                          const citation = message.citations.find((item) => item.number === number);
                          if (!citation) return null;
                          return (
                            <button
                              key={`${segment.id}-${number}`}
                              type="button"
                              onClick={() => openCitation(citation)}
                              className="ml-1 rounded-full bg-[var(--citation-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--citation-text)]"
                            >
                              [{number}]
                            </button>
                          );
                        })}
                      </p>
                    ))
                  : <p>{message.text}</p>}
              </div>

              {message.citations.length > 0 ? (
                <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-4">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    Citácie
                  </p>
                  <div className="mt-3 space-y-3">
                    {message.citations.map((citation) => (
                      <button
                        key={citation.chunkId}
                        type="button"
                        onClick={() => openCitation(citation)}
                        className="block w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3 text-left"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-sm font-semibold text-[var(--text-primary)]">
                            [{citation.number}] {citation.title}
                          </p>
                          <span className="text-xs text-[var(--text-muted)]">{citation.heading}</span>
                        </div>
                        <p className="mt-2 text-sm text-[var(--text-secondary)]">{citation.excerpt}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {message.actionCards.length > 0 ? (
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {message.actionCards.map((action) => (
                    <button
                      key={action.id}
                      type="button"
                      onClick={() => openAction(action)}
                      className="rounded-[20px] border border-[var(--accent-border)] bg-[var(--surface-muted)] px-4 py-4 text-left"
                    >
                      <p className="text-base font-semibold">{action.title}</p>
                      <p className="mt-2 text-sm text-[var(--text-secondary)]">{action.description}</p>
                      <p className="mt-3 text-sm font-medium text-[var(--accent-strong)]">
                        {action.ctaLabel}
                      </p>
                    </button>
                  ))}
                </div>
              ) : null}

              {message.role === "assistant" ? (
                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => submitFeedback(message.id, "up")}
                    className={`rounded-full border px-3 py-1 text-sm ${
                      message.feedback === "up"
                        ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                        : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                    }`}
                  >
                    👍
                  </button>
                  <button
                    type="button"
                    onClick={() => submitFeedback(message.id, "down")}
                    className={`rounded-full border px-3 py-1 text-sm ${
                      message.feedback === "down"
                        ? "border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger-text)]"
                        : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                    }`}
                  >
                    👎
                  </button>
                </div>
              ) : null}
            </article>
          ))}

          {pendingPrompt ? (
            <div className="space-y-4">
              <article className="ml-auto max-w-4xl rounded-[24px] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-5 py-4">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">You</p>
                <p className="mt-3 text-[15px] leading-7">{pendingPrompt}</p>
              </article>
              <article className="max-w-4xl rounded-[24px] border border-[var(--border-subtle)] bg-[var(--assistant-bg)] px-5 py-4">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">Assistant</p>
                <p className="mt-3 text-[15px] leading-7 text-[var(--text-secondary)]">
                  Hľadám v top 3 dokumentoch a skladám grounded odpoveď s citáciami...
                </p>
              </article>
            </div>
          ) : null}
        </div>

        <form
          className="border-t border-[var(--border-subtle)] p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void submitQuery(draftQuery);
          }}
        >
          <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-3">
            <label className="block text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Spýtajte sa na čokoľvek z firemných dokumentov
            </label>
            <div className="mt-2 flex flex-col gap-3 md:flex-row">
              <textarea
                value={draftQuery}
                onChange={(event) => setDraftQuery(event.target.value)}
                placeholder="Aký je proces služobnej cesty do zahraničia?"
                className="min-h-24 flex-1 resize-none rounded-2xl border border-transparent bg-[var(--panel-bg)] px-4 py-3 text-[15px] outline-none ring-0"
              />
              <button
                type="submit"
                className="rounded-2xl bg-[var(--accent-strong)] px-5 py-3 text-sm font-medium text-white"
              >
                Odoslať
              </button>
            </div>
          </div>
        </form>
      </section>

      <aside className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--panel-bg)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
        {selectedAction && activeThread ? (
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Workflow action
            </p>
            <h2 className="mt-2 text-xl font-semibold">{selectedAction.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
              Formulár je predvyplnený z kontextu otázky a po potvrdení vytvorí mock request ID.
            </p>

            <div className="mt-5 space-y-3">
              <label className="block text-sm font-medium">
                Destinácia
                <input
                  value={travelForm.destination}
                  onChange={(event) => setTravelForm((current) => ({ ...current, destination: event.target.value }))}
                  className="mt-1 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3"
                />
              </label>
              <label className="block text-sm font-medium">
                Účel cesty
                <input
                  value={travelForm.purpose}
                  onChange={(event) => setTravelForm((current) => ({ ...current, purpose: event.target.value }))}
                  className="mt-1 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3"
                />
              </label>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="block text-sm font-medium">
                  Od
                  <input
                    type="date"
                    value={travelForm.startDate}
                    onChange={(event) => setTravelForm((current) => ({ ...current, startDate: event.target.value }))}
                    className="mt-1 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Do
                  <input
                    type="date"
                    value={travelForm.endDate}
                    onChange={(event) => setTravelForm((current) => ({ ...current, endDate: event.target.value }))}
                    className="mt-1 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3"
                  />
                </label>
              </div>
              <label className="block text-sm font-medium">
                Odhad nákladov
                <input
                  value={travelForm.estimatedCost}
                  onChange={(event) =>
                    setTravelForm((current) => ({ ...current, estimatedCost: event.target.value }))
                  }
                  className="mt-1 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3"
                />
              </label>
              <label className="block text-sm font-medium">
                Typ cesty
                <select
                  value={travelForm.tripType}
                  onChange={(event) =>
                    setTravelForm((current) => ({
                      ...current,
                      tripType: event.target.value as TravelRequestPayload["tripType"],
                    }))
                  }
                  className="mt-1 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-3"
                >
                  <option value="domestic">Domestic</option>
                  <option value="international">International</option>
                </select>
              </label>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void submitTravelRequest()}
                className="rounded-2xl bg-[var(--accent-strong)] px-4 py-3 text-sm font-medium text-white"
              >
                Vytvoriť request
              </button>
              <button
                type="button"
                onClick={() => setSelectedAction(null)}
                className="rounded-2xl border border-[var(--border-subtle)] px-4 py-3 text-sm font-medium text-[var(--text-secondary)]"
              >
                Zavrieť
              </button>
            </div>
          </div>
        ) : selectedCitation ? (
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Citation detail
            </p>
            <h2 className="mt-2 text-xl font-semibold">
              [{selectedCitation.number}] {selectedCitation.title}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{selectedCitation.heading}</p>
            <div className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4 text-sm leading-6 text-[var(--text-secondary)]">
              {selectedCitation.excerpt}
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Owner</dt>
                <dd className="font-medium">{selectedCitation.owner}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Department</dt>
                <dd className="font-medium">{selectedCitation.department}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Source type</dt>
                <dd className="font-medium">{selectedCitation.sourceType}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Valid from</dt>
                <dd className="font-medium">{selectedCitation.validFrom}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Sensitivity</dt>
                <dd className="font-medium">{selectedCitation.sensitivity}</dd>
              </div>
            </dl>
            <div className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4 text-sm text-[var(--text-secondary)]">
              Citácie sú first-class: každé tvrdenie v odpovedi otvára konkrétny dokument, ownera a validity context.
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              Context panel
            </p>
            <h2 className="text-xl font-semibold">Governance a ďalší krok</h2>
            <p className="text-sm leading-6 text-[var(--text-secondary)]">
              Klik na citáciu otvorí zdroj s ownerom a validitou. Klik na akčnú kartu otvorí
              workflow formulár s predvyplneným kontextom.
            </p>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-4">
              <p className="text-sm font-medium text-[var(--text-primary)]">Role model</p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Employee vidí Workspace a History. Admin navyše spravuje Sources a Insights.
              </p>
            </div>
            {actionResult ? (
              <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4 text-sm text-[var(--accent-strong)]">
                {actionResult}
              </div>
            ) : null}
            {props.role === "admin" ? (
              <Link
                href="/sources"
                className="inline-flex rounded-2xl border border-[var(--border-subtle)] px-4 py-3 text-sm font-medium text-[var(--text-secondary)]"
              >
                Otvoriť Sources
              </Link>
            ) : (
              <div className="rounded-2xl border border-[var(--border-subtle)] px-4 py-3 text-sm leading-6 text-[var(--text-secondary)]">
                Na správu zdrojov sa prepnite do roly Admin v Settings.
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
