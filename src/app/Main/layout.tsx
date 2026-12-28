import React from "react";

import { CalendarDays } from "lucide-react";
import { IconNote, IconNotebook } from "@tabler/icons-react";
import { FloatingDockDemo } from "../_components/dock";
import Sidebar from "../_components/sidebar";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import getDescInfo from "../_actions/getDescInfo";
import { ILink } from "../_types/navigation";

export default async function PagesLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const links: ILink[] = [
    {
      title: "Diário",
      icon: <CalendarDays className="h-5 w-5 shrink-0" />,
      href: "/Main/diary",
    },
    {
      title: "Cadernos",
      icon: <IconNotebook className="h-5 w-5 shrink-0" />,
      href: "/Main",
    },
    {
      title: "Notas",
      icon: <IconNote className="h-5 w-5 shrink-0" />,
      href: "/Main/note",
    },
  ];

  const session = await auth();

  if (!session) {
    return redirect("/");
  }

  const infos = await getDescInfo(session.user?.id as string);

  return (
    <div className="flex h-screen overflow-hidden bg-sketch-grid text-stone-900 dark:text-stone-100">
      <Sidebar
        links={links}
        userName={session.user?.name ? session.user.name : "Usuário"}
        userImage={session.user?.image ? session.user.image : ""}
        infos={infos}
      />

      <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8 pb-24 sm:pb-10">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
        <div className="block sm:hidden">
          <FloatingDockDemo links={links} />
        </div>
      </main>
    </div>
  );
}
