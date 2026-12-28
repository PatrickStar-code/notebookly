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

export interface SubNote {
  id: string;
  title: string;
  mode: EditorMode;
  html: string;
  strokes: Stroke[];
}

export interface ParsedNoteContent {
  activeSubNoteId: string;
  subNotes: SubNote[];
}

const V2_PREFIX = "<!--NOTEBOOKLY_V2:";
const V3_PREFIX = "<!--NOTEBOOKLY_V3:";
const ENVELOPE_SUFFIX = "-->";

function createDefaultSubNote(
  overrides?: Partial<SubNote>
): SubNote {
  return {
    id: "main",
    title: "Principal",
    mode: "text",
    html: "",
    strokes: [],
    ...overrides,
  };
}

export function parseNoteContent(
  raw: string | null | undefined
): ParsedNoteContent {
  if (!raw) {
    const main = createDefaultSubNote();
    return { activeSubNoteId: main.id, subNotes: [main] };
  }

  // Formato V3 (com múltiplas sub-notas)
  if (raw.startsWith(V3_PREFIX) && raw.endsWith(ENVELOPE_SUFFIX)) {
    const jsonStr = raw.slice(V3_PREFIX.length, raw.length - ENVELOPE_SUFFIX.length);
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
    const jsonStr = raw.slice(V2_PREFIX.length, raw.length - ENVELOPE_SUFFIX.length);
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
  // Se só existe a sub-nota Principal em modo texto sem traços, mantém HTML puro
  if (
    data.subNotes.length === 1 &&
    data.subNotes[0].title === "Principal" &&
    data.subNotes[0].mode === "text" &&
    data.subNotes[0].strokes.length === 0
  ) {
    return data.subNotes[0].html;
  }

  const payload = JSON.stringify({
    v: 3,
    activeSubNoteId: data.activeSubNoteId,
    subNotes: data.subNotes,
  });

  return `${V3_PREFIX}${payload}${ENVELOPE_SUFFIX}`;
}
