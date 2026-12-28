import getNotes from "@/app/_actions/getNotes";
import NoteCard from "@/app/_components/cardNote";
import UseformatDateToPortuguese from "@/app/hooks/useFormateToPortuguese";
import { ArrowLeft, Calendar, FileText, Plus } from "lucide-react";
import DrawnButton from "@/app/_components/drawnButton";
import { DialogNewNote } from "@/app/_components/dialogNewNote";
import Link from "next/link";

export default async function NotesPage({
  params,
}: {
  params: { id: string };
}) {
  const data = await getNotes(params.id);

  return (
    <div className="space-y-8">
      {/* Navegação de retorno */}
      <div>
        <Link href="/Main" className="inline-block">
          <DrawnButton variant="outline" className="px-4 py-1.5 text-xs">
            <ArrowLeft size={15} />
            <span>Voltar aos Cadernos</span>
          </DrawnButton>
        </Link>
      </div>

      {/* Cabeçalho do Caderno */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-5 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-200/90 dark:bg-amber-400/25 text-stone-900 dark:text-amber-200 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]">
              <FileText size={13} />
              {data.notes.length} nota{data.notes.length !== 1 ? "s" : ""}
            </span>
            {data.notebook?.createdAt && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FFFDF9] dark:bg-[#222227] text-stone-700 dark:text-stone-300 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]">
                <Calendar size={13} />
                Criado em {UseformatDateToPortuguese(data.notebook.createdAt)}
              </span>
            )}
          </div>

          <h1 className="font-edu text-4xl sm:text-5xl lg:text-6xl font-bold text-stone-900 dark:text-stone-100 leading-tight">
            {data.notebook?.title ?? "Caderno"}
          </h1>
        </div>

        <DialogNewNote
          NoteBookId={data.notebook?.id as string}
          trigger={
            <DrawnButton variant="primary" className="self-start sm:self-auto px-5 py-2.5">
              <Plus size={18} />
              <span>Nova Nota</span>
            </DrawnButton>
          }
        />
      </header>

      {/* Seção de Notas */}
      {data.notes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {data.notes.map((note) => (
            <NoteCard {...note} key={note.id} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000]">
          <div className="w-16 h-16 rounded-2xl bg-sky-200 dark:bg-sky-400/30 border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] flex items-center justify-center mb-4 -rotate-3">
            <FileText size={30} className="text-stone-900 dark:text-sky-200" />
          </div>
          <h2 className="font-edu text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
            Nenhuma nota neste caderno
          </h2>
          <p className="mt-2 max-w-md text-sm sm:text-base text-stone-600 dark:text-stone-300">
            Comece criando a primeira página de conteúdo para este caderno!
          </p>
          <div className="mt-6">
            <DialogNewNote
              NoteBookId={data.notebook?.id as string}
              trigger={
                <DrawnButton variant="primary">
                  <Plus size={18} />
                  <span>Criar Primeira Nota</span>
                </DrawnButton>
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
