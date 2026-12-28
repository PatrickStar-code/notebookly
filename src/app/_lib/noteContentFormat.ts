export type EditorMode = "text" | "freehand";

export type StrokeTool = "pen" | "highlighter" | "eraser";

export interface StrokePoint {
  x: number;
  y: number;
  p: number; // pressão (0..1)
}

export interface Stroke {
  id: string;
  tool: StrokeTool;
  /** "ink" adapta-se automaticamente ao tema claro/escuro */
  color: string;
  size: number;
  points: StrokePoint[];
}

export interface NoteImageAttachment {
  id: string;
  url: string;
  caption?: string;
}

export interface NoteLinkAttachment {
  id: string;
  url: string;
  title: string;
  description?: string;
}

export interface SubNote {
  id: string;
  title: string;
  mode: EditorMode;
  html: string;
  strokes: Stroke[];
  images?: NoteImageAttachment[];
  links?: NoteLinkAttachment[];
}

export interface ParsedNoteContent {
  activeSubNoteId: string;
  subNotes: SubNote[];
}

const V2_PREFIX = "<!--NOTEBOOKLY_V2:";
const V3_PREFIX = "<!--NOTEBOOKLY_V3:";
const ENVELOPE_SUFFIX = "-->";

function createDefaultSubNote(overrides?: Partial<SubNote>): SubNote {
  return {
    id: "main",
    title: "Principal",
    mode: "text",
    html: "",
    strokes: [],
    images: [],
    links: [],
    ...overrides,
  };
}

export function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function extractDomainFromUrl(url: string): string {
  try {
    const parsed = new URL(url.trim());
    return parsed.hostname.replace(/^www\./i, "");
  } catch {
    return url;
  }
}

function normalizeImages(raw: unknown): NoteImageAttachment[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as Record<string, unknown>).url === "string"
    )
    .map((item, idx) => ({
      id: typeof item.id === "string" ? item.id : `img-${idx + 1}`,
      url: String(item.url),
      caption: typeof item.caption === "string" ? item.caption : "",
    }));
}

function normalizeLinks(raw: unknown): NoteLinkAttachment[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as Record<string, unknown>).url === "string"
    )
    .map((item, idx) => ({
      id: typeof item.id === "string" ? item.id : `lnk-${idx + 1}`,
      url: String(item.url),
      title:
        typeof item.title === "string" && item.title.trim()
          ? item.title.trim()
          : extractDomainFromUrl(String(item.url)),
      description: typeof item.description === "string" ? item.description : "",
    }));
}

export function parseNoteContent(
  raw: string | null | undefined
): ParsedNoteContent {
  if (!raw) {
    const main = createDefaultSubNote();
    return { activeSubNoteId: main.id, subNotes: [main] };
  }

  // Formato V3 (com múltiplas sub-notas, anexos de imagem e links)
  if (raw.startsWith(V3_PREFIX) && raw.endsWith(ENVELOPE_SUFFIX)) {
    const jsonStr = raw.slice(
      V3_PREFIX.length,
      raw.length - ENVELOPE_SUFFIX.length
    );
    try {
      const parsed = JSON.parse(jsonStr);
      if (Array.isArray(parsed.subNotes) && parsed.subNotes.length > 0) {
        const subNotes: SubNote[] = parsed.subNotes.map(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (item: any, index: number) => ({
            id: typeof item.id === "string" ? item.id : `sub-${index + 1}`,
            title:
              typeof item.title === "string" && item.title.trim()
                ? item.title
                : index === 0
                ? "Principal"
                : `Sub-nota ${index + 1}`,
            mode: item.mode === "freehand" ? "freehand" : "text",
            html: typeof item.html === "string" ? item.html : "",
            strokes: Array.isArray(item.strokes) ? item.strokes : [],
            images: normalizeImages(item.images),
            links: normalizeLinks(item.links),
          })
        );
        const activeId =
          typeof parsed.activeSubNoteId === "string" &&
          subNotes.some((s) => s.id === parsed.activeSubNoteId)
            ? parsed.activeSubNoteId
            : subNotes[0].id;
        return { activeSubNoteId: activeId, subNotes };
      }
    } catch {
      // fallback abaixo
    }
  }

  // Formato V2 (sub-nota única com modo + traços)
  if (raw.startsWith(V2_PREFIX) && raw.endsWith(ENVELOPE_SUFFIX)) {
    const jsonStr = raw.slice(
      V2_PREFIX.length,
      raw.length - ENVELOPE_SUFFIX.length
    );
    try {
      const parsed = JSON.parse(jsonStr);
      const main = createDefaultSubNote({
        mode: parsed.mode === "freehand" ? "freehand" : "text",
        html: typeof parsed.html === "string" ? parsed.html : "",
        strokes: Array.isArray(parsed.strokes) ? parsed.strokes : [],
      });
      return { activeSubNoteId: main.id, subNotes: [main] };
    } catch {
      // fallback abaixo
    }
  }

  // Compatibilidade retroativa com HTML puro
  const main = createDefaultSubNote({ html: raw });
  return { activeSubNoteId: main.id, subNotes: [main] };
}

export function serializeNoteContent(data: ParsedNoteContent): string {
  const onlyMain = data.subNotes.length === 1 ? data.subNotes[0] : null;
  if (
    onlyMain &&
    onlyMain.title === "Principal" &&
    onlyMain.mode === "text" &&
    onlyMain.strokes.length === 0 &&
    (onlyMain.images?.length ?? 0) === 0 &&
    (onlyMain.links?.length ?? 0) === 0
  ) {
    return onlyMain.html;
  }

  const payload = JSON.stringify({
    v: 3,
    activeSubNoteId: data.activeSubNoteId,
    subNotes: data.subNotes,
  });

  return `${V3_PREFIX}${payload}${ENVELOPE_SUFFIX}`;
}

export interface NotePreviewSummary {
  snippet: string;
  hasFreehand: boolean;
  imageCount: number;
  linkCount: number;
  subNoteCount: number;
}

function stripHtmlAndDecode(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractNotePreview(
  raw: string | null | undefined
): NotePreviewSummary {
  const parsed = parseNoteContent(raw);
  let hasFreehand = false;
  let imageCount = 0;
  let linkCount = 0;
  let snippet = "";

  for (const sub of parsed.subNotes) {
    if (sub.strokes.length > 0) hasFreehand = true;
    const htmlImgMatches = sub.html.match(/<img\b/gi);
    const htmlLinkMatches = sub.html.match(/<a\s+[^>]*href=/gi);
    imageCount += (htmlImgMatches?.length ?? 0) + (sub.images?.length ?? 0);
    linkCount += (htmlLinkMatches?.length ?? 0) + (sub.links?.length ?? 0);

    if (!snippet) {
      const text = stripHtmlAndDecode(sub.html);
      if (text) {
        snippet = text.slice(0, 140);
      }
    }
  }

  return {
    snippet,
    hasFreehand,
    imageCount,
    linkCount,
    subNoteCount: parsed.subNotes.length,
  };
}
