import { readSearchIndex } from "../sources/catalog";
import { readWorkspaceState } from "./workspace-store";

export function getWorkspaceView(dataRoot: string, threadId?: string) {
  const state = readWorkspaceState(dataRoot);
  const selectedThread =
    state.conversations.find((thread) => thread.id === threadId) ?? state.conversations[0] ?? null;

  return {
    state,
    selectedThread,
    threads: [...state.conversations].sort((left, right) =>
      right.updatedAt.localeCompare(left.updatedAt),
    ),
  };
}

export function getSourcesView(dataRoot: string) {
  const state = readWorkspaceState(dataRoot);
  const index = readSearchIndex(dataRoot);

  const sources = index.documents.map((document) => {
    const snapshot = state.sourceSnapshots[document.id];
    const sampleChunks = index.chunks.filter((chunk) => chunk.documentId === document.id).slice(0, 3);

    return {
      ...document,
      status: snapshot?.status ?? document.status,
      chunkCount: snapshot?.chunkCount ?? sampleChunks.length,
      lastIngestedAt: snapshot?.lastIngestedAt ?? document.updatedAt,
      lastAuditMessage: snapshot?.lastAuditMessage ?? "No audit message available.",
      sampleChunks,
    };
  });

  return {
    kpis: {
      sourceCount: sources.length,
      chunkCount: index.chunks.length,
      indexedCount: sources.filter((source) => source.status === "indexed").length,
      staleCount: sources.filter((source) => source.status === "stale").length,
    },
    sources,
  };
}

export function getInsightsView(dataRoot: string) {
  const state = readWorkspaceState(dataRoot);
  const queryAudits = state.auditEntries.filter((entry) => entry.type === "query");
  const unanswered = queryAudits.filter((entry) => entry.payload.mode === "out_of_scope");
  const feedbackUp = state.feedbackEntries.filter((entry) => entry.value === "up").length;
  const feedbackDown = state.feedbackEntries.filter((entry) => entry.value === "down").length;
  const actionCount = state.travelRequests.length;

  const topQuestions: Array<{ question: string; count: number }> = Array.from(
    queryAudits.reduce<Map<string, number>>((acc, entry) => {
      const query = String(entry.payload.query ?? "Unknown query");
      acc.set(query, (acc.get(query) ?? 0) + 1);
      return acc;
    }, new Map()),
  )
    .map(([question, count]) => ({ question, count }))
    .sort((left, right) => right.count - left.count)
    .slice(0, 5);

  const unansweredQuestions: Array<{ question: string; count: number }> = unanswered
    .map((entry) => ({
      question: String(entry.payload.query ?? "Unknown query"),
      count: 1,
    }))
    .slice(0, 5);

  const totalQuestions = queryAudits.length;
  const groundedQuestions = totalQuestions - unanswered.length;

  return {
    kpis: [
      {
        id: "questions",
        label: "Otázky / 30d",
        value: totalQuestions.toString(),
      },
      {
        id: "deflection",
        label: "Grounded odpovede",
        value: totalQuestions ? `${Math.round((groundedQuestions / totalQuestions) * 100)} %` : "0 %",
      },
      {
        id: "unanswered",
        label: "Bez odpovede",
        value: totalQuestions ? `${Math.round((unanswered.length / totalQuestions) * 100)} %` : "0 %",
      },
      {
        id: "actions",
        label: "Workflow akcie",
        value: actionCount.toString(),
      },
    ],
    topQuestions,
    unansweredQuestions,
    feedbackSummary: {
      up: feedbackUp,
      down: feedbackDown,
    },
    demoEval: state.demoEval,
  };
}
