import { Calendar, Clock, FileText, Pencil, Trash2 } from "lucide-react";
import { NotebookModel } from "@prisma/client";
import { DialogEditNoteboock } from "./dialogEditNotebook";
import DialogDeleteNotebook from "./dialogDeleteNotebook";
import DrawnButton from "./drawnButton";
import NotebookCover from "./notebookCover";
import Link from "next/link";
import UseformatDateToPortuguese from "../hooks/useFormateToPortuguese";

export type NotebookCardProps = NotebookModel & {
  _count?: { notes: number };
  viewMode?: "grid" | "list";
};

export default function NotebookCard(props: NotebookCardProps) {
  const notesCount = props._count?.notes;
  const viewMode = props.viewMode ?? "grid";

  if (viewMode === "list") {
    return (
      <article className="flex flex-col sm:flex-row sm:items-center gap-4 bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl p-3.5 shadow-[4px_4px_0px_#1c1917] dark:shadow-[4px_4px_0px_#000] transition-all hover:shadow-[6px_6px_0px_#1c1917] dark:hover:shadow-[6px_6px_0px_#000] hover:-translate-x-[1px] hover:-translate-y-[1px]">
        <div className="flex items-center gap-3.5 flex-1 min-w-0">
          <Link href={`/Main/notebook/${props.id}`} className="shrink-0">
            <NotebookCover
              title={props.title}
              category={props.category}
              image={props.image}
              coverColor={props.coverColor}
              accentColor={props.accentColor}
              coverStyle={props.coverStyle}
              icon={props.icon}
              size="list"
            />
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/Main/notebook/${props.id}`} className="min-w-0 group">
                <h2 className="font-edu text-2xl font-bold text-stone-900 dark:text-stone-100 truncate group-hover:underline decoration-2 decoration-amber-400 underline-offset-4">
                  {props.title}
                </h2>
              </Link>
              {props.category && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 dark:bg-amber-400/20 text-stone-900 dark:text-amber-200 border border-stone-900 dark:border-amber-300/60">
                  {props.category}
                </span>
              )}
            </div>

            {props.description && (
              <p className="text-xs font-semibold text-stone-600 dark:text-stone-300 truncate mt-0.5">
                {props.description}
              </p>
            )}

            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-stone-500 dark:text-stone-400">
              {typeof notesCount === "number" && (
                <span className="inline-flex items-center gap-1">
                  <FileText size={12} />
                  {notesCount} nota{notesCount !== 1 ? "s" : ""}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Clock size={12} />
                Editado em {UseformatDateToPortuguese(props.updatedAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <Link href={`/Main/notebook/${props.id}`}>
            <DrawnButton variant="primary" className="px-4 py-1.5 text-xs">
              Abrir
            </DrawnButton>
          </Link>

          <DialogEditNoteboock
            trigger={
              <DrawnButton
                variant="outline"
                rounded
                className="p-2"
                aria-label={`Editar caderno ${props.title}`}
                icon={<Pencil size={15} />}
              />
            }
            NotebookId={props.id}
            CardInfo={props}
          />

          <DialogDeleteNotebook
            CardProps={props}
            trigger={
              <DrawnButton
                variant="danger"
                rounded
                aria-label={`Excluir caderno ${props.title}`}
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
    <article className="relative flex flex-col bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl p-4 pt-5 shadow-[5px_5px_0px_#1c1917] dark:shadow-[5px_5px_0px_#000] transition-all duration-150 ease-in-out hover:shadow-[7px_7px_0px_#1c1917] dark:hover:shadow-[7px_7px_0px_#000] hover:-translate-x-[2px] hover:-translate-y-[2px]">
      {/* Fita adesiva decorativa */}
      <div
        aria-hidden="true"
        className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-amber-200/90 dark:bg-amber-400/35 border-2 border-stone-900 dark:border-stone-200 -rotate-2 rounded-sm"
      />

      {/* Capa personalizada */}
      <Link href={`/Main/notebook/${props.id}`} className="block group">
        <div className="transition-transform duration-200 group-hover:-translate-y-0.5">
          <NotebookCover
            title={props.title}
            category={props.category}
            image={props.image}
            coverColor={props.coverColor}
            accentColor={props.accentColor}
            coverStyle={props.coverStyle}
            icon={props.icon}
            notesCount={notesCount}
            size="card"
          />
        </div>
      </Link>

      {/* Título, descrição e datas */}
      <div className="mt-4 flex-1">
        <Link
          href={`/Main/notebook/${props.id}`}
          className="inline-block max-w-full group"
        >
          <h2 className="font-edu text-2xl font-bold text-stone-900 dark:text-stone-100 truncate group-hover:underline decoration-2 decoration-amber-400 underline-offset-4">
            {props.title}
          </h2>
        </Link>

        {props.description ? (
          <p className="mt-1 text-xs font-semibold text-stone-600 dark:text-stone-300 line-clamp-2 min-h-[2rem]">
            {props.description}
          </p>
        ) : (
          <p className="mt-1 text-xs font-semibold text-stone-400 dark:text-stone-500 italic min-h-[2rem]">
            {typeof notesCount === "number"
              ? `${notesCount} página${notesCount !== 1 ? "s" : ""} neste caderno`
              : "Clique para abrir o caderno"}
          </p>
        )}

        <div className="mt-3 grid grid-cols-2 gap-2 pt-3 border-t-2 border-dashed border-stone-200 dark:border-stone-700 text-xs text-stone-600 dark:text-stone-400">
          <div className="flex items-start gap-1.5">
            <Calendar size={13} className="mt-0.5 shrink-0 text-stone-500" />
            <div className="min-w-0">
              <span className="block font-extrabold uppercase tracking-wider text-[10px] text-stone-500 dark:text-stone-400">
                Criado em
              </span>
              <span className="font-semibold text-stone-700 dark:text-stone-200 truncate block">
                {UseformatDateToPortuguese(props.createdAt)}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-1.5">
            <Clock size={13} className="mt-0.5 shrink-0 text-stone-500" />
            <div className="min-w-0">
              <span className="block font-extrabold uppercase tracking-wider text-[10px] text-stone-500 dark:text-stone-400">
                Editado em
              </span>
              <span className="font-semibold text-stone-700 dark:text-stone-200 truncate block">
                {UseformatDateToPortuguese(props.updatedAt)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Ações */}
      <div className="mt-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1">
          <Link href={`/Main/notebook/${props.id}`} className="flex-1">
            <DrawnButton variant="primary" className="w-full px-4 py-2">
              Abrir
            </DrawnButton>
          </Link>

          <DialogEditNoteboock
            trigger={
              <DrawnButton
                variant="outline"
                className="px-3.5 py-2"
                aria-label={`Editar caderno ${props.title}`}
              >
                <Pencil size={15} />
                <span>Editar</span>
              </DrawnButton>
            }
            NotebookId={props.id}
            CardInfo={props}
          />
        </div>

        <DialogDeleteNotebook
          CardProps={props}
          trigger={
            <DrawnButton
              variant="danger"
              rounded
              aria-label={`Excluir caderno ${props.title}`}
              className="p-2.5 shrink-0"
              icon={<Trash2 size={16} />}
            />
          }
        />
      </div>
    </article>
  );
}
