import Image from "next/image";
import { Calendar, FileText, Pencil, Trash2 } from "lucide-react";
import { NoteEmotion, NoteModel } from "@prisma/client";
import UseformatDateToPortuguese from "../hooks/useFormateToPortuguese";
import { emotionTranslations } from "../_constants/emotion";
import { DialogEditNote } from "./dialogEditNote";
import DialogDeleteNote from "./dialogDeleteNote";
import DrawnButton from "./drawnButton";
import Link from "next/link";

export default function NoteCard(props: NoteModel) {
  return (
    <article className="relative flex flex-col w-full bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl overflow-hidden shadow-[5px_5px_0px_#1c1917] dark:shadow-[5px_5px_0px_#000] transition-all duration-150 ease-in-out hover:shadow-[7px_7px_0px_#1c1917] dark:hover:shadow-[7px_7px_0px_#000] hover:-translate-x-[2px] hover:-translate-y-[2px]">
      {/* Capa da nota */}
      <Link href={`/Main/note/${props.id}`} className="relative block h-36 w-full group">
        {props.image ? (
          <Image
            src={props.image}
            alt={`Imagem da nota ${props.title}`}
            fill
            className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-ruled-paper flex items-center justify-center">
            <FileText
              size={34}
              className="text-stone-600 dark:text-amber-300"
              strokeWidth={2.2}
            />
          </div>
        )}

        {/* Badge de emoção (exibido apenas quando definido) */}
        {props.Emotion && props.Emotion !== NoteEmotion.NEUTRAL && (
          <div className="absolute top-2.5 left-2.5">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100/95 dark:bg-[#222227]/95 text-stone-900 dark:text-stone-100 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]">
              {emotionTranslations[props.Emotion]}
            </span>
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

        <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-stone-500 dark:text-stone-400">
          <Calendar size={13} className="shrink-0" />
          <span>{UseformatDateToPortuguese(props.createdAt)}</span>
        </div>

        {/* Ações */}
        <div className="mt-4 pt-3 border-t-2 border-dashed border-stone-200 dark:border-stone-700 flex items-center justify-between gap-2">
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
    </article>
  );
}
