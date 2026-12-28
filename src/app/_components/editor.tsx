"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });
import "react-quill/dist/quill.snow.css";
import { NoteEmotion } from "@prisma/client";
import DrawnButton from "./drawnButton";
import saveContentNote from "../_actions/saveContentNote";
import { saveDiaryContent } from "../_actions/diary";
import { toast } from "react-toastify";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Layers,
  Link2,
  Pencil,
  PenTool,
  Plus,
  Save,
  Trash2,
  Type,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { emotionTranslations } from "../_constants/emotion";
import { getNotebookIcon, isLightColor } from "../_constants/notebookThemes";
import UseformatDateToPortuguese from "../hooks/useFormateToPortuguese";
import FreehandCanvas from "./freehandCanvas";
import {
  EditorMode,
  extractDomainFromUrl,
  isSafeExternalUrl,
  NoteImageAttachment,
  NoteLinkAttachment,
  parseNoteContent,
  serializeNoteContent,
  Stroke,
  SubNote,
} from "../_lib/noteContentFormat";

export interface EditorNoteData {
  id: string;
  title: string;
  content: string;
  Emotion?: NoteEmotion | null;
  createdAt: Date;
  notebookId?: string;
}

export interface NotebookThemeProps {
  coverColor: string;
  accentColor: string;
  icon: string;
}

interface EditorProps {
  note: EditorNoteData;
  notebookTitle?: string;
  notebookTheme?: NotebookThemeProps;
  saveTarget?: "note" | "diary";
  backHref?: string;
  backLabel?: string;
  dateLabel?: string;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

const QUILL_FORMATS = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "color",
  "background",
  "list",
  "bullet",
  "check",
  "blockquote",
  "code-block",
  "align",
  "link",
  "image",
];

export default function Editor({
  note,
  notebookTitle,
  notebookTheme,
  saveTarget = "note",
  backHref,
  backLabel,
  dateLabel,
}: EditorProps) {
  const initialContent = useMemo(
    () => parseNoteContent(note.content),
    [note.content]
  );

  const [noteTitle, setNoteTitle] = useState<string>(note.title);
  const [subNotes, setSubNotes] = useState<SubNote[]>(initialContent.subNotes);
  const [activeSubNoteId, setActiveSubNoteId] = useState<string>(
    initialContent.activeSubNoteId
  );
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [editingTitleValue, setEditingTitleValue] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [isDirty, setIsDirty] = useState<boolean>(false);

  // Modais de inserção de mídia e links (módulo Caderno)
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imgUrlInput, setImgUrlInput] = useState("");
  const [imgCaptionInput, setImgCaptionInput] = useState("");
  const [imgInsertInText, setImgInsertInText] = useState(true);

  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrlInput, setLinkUrlInput] = useState("");
  const [linkTitleInput, setLinkTitleInput] = useState("");
  const [linkDescInput, setLinkDescInput] = useState("");
  const [linkInsertInText, setLinkInsertInText] = useState(true);

  const [lightboxImage, setLightboxImage] =
    useState<NoteImageAttachment | null>(null);

  const quillModules = useMemo(
    () => ({
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ["bold", "italic", "underline", "strike"],
        [{ color: [] }, { background: [] }],
        [{ list: "ordered" }, { list: "bullet" }, { list: "check" }],
        ["blockquote", "code-block"],
        [{ align: [] }],
        ["link", "clean"],
      ],
    }),
    []
  );

  const activeSubNote = useMemo(
    () => subNotes.find((s) => s.id === activeSubNoteId) ?? subNotes[0],
    [subNotes, activeSubNoteId]
  );

  const updateActiveSubNote = useCallback(
    (updater: (prev: SubNote) => SubNote) => {
      setIsDirty(true);
      setSubNotes((prev) =>
        prev.map((s) => (s.id === activeSubNote.id ? updater(s) : s))
      );
    },
    [activeSubNote.id]
  );

  const handleModeChange = (mode: EditorMode) => {
    updateActiveSubNote((s) => ({ ...s, mode }));
  };

  const handleHtmlChange = (html: string) => {
    setSubNotes((prev) => {
      const current = prev.find((s) => s.id === activeSubNote.id);
      if (current && current.html === html) return prev;
      setIsDirty(true);
      return prev.map((s) =>
        s.id === activeSubNote.id ? { ...s, html } : s
      );
    });
  };

  const handleStrokesChange = useCallback(
    (strokes: Stroke[]) => {
      updateActiveSubNote((s) => ({ ...s, strokes }));
    },
    [updateActiveSubNote]
  );

  const handleAddSubNote = () => {
    const nextIndex = subNotes.length + 1;
    const newSubNote: SubNote = {
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: `Sub-nota ${nextIndex}`,
      mode: activeSubNote.mode,
      html: "",
      strokes: [],
      images: [],
      links: [],
    };
    setIsDirty(true);
    setSubNotes((prev) => [...prev, newSubNote]);
    setActiveSubNoteId(newSubNote.id);
    setEditingTitleId(null);
  };

  const handleRemoveSubNote = (id: string) => {
    if (subNotes.length <= 1) return;
    const idx = subNotes.findIndex((s) => s.id === id);
    const nextList = subNotes.filter((s) => s.id !== id);
    setIsDirty(true);
    setSubNotes(nextList);
    if (activeSubNoteId === id) {
      const fallback = nextList[Math.max(0, idx - 1)] ?? nextList[0];
      setActiveSubNoteId(fallback.id);
    }
    if (editingTitleId === id) {
      setEditingTitleId(null);
    }
  };

  const startRename = (sub: SubNote) => {
    setEditingTitleId(sub.id);
    setEditingTitleValue(sub.title);
  };

  const commitRename = () => {
    if (!editingTitleId) return;
    const trimmed = editingTitleValue.trim();
    if (trimmed) {
      setIsDirty(true);
      setSubNotes((prev) =>
        prev.map((s) =>
          s.id === editingTitleId ? { ...s, title: trimmed } : s
        )
      );
    }
    setEditingTitleId(null);
  };

  const handleAddImage = (e: React.FormEvent) => {
    e.preventDefault();
    const isDark = document.documentElement.classList.contains("dark");
    const cleanUrl = imgUrlInput.trim();
    if (!isSafeExternalUrl(cleanUrl)) {
      toast.error("Informe uma URL válida começando com http:// ou https://", {
        theme: isDark ? "dark" : "light",
      });
      return;
    }

    const caption = imgCaptionInput.trim();
    const attachment: NoteImageAttachment = {
      id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      url: cleanUrl,
      caption,
    };

    const insertInline = activeSubNote.mode === "text" && imgInsertInText;

    updateActiveSubNote((s) => {
      const nextImages = [...(s.images ?? []), attachment];
      const nextHtml = insertInline
        ? `${s.html || ""}<p><img src="${escapeHtmlAttr(
            cleanUrl
          )}" alt="${escapeHtmlAttr(caption || "Imagem anexada")}" /></p>`
        : s.html;
      return { ...s, images: nextImages, html: nextHtml };
    });

    setImgUrlInput("");
    setImgCaptionInput("");
    setImageModalOpen(false);
    toast.success("Imagem adicionada à página!", {
      theme: isDark ? "dark" : "light",
    });
  };

  const handleRemoveImage = (imageId: string) => {
    updateActiveSubNote((s) => ({
      ...s,
      images: (s.images ?? []).filter((img) => img.id !== imageId),
    }));
  };

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    const isDark = document.documentElement.classList.contains("dark");
    const cleanUrl = linkUrlInput.trim();
    if (!isSafeExternalUrl(cleanUrl)) {
      toast.error("Informe uma URL válida começando com http:// ou https://", {
        theme: isDark ? "dark" : "light",
      });
      return;
    }

    const title = linkTitleInput.trim() || extractDomainFromUrl(cleanUrl);
    const description = linkDescInput.trim();
    const attachment: NoteLinkAttachment = {
      id: `lnk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      url: cleanUrl,
      title,
      description,
    };

    const insertInline = activeSubNote.mode === "text" && linkInsertInText;

    updateActiveSubNote((s) => {
      const nextLinks = [...(s.links ?? []), attachment];
      const nextHtml = insertInline
        ? `${s.html || ""}<p><a href="${escapeHtmlAttr(
            cleanUrl
          )}" target="_blank" rel="noopener noreferrer">${escapeHtmlAttr(
            title
          )}</a></p>`
        : s.html;
      return { ...s, links: nextLinks, html: nextHtml };
    });

    setLinkUrlInput("");
    setLinkTitleInput("");
    setLinkDescInput("");
    setLinkModalOpen(false);
    toast.success("Link adicionado à página!", {
      theme: isDark ? "dark" : "light",
    });
  };

  const handleRemoveLink = (linkId: string) => {
    updateActiveSubNote((s) => ({
      ...s,
      links: (s.links ?? []).filter((lnk) => lnk.id !== linkId),
    }));
  };

  const plainTextStats = useMemo(() => {
    const plain = activeSubNote.html
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
    return {
      chars: plain.length,
      words: plain ? plain.split(" ").length : 0,
    };
  }, [activeSubNote.html]);

  const hasTextContent = plainTextStats.chars > 0;
  const activeImages = activeSubNote.images ?? [];
  const activeLinks = activeSubNote.links ?? [];

  const resolvedBackHref =
    backHref ??
    (note.notebookId ? `/Main/notebook/${note.notebookId}` : "/Main");
  const resolvedBackLabel =
    backLabel ??
    (notebookTitle ? `Voltar para ${notebookTitle}` : "Voltar ao Caderno");
  const resolvedDateLabel =
    dateLabel ?? `Criada em ${UseformatDateToPortuguese(note.createdAt)}`;

  const handleSave = useCallback(async () => {
    const isDark = document.documentElement.classList.contains("dark");

    try {
      setLoading(true);
      const serialized = serializeNoteContent({
        activeSubNoteId,
        subNotes,
      });
      if (saveTarget === "diary") {
        await saveDiaryContent({ content: serialized, entryId: note.id });
      } else {
        await saveContentNote({
          content: serialized,
          noteId: note.id,
          title: noteTitle,
        });
      }
      setIsDirty(false);
      toast.success("Nota salva com sucesso!", {
        theme: isDark ? "dark" : "light",
      });
    } catch (error) {
      toast.error("Ocorreu um erro inesperado! " + error, {
        theme: isDark ? "dark" : "light",
      });
    } finally {
      setLoading(false);
    }
  }, [activeSubNoteId, subNotes, note.id, saveTarget, noteTitle]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "s") {
        event.preventDefault();
        handleSave();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleSave]);

  const ThemeIcon = notebookTheme
    ? getNotebookIcon(notebookTheme.icon)
    : null;
  const safeCover =
    notebookTheme && /^#[0-9a-fA-F]{6}$/.test(notebookTheme.coverColor)
      ? notebookTheme.coverColor
      : "#f59e0b";
  const safeAccent =
    notebookTheme && /^#[0-9a-fA-F]{6}$/.test(notebookTheme.accentColor)
      ? notebookTheme.accentColor
      : "#0284c7";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      {/* Barra superior de navegação e ação rápida */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={resolvedBackHref}>
          <DrawnButton variant="outline" className="px-4 py-1.5 text-xs">
            <ArrowLeft size={15} />
            <span>{resolvedBackLabel}</span>
          </DrawnButton>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold border-2 ${
              isDirty
                ? "bg-amber-100 dark:bg-amber-400/20 text-amber-900 dark:text-amber-200 border-amber-500"
                : "bg-emerald-100 dark:bg-emerald-400/20 text-emerald-900 dark:text-emerald-200 border-emerald-500"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isDirty ? "bg-amber-500" : "bg-emerald-500"
              }`}
            />
            {isDirty ? "Não salvo" : "Salvo"}
          </span>

          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-[#FFFDF9] dark:bg-[#222227] text-stone-600 dark:text-stone-300 border-2 border-stone-900/40 dark:border-stone-500">
            Ctrl + S
          </span>

          <DrawnButton
            onClick={handleSave}
            variant="primary"
            disabled={loading}
            className="px-5 py-2"
          >
            <Save size={16} />
            <span>{loading ? "Salvando..." : "Salvar"}</span>
          </DrawnButton>
        </div>
      </div>

      {/* Folha de caderno do Editor */}
      <motion.section
        className="relative w-full bg-[#FFFDF9] dark:bg-[#222227] rounded-2xl border-2 border-stone-900 dark:border-stone-200 shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000] overflow-hidden"
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.25 }}
      >
        {/* Faixa superior temática do caderno */}
        {saveTarget === "note" && notebookTheme ? (
          <div
            aria-hidden="true"
            style={{
              background: `linear-gradient(90deg, ${safeCover} 0%, ${safeCover} 70%, ${safeAccent} 100%)`,
            }}
            className="h-2.5 w-full border-b-2 border-stone-900 dark:border-stone-200"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-28 h-6 bg-amber-200/90 dark:bg-amber-400/35 border-2 border-stone-900 dark:border-stone-200 -rotate-1 rounded-sm"
          />
        )}

        <div className="p-5 sm:p-8 pt-6 sm:pt-7">
          {/* Cabeçalho da nota */}
          <header className="pb-5 mb-5 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-2">
                {saveTarget === "note" && ThemeIcon && notebookTitle && (
                  <span
                    style={{ backgroundColor: safeCover }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border-2 border-stone-900 shadow-[2px_2px_0px_#1c1917] ${
                      isLightColor(safeCover)
                        ? "text-stone-900"
                        : "text-white"
                    }`}
                  >
                    <ThemeIcon size={13} />
                    {notebookTitle}
                  </span>
                )}

                {saveTarget === "diary" && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 dark:bg-[#1B1B1F] text-stone-900 dark:text-stone-100 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]">
                    {(note.Emotion && emotionTranslations[note.Emotion]) ||
                      "😐 Neutro"}
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-stone-100 dark:bg-[#1B1B1F] text-stone-600 dark:text-stone-300 border-2 border-stone-900/30 dark:border-stone-600">
                  <Calendar size={12} />
                  {resolvedDateLabel}
                </span>
              </div>

              {/* Seletor de modo: Editor de Texto vs Escrita Livre */}
              <div
                role="tablist"
                aria-label="Modo de escrita"
                className="inline-flex items-center p-1 rounded-xl bg-[#FAF6EE] dark:bg-[#1B1B1F] border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSubNote.mode === "text"}
                  onClick={() => handleModeChange("text")}
                  className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                    activeSubNote.mode === "text"
                      ? "bg-sky-200 dark:bg-sky-400 text-stone-900 border-2 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917]"
                      : "text-stone-600 dark:text-stone-300 border-2 border-transparent hover:text-stone-900 dark:hover:text-stone-100"
                  }`}
                >
                  <Type size={14} />
                  <span>Texto</span>
                  {hasTextContent && activeSubNote.mode !== "text" && (
                    <span
                      aria-label="Contém texto"
                      className="w-2 h-2 rounded-full bg-sky-500 border border-stone-900"
                    />
                  )}
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSubNote.mode === "freehand"}
                  onClick={() => handleModeChange("freehand")}
                  className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                    activeSubNote.mode === "freehand"
                      ? "bg-amber-200 dark:bg-amber-400 text-stone-900 border-2 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917]"
                      : "text-stone-600 dark:text-stone-300 border-2 border-transparent hover:text-stone-900 dark:hover:text-stone-100"
                  }`}
                >
                  <PenTool size={14} />
                  <span>Escrita Livre</span>
                  {activeSubNote.strokes.length > 0 &&
                    activeSubNote.mode !== "freehand" && (
                      <span
                        aria-label="Contém escrita livre"
                        className="w-2 h-2 rounded-full bg-amber-500 border border-stone-900"
                      />
                    )}
                </button>
              </div>
            </div>

            {saveTarget === "note" ? (
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => {
                  setNoteTitle(e.target.value);
                  setIsDirty(true);
                }}
                aria-label="Título da nota"
                placeholder="Título da nota..."
                className="w-full bg-transparent font-edu text-3xl sm:text-5xl font-bold text-stone-900 dark:text-stone-100 leading-tight border-b-2 border-transparent focus:border-amber-400 focus:outline-none pb-1"
              />
            ) : (
              <h1 className="font-edu text-3xl sm:text-5xl font-bold text-stone-900 dark:text-stone-100 leading-tight">
                {note.title}
              </h1>
            )}

            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
              {activeSubNote.mode === "text"
                ? "Digite, crie checklists e adicione imagens ou links externos — organize tópicos com sub-notas."
                : "Escreva livremente com caneta de tablet, dedo ou mouse — use o zoom, tela cheia ou adicione anexos abaixo."}
            </p>
          </header>

          {/* Barra de Sub-notas + Ações rápidas de inserir imagem/link */}
          <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                <Layers size={13} />
                <span>Sub-notas ({subNotes.length})</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {subNotes.map((sub) => {
                  const isActive = sub.id === activeSubNote.id;
                  const isEditing = editingTitleId === sub.id;

                  return (
                    <div
                      key={sub.id}
                      onClick={() => {
                        if (!isEditing) setActiveSubNoteId(sub.id);
                      }}
                      onDoubleClick={() => startRename(sub)}
                      className={`group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer transition-all ${
                        isActive
                          ? "bg-amber-100 dark:bg-amber-400/25 text-stone-900 dark:text-amber-100 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000]"
                          : "bg-[#FAF6EE] dark:bg-[#1B1B1F] text-stone-600 dark:text-stone-300 border-stone-900/30 dark:border-stone-600 hover:border-stone-900 dark:hover:border-stone-200"
                      }`}
                    >
                      {sub.mode === "freehand" ? (
                        <PenTool size={12} className="shrink-0 opacity-75" />
                      ) : (
                        <Type size={12} className="shrink-0 opacity-75" />
                      )}

                      {isEditing ? (
                        <div
                          className="inline-flex items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            autoFocus
                            value={editingTitleValue}
                            onChange={(e) =>
                              setEditingTitleValue(e.target.value)
                            }
                            onBlur={commitRename}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") commitRename();
                              if (e.key === "Escape") setEditingTitleId(null);
                            }}
                            className="w-28 px-1.5 py-0.5 text-xs font-bold rounded bg-white dark:bg-[#222227] text-stone-900 dark:text-stone-100 border border-stone-900 dark:border-stone-300 focus:outline-none"
                          />
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              commitRename();
                            }}
                            aria-label="Confirmar nome"
                            className="p-0.5 rounded hover:bg-emerald-200 dark:hover:bg-emerald-500/30"
                          >
                            <Check size={12} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="max-w-[140px] truncate">
                            {sub.title}
                          </span>
                          {isActive && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                startRename(sub);
                              }}
                              title="Renomear sub-nota"
                              aria-label={`Renomear ${sub.title}`}
                              className="p-0.5 rounded opacity-70 hover:opacity-100 hover:bg-stone-900/10 dark:hover:bg-white/10"
                            >
                              <Pencil size={11} />
                            </button>
                          )}
                        </>
                      )}

                      {subNotes.length > 1 && !isEditing && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveSubNote(sub.id);
                          }}
                          title="Remover sub-nota"
                          aria-label={`Remover ${sub.title}`}
                          className="p-0.5 rounded opacity-60 hover:opacity-100 hover:bg-rose-200 dark:hover:bg-rose-500/40 text-stone-800 dark:text-stone-200"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={handleAddSubNote}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 border-dashed border-stone-900/60 dark:border-stone-400 text-stone-700 dark:text-stone-200 hover:bg-sky-100 dark:hover:bg-sky-400/20 hover:border-solid hover:border-stone-900 dark:hover:border-stone-200 transition-all"
                >
                  <Plus size={13} />
                  <span>Nova Sub-nota</span>
                </button>
              </div>
            </div>

            {/* Ações rápidas Samsung Notes: Inserir Imagem / Link externo */}
            {saveTarget === "note" && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setImageModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-sky-100 hover:bg-sky-200 dark:bg-sky-400/20 dark:hover:bg-sky-400 dark:hover:text-stone-900 text-stone-900 dark:text-sky-100 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] transition-all"
                >
                  <ImageIcon size={14} />
                  <span>+ Imagem</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLinkModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-400/20 dark:hover:bg-emerald-400 dark:hover:text-stone-900 text-stone-900 dark:text-emerald-100 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] transition-all"
                >
                  <Link2 size={14} />
                  <span>+ Link</span>
                </button>
              </div>
            )}
          </div>

          {/* Área do Conteúdo */}
          <div className="space-y-4">
            {activeSubNote.mode === "text" ? (
              <>
                <div className="rounded-xl shadow-[4px_4px_0px_#1c1917] dark:shadow-[4px_4px_0px_#000]">
                  <ReactQuill
                    key={activeSubNote.id}
                    value={activeSubNote.html}
                    onChange={handleHtmlChange}
                    modules={quillModules}
                    formats={QUILL_FORMATS}
                    theme="snow"
                    placeholder="Comece a escrever sua nota, checklist ou resumo aqui..."
                    className="w-full bg-ruled-paper rounded-xl text-stone-900 dark:text-stone-100"
                    aria-label="Editor de texto para adicionar conteúdo"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                  <span>Página ativa: {activeSubNote.title}</span>
                  <span>
                    {plainTextStats.words} palavra
                    {plainTextStats.words !== 1 ? "s" : ""} ·{" "}
                    {plainTextStats.chars} caractere
                    {plainTextStats.chars !== 1 ? "s" : ""}
                  </span>
                </div>
              </>
            ) : (
              <FreehandCanvas
                key={activeSubNote.id}
                strokes={activeSubNote.strokes}
                onChange={handleStrokesChange}
                title={`${noteTitle} — ${activeSubNote.title}`}
                onSave={handleSave}
                saving={loading}
              />
            )}

            {/* Anexos da página: Imagens e Links externos */}
            {(activeImages.length > 0 || activeLinks.length > 0) && (
              <section className="mt-6 pt-5 border-t-2 border-dashed border-stone-300 dark:border-stone-700 space-y-5">
                {activeImages.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                      <ImageIcon size={14} className="text-sky-600 dark:text-sky-400" />
                      <span>Imagens anexadas ({activeImages.length})</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {activeImages.map((img) => (
                        <figure
                          key={img.id}
                          className="group relative rounded-xl overflow-hidden border-2 border-stone-900 dark:border-stone-200 bg-[#FAF6EE] dark:bg-[#1B1B1F] shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000]"
                        >
                          <button
                            type="button"
                            onClick={() => setLightboxImage(img)}
                            className="block w-full h-40 overflow-hidden focus:outline-none"
                            aria-label={`Ampliar imagem ${img.caption || ""}`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={img.url}
                              alt={img.caption || "Imagem anexada"}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemoveImage(img.id)}
                            title="Remover imagem"
                            aria-label="Remover imagem"
                            className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-stone-900 bg-rose-200 hover:bg-rose-300 text-stone-900 shadow-[2px_2px_0px_#1c1917]"
                          >
                            <Trash2 size={13} />
                          </button>

                          {img.caption && (
                            <figcaption className="px-3 py-2 text-xs font-bold text-stone-700 dark:text-stone-200 border-t-2 border-stone-900/20 dark:border-stone-700 truncate">
                              {img.caption}
                            </figcaption>
                          )}
                        </figure>
                      ))}
                    </div>
                  </div>
                )}

                {activeLinks.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                      <Link2
                        size={14}
                        className="text-emerald-600 dark:text-emerald-400"
                      />
                      <span>Links externos ({activeLinks.length})</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {activeLinks.map((lnk) => (
                        <div
                          key={lnk.id}
                          className="flex items-start justify-between gap-3 rounded-xl border-2 border-stone-900 dark:border-stone-200 bg-[#FAF6EE] dark:bg-[#1B1B1F] p-3.5 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000]"
                        >
                          <a
                            href={lnk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-start gap-3 flex-1 min-w-0 group"
                          >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-2 border-stone-900 bg-emerald-200 dark:bg-emerald-400 text-stone-900 shadow-[2px_2px_0px_#1c1917]">
                              <Globe size={18} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-extrabold text-stone-900 dark:text-stone-100 truncate group-hover:underline decoration-2 decoration-emerald-400 underline-offset-2">
                                  {lnk.title}
                                </span>
                                <ExternalLink
                                  size={12}
                                  className="shrink-0 opacity-70"
                                />
                              </div>
                              <span className="block text-[11px] font-bold text-emerald-700 dark:text-emerald-300 truncate">
                                {extractDomainFromUrl(lnk.url)}
                              </span>
                              {lnk.description && (
                                <p className="mt-1 text-xs font-semibold text-stone-600 dark:text-stone-300 line-clamp-2">
                                  {lnk.description}
                                </p>
                              )}
                            </div>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleRemoveLink(lnk.id)}
                            title="Remover link"
                            aria-label="Remover link"
                            className="p-1.5 rounded-lg border-2 border-stone-900/30 dark:border-stone-600 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            <div className="flex justify-end pt-2">
              <DrawnButton
                onClick={handleSave}
                variant="primary"
                disabled={loading}
                className="px-6 py-2.5"
              >
                <Save size={16} />
                <span>{loading ? "Salvando..." : "Salvar Nota"}</span>
              </DrawnButton>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Modal: Inserir Imagem */}
      <Dialog open={imageModalOpen} onOpenChange={setImageModalOpen}>
        <DialogContent className="sm:max-w-md bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000] text-stone-900 dark:text-stone-100">
          <DialogHeader>
            <DialogTitle className="font-edu text-3xl font-bold">
              Adicionar Imagem
            </DialogTitle>
            <DialogDescription className="text-stone-600 dark:text-stone-300">
              Cole o endereço da imagem para anexar à página{" "}
              {activeSubNote.title}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddImage} className="space-y-4 mt-1">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                URL da Imagem
              </label>
              <input
                type="url"
                required
                value={imgUrlInput}
                onChange={(e) => setImgUrlInput(e.target.value)}
                placeholder="https://exemplo.com/diagrama.png"
                className="text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2 rounded-lg border-2 border-stone-900 dark:border-stone-200 font-semibold shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                Legenda (opcional)
              </label>
              <input
                type="text"
                value={imgCaptionInput}
                onChange={(e) => setImgCaptionInput(e.target.value)}
                placeholder="Ex.: Gráfico da derivada"
                className="text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2 rounded-lg border-2 border-stone-900 dark:border-stone-200 font-semibold shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] focus:outline-none"
              />
            </div>

            {activeSubNote.mode === "text" && (
              <label className="flex items-center gap-2 text-xs font-bold text-stone-700 dark:text-stone-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={imgInsertInText}
                  onChange={(e) => setImgInsertInText(e.target.checked)}
                  className="h-4 w-4 accent-sky-500"
                />
                <span>Inserir também dentro do corpo do texto</span>
              </label>
            )}

            <DialogFooter className="flex justify-end gap-2 pt-1">
              <DrawnButton
                type="button"
                variant="cancel"
                onClick={() => setImageModalOpen(false)}
              >
                Cancelar
              </DrawnButton>
              <DrawnButton type="submit" variant="primary">
                Adicionar Imagem
              </DrawnButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal: Inserir Link Externo */}
      <Dialog open={linkModalOpen} onOpenChange={setLinkModalOpen}>
        <DialogContent className="sm:max-w-md bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000] text-stone-900 dark:text-stone-100">
          <DialogHeader>
            <DialogTitle className="font-edu text-3xl font-bold">
              Adicionar Link Externo
            </DialogTitle>
            <DialogDescription className="text-stone-600 dark:text-stone-300">
              Salve referências, artigos ou vídeos na página{" "}
              {activeSubNote.title}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddLink} className="space-y-4 mt-1">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                URL
              </label>
              <input
                type="url"
                required
                value={linkUrlInput}
                onChange={(e) => setLinkUrlInput(e.target.value)}
                placeholder="https://youtube.com/..."
                className="text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2 rounded-lg border-2 border-stone-900 dark:border-stone-200 font-semibold shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                Título (opcional)
              </label>
              <input
                type="text"
                value={linkTitleInput}
                onChange={(e) => setLinkTitleInput(e.target.value)}
                placeholder="Ex.: Aula de Limites"
                className="text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2 rounded-lg border-2 border-stone-900 dark:border-stone-200 font-semibold shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                Descrição (opcional)
              </label>
              <textarea
                rows={2}
                value={linkDescInput}
                onChange={(e) => setLinkDescInput(e.target.value)}
                placeholder="Ex.: Explicação rápida com exemplos resolvidos."
                className="text-sm w-full resize-none bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2 rounded-lg border-2 border-stone-900 dark:border-stone-200 font-semibold shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] focus:outline-none"
              />
            </div>

            {activeSubNote.mode === "text" && (
              <label className="flex items-center gap-2 text-xs font-bold text-stone-700 dark:text-stone-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={linkInsertInText}
                  onChange={(e) => setLinkInsertInText(e.target.checked)}
                  className="h-4 w-4 accent-emerald-500"
                />
                <span>Inserir também dentro do corpo do texto</span>
              </label>
            )}

            <DialogFooter className="flex justify-end gap-2 pt-1">
              <DrawnButton
                type="button"
                variant="cancel"
                onClick={() => setLinkModalOpen(false)}
              >
                Cancelar
              </DrawnButton>
              <DrawnButton type="submit" variant="primary">
                Adicionar Link
              </DrawnButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Lightbox de imagem */}
      <Dialog
        open={Boolean(lightboxImage)}
        onOpenChange={(open) => {
          if (!open) setLightboxImage(null);
        }}
      >
        <DialogContent className="sm:max-w-3xl bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl shadow-[6px_6px_0px_#1c1917] p-4">
          {lightboxImage && (
            <div className="space-y-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxImage.url}
                alt={lightboxImage.caption || "Visualização da imagem"}
                className="max-h-[75vh] w-full rounded-xl border-2 border-stone-900 object-contain bg-stone-100 dark:bg-[#141418]"
              />
              {lightboxImage.caption && (
                <p className="text-center text-sm font-bold text-stone-800 dark:text-stone-100">
                  {lightboxImage.caption}
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
