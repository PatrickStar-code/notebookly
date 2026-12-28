import {
  BookOpen,
  Briefcase,
  Calculator,
  Code2,
  FileText,
  FlaskConical,
  Globe,
  GraduationCap,
  Lightbulb,
  Music,
  Palette,
  Star,
  type LucideIcon,
} from "lucide-react";

export type NotebookCoverStyle =
  | "classic"
  | "lined"
  | "grid"
  | "bold"
  | "minimal";

export type NotebookIconKey =
  | "book"
  | "calculator"
  | "code"
  | "flask"
  | "palette"
  | "music"
  | "briefcase"
  | "graduation"
  | "globe"
  | "lightbulb"
  | "star"
  | "file";

export interface NotebookColorSwatch {
  id: string;
  label: string;
  hex: string;
  accent: string;
}

export const NOTEBOOK_COVER_COLORS: NotebookColorSwatch[] = [
  { id: "amber", label: "Âmbar", hex: "#f59e0b", accent: "#0284c7" },
  { id: "sky", label: "Azul Céu", hex: "#0284c7", accent: "#f59e0b" },
  { id: "emerald", label: "Esmeralda", hex: "#059669", accent: "#fbbf24" },
  { id: "rose", label: "Rosa", hex: "#e11d48", accent: "#38bdf8" },
  { id: "violet", label: "Violeta", hex: "#7c3aed", accent: "#fbbf24" },
  { id: "indigo", label: "Índigo", hex: "#4f46e5", accent: "#34d399" },
  { id: "orange", label: "Laranja", hex: "#ea580c", accent: "#38bdf8" },
  { id: "teal", label: "Petróleo", hex: "#0d9488", accent: "#f59e0b" },
  { id: "slate", label: "Grafite", hex: "#334155", accent: "#f59e0b" },
  { id: "kraft", label: "Kraft", hex: "#d6c2a5", accent: "#1c1917" },
];

export const NOTEBOOK_COVER_STYLES: Array<{
  id: NotebookCoverStyle;
  label: string;
  description: string;
}> = [
  {
    id: "classic",
    label: "Clássico",
    description: "Elástico lateral e etiqueta",
  },
  {
    id: "lined",
    label: "Pautado",
    description: "Linhas discretas na capa",
  },
  {
    id: "grid",
    label: "Pontilhado",
    description: "Grade dot grid moderna",
  },
  {
    id: "bold",
    label: "Marcante",
    description: "Faixa diagonal de destaque",
  },
  {
    id: "minimal",
    label: "Minimalista",
    description: "Visual limpo estilo Notes",
  },
];

export const NOTEBOOK_ICONS: Array<{
  id: NotebookIconKey;
  label: string;
  Icon: LucideIcon;
}> = [
  { id: "book", label: "Livro", Icon: BookOpen },
  { id: "calculator", label: "Exatas", Icon: Calculator },
  { id: "code", label: "Código", Icon: Code2 },
  { id: "flask", label: "Ciências", Icon: FlaskConical },
  { id: "palette", label: "Artes", Icon: Palette },
  { id: "music", label: "Música", Icon: Music },
  { id: "briefcase", label: "Trabalho", Icon: Briefcase },
  { id: "graduation", label: "Faculdade", Icon: GraduationCap },
  { id: "globe", label: "Idiomas", Icon: Globe },
  { id: "lightbulb", label: "Ideias", Icon: Lightbulb },
  { id: "star", label: "Favorito", Icon: Star },
  { id: "file", label: "Notas", Icon: FileText },
];

export function getNotebookIcon(iconKey?: string): LucideIcon {
  const match = NOTEBOOK_ICONS.find((item) => item.id === iconKey);
  return match?.Icon ?? BookOpen;
}

export function isLightColor(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return false;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.58;
}
