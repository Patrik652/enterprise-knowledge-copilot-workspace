import { randomUUID } from "node:crypto";

import { answerKnowledgeQuery } from "../retrieval/query-engine";
import { appendAuditEntry, appendFeedbackEntry, readWorkspaceState, writeWorkspaceState } from "./workspace-store";
import type { ConversationMessage, ConversationThread, Role } from "../types";

function compactId(prefix: string) {
  return `${prefix}-${randomUUID().replace(/-/g, "").slice(0, 8)}`;
}

function toIsoNow() {
  return new Date().toISOString();
}

function createUserMessage(query: string): ConversationMessage {
  return {
    id: compactId("msg"),
    role: "user",
    text: query,
    createdAt: toIsoNow(),
    citations: [],
    responseSegments: [],
    actionCards: [],
  };
}

function createAssistantMessage(answer: ReturnType<typeof answerKnowledgeQuery>): ConversationMessage {
  return {
    id: compactId("msg"),
    role: "assistant",
    text: answer.responseSegments.map((segment) => segment.text).join(" ").trim(),
    createdAt: toIsoNow(),
    citations: answer.citations,
    responseSegments: answer.responseSegments,
    actionCards: answer.actionCards,
  };
}

function findOrCreateThread(state: ReturnType<typeof readWorkspaceState>, threadId: string | undefined, query: string) {
  const existing = threadId ? state.conversations.find((thread) => thread.id === threadId) : undefined;
  if (existing) {
    return existing;
  }

  const thread: ConversationThread = {
    id: compactId("thread"),
    title: query.length > 56 ? `${query.slice(0, 53)}...` : query,
    createdAt: toIsoNow(),
    updatedAt: toIsoNow(),
    messages: [],
    actionCount: 0,
  };

  state.conversations.unshift(thread);
  return thread;
}

export function submitWorkspaceQuery(input: {
  dataRoot: string;
  threadId?: string;
  query: string;
  actorRole: Role;
  actorName: string;
}) {
  const state = readWorkspaceState(input.dataRoot);
  const thread = findOrCreateThread(state, input.threadId, input.query);
  const answer = answerKnowledgeQuery({
    dataRoot: input.dataRoot,
    role: input.actorRole,
    threadId: thread.id,
    query: input.query,
  });

  thread.messages.push(createUserMessage(input.query), createAssistantMessage(answer));
  thread.updatedAt = toIsoNow();
  writeWorkspaceState(input.dataRoot, state);

  appendAuditEntry(input.dataRoot, {
    id: compactId("audit"),
    type: "query",
    referenceId: thread.id,
    role: input.actorRole,
    actorName: input.actorName,
    detail: `Workspace query captured for thread ${thread.id}.`,
    payload: {
      query: input.query,
      citations: answer.citations.map((citation) => citation.documentId),
      actionCards: answer.actionCards.map((action) => action.kind),
      mode: answer.mode,
    },
    createdAt: toIsoNow(),
  });

  return {
    threadId: thread.id,
    thread,
    answer,
  };
}

export function recordFeedback(input: {
  dataRoot: string;
  threadId: string;
  messageId: string;
  value: "up" | "down";
  actorRole: Role;
  actorName: string;
}) {
  const state = readWorkspaceState(input.dataRoot);
  const thread = state.conversations.find((item) => item.id === input.threadId);
  const message = thread?.messages.find((item) => item.id === input.messageId && item.role === "assistant");

  if (!thread || !message) {
    throw new Error("Conversation message not found");
  }

  message.feedback = input.value;
  thread.updatedAt = toIsoNow();
  writeWorkspaceState(input.dataRoot, state);

  appendFeedbackEntry(input.dataRoot, {
    id: compactId("feedback"),
    threadId: input.threadId,
    messageId: input.messageId,
    value: input.value,
    createdAt: toIsoNow(),
  });

  appendAuditEntry(input.dataRoot, {
    id: compactId("audit"),
    type: "feedback",
    referenceId: input.messageId,
    role: input.actorRole,
    actorName: input.actorName,
    detail: `Feedback ${input.value} saved for assistant response ${input.messageId}.`,
    payload: {
      threadId: input.threadId,
      value: input.value,
    },
    createdAt: toIsoNow(),
  });

  return message;
}

export function appendTravelRequestResult(input: {
  dataRoot: string;
  threadId: string;
  requestId: string;
  destination: string;
}) {
  const state = readWorkspaceState(input.dataRoot);
  const thread = state.conversations.find((item) => item.id === input.threadId);

  if (!thread) {
    throw new Error("Conversation thread not found");
  }

  thread.actionCount += 1;
  thread.updatedAt = toIsoNow();
  thread.messages.push({
    id: compactId("msg"),
    role: "system",
    text: `Hotovo. Žiadosť ${input.requestId} bola vytvorená pre cestu do destinácie ${input.destination}.`,
    createdAt: toIsoNow(),
    citations: [],
    responseSegments: [],
    actionCards: [],
  });
  writeWorkspaceState(input.dataRoot, state);
}
