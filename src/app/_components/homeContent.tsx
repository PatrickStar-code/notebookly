"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DialogNewNoteboock } from "../_components/dialogNewNotebook";
import { BookOpen, CalendarDays, Plus, Search, X } from "lucide-react";
import DrawnButton from "../_components/drawnButton";
import NotebookCard from "../_components/cardNotebook";
import { NotebookModel } from "@prisma/client";

export default function HomeContent({
  notebooks,
}: {
  notebooks: NotebookModel[];
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredNotebooks = notebooks.filter((notebook) =>
    notebook.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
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
            Organize suas ideias, estudos e anotações em um só lugar.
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

      {/* Campo de busca */}
      <div className="relative max-w-xl">
        <Search
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500 dark:text-stone-400 pointer-events-none"
        />
        <input
          type="text"
          placeholder="Buscar cadernos pelo título..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-10 py-2.5 text-sm font-semibold rounded-xl bg-[#FFFDF9] dark:bg-[#1B1B1F] text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] transition-all focus:outline-none focus:bg-white dark:focus:bg-[#232329] focus:shadow-[4px_4px_0px_#1c1917] dark:focus:shadow-[4px_4px_0px_#000] focus:-translate-x-[1px] focus:-translate-y-[1px]"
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

      {/* Lista de cadernos */}
      {filteredNotebooks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 pt-2">
          {filteredNotebooks.map((notebook) => (
            <NotebookCard {...notebook} key={notebook.id} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000]">
          <div className="w-16 h-16 rounded-2xl bg-amber-200/90 dark:bg-amber-400/30 border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] flex items-center justify-center mb-4 -rotate-3">
            <BookOpen size={30} className="text-stone-900 dark:text-amber-200" />
          </div>
          <h2 className="font-edu text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
            {searchTerm
              ? "Nenhum caderno encontrado"
              : "Seu primeiro caderno espera por você"}
          </h2>
          <p className="mt-2 max-w-md text-sm sm:text-base text-stone-600 dark:text-stone-300">
            {searchTerm
              ? `Não encontramos nenhum caderno com "${searchTerm}". Tente outro termo.`
              : "Crie um caderno para começar a registrar suas anotações e sentimentos."}
          </p>
          <div className="mt-6">
            {searchTerm ? (
              <DrawnButton variant="outline" onClick={() => setSearchTerm("")}>
                Limpar busca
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
