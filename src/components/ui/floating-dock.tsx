"use client";

import logout from "@/app/_actions/logout";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { LogOutIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./tooltip";

export const FloatingDock = ({
  items,
  mobileClassName,
}: {
  items: { title: string; icon: React.ReactNode; href: string }[];
  mobileClassName?: string;
}) => {
  return <FloatingDockMobile items={items} className={mobileClassName} />;
};

const FloatingDockMobile = ({
  items,
  className,
}: {
  items: { title: string; icon: React.ReactNode; href: string }[];
  className?: string;
}) => {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={cn(
        "fixed bottom-4 left-4 z-40 flex h-14 gap-3 items-center justify-center rounded-2xl bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 shadow-[4px_4px_0px_#1c1917] dark:shadow-[4px_4px_0px_#000] px-4 sm:hidden",
        className
      )}
    >
      {items.map((item) => (
        <IconContainer key={item.title} {...item} />
      ))}

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Sair"
              className="h-10 w-10 flex items-center justify-center rounded-xl bg-rose-200 hover:bg-rose-300 dark:bg-rose-400 dark:hover:bg-rose-300 text-stone-900 border-2 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] transition-all"
              onClick={() => {
                logout();
              }}
            >
              <LogOutIcon size={17} />
            </button>
          </TooltipTrigger>
          <TooltipContent className="bg-[#FFFDF9] dark:bg-[#222227] text-stone-900 dark:text-stone-100 border-2 border-stone-900 dark:border-stone-200 font-bold">
            <p>Sair</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </motion.div>
  );
};

function IconContainer({
  title,
  icon,
  href,
}: {
  title: string;
  icon: React.ReactNode;
  href: string;
}) {
  const pathname = usePathname();
  const isActive =
    href === "/Main/diary"
      ? pathname === "/Main/diary" || pathname.startsWith("/Main/diary/")
      : href === "/Main"
      ? pathname === "/Main" || pathname.startsWith("/Main/notebook/")
      : href === "/Main/note"
      ? pathname === "/Main/note" || pathname.startsWith("/Main/note/")
      : pathname === href;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link href={href} aria-label={title}>
            <div
              className={cn(
                "h-10 w-10 flex items-center justify-center rounded-xl border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] transition-all",
                isActive
                  ? "bg-amber-200 dark:bg-amber-400 text-stone-900"
                  : "bg-stone-100 dark:bg-[#2A2A31] text-stone-800 dark:text-stone-100 hover:bg-sky-200 dark:hover:bg-sky-400 dark:hover:text-stone-900"
              )}
            >
              {icon}
            </div>
          </Link>
        </TooltipTrigger>
        <TooltipContent className="bg-[#FFFDF9] dark:bg-[#222227] text-stone-900 dark:text-stone-100 border-2 border-stone-900 dark:border-stone-200 font-bold">
          <p>{title}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
