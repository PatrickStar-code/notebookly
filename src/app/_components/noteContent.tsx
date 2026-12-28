"use client";

import React, { useState } from "react";
import NoteCard from "@/app/_components/cardNote";
import { BookOpen, FileText, Search, X } from "lucide-react";
import { ToastContainer } from "react-toastify";
import DrawnButton from "@/app/_components/drawnButton";
import { emotionTranslations } from "@/app/_constants/emotion";
import Link from "next/link";
import { NoteModel } from "@prisma/client";

export default function NoteContent({ data }: { data: NoteModel[] }) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredNotes = data.filter((note) =>
    note.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const emotionCounts = filteredNotes.reduce(
    (acc: Record<string, number>, note) => {
      acc[note.Emotion] = (acc[note.Emotion] || 0) + 1;
      return acc;
    },
    {}
  );

  return (
    <div className="space-y-8">
      {/* Cabeçalho */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between pb-5 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-sky-200 dark:bg-sky-400/30 text-stone-900 dark:text-sky-200 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] mb-3">
            <FileText size={13} />
            {data.length} nota{data.length !== 1 ? "s" : ""}
          </span>
          <h1 className="font-edu text-4xl sm:text-5xl lg:text-6xl font-bold text-stone-900 dark:text-stone-100 leading-tight">
            Todas as Notas
          </h1>
          <p className="mt-1 text-sm sm:text-base text-stone-600 dark:text-stone-300">
            Visualize e pesquise todas as páginas de todos os seus cadernos.
          </p>
        </div>

        <Link href="/Main" className="self-start sm:self-auto">
          <DrawnButton variant="outline">
            <BookOpen size={16} />
            <span>Ver Cadernos</span>
          </DrawnButton>
        </Link>
      </header>

      {/* Campo de busca */}
      <div className="relative max-w-xl">
        <Search
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500 dark:text-stone-400 pointer-events-none"
        />
        <input
          type="text"
          placeholder="Buscar notas pelo título..."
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

      {/* Distribuição de Sentimentos */}
      {filteredNotes.length > 0 && (
        <section className="relative bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl p-6 pt-7 shadow-[5px_5px_0px_#1c1917] dark:shadow-[5px_5px_0px_#000]">
          <div
            aria-hidden="true"
            className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-5 bg-amber-200/90 dark:bg-amber-400/35 border-2 border-stone-900 dark:border-stone-200 -rotate-1 rounded-sm"
          />
          <h2 className="font-edu text-2xl sm:text-3xl font-bold text-center text-stone-900 dark:text-stone-100 mb-5">
            Distribuição de Sentimentos
          </h2>

          <div className="flex flex-wrap gap-3 justify-center">
            {Object.entries(emotionCounts).map(([emotion, count]) => {
              const label =
                emotionTranslations[
                  emotion as keyof typeof emotionTranslations
                ] ?? "😐 Neutro";
              const [emoji, ...rest] = label.split(" ");
              const name = rest.join(" ");
              const pct = Math.round((count / filteredNotes.length) * 100);

              return (
                <div
                  key={emotion}
                  className="flex flex-col items-center bg-amber-50/80 dark:bg-[#1B1B1F] border-2 border-stone-900 dark:border-stone-200 rounded-xl px-4 py-3 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] min-w-[120px] gap-1.5"
                >
                  <span className="text-2xl leading-none">{emoji}</span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-stone-800 dark:text-stone-100 text-center">
                    {name}
                  </span>
                  <span className="inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-extrabold rounded-full bg-sky-200 dark:bg-sky-400 text-stone-900 border border-stone-900">
                    {pct}%
                  </span>
                  <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                    {count} nota{count !== 1 ? "s" : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Grid de Notas */}
      {filteredNotes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredNotes.map((note) => (
            <NoteCard {...note} key={note.id} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000]">
          <div className="w-16 h-16 rounded-2xl bg-sky-200 dark:bg-sky-400/30 border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] flex items-center justify-center mb-4 rotate-3">
            <FileText size={30} className="text-stone-900 dark:text-sky-200" />
          </div>
          <h2 className="font-edu text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
            {searchTerm
              ? "Nenhuma nota encontrada"
              : "Ainda não há notas por aqui"}
          </h2>
          <p className="mt-2 max-w-md text-sm sm:text-base text-stone-600 dark:text-stone-300">
            {searchTerm
              ? `Não encontramos nenhuma nota com "${searchTerm}".`
              : "Abra um caderno e crie sua primeira nota para começar a escrever!"}
          </p>
          <div className="mt-6">
            {searchTerm ? (
              <DrawnButton variant="outline" onClick={() => setSearchTerm("")}>
                Limpar busca
              </DrawnButton>
            ) : (
              <Link href="/Main">
                <DrawnButton variant="primary">
                  <BookOpen size={17} />
                  <span>Ir para os Cadernos</span>
                </DrawnButton>
              </Link>
            )}
          </div>
        </div>
      )}

      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
}
