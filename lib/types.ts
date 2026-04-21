export type Role = "employee" | "admin";
export type Theme = "light" | "dark";
export type Language = "sk" | "en";

export interface SourceDocument {
  id: string;
  title: string;
  owner: string;
  department: string;
  sourceType: string;
  status: string;
  validFrom: string;
  sensitivity: string;
  updatedAt: string;
  tags: string[];
  body: string;
}

export interface SourceChunk {
  id: string;
  documentId: string;
  title: string;
  heading: string;
  text: string;
  order: number;
}

export interface SearchIndex {
  generatedAt: string;
  documents: SourceDocument[];
  chunks: SourceChunk[];
}

export interface Citation {
  number: number;
  chunkId: string;
  documentId: string;
  title: string;
  excerpt: string;
  owner: string;
  department: string;
  sourceType: string;
  status: string;
  validFrom: string;
  sensitivity: string;
  heading: string;
}

export interface ResponseSegment {
  id: string;
  text: string;
  citationNumbers: number[];
}

export interface ActionCard {
  id: string;
  kind: "travel-request" | "open-source";
  title: string;
  description: string;
  ctaLabel: string;
  sourceDocumentId?: string;
  prefill?: Record<string, string>;
}

export interface QueryAnswer {
  mode: "grounded" | "out_of_scope";
  responseSegments: ResponseSegment[];
  citations: Citation[];
  actionCards: ActionCard[];
  retrievedCount: number;
}

export interface TravelRequestPayload {
  destination: string;
  purpose: string;
  startDate: string;
  endDate: string;
  estimatedCost: string;
  tripType: "domestic" | "international";
}

export interface TravelRequestRecord extends TravelRequestPayload {
  id: string;
  threadId: string;
  actorRole: Role;
  actorName: string;
  createdAt: string;
  status: "submitted";
}

export interface AuditEntry {
  id: string;
  type: "query" | "feedback" | "travel_request" | "reingest";
  referenceId: string;
  role: Role;
  actorName: string;
  detail: string;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface FeedbackEntry {
  id: string;
  threadId: string;
  messageId: string;
  value: "up" | "down";
  createdAt: string;
}

export interface ConversationMessage {
  id: string;
  role: "user" | "assistant" | "system";
  text: string;
  createdAt: string;
  citations: Citation[];
  responseSegments: ResponseSegment[];
  actionCards: ActionCard[];
  feedback?: "up" | "down";
}

export interface ConversationThread {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ConversationMessage[];
  actionCount: number;
}

export interface SourceSnapshot {
  sourceId: string;
  status: string;
  chunkCount: number;
  lastIngestedAt: string;
  lastAuditMessage: string;
}

export interface WorkspaceState {
  initializedAt: string;
  updatedAt: string;
  profile: {
    name: string;
    role: Role;
    language: Language;
    theme: Theme;
  };
  sampleQuestions: string[];
  conversations: ConversationThread[];
  auditEntries: AuditEntry[];
  feedbackEntries: FeedbackEntry[];
  travelRequests: TravelRequestRecord[];
  sourceSnapshots: Record<string, SourceSnapshot>;
  demoEval: {
    label: string;
    passed: number;
    total: number;
    regressions: number;
    unresolved: number;
  };
}

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  description: string;
}
