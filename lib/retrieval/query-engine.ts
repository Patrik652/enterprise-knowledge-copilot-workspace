import type { ActionCard, Citation, QueryAnswer, Role, SearchIndex, SourceChunk } from "../types";
import { readSearchIndex } from "../sources/catalog";

const STOPWORDS = new Set([
  "a",
  "aby",
  "aj",
  "ako",
  "aký",
  "aky",
  "alebo",
  "asi",
  "co",
  "čo",
  "do",
  "ho",
  "ja",
  "je",
  "ju",
  "ma",
  "má",
  "mi",
  "na",
  "o",
  "od",
  "po",
  "pre",
  "pri",
  "sa",
  "si",
  "som",
  "sú",
  "su",
  "to",
  "v",
  "vo",
  "z",
  "za",
]);

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function tokenize(text: string) {
  return normalize(text)
    .split(/[^a-z0-9]+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 2 && !STOPWORDS.has(token));
}

function isChunkAccessible(chunk: SourceChunk, role: Role, index: SearchIndex) {
  const document = index.documents.find((item) => item.id === chunk.documentId);
  if (!document) return false;
  if (document.status !== "indexed") return false;
  if (role !== "admin" && document.sensitivity !== "internal") return false;
  return true;
}

function scoreChunk(chunk: SourceChunk, queryTokens: string[], index: SearchIndex) {
  const document = index.documents.find((item) => item.id === chunk.documentId);
  if (!document) return 0;

  const haystack = tokenize(
    [document.title, document.department, document.owner, document.tags.join(" "), chunk.heading, chunk.text].join(" "),
  );

  const tokenSet = new Set(haystack);
  let score = 0;

  for (const token of queryTokens) {
    if (tokenSet.has(token)) {
      score += chunk.heading.toLowerCase().includes(token) ? 5 : 3;
    }
  }

  if (normalize(document.title).includes("sluzob") && queryTokens.some((token) => token.startsWith("cest"))) {
    score += 4;
  }

  if (normalize(document.title).includes("dovolen") && queryTokens.some((token) => token.startsWith("dovolen"))) {
    score += 4;
  }

  return score;
}

function selectCitations(index: SearchIndex, role: Role, query: string) {
  const queryTokens = tokenize(query);

  return index.chunks
    .filter((chunk) => isChunkAccessible(chunk, role, index))
    .map((chunk) => ({ chunk, score: scoreChunk(chunk, queryTokens, index) }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 3);
}

function buildActionCards(query: string): ActionCard[] {
  const normalized = normalize(query);
  if (normalized.includes("sluzob") || normalized.includes("cest")) {
    return [
      {
        id: "travel-request",
        kind: "travel-request",
        title: "Vytvoriť žiadosť o služobnú cestu",
        description: "Predvyplní destináciu, typ cesty a účel z kontextu konverzácie.",
        ctaLabel: "Otvoriť formulár",
        prefill: {
          purpose: query,
          tripType: normalized.includes("zahranic") ? "international" : "domestic",
        },
      },
    ];
  }

  return [];
}

function chunkToCitation(index: SearchIndex, chunk: SourceChunk, number: number): Citation {
  const document = index.documents.find((item) => item.id === chunk.documentId);
  if (!document) {
    throw new Error(`Document ${chunk.documentId} not found`);
  }

  return {
    number,
    chunkId: chunk.id,
    documentId: document.id,
    title: document.title,
    excerpt: chunk.text.slice(0, 180),
    owner: document.owner,
    department: document.department,
    sourceType: document.sourceType,
    status: document.status,
    validFrom: document.validFrom,
    sensitivity: document.sensitivity,
    heading: chunk.heading,
  };
}

export function answerKnowledgeQuery(input: {
  dataRoot: string;
  role: Role;
  threadId: string;
  query: string;
}): QueryAnswer {
  const index = readSearchIndex(input.dataRoot);
  const ranked = selectCitations(index, input.role, input.query);

  if (ranked.length === 0) {
    return {
      mode: "out_of_scope",
      responseSegments: [
        {
          id: "fallback",
          text: "V dostupných zdrojoch som túto odpoveď nenašiel. Skúste otázku spresniť alebo otvoriť relevantný interný tím.",
          citationNumbers: [],
        },
      ],
      citations: [],
      actionCards: [],
      retrievedCount: 0,
    };
  }

  const citations = ranked.map((item, indexNumber) => chunkToCitation(index, item.chunk, indexNumber + 1));
  const responseSegments = ranked.map((item, indexNumber) => ({
    id: item.chunk.id,
    text: `${item.chunk.text} `,
    citationNumbers: [indexNumber + 1],
  }));

  return {
    mode: "grounded",
    responseSegments,
    citations,
    actionCards: buildActionCards(input.query),
    retrievedCount: ranked.length,
  };
}
