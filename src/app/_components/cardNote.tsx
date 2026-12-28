"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  FileText,
  Image as ImageIcon,
  Layers,
  Link2,
  Pencil,
  PenTool,
  Pin,
  PinOff,
  Trash2,
} from "lucide-react";
import { NoteModel } from "@prisma/client";
import { toast } from "react-toastify";
import UseformatDateToPortuguese from "../hooks/useFormateToPortuguese";
import { extractNotePreview } from "../_lib/noteContentFormat";
import togglePinNote from "../_actions/togglePinNote";
import { DialogEditNote } from "./dialogEditNote";
import DialogDeleteNote from "./dialogDeleteNote";
import DrawnButton from "./drawnButton";

export type NoteCardProps = NoteModel & {
  viewMode?: "grid" | "list";
  accentColor?: string;
};

export default function NoteCard(props: NoteCardProps) {
  const [pinLoading, setPinLoading] = useState(false);
  const viewMode = props.viewMode ?? "grid";
  const accentColor =
    props.accentColor && /^#[0-9a-fA-F]{6}$/.test(props.accentColor)
      ? props.accentColor
      : "#0284c7";
  const preview = extractNotePreview(props.content);

  const handleTogglePin = async () => {
    const isDark = document.documentElement.classList.contains("dark");
    try {
      setPinLoading(true);
      const res = await togglePinNote(props.id);
      toast.success(res.isPinned ? "Nota fixada!" : "Nota desafixada.", {
        theme: isDark ? "dark" : "light",
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(error?.message || "Erro ao atualizar nota.", {
        theme: isDark ? "dark" : "light",
      });
    } finally {
      setPinLoading(false);
    }
  };

  const indicatorBadges = (
    <div className="flex flex-wrap items-center gap-1.5">
      {preview.hasFreehand && (
        <span
          title="Contém escrita livre"
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-100 dark:bg-amber-400/20 text-stone-900 dark:text-amber-200 border border-stone-900/30 dark:border-amber-300/50"
        >
          <PenTool size={10} />
          <span>Caneta</span>
        </span>
      )}
      {preview.imageCount > 0 && (
        <span
          title={`${preview.imageCount} imagem(ns)`}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-sky-100 dark:bg-sky-400/20 text-stone-900 dark:text-sky-200 border border-stone-900/30 dark:border-sky-300/50"
        >
          <ImageIcon size={10} />
          <span>{preview.imageCount}</span>
        </span>
      )}
      {preview.linkCount > 0 && (
        <span
          title={`${preview.linkCount} link(s)`}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-400/20 text-stone-900 dark:text-emerald-200 border border-stone-900/30 dark:border-emerald-300/50"
        >
          <Link2 size={10} />
          <span>{preview.linkCount}</span>
        </span>
      )}
      {preview.subNoteCount > 1 && (
        <span
          title={`${preview.subNoteCount} sub-notas`}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-stone-100 dark:bg-[#1B1B1F] text-stone-700 dark:text-stone-300 border border-stone-900/30 dark:border-stone-600"
        >
          <Layers size={10} />
          <span>{preview.subNoteCount}</span>
        </span>
      )}
    </div>
  );

  if (viewMode === "list") {
    return (
      <article className="relative flex flex-col sm:flex-row sm:items-center gap-3 w-full bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl overflow-hidden p-3.5 pl-5 shadow-[4px_4px_0px_#1c1917] dark:shadow-[4px_4px_0px_#000] transition-all hover:shadow-[6px_6px_0px_#1c1917] dark:hover:shadow-[6px_6px_0px_#000] hover:-translate-x-[1px] hover:-translate-y-[1px]">
        <div
          aria-hidden="true"
          style={{ backgroundColor: accentColor }}
          className="absolute inset-y-0 left-0 w-1.5"
        />

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/Main/note/${props.id}`} className="min-w-0 group">
              <h3 className="font-edu text-2xl font-bold text-stone-900 dark:text-stone-100 truncate group-hover:underline decoration-2 decoration-amber-400 underline-offset-4">
                {props.title}
              </h3>
            </Link>
            {props.isPinned && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-200 dark:bg-amber-400 text-stone-900 border border-stone-900">
                <Pin size={10} />
                Fixada
              </span>
            )}
          </div>

          {preview.snippet && (
            <p className="mt-0.5 text-xs font-semibold text-stone-600 dark:text-stone-300 truncate">
              {preview.snippet}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 dark:text-stone-400">
              <Calendar size={12} />
              {UseformatDateToPortuguese(props.updatedAt)}
            </span>
            {indicatorBadges}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <Link href={`/Main/note/${props.id}`}>
            <DrawnButton variant="primary" className="px-3.5 py-1.5 text-xs">
              Abrir
            </DrawnButton>
          </Link>

          <button
            type="button"
            disabled={pinLoading}
            onClick={handleTogglePin}
            title={props.isPinned ? "Desafixar nota" : "Fixar nota"}
            aria-label={props.isPinned ? "Desafixar nota" : "Fixar nota"}
            className={`p-2 rounded-full border-2 shadow-[2px_2px_0px_#1c1917] transition-all disabled:opacity-50 ${
              props.isPinned
                ? "bg-amber-200 dark:bg-amber-400 text-stone-900 border-stone-900"
                : "bg-[#FFFDF9] dark:bg-[#222227] text-stone-700 dark:text-stone-200 border-stone-900 dark:border-stone-200 hover:bg-amber-100"
            }`}
          >
            {props.isPinned ? <PinOff size={15} /> : <Pin size={15} />}
          </button>

          <DialogEditNote
            NoteBookId={props.id}
            NoteInfo={props}
            trigger={
              <DrawnButton
                variant="outline"
                rounded
                aria-label={`Editar nota ${props.title}`}
                className="p-2"
                icon={<Pencil size={15} />}
              />
            }
          />

          <DialogDeleteNote
            NoteProps={props}
            trigger={
              <DrawnButton
                variant="danger"
                rounded
                aria-label={`Excluir nota ${props.title}`}
                className="p-2"
                icon={<Trash2 size={15} />}
              />
            }
          />
        </div>
      </article>
    );
  }

  return (
    <article className="relative flex flex-col w-full bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl overflow-hidden shadow-[5px_5px_0px_#1c1917] dark:shadow-[5px_5px_0px_#000] transition-all duration-150 ease-in-out hover:shadow-[7px_7px_0px_#1c1917] dark:hover:shadow-[7px_7px_0px_#000] hover:-translate-x-[2px] hover:-translate-y-[2px]">
      {/* Barra superior temática */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: accentColor }}
        className="h-1.5 w-full"
      />

      {/* Botão fixar no canto superior direito */}
      <button
        type="button"
        disabled={pinLoading}
        onClick={handleTogglePin}
        title={props.isPinned ? "Desafixar nota" : "Fixar nota"}
        aria-label={props.isPinned ? "Desafixar nota" : "Fixar nota"}
        className={`absolute top-4 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-[2px_2px_0px_#1c1917] transition-all disabled:opacity-50 ${
          props.isPinned
            ? "bg-amber-200 dark:bg-amber-400 text-stone-900 border-stone-900"
            : "bg-[#FFFDF9]/90 dark:bg-[#222227]/90 text-stone-700 dark:text-stone-200 border-stone-900/70 dark:border-stone-300 hover:bg-amber-100"
        }`}
      >
        {props.isPinned ? <PinOff size={14} /> : <Pin size={14} />}
      </button>

      {/* Capa / Prévia da nota */}
      <Link
        href={`/Main/note/${props.id}`}
        className="relative block h-32 w-full group"
      >
        {props.image ? (
          <Image
            src={props.image}
            alt={`Imagem da nota ${props.title}`}
            fill
            className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-ruled-paper p-3.5 pr-12 flex flex-col justify-center">
            {preview.snippet ? (
              <p className="text-xs font-medium leading-relaxed text-stone-700 dark:text-stone-200 line-clamp-4">
                {preview.snippet}
              </p>
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <FileText
                  size={30}
                  className="text-stone-500 dark:text-amber-300"
                  strokeWidth={2}
                />
              </div>
            )}
          </div>
        )}
      </Link>

      {/* Conteúdo */}
      <div className="flex flex-col flex-1 p-4 border-t-2 border-stone-900 dark:border-stone-200">
        <Link href={`/Main/note/${props.id}`} className="group">
          <h3 className="font-edu text-2xl font-bold text-stone-900 dark:text-stone-100 truncate group-hover:underline decoration-2 decoration-amber-400 underline-offset-4">
            {props.title}
          </h3>
        </Link>

        <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-stone-500 dark:text-stone-400">
          <Calendar size={12} className="shrink-0" />
          <span>{UseformatDateToPortuguese(props.updatedAt)}</span>
        </div>

        {(preview.hasFreehand ||
          preview.imageCount > 0 ||
          preview.linkCount > 0 ||
          preview.subNoteCount > 1) && (
          <div className="mt-2.5">{indicatorBadges}</div>
        )}

        {/* Ações */}
        <div className="mt-auto pt-3">
          <div className="pt-3 border-t-2 border-dashed border-stone-200 dark:border-stone-700 flex items-center justify-between gap-2">
            <Link href={`/Main/note/${props.id}`} className="flex-1">
              <DrawnButton variant="primary" className="w-full px-3 py-1.5 text-xs">
                Abrir nota
              </DrawnButton>
            </Link>

            <DialogEditNote
              NoteBookId={props.id}
              NoteInfo={props}
              trigger={
                <DrawnButton
                  variant="outline"
                  rounded
                  aria-label={`Editar nota ${props.title}`}
                  className="p-2"
                  icon={<Pencil size={15} />}
                />
              }
            />

            <DialogDeleteNote
              NoteProps={props}
              trigger={
                <DrawnButton
                  variant="danger"
                  rounded
                  aria-label={`Excluir nota ${props.title}`}
                  className="p-2"
                  icon={<Trash2 size={15} />}
                />
              }
            />
          </div>
        </div>
      </div>
    </article>
  );
}
