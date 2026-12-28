"use client";
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { NotebookModel } from "@prisma/client";
import { Trash2, XCircle } from "lucide-react";
import { DialogClose } from "@radix-ui/react-dialog";
import DeleteNotebook from "../_actions/deleteNotebook";
import { toast } from "react-toastify";
import DrawnButton from "./drawnButton";

export default function DialogDeleteNotebook({
  trigger,
  CardProps,
}: {
  trigger: React.ReactNode;
  CardProps: NotebookModel;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function deleteNotebook(notebookId: string) {
    const isDark = document.documentElement.classList.contains("dark");
    try {
      setLoading(true);
      await DeleteNotebook(notebookId);
      toast.success("Caderno excluído com sucesso!", {
        theme: isDark ? "dark" : "light",
      });
      setOpen(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(error.message, {
        theme: isDark ? "dark" : "light",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000] text-stone-900 dark:text-stone-100">
        <DialogHeader className="flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-rose-200 dark:bg-rose-400 border-2 border-stone-900 dark:border-stone-100 shadow-[3px_3px_0px_#1c1917] flex items-center justify-center">
            <Trash2 className="w-6 h-6 text-stone-900" />
          </div>
          <DialogTitle className="font-edu text-3xl font-bold text-center">
            Excluir caderno &ldquo;{CardProps.title}&rdquo;?
          </DialogTitle>
        </DialogHeader>

        <p className="text-sm text-stone-600 dark:text-stone-300 text-center">
          Tem certeza que deseja excluir este caderno e todas as suas notas?
          Esta ação não pode ser desfeita.
        </p>

        <DialogFooter className="mt-4 flex flex-col sm:flex-row gap-2 w-full">
          <DialogClose asChild>
            <DrawnButton variant="cancel" className="w-full">
              <XCircle className="w-4 h-4" />
              <span>Cancelar</span>
            </DrawnButton>
          </DialogClose>
          <DrawnButton
            onClick={() => deleteNotebook(CardProps.id)}
            variant="danger"
            disabled={loading}
            className="w-full"
          >
            <Trash2 className="w-4 h-4" />
            <span>{loading ? "Excluindo..." : "Excluir"}</span>
          </DrawnButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
