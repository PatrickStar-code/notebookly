"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { DiaryEntrySummary } from "../_actions/diary";
import { emotionTranslations } from "../_constants/emotion";
import {
  buildMonthGrid,
  formatDateKeyPtBr,
  formatMonthKey,
  formatMonthYearPtBr,
  getLocalTodayDateKey,
  isFutureDateKey,
  parseYearMonthFromDateKey,
} from "../_lib/dateKey";
import DrawnButton from "./drawnButton";
import { DialogNewDiaryEntry } from "./dialogNewDiaryEntry";
import DiaryEntryCard from "./cardDiaryEntry";

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function getEmotionEmoji(emotion: DiaryEntrySummary["Emotion"]): string {
  const label = emotionTranslations[emotion] || "😐 Neutro";
  return label.split(" ")[0] || "😐";
}

export default function DiaryContent({
  entries,
  initialDateKey,
  serverTodayKey,
  hasExplicitInitialDate,
}: {
  entries: DiaryEntrySummary[];
  initialDateKey: string;
  serverTodayKey: string;
  hasExplicitInitialDate: boolean;
}) {
  const [todayKey, setTodayKey] = useState<string>(serverTodayKey);
  const [selectedDateKey, setSelectedDateKey] = useState<string>(initialDateKey);

  const initialYm = parseYearMonthFromDateKey(initialDateKey);
  const [viewYear, setViewYear] = useState<number>(initialYm.year);
  const [viewMonth, setViewMonth] = useState<number>(initialYm.monthIndex0);

  // Atualiza "hoje" para o fuso local do navegador após hidratação
  useEffect(() => {
    const localToday = getLocalTodayDateKey();
    setTodayKey(localToday);

    if (!hasExplicitInitialDate) {
      setSelectedDateKey(localToday);
      const ym = parseYearMonthFromDateKey(localToday);
      setViewYear(ym.year);
      setViewMonth(ym.monthIndex0);
    } else if (initialDateKey > localToday) {
      setSelectedDateKey(localToday);
      const ym = parseYearMonthFromDateKey(localToday);
      setViewYear(ym.year);
      setViewMonth(ym.monthIndex0);
    }
  }, [hasExplicitInitialDate, initialDateKey]);

  const entriesByDate = useMemo(() => {
    const map: Record<string, DiaryEntrySummary[]> = {};
    for (const entry of entries) {
      if (!map[entry.dateKey]) {
        map[entry.dateKey] = [];
      }
      map[entry.dateKey].push(entry);
    }
    return map;
  }, [entries]);

  const calendarCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const todayYm = parseYearMonthFromDateKey(todayKey);
  const isAtOrAfterCurrentMonth =
    viewYear > todayYm.year ||
    (viewYear === todayYm.year && viewMonth >= todayYm.monthIndex0);

  const selectedDayEntries = entriesByDate[selectedDateKey] ?? [];
  const isSelectedToday = selectedDateKey === todayKey;

  const viewedMonthKey = formatMonthKey(viewYear, viewMonth);
  const monthEntries = useMemo(
    () => entries.filter((e) => e.dateKey.startsWith(viewedMonthKey)),
    [entries, viewedMonthKey]
  );

  const emotionCounts = useMemo(
    () =>
      monthEntries.reduce((acc: Record<string, number>, entry) => {
        acc[entry.Emotion] = (acc[entry.Emotion] || 0) + 1;
        return acc;
      }, {}),
    [monthEntries]
  );

  const updateUrlDate = (dateKey: string) => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("date", dateKey);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const handleSelectDate = (dateKey: string) => {
    if (isFutureDateKey(dateKey, todayKey)) return;
    setSelectedDateKey(dateKey);
    const ym = parseYearMonthFromDateKey(dateKey);
    setViewYear(ym.year);
    setViewMonth(ym.monthIndex0);
    updateUrlDate(dateKey);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isAtOrAfterCurrentMonth) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    handleSelectDate(todayKey);
  };

  const viewedMonthLabel = formatMonthYearPtBr(viewYear, viewMonth);

  return (
    <div className="space-y-8">
      {/* Cabeçalho */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-5 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-200/90 dark:bg-amber-400/25 text-stone-900 dark:text-amber-200 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] mb-3">
            <CalendarDays size={13} />
            {entries.length} registro{entries.length !== 1 ? "s" : ""} no diário
          </span>
          <h1 className="font-edu text-4xl sm:text-5xl lg:text-6xl font-bold text-stone-900 dark:text-stone-100 leading-tight">
            Meu Diário
          </h1>
          <p className="mt-1 text-sm sm:text-base text-stone-600 dark:text-stone-300">
            Selecione um dia no calendário para consultar, editar ou criar registros daquela data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Link href="/Main">
            <DrawnButton variant="outline" className="px-4 py-2.5">
              <BookOpen size={16} />
              <span>Ir para Cadernos</span>
            </DrawnButton>
          </Link>

          <DialogNewDiaryEntry
            entryDateKey={selectedDateKey}
            disabled={isFutureDateKey(selectedDateKey, todayKey)}
            trigger={
              <DrawnButton variant="primary" className="px-5 py-2.5">
                <Plus size={18} />
                <span>Nova Nota neste Dia</span>
              </DrawnButton>
            }
          />
        </div>
      </header>

      {/* Grid principal: Calendário mensal + Notas do dia selecionado */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Calendário mensal */}
        <section className="relative lg:col-span-7 bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl p-4 sm:p-6 pt-7 shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000]">
          <div
            aria-hidden="true"
            className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-5 bg-amber-200/90 dark:bg-amber-400/35 border-2 border-stone-900 dark:border-stone-200 -rotate-1 rounded-sm"
          />

          {/* Navegação do mês */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Mês anterior"
                className="p-2 rounded-lg border-2 border-stone-900 dark:border-stone-200 bg-[#FAF6EE] dark:bg-[#1B1B1F] hover:bg-amber-100 dark:hover:bg-[#2B2B33] shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] transition-all active:translate-x-[1px] active:translate-y-[1px]"
              >
                <ChevronLeft size={16} />
              </button>

              <h2 className="font-edu text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 min-w-[165px] text-center">
                {viewedMonthLabel}
              </h2>

              <button
                type="button"
                onClick={handleNextMonth}
                disabled={isAtOrAfterCurrentMonth}
                aria-label="Próximo mês"
                className="p-2 rounded-lg border-2 border-stone-900 dark:border-stone-200 bg-[#FAF6EE] dark:bg-[#1B1B1F] hover:bg-amber-100 dark:hover:bg-[#2B2B33] shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] transition-all active:translate-x-[1px] active:translate-y-[1px] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleJumpToday}
              className="px-3 py-1.5 rounded-lg text-xs font-extrabold border-2 border-stone-900 dark:border-stone-200 bg-amber-100 hover:bg-amber-200 dark:bg-amber-400/25 dark:hover:bg-amber-400 dark:hover:text-stone-900 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] transition-all"
            >
              Hoje
            </button>
          </div>

          {/* Cabeçalho dias da semana */}
          <div className="grid grid-cols-7 gap-1.5 mb-2">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="text-center text-[11px] font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400 py-1"
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Dias do mês */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {calendarCells.map((cell) => {
              const dayEntries = entriesByDate[cell.dateKey] ?? [];
              const isSelected = cell.dateKey === selectedDateKey;
              const isToday = cell.dateKey === todayKey;
              const isFuture = isFutureDateKey(cell.dateKey, todayKey);
              const latestEntry = dayEntries[0];

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  disabled={isFuture}
                  onClick={() => handleSelectDate(cell.dateKey)}
                  title={
                    isFuture
                      ? "Datas futuras indisponíveis"
                      : `${formatDateKeyPtBr(cell.dateKey)}${
                          dayEntries.length > 0
                            ? ` — ${dayEntries.length} registro${
                                dayEntries.length !== 1 ? "s" : ""
                              }`
                            : ""
                        }`
                  }
                  className={`relative flex flex-col items-center justify-between min-h-[54px] sm:min-h-[68px] p-1.5 sm:p-2 rounded-xl border-2 text-left transition-all ${
                    isFuture
                      ? "border-dashed border-stone-300 dark:border-stone-700 bg-stone-100/50 dark:bg-[#1B1B1F]/40 text-stone-400 dark:text-stone-600 opacity-40 cursor-not-allowed"
                      : isSelected
                      ? "bg-sky-200 dark:bg-sky-400 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] -translate-x-[1px] -translate-y-[1px]"
                      : cell.inCurrentMonth
                      ? "bg-[#FAF6EE] dark:bg-[#1B1B1F] text-stone-800 dark:text-stone-100 border-stone-900/25 dark:border-stone-600 hover:border-stone-900 dark:hover:border-stone-200 hover:bg-amber-50 dark:hover:bg-[#2B2B33]"
                      : "bg-stone-100/60 dark:bg-[#17171B] text-stone-400 dark:text-stone-500 border-stone-300/60 dark:border-stone-700/60 hover:border-stone-900/60"
                  } ${isToday && !isFuture ? "ring-2 ring-amber-400 ring-offset-1 ring-offset-[#FFFDF9] dark:ring-offset-[#222227]" : ""}`}
                >
                  <div className="w-full flex items-center justify-between gap-1">
                    <span className="text-xs sm:text-sm font-extrabold leading-none">
                      {cell.day}
                    </span>
                    {isToday && (
                      <span
                        aria-label="Hoje"
                        className="w-2 h-2 rounded-full bg-amber-400 border border-stone-900 shrink-0"
                      />
                    )}
                  </div>

                  {latestEntry && (
                    <div className="w-full flex items-center justify-center gap-0.5 mt-1">
                      <span className="text-sm sm:text-base leading-none">
                        {getEmotionEmoji(latestEntry.Emotion)}
                      </span>
                      {dayEntries.length > 1 && (
                        <span className="px-1 rounded-full text-[10px] font-extrabold bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 leading-tight">
                          {dayEntries.length}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t-2 border-dashed border-stone-200 dark:border-stone-700 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
            <span>
              {monthEntries.length} registro{monthEntries.length !== 1 ? "s" : ""} em{" "}
              {viewedMonthLabel}
            </span>
            <span>Datas futuras ficam bloqueadas no diário</span>
          </div>
        </section>

        {/* Painel do dia selecionado */}
        <section className="lg:col-span-5 space-y-4">
          <div className="bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl p-5 shadow-[5px_5px_0px_#1c1917] dark:shadow-[5px_5px_0px_#000]">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b-2 border-dashed border-stone-200 dark:border-stone-700">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Dia selecionado
                  </span>
                  {isSelectedToday && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-200 dark:bg-amber-400 text-stone-900 border border-stone-900">
                      Hoje
                    </span>
                  )}
                </div>
                <h2 className="font-edu text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 leading-snug">
                  {formatDateKeyPtBr(selectedDateKey, { includeWeekday: true })}
                </h2>
              </div>

              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-extrabold bg-sky-200 dark:bg-sky-400/30 text-stone-900 dark:text-sky-100 border-2 border-stone-900 dark:border-stone-200">
                {selectedDayEntries.length} nota
                {selectedDayEntries.length !== 1 ? "s" : ""}
              </span>
            </div>

            <div className="mt-4">
              {selectedDayEntries.length > 0 ? (
                <div className="space-y-4">
                  {selectedDayEntries.map((entry) => (
                    <DiaryEntryCard key={entry.id} entry={entry} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-xl bg-amber-50/60 dark:bg-[#1B1B1F] border-2 border-dashed border-stone-300 dark:border-stone-700">
                  <div className="w-12 h-12 rounded-xl bg-amber-200/90 dark:bg-amber-400/30 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] flex items-center justify-center mb-3 -rotate-3">
                    <CalendarDays
                      size={22}
                      className="text-stone-900 dark:text-amber-200"
                    />
                  </div>
                  <h3 className="font-edu text-2xl font-bold text-stone-900 dark:text-stone-100">
                    Nenhum registro neste dia
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-stone-600 dark:text-stone-300 max-w-xs">
                    Registre seus pensamentos, emoções ou desenhe livremente sobre este dia.
                  </p>
                  <div className="mt-4">
                    <DialogNewDiaryEntry
                      entryDateKey={selectedDateKey}
                      disabled={isFutureDateKey(selectedDateKey, todayKey)}
                      trigger={
                        <DrawnButton variant="primary" className="px-4 py-2 text-xs">
                          <Plus size={15} />
                          <span>Escrever neste dia</span>
                        </DrawnButton>
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Distribuição de Sentimentos do Mês */}
      {monthEntries.length > 0 && (
        <section className="relative bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl p-6 pt-7 shadow-[5px_5px_0px_#1c1917] dark:shadow-[5px_5px_0px_#000]">
          <div
            aria-hidden="true"
            className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-5 bg-amber-200/90 dark:bg-amber-400/35 border-2 border-stone-900 dark:border-stone-200 -rotate-1 rounded-sm"
          />
          <h2 className="font-edu text-2xl sm:text-3xl font-bold text-center text-stone-900 dark:text-stone-100 mb-5">
            Distribuição de Sentimentos — {viewedMonthLabel}
          </h2>

          <div className="flex flex-wrap gap-3 justify-center">
            {Object.entries(emotionCounts).map(([emotion, count]) => {
              const label =
                emotionTranslations[
                  emotion as keyof typeof emotionTranslations
                ] ?? "😐 Neutro";
              const [emoji, ...rest] = label.split(" ");
              const name = rest.join(" ");
              const pct = Math.round((count / monthEntries.length) * 100);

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
    </div>
  );
}
