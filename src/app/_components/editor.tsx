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
  Layers,
  Pencil,
  PenTool,
  Plus,
  Save,
  Type,
  X,
} from "lucide-react";
import { emotionTranslations } from "../_constants/emotion";
import UseformatDateToPortuguese from "../hooks/useFormateToPortuguese";
import FreehandCanvas from "./freehandCanvas";
import {
  EditorMode,
  parseNoteContent,
  serializeNoteContent,
  Stroke,
  SubNote,
} from "../_lib/noteContentFormat";

export interface EditorNoteData {
  id: string;
  title: string;
  content: string;
  Emotion: NoteEmotion;
  createdAt: Date;
  notebookId?: string;
}

interface EditorProps {
  note: EditorNoteData;
  notebookTitle?: string;
  saveTarget?: "note" | "diary";
  backHref?: string;
  backLabel?: string;
  dateLabel?: string;
}

export default function Editor({
  note,
  notebookTitle,
  saveTarget = "note",
  backHref,
  backLabel,
  dateLabel,
}: EditorProps) {
  const initialContent = useMemo(
    () => parseNoteContent(note.content),
    [note.content]
  );

  const [subNotes, setSubNotes] = useState<SubNote[]>(initialContent.subNotes);
  const [activeSubNoteId, setActiveSubNoteId] = useState<string>(
    initialContent.activeSubNoteId
  );
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [editingTitleValue, setEditingTitleValue] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const activeSubNote = useMemo(
    () => subNotes.find((s) => s.id === activeSubNoteId) ?? subNotes[0],
    [subNotes, activeSubNoteId]
  );

  const updateActiveSubNote = useCallback(
    (updater: (prev: SubNote) => SubNote) => {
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
    updateActiveSubNote((s) => ({ ...s, html }));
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
      mode: activeSubNote.mode, // herda o modo atual (texto ou caneta)
      html: "",
      strokes: [],
    };
    setSubNotes((prev) => [...prev, newSubNote]);
    setActiveSubNoteId(newSubNote.id);
    setEditingTitleId(null);
  };

  const handleRemoveSubNote = (id: string) => {
    if (subNotes.length <= 1) return;
    const idx = subNotes.findIndex((s) => s.id === id);
    const nextList = subNotes.filter((s) => s.id !== id);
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
      setSubNotes((prev) =>
        prev.map((s) =>
          s.id === editingTitleId ? { ...s, title: trimmed } : s
        )
      );
    }
    setEditingTitleId(null);
  };

  const hasTextContent = useMemo(() => {
    const plain = activeSubNote.html.replace(/<[^>]*>/g, "").trim();
    return plain.length > 0;
  }, [activeSubNote.html]);

  const resolvedBackHref =
    backHref ?? (note.notebookId ? `/Main/notebook/${note.notebookId}` : "/Main");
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
        await saveContentNote({ content: serialized, noteId: note.id });
      }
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
  }, [activeSubNoteId, subNotes, note.id, saveTarget]);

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

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      {/* Barra superior de navegação e ação rápida */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={resolvedBackHref}>
          <DrawnButton variant="outline" className="px-4 py-1.5 text-xs">
            <ArrowLeft size={15} />
            <span>{resolvedBackLabel}</span>
          </DrawnButton>
        </Link>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-[#FFFDF9] dark:bg-[#222227] text-stone-600 dark:text-stone-300 border-2 border-stone-900/40 dark:border-stone-500">
            Ctrl + S para salvar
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
        className="relative w-full bg-[#FFFDF9] dark:bg-[#222227] p-5 sm:p-8 pt-9 rounded-2xl border-2 border-stone-900 dark:border-stone-200 shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000]"
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.25 }}
      >
        {/* Fita adesiva decorativa */}
        <div
          aria-hidden="true"
          className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-28 h-6 bg-amber-200/90 dark:bg-amber-400/35 border-2 border-stone-900 dark:border-stone-200 -rotate-1 rounded-sm"
        />

        {/* Cabeçalho da nota */}
        <header className="pb-5 mb-5 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              {(saveTarget === "diary" ||
                (Boolean(note.Emotion) &&
                  note.Emotion !== NoteEmotion.NEUTRAL)) && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 dark:bg-[#1B1B1F] text-stone-900 dark:text-stone-100 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]">
                  {emotionTranslations[note.Emotion] || "😐 Neutro"}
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
                <span>Editor de Texto</span>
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

          <h1 className="font-edu text-3xl sm:text-5xl font-bold text-stone-900 dark:text-stone-100 leading-tight">
            {note.title}
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            {activeSubNote.mode === "text"
              ? "Digite e formate suas anotações — crie sub-notas abaixo para organizar tópicos ou continuar em novas páginas."
              : "Escreva livremente com caneta de tablet, dedo ou mouse — use o zoom ou adicione sub-notas para ganhar mais espaço."}
          </p>
        </header>

        {/* Barra de Sub-notas / Páginas */}
        <div className="mb-5 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            <Layers size={13} />
            <span>
              Sub-notas ({subNotes.length})
            </span>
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
                        onChange={(e) => setEditingTitleValue(e.target.value)}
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
                      <span className="max-w-[140px] truncate">{sub.title}</span>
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

        {/* Área do Conteúdo */}
        <div className="space-y-4">
          {activeSubNote.mode === "text" ? (
            <>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                Conteúdo — {activeSubNote.title}
              </label>
              <div className="rounded-xl shadow-[4px_4px_0px_#1c1917] dark:shadow-[4px_4px_0px_#000]">
                <ReactQuill
                  key={activeSubNote.id}
                  value={activeSubNote.html}
                  onChange={handleHtmlChange}
                  theme="snow"
                  placeholder="Comece a escrever sua nota aqui..."
                  className="w-full bg-ruled-paper rounded-xl text-stone-900 dark:text-stone-100"
                  aria-label="Editor de texto para adicionar conteúdo"
                />
              </div>
            </>
          ) : (
            <FreehandCanvas
              key={activeSubNote.id}
              strokes={activeSubNote.strokes}
              onChange={handleStrokesChange}
              title={`${note.title} — ${activeSubNote.title}`}
              onSave={handleSave}
              saving={loading}
            />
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
      </motion.section>
    </div>
  );
}
