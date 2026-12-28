"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { DialogNewNoteboock } from "../_components/dialogNewNotebook";
import {
  BookOpen,
  CalendarDays,
  LayoutGrid,
  List,
  Plus,
  Search,
  X,
} from "lucide-react";
import DrawnButton from "../_components/drawnButton";
import NotebookCard from "../_components/cardNotebook";
import { NotebookModel } from "@prisma/client";

type NotebookWithCount = NotebookModel & {
  _count?: { notes: number };
};

export default function HomeContent({
  notebooks,
}: {
  notebooks: NotebookWithCount[];
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const nb of notebooks) {
      const cat = nb.category?.trim();
      if (cat) unique.add(cat);
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [notebooks]);

  const filteredNotebooks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return notebooks.filter((notebook) => {
      if (
        selectedCategory !== "ALL" &&
        (notebook.category?.trim() || "") !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        notebook.title.toLowerCase().includes(q) ||
        (notebook.category || "").toLowerCase().includes(q) ||
        (notebook.description || "").toLowerCase().includes(q)
      );
    });
  }, [notebooks, searchTerm, selectedCategory]);

  return (
    <div className="space-y-7">
      {/* Cabeçalho */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-5 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-200/90 dark:bg-amber-400/25 text-stone-900 dark:text-amber-200 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] mb-3">
            <BookOpen size={13} />
            {notebooks.length} caderno{notebooks.length !== 1 ? "s" : ""}
          </span>
          <h1 className="font-edu text-4xl sm:text-5xl lg:text-6xl font-bold text-stone-900 dark:text-stone-100 leading-tight">
            Meus Cadernos
          </h1>
          <p className="mt-1 text-sm sm:text-base text-stone-600 dark:text-stone-300">
            Organize suas matérias, projetos e anotações com identidade própria.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Link href="/Main/diary">
            <DrawnButton variant="outline" className="px-4 py-2.5">
              <CalendarDays size={16} />
              <span>Ir para o Diário</span>
            </DrawnButton>
          </Link>

          <DialogNewNoteboock
            trigger={
              <DrawnButton variant="primary" className="px-5 py-2.5">
                <Plus size={18} />
                <span>Novo Caderno</span>
              </DrawnButton>
            }
          />
        </div>
      </header>

      {/* Barra de busca + Toggle Grade/Lista */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-xl">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500 dark:text-stone-400 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Buscar por título, matéria ou descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 text-sm font-semibold rounded-xl bg-[#FFFDF9] dark:bg-[#1B1B1F] text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] transition-all focus:outline-none focus:bg-white dark:focus:bg-[#232329]"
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

        <div className="inline-flex items-center self-start sm:self-auto p-1 rounded-xl bg-[#FAF6EE] dark:bg-[#1B1B1F] border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] gap-1">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label="Visualizar em grade"
            title="Grade"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold border-2 transition-all ${
              viewMode === "grid"
                ? "bg-amber-200 dark:bg-amber-400 text-stone-900 border-stone-900 dark:border-stone-100"
                : "border-transparent text-stone-600 dark:text-stone-300"
            }`}
          >
            <LayoutGrid size={14} />
            <span>Grade</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-label="Visualizar em lista"
            title="Lista"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold border-2 transition-all ${
              viewMode === "list"
                ? "bg-amber-200 dark:bg-amber-400 text-stone-900 border-stone-900 dark:border-stone-100"
                : "border-transparent text-stone-600 dark:text-stone-300"
            }`}
          >
            <List size={14} />
            <span>Lista</span>
          </button>
        </div>
      </div>

      {/* Filtros por categoria */}
      {categories.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("ALL")}
            className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 transition-all ${
              selectedCategory === "ALL"
                ? "bg-sky-200 dark:bg-sky-400 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917]"
                : "bg-[#FFFDF9] dark:bg-[#1B1B1F] text-stone-700 dark:text-stone-300 border-stone-900/30 dark:border-stone-600 hover:border-stone-900"
            }`}
          >
            Todos ({notebooks.length})
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 transition-all ${
                  active
                    ? "bg-sky-200 dark:bg-sky-400 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917]"
                    : "bg-[#FFFDF9] dark:bg-[#1B1B1F] text-stone-700 dark:text-stone-300 border-stone-900/30 dark:border-stone-600 hover:border-stone-900"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Lista / Grade de cadernos */}
      {filteredNotebooks.length > 0 ? (
        viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 pt-2">
            {filteredNotebooks.map((notebook) => (
              <NotebookCard {...notebook} viewMode="grid" key={notebook.id} />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotebooks.map((notebook) => (
              <NotebookCard {...notebook} viewMode="list" key={notebook.id} />
            ))}
          </div>
        )
      ) : (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000]">
          <div className="w-16 h-16 rounded-2xl bg-amber-200/90 dark:bg-amber-400/30 border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] flex items-center justify-center mb-4 -rotate-3">
            <BookOpen size={30} className="text-stone-900 dark:text-amber-200" />
          </div>
          <h2 className="font-edu text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
            {searchTerm || selectedCategory !== "ALL"
              ? "Nenhum caderno encontrado"
              : "Seu primeiro caderno espera por você"}
          </h2>
          <p className="mt-2 max-w-md text-sm sm:text-base text-stone-600 dark:text-stone-300">
            {searchTerm || selectedCategory !== "ALL"
              ? "Tente limpar os filtros ou buscar por outro termo."
              : "Crie um caderno para organizar suas matérias, projetos e anotações."}
          </p>
          <div className="mt-6">
            {searchTerm || selectedCategory !== "ALL" ? (
              <DrawnButton
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("ALL");
                }}
              >
                Limpar filtros
              </DrawnButton>
            ) : (
              <DialogNewNoteboock
                trigger={
                  <DrawnButton variant="primary">
                    <Plus size={18} />
                    <span>Criar Caderno</span>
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
