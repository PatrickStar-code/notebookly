import { BookOpen, Calendar, Clock, Pencil, Trash2 } from "lucide-react";
import { NotebookModel } from "@prisma/client";
import Image from "next/image";
import { DialogEditNoteboock } from "./dialogEditNotebook";
import DialogDeleteNotebook from "./dialogDeleteNotebook";
import DrawnButton from "./drawnButton";
import Link from "next/link";
import UseformatDateToPortuguese from "../hooks/useFormateToPortuguese";

export default function NotebookCard(props: NotebookModel) {
  return (
    <article className="relative flex flex-col bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl p-4 pt-5 shadow-[5px_5px_0px_#1c1917] dark:shadow-[5px_5px_0px_#000] transition-all duration-150 ease-in-out hover:shadow-[7px_7px_0px_#1c1917] dark:hover:shadow-[7px_7px_0px_#000] hover:-translate-x-[2px] hover:-translate-y-[2px]">
      {/* Fita adesiva decorativa */}
      <div
        aria-hidden="true"
        className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-amber-200/90 dark:bg-amber-400/35 border-2 border-stone-900 dark:border-stone-200 -rotate-2 rounded-sm"
      />

      {/* Capa do caderno */}
      <Link href={`/Main/notebook/${props.id}`} className="block group">
        <div className="relative w-full h-44 rounded-xl overflow-hidden border-2 border-stone-900 dark:border-stone-200 bg-amber-50 dark:bg-[#1B1B1F]">
          {props.image ? (
            <Image
              src={props.image}
              alt={`Capa do caderno ${props.title}`}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-sketch-grid">
              <BookOpen
                size={38}
                className="text-stone-700 dark:text-amber-300"
                strokeWidth={2.2}
              />
              <span className="font-edu text-sm font-bold text-stone-500 dark:text-stone-400">
                Caderno sem capa
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Título e datas */}
      <div className="mt-4 flex-1">
        <Link
          href={`/Main/notebook/${props.id}`}
          className="inline-block max-w-full group"
        >
          <h2 className="font-edu text-2xl font-bold text-stone-900 dark:text-stone-100 truncate group-hover:underline decoration-2 decoration-amber-400 underline-offset-4">
            {props.title}
          </h2>
        </Link>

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
