"use client";
import Link from "next/link";
import { BookOpen, CalendarDays, FileText, LogOutIcon } from "lucide-react";
import logout from "../_actions/logout";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ILink } from "../_types/navigation";
import { NotebookModel, NoteEmotion, NoteModel } from "@prisma/client";
import SketchLogo from "./sketchLogo";
import { formatDateKeyPtBr } from "../_lib/dateKey";

interface DiarySidebarItem {
  id: string;
  title: string;
  dateKey: string;
  Emotion: NoteEmotion;
}

interface InfoResponse {
  notes: NoteModel[];
  notebooks: NotebookModel[];
  diaryEntries: DiarySidebarItem[];
}

function isNavLinkActive(pathname: string, href: string): boolean {
  if (href === "/Main/diary") {
    return pathname === "/Main/diary" || pathname.startsWith("/Main/diary/");
  }
  if (href === "/Main") {
    return pathname === "/Main" || pathname.startsWith("/Main/notebook/");
  }
  if (href === "/Main/note") {
    return pathname === "/Main/note" || pathname.startsWith("/Main/note/");
  }
  return pathname === href;
}

interface SidebarProps {
  links: ILink[];
  userName: string;
  userImage?: string;
  infos: InfoResponse;
}

export default function Sidebar({
  links,
  userName,
  userImage,
  infos,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden sm:flex flex-col h-full w-64 shrink-0 bg-[#FFFDF9] dark:bg-[#222227] text-stone-900 dark:text-stone-100 border-r-2 border-stone-900 dark:border-stone-200 shadow-[4px_0px_0px_rgba(28,25,23,0.12)] dark:shadow-[4px_0px_0px_rgba(0,0,0,0.4)]">
      {/* Logo desenhada */}
      <div className="flex-shrink-0 px-5 py-5 border-b-2 border-dashed border-stone-300 dark:border-stone-700 flex justify-center">
        <Link href="/Main" className="focus:outline-none">
          <SketchLogo className="scale-[0.82] origin-center" />
        </Link>
      </div>

      {/* Cartão do Usuário */}
      <div className="px-4 py-4 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-amber-100/70 dark:bg-[#1B1B1F] border-2 border-stone-900 dark:border-stone-200 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000]">
          {userImage ? (
            <Image
              src={userImage}
              alt="Imagem do usuário"
              width={40}
              height={40}
              className="rounded-full object-cover h-10 w-10 border-2 border-stone-900 dark:border-stone-200 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 bg-sky-200 dark:bg-sky-400 rounded-full border-2 border-stone-900 dark:border-stone-100 flex items-center justify-center shrink-0">
              <span className="text-stone-900 text-base font-extrabold">
                {userName.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <div className="min-w-0">
            <div className="text-sm font-extrabold truncate text-stone-900 dark:text-stone-100">
              {userName}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
              Diário &amp; Cadernos
            </div>
          </div>
        </div>
      </div>

      {/* Navegação e Recentes */}
      <nav className="flex flex-col flex-grow overflow-y-auto px-4 py-4 gap-6">
        <ul className="space-y-2">
          {links.map((link) => {
            const isActive = isNavLinkActive(pathname, link.href);
            return (
              <li key={link.title}>
                <Link
                  href={link.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-extrabold border-2 transition-all duration-150 ${
                    isActive
                      ? "bg-sky-200 dark:bg-sky-400 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000]"
                      : "bg-transparent text-stone-700 dark:text-stone-300 border-transparent hover:border-stone-900 dark:hover:border-stone-200 hover:bg-amber-100/80 dark:hover:bg-[#2B2B33] hover:text-stone-900 dark:hover:text-stone-100 hover:shadow-[2px_2px_0px_#1c1917] dark:hover:shadow-[2px_2px_0px_#000]"
                  }`}
                >
                  {link.icon}
                  <span>{link.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Últimas do Diário */}
        <div>
          <h3 className="px-2 text-[11px] font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
            Últimas do Diário
          </h3>
          <ul className="space-y-1.5 text-xs">
            {infos.diaryEntries.length === 0 ? (
              <li className="px-2.5 py-2 rounded-lg text-stone-500 dark:text-stone-400 italic">
                Nenhum registro no diário
              </li>
            ) : (
              infos.diaryEntries.slice(0, 3).map((entry) => {
                const isActive = pathname === `/Main/diary/${entry.id}`;
                return (
                  <li key={entry.id}>
                    <Link
                      href={`/Main/diary/${entry.id}`}
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg font-bold border-2 transition-all duration-150 ${
                        isActive
                          ? "bg-amber-200 dark:bg-amber-400/90 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]"
                          : "border-transparent text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-[#2B2B33] hover:border-stone-900/40 dark:hover:border-stone-500"
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <CalendarDays size={14} className="shrink-0 opacity-80" />
                        <span className="truncate">{entry.title}</span>
                      </span>
                      <span className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-amber-100 dark:bg-[#1B1B1F] text-stone-700 dark:text-amber-200 border border-stone-900/20 dark:border-stone-600">
                        {formatDateKeyPtBr(entry.dateKey, { short: true })}
                      </span>
                    </Link>
                  </li>
                );
              })
            )}
          </ul>
        </div>

        {/* Últimos Cadernos Criados */}
        <div>
          <h3 className="px-2 text-[11px] font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
            Últimos Cadernos
          </h3>
          <ul className="space-y-1.5 text-xs">
            {infos.notebooks.length === 0 ? (
              <li className="px-2.5 py-2 rounded-lg text-stone-500 dark:text-stone-400 italic">
                Nenhum caderno criado
              </li>
            ) : (
              infos.notebooks.slice(0, 3).map((notebook) => {
                const isActive = pathname === `/Main/notebook/${notebook.id}`;
                return (
                  <li key={notebook.id}>
                    <Link
                      href={`/Main/notebook/${notebook.id}`}
                      className={`flex items-center gap-2 px-2.5 py-2 rounded-lg font-bold border-2 transition-all duration-150 ${
                        isActive
                          ? "bg-amber-200 dark:bg-amber-400/90 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]"
                          : "border-transparent text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-[#2B2B33] hover:border-stone-900/40 dark:hover:border-stone-500"
                      }`}
                    >
                      <BookOpen size={14} className="shrink-0 opacity-80" />
                      <span className="truncate">{notebook.title}</span>
                    </Link>
                  </li>
                );
              })
            )}
          </ul>
        </div>

        {/* Últimas Notas Criadas */}
        <div>
          <h3 className="px-2 text-[11px] font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
            Últimas Notas
          </h3>
          <ul className="space-y-1.5 text-xs">
            {infos.notes.length === 0 ? (
              <li className="px-2.5 py-2 rounded-lg text-stone-500 dark:text-stone-400 italic">
                Nenhuma nota criada
              </li>
            ) : (
              infos.notes.slice(0, 5).map((note) => {
                const isActive = pathname === `/Main/note/${note.id}`;
                return (
                  <li key={note.id}>
                    <Link
                      href={`/Main/note/${note.id}`}
                      className={`flex items-center gap-2 px-2.5 py-2 rounded-lg font-bold border-2 transition-all duration-150 ${
                        isActive
                          ? "bg-amber-200 dark:bg-amber-400/90 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]"
                          : "border-transparent text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-[#2B2B33] hover:border-stone-900/40 dark:hover:border-stone-500"
                      }`}
                    >
                      <FileText size={14} className="shrink-0 opacity-80" />
                      <span className="truncate">{note.title}</span>
                    </Link>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      </nav>

      {/* Botão de Logout */}
      <div className="p-4 border-t-2 border-dashed border-stone-300 dark:border-stone-700">
        <button
          type="button"
          onClick={() => logout()}
          className="flex items-center justify-center gap-2 px-4 py-2.5 w-full text-sm font-extrabold rounded-lg border-2 border-stone-900 dark:border-stone-200 bg-rose-100 hover:bg-rose-200 dark:bg-rose-500/20 dark:hover:bg-rose-400 text-stone-900 dark:text-stone-100 dark:hover:text-stone-900 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] transition-all duration-150 hover:shadow-[4px_4px_0px_#1c1917] hover:-translate-x-[1px] hover:-translate-y-[1px] active:shadow-[1px_1px_0px_#1c1917] active:translate-x-[2px] active:translate-y-[2px]"
        >
          <LogOutIcon size={17} />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
}
