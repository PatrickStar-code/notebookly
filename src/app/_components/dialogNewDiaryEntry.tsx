"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import DrawnButton from "./drawnButton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NoteEmotion } from "@prisma/client";
import { CalendarDays } from "lucide-react";
import { emotionTranslations } from "../_constants/emotion";
import { createDiaryEntry } from "../_actions/diary";
import {
  FormDataNewDiaryEntry,
  newDiaryEntrySchema,
} from "../_schemas/diary";
import { formatDateKeyPtBr } from "../_lib/dateKey";

export function DialogNewDiaryEntry({
  trigger,
  entryDateKey,
  disabled = false,
}: {
  trigger: React.ReactNode;
  entryDateKey: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormDataNewDiaryEntry>({
    resolver: zodResolver(newDiaryEntrySchema),
    defaultValues: {
      title: "",
      image: "",
      NoteEmotion: NoteEmotion.NEUTRAL,
      entryDate: entryDateKey,
    },
  });

  useEffect(() => {
    setValue("entryDate", entryDateKey);
  }, [entryDateKey, setValue]);

  const noteEmotion = watch("NoteEmotion");

  async function onSubmit(data: FormDataNewDiaryEntry) {
    const isDark = document.documentElement.classList.contains("dark");
    try {
      setLoading(true);
      await createDiaryEntry({ ...data, entryDate: entryDateKey });
      toast.success("Registro adicionado ao diário!", {
        theme: isDark ? "dark" : "light",
      });
      reset({
        title: "",
        image: "",
        NoteEmotion: NoteEmotion.NEUTRAL,
        entryDate: entryDateKey,
      });
      setOpen(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(error?.message || "Erro ao criar registro no diário.", {
        theme: isDark ? "dark" : "light",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (disabled && next) return;
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000] text-stone-900 dark:text-stone-100">
        <DialogHeader>
          <DialogTitle className="font-edu text-3xl font-bold text-stone-900 dark:text-stone-100">
            Novo Registro no Diário
          </DialogTitle>
          <DialogDescription className="text-stone-600 dark:text-stone-300">
            Esta nota ficará vinculada exatamente ao dia selecionado no calendário.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-2 flex flex-col gap-4">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-100/90 dark:bg-amber-400/20 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000]">
            <CalendarDays size={16} className="shrink-0 text-stone-900 dark:text-amber-200" />
            <span className="text-xs font-extrabold text-stone-900 dark:text-amber-100">
              {formatDateKeyPtBr(entryDateKey, { includeWeekday: true })}
            </span>
          </div>

          <input type="hidden" {...register("entryDate")} />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="new-diary-title"
              className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300"
            >
              Título
            </label>
            <input
              id="new-diary-title"
              {...register("title")}
              placeholder="Ex.: Como foi meu dia"
              className={`text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2.5 rounded-lg border-2 font-semibold text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] transition-all focus:outline-none focus:bg-white dark:focus:bg-[#232329] focus:-translate-x-[1px] focus:-translate-y-[1px] ${
                errors.title
                  ? "border-rose-500"
                  : "border-stone-900 dark:border-stone-200"
              }`}
            />
            {errors.title && (
              <p className="text-rose-600 dark:text-rose-400 text-xs font-semibold">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="new-diary-image"
              className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300"
            >
              URL da Imagem (opcional)
            </label>
            <input
              id="new-diary-image"
              {...register("image")}
              placeholder="https://exemplo.com/imagem.jpg"
              className={`text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2.5 rounded-lg border-2 font-semibold text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] transition-all focus:outline-none focus:bg-white dark:focus:bg-[#232329] focus:-translate-x-[1px] focus:-translate-y-[1px] ${
                errors.image
                  ? "border-rose-500"
                  : "border-stone-900 dark:border-stone-200"
              }`}
            />
            {errors.image && (
              <p className="text-rose-600 dark:text-rose-400 text-xs font-semibold">
                {errors.image.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300">
              Sentimento
            </label>
            <Select
              value={noteEmotion}
              onValueChange={(value) => setValue("NoteEmotion", value)}
              aria-label="Selecione o sentimento do dia"
            >
              <SelectTrigger className="w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] border-2 border-stone-900 dark:border-stone-200 rounded-lg font-semibold shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000]">
                <SelectValue placeholder="Escolha o sentimento" />
              </SelectTrigger>
              <SelectContent className="bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-xl shadow-[4px_4px_0px_#1c1917]">
                {Object.values(NoteEmotion).map((emotion) => (
                  <SelectItem key={emotion} value={emotion}>
                    {emotionTranslations[emotion]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.NoteEmotion && (
              <p className="text-rose-600 dark:text-rose-400 text-xs font-semibold">
                {errors.NoteEmotion.message}
              </p>
            )}
          </div>

          <DialogFooter className="mt-2 flex justify-end gap-2">
            <DrawnButton
              type="button"
              variant="cancel"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </DrawnButton>
            <DrawnButton type="submit" variant="primary" disabled={loading}>
              {loading ? "Criando..." : "Criar Registro"}
            </DrawnButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
