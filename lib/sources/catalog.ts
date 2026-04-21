import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { SearchIndex, SourceChunk, SourceDocument } from "../types";

function toIsoNow() {
  return new Date().toISOString();
}

function parseFrontmatter(raw: string) {
  if (!raw.startsWith("---")) {
    throw new Error("Document is missing frontmatter");
  }

  const closing = raw.indexOf("\n---", 3);
  if (closing === -1) {
    throw new Error("Document frontmatter is not closed");
  }

  const frontmatterBlock = raw.slice(3, closing).trim();
  const body = raw.slice(closing + 4).trim();
  const fields = Object.fromEntries(
    frontmatterBlock
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [key, ...rest] = line.split(":");
        return [key.trim(), rest.join(":").trim()];
      }),
  );

  return { fields, body };
}

function splitIntoChunks(document: SourceDocument): SourceChunk[] {
  const sections = document.body
    .split(/^##\s+/m)
    .map((section) => section.trim())
    .filter(Boolean);

  const chunks = sections.length
    ? sections.map((section, index) => {
        const [headingLine, ...contentLines] = section.split("\n");
        return {
          id: `${document.id}#${index + 1}`,
          documentId: document.id,
          title: document.title,
          heading: headingLine.trim(),
          text: contentLines.join(" ").trim(),
          order: index + 1,
        } satisfies SourceChunk;
      })
    : [
        {
          id: `${document.id}#1`,
          documentId: document.id,
          title: document.title,
          heading: document.title,
          text: document.body,
          order: 1,
        } satisfies SourceChunk,
      ];

  return chunks.filter((chunk) => chunk.text.length > 0);
}

export function resolveDataPaths(dataRoot: string) {
  const hasDocumentsDir = existsSync(join(dataRoot, "documents"));
  const documentsDir = hasDocumentsDir ? join(dataRoot, "documents") : dataRoot;
  const runtimeDir = hasDocumentsDir ? join(dataRoot, "runtime") : dataRoot;
  const indexDir = hasDocumentsDir ? join(dataRoot, "index") : dataRoot;

  mkdirSync(runtimeDir, { recursive: true });
  mkdirSync(indexDir, { recursive: true });

  return {
    documentsDir,
    runtimeDir,
    indexDir,
    statePath: join(runtimeDir, "workspace-state.json"),
    indexPath: join(indexDir, "search-index.json"),
  };
}

export function loadDocuments(dataRoot: string): SourceDocument[] {
  const { documentsDir } = resolveDataPaths(dataRoot);

  return readdirSync(documentsDir)
    .filter((file) => file.endsWith(".md"))
    .sort()
    .map((file) => {
      const raw = readFileSync(join(documentsDir, file), "utf-8");
      const { fields, body } = parseFrontmatter(raw);

      return {
        id: fields.id,
        title: fields.title,
        owner: fields.owner,
        department: fields.department,
        sourceType: fields.source_type,
        status: fields.status,
        validFrom: fields.valid_from,
        sensitivity: fields.sensitivity,
        updatedAt: fields.updated_at ?? fields.valid_from,
        tags: fields.tags ? fields.tags.split(",").map((tag) => tag.trim()) : [],
        body,
      } satisfies SourceDocument;
    });
}

export function buildSearchIndex(dataRoot: string) {
  const documents = loadDocuments(dataRoot);
  const chunks = documents.flatMap((document) => splitIntoChunks(document));

  const index: SearchIndex = {
    generatedAt: toIsoNow(),
    documents,
    chunks,
  };

  const { indexPath } = resolveDataPaths(dataRoot);
  writeFileSync(indexPath, JSON.stringify(index, null, 2));
  return index;
}

export function readSearchIndex(dataRoot: string) {
  const { indexPath } = resolveDataPaths(dataRoot);
  if (!existsSync(indexPath)) {
    return buildSearchIndex(dataRoot);
  }

  return JSON.parse(readFileSync(indexPath, "utf-8")) as SearchIndex;
}
