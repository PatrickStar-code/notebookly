import Image from "next/image";
import Link from "next/link";
import { CalendarDays, FileText, Pencil, Trash2 } from "lucide-react";
import { DiaryEntrySummary } from "../_actions/diary";
import { emotionTranslations } from "../_constants/emotion";
import { formatDateKeyPtBr } from "../_lib/dateKey";
import DrawnButton from "./drawnButton";
import { DialogEditDiaryEntry } from "./dialogEditDiaryEntry";
import DialogDeleteDiaryEntry from "./dialogDeleteDiaryEntry";

export default function DiaryEntryCard({ entry }: { entry: DiaryEntrySummary }) {
  return (
    <article className="relative flex flex-col w-full bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl overflow-hidden shadow-[4px_4px_0px_#1c1917] dark:shadow-[4px_4px_0px_#000] transition-all duration-150 ease-in-out hover:shadow-[6px_6px_0px_#1c1917] dark:hover:shadow-[6px_6px_0px_#000] hover:-translate-x-[1px] hover:-translate-y-[1px]">
      <Link
        href={`/Main/diary/${entry.id}`}
        className="relative block h-28 w-full group"
      >
        {entry.image ? (
          <Image
            src={entry.image}
            alt={`Imagem do registro ${entry.title}`}
            fill
            className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-ruled-paper flex items-center justify-center">
            <FileText
              size={30}
              className="text-stone-600 dark:text-amber-300"
              strokeWidth={2.2}
            />
          </div>
        )}

        <div className="absolute top-2.5 left-2.5">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-100/95 dark:bg-[#222227]/95 text-stone-900 dark:text-stone-100 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]">
            {emotionTranslations[entry.Emotion] || "😐 Neutro"}
          </span>
        </div>
      </Link>

      <div className="flex flex-col flex-1 p-3.5 border-t-2 border-stone-900 dark:border-stone-200">
        <Link href={`/Main/diary/${entry.id}`} className="group">
          <h3 className="font-edu text-2xl font-bold text-stone-900 dark:text-stone-100 truncate group-hover:underline decoration-2 decoration-amber-400 underline-offset-4">
            {entry.title}
          </h3>
        </Link>

        <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-stone-500 dark:text-stone-400">
          <CalendarDays size={13} className="shrink-0" />
          <span>{formatDateKeyPtBr(entry.dateKey)}</span>
        </div>

        <div className="mt-3 pt-2.5 border-t-2 border-dashed border-stone-200 dark:border-stone-700 flex items-center justify-between gap-2">
          <Link href={`/Main/diary/${entry.id}`} className="flex-1">
            <DrawnButton variant="primary" className="w-full px-3 py-1.5 text-xs">
              Abrir nota
            </DrawnButton>
          </Link>

          <DialogEditDiaryEntry
            entry={entry}
            trigger={
              <DrawnButton
                variant="outline"
                rounded
                aria-label={`Editar registro ${entry.title}`}
                className="p-2"
                icon={<Pencil size={15} />}
              />
            }
          />

          <DialogDeleteDiaryEntry
            entry={entry}
            trigger={
              <DrawnButton
                variant="danger"
                rounded
                aria-label={`Excluir registro ${entry.title}`}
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
