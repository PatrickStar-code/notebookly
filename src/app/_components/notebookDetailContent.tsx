"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { NotebookModel, NoteModel } from "@prisma/client";
import {
  ArrowLeft,
  Calendar,
  FileText,
  LayoutGrid,
  List,
  Pencil,
  Pin,
  Plus,
  Search,
  X,
} from "lucide-react";
import UseformatDateToPortuguese from "../hooks/useFormateToPortuguese";
import { getNotebookIcon, isLightColor } from "../_constants/notebookThemes";
import DrawnButton from "./drawnButton";
import { DialogNewNote } from "./dialogNewNote";
import { DialogEditNoteboock } from "./dialogEditNotebook";
import NoteCard from "./cardNote";

type SortMode = "updated" | "created" | "title";

export default function NotebookDetailContent({
  notebook,
  notes,
}: {
  notebook: NotebookModel;
  notes: NoteModel[];
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("updated");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const Icon = getNotebookIcon(notebook.icon);
  const coverColor = /^#[0-9a-fA-F]{6}$/.test(notebook.coverColor)
    ? notebook.coverColor
    : "#f59e0b";
  const accentColor = /^#[0-9a-fA-F]{6}$/.test(notebook.accentColor)
    ? notebook.accentColor
    : "#0284c7";
  const iconTextClass = isLightColor(coverColor)
    ? "text-stone-900"
    : "text-white";

  const filteredAndSorted = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = notes.filter((n) =>
      q ? n.title.toLowerCase().includes(q) : true
    );

    list.sort((a, b) => {
      if (sortMode === "title") {
        return a.title.localeCompare(b.title, "pt-BR");
      }
      if (sortMode === "created") {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

    return list;
  }, [notes, searchTerm, sortMode]);

  const pinnedNotes = useMemo(
    () => filteredAndSorted.filter((n) => n.isPinned),
    [filteredAndSorted]
  );
  const regularNotes = useMemo(
    () => filteredAndSorted.filter((n) => !n.isPinned),
    [filteredAndSorted]
  );

  const renderNotesList = (items: NoteModel[]) =>
    viewMode === "grid" ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {items.map((note) => (
          <NoteCard
            {...note}
            viewMode="grid"
            accentColor={accentColor}
            key={note.id}
          />
        ))}
      </div>
    ) : (
      <div className="space-y-3">
        {items.map((note) => (
          <NoteCard
            {...note}
            viewMode="list"
            accentColor={accentColor}
            key={note.id}
          />
        ))}
      </div>
    );

  return (
    <div className="space-y-7">
      {/* Navegação de retorno */}
      <div>
        <Link href="/Main" className="inline-block">
          <DrawnButton variant="outline" className="px-4 py-1.5 text-xs">
            <ArrowLeft size={15} />
            <span>Voltar aos Cadernos</span>
          </DrawnButton>
        </Link>
      </div>

      {/* Banner temático do Caderno */}
      <header className="relative overflow-hidden rounded-2xl border-2 border-stone-900 dark:border-stone-200 bg-[#FFFDF9] dark:bg-[#222227] p-5 sm:p-7 pl-8 sm:pl-10 shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000]">
        <div
          aria-hidden="true"
          style={{ backgroundColor: coverColor }}
          className="absolute inset-y-0 left-0 w-4 border-r-2 border-stone-900"
        />

        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4 min-w-0">
            <div
              style={{ backgroundColor: coverColor }}
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-stone-900 shadow-[3px_3px_0px_#1c1917] ${iconTextClass}`}
            >
              <Icon size={28} strokeWidth={2.2} />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {notebook.category && (
                  <span
                    style={{ backgroundColor: accentColor }}
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider border-2 border-stone-900 shadow-[1.5px_1.5px_0px_#1c1917] ${
                      isLightColor(accentColor)
                        ? "text-stone-900"
                        : "text-white"
                    }`}
                  >
                    {notebook.category}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-100 dark:bg-amber-400/20 text-stone-900 dark:text-amber-200 border-2 border-stone-900/40 dark:border-amber-300/50">
                  <FileText size={12} />
                  {notes.length} página{notes.length !== 1 ? "s" : ""}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-stone-100 dark:bg-[#1B1B1F] text-stone-600 dark:text-stone-300 border border-stone-900/25 dark:border-stone-600">
                  <Calendar size={12} />
                  Criado em {UseformatDateToPortuguese(notebook.createdAt)}
                </span>
              </div>

              <h1 className="font-edu text-4xl sm:text-5xl font-bold text-stone-900 dark:text-stone-100 leading-tight break-words">
                {notebook.title}
              </h1>

              {notebook.description && (
                <p className="mt-1.5 text-sm font-semibold text-stone-600 dark:text-stone-300 max-w-2xl">
                  {notebook.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-end">
            <DialogEditNoteboock
              NotebookId={notebook.id}
              CardInfo={notebook}
              trigger={
                <DrawnButton variant="outline" className="px-4 py-2 text-xs">
                  <Pencil size={15} />
                  <span>Editar Caderno</span>
                </DrawnButton>
              }
            />

            <DialogNewNote
              NoteBookId={notebook.id}
              trigger={
                <DrawnButton variant="primary" className="px-5 py-2.5">
                  <Plus size={18} />
                  <span>Nova Nota</span>
                </DrawnButton>
              }
            />
          </div>
        </div>
      </header>

      {/* Barra estilo Samsung Notes: Busca, Ordenação e Grade/Lista */}
      {notes.length > 0 && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500 dark:text-stone-400 pointer-events-none"
            />
            <input
              type="text"
              placeholder="Buscar notas neste caderno..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-10 py-2 text-sm font-semibold rounded-xl bg-[#FFFDF9] dark:bg-[#1B1B1F] text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] focus:outline-none focus:bg-white dark:focus:bg-[#232329]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Limpar busca"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Ordenar notas"
              className="px-3 py-2 text-xs font-extrabold rounded-xl bg-[#FFFDF9] dark:bg-[#1B1B1F] text-stone-800 dark:text-stone-100 border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] focus:outline-none cursor-pointer"
            >
              <option value="updated">Atualizadas recentemente</option>
              <option value="created">Mais recentes</option>
              <option value="title">Ordem alfabética (A–Z)</option>
            </select>

            <div className="inline-flex items-center p-1 rounded-xl bg-[#FAF6EE] dark:bg-[#1B1B1F] border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] gap-1">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Visualizar em grade"
                title="Grade"
                className={`p-1.5 rounded-lg border-2 transition-all ${
                  viewMode === "grid"
                    ? "bg-amber-200 dark:bg-amber-400 text-stone-900 border-stone-900 dark:border-stone-100"
                    : "border-transparent text-stone-600 dark:text-stone-300"
                }`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="Visualizar em lista"
                title="Lista"
                className={`p-1.5 rounded-lg border-2 transition-all ${
                  viewMode === "list"
                    ? "bg-amber-200 dark:bg-amber-400 text-stone-900 border-stone-900 dark:border-stone-100"
                    : "border-transparent text-stone-600 dark:text-stone-300"
                }`}
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Conteúdo */}
      {filteredAndSorted.length > 0 ? (
        <div className="space-y-7">
          {pinnedNotes.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                <Pin size={14} className="text-amber-500" />
                <span>Fixadas ({pinnedNotes.length})</span>
              </div>
              {renderNotesList(pinnedNotes)}
            </section>
          )}

          {regularNotes.length > 0 && (
            <section className="space-y-3">
              {pinnedNotes.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                  <FileText size={14} />
                  <span>Outras notas ({regularNotes.length})</span>
                </div>
              )}
              {renderNotesList(regularNotes)}
            </section>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000]">
          <div className="w-16 h-16 rounded-2xl bg-sky-200 dark:bg-sky-400/30 border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] flex items-center justify-center mb-4 -rotate-3">
            <FileText size={30} className="text-stone-900 dark:text-sky-200" />
          </div>
          <h2 className="font-edu text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
            {searchTerm
              ? "Nenhuma nota encontrada"
              : "Nenhuma nota neste caderno"}
          </h2>
          <p className="mt-2 max-w-md text-sm sm:text-base text-stone-600 dark:text-stone-300">
            {searchTerm
              ? `Não encontramos nenhuma nota com "${searchTerm}".`
              : "Comece criando a primeira página de conteúdo com texto, imagens, links ou escrita livre!"}
          </p>
          <div className="mt-6">
            {searchTerm ? (
              <DrawnButton variant="outline" onClick={() => setSearchTerm("")}>
                Limpar busca
              </DrawnButton>
            ) : (
              <DialogNewNote
                NoteBookId={notebook.id}
                trigger={
                  <DrawnButton variant="primary">
                    <Plus size={18} />
                    <span>Criar Primeira Nota</span>
                  </DrawnButton>
                }
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
