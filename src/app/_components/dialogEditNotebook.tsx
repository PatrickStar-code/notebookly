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
import { NotebookModel } from "@prisma/client";
import EditNotebook from "../_actions/editNotebook";
import DrawnButton from "./drawnButton";
import NotebookCover from "./notebookCover";
import {
  NOTEBOOK_COVER_COLORS,
  NOTEBOOK_COVER_STYLES,
  NOTEBOOK_ICONS,
  NotebookCoverStyle,
  NotebookIconKey,
} from "../_constants/notebookThemes";
import { editNotebookSchema, FormDataEdit } from "../_schemas/notebook";

function toFormValues(card: NotebookModel): FormDataEdit {
  return {
    title: card?.title ?? "",
    description: card?.description ?? "",
    image: card?.image ?? "",
    coverColor: card?.coverColor || "#f59e0b",
    accentColor: card?.accentColor || "#0284c7",
    coverStyle: (card?.coverStyle as NotebookCoverStyle) || "classic",
    icon: (card?.icon as NotebookIconKey) || "book",
    category: card?.category ?? "",
  };
}

export function DialogEditNoteboock({
  trigger,
  NotebookId,
  CardInfo,
}: {
  trigger: React.ReactNode;
  NotebookId: string;
  CardInfo: NotebookModel;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormDataEdit>({
    resolver: zodResolver(editNotebookSchema),
    defaultValues: toFormValues(CardInfo),
  });

  useEffect(() => {
    if (open) {
      reset(toFormValues(CardInfo));
    }
  }, [open, CardInfo, reset]);

  const watched = watch();

  async function onSubmit(data: FormDataEdit) {
    const isDark = document.documentElement.classList.contains("dark");
    try {
      setLoading(true);
      await EditNotebook({ ...data, NotebookId });
      toast.success("Caderno atualizado com sucesso!", {
        theme: isDark ? "dark" : "light",
      });
      setOpen(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(error?.message || "Erro ao atualizar caderno.", {
        theme: isDark ? "dark" : "light",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000] text-stone-900 dark:text-stone-100">
        <DialogHeader>
          <DialogTitle className="font-edu text-3xl font-bold text-stone-900 dark:text-stone-100">
            Editar Caderno
          </DialogTitle>
          <DialogDescription className="text-stone-600 dark:text-stone-300">
            Atualize o título, capa e identidade visual do seu caderno.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-2 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
            <div className="sm:col-span-5 space-y-2">
              <span className="block text-[11px] font-extrabold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Pré-visualização
              </span>
              <NotebookCover
                title={watched.title || "Meu Caderno"}
                category={watched.category}
                image={watched.image}
                coverColor={watched.coverColor}
                accentColor={watched.accentColor}
                coverStyle={watched.coverStyle}
                icon={watched.icon}
                size="preview"
              />
            </div>

            <div className="sm:col-span-7 flex flex-col gap-3.5">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`edit-notebook-title-${NotebookId}`}
                  className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300"
                >
                  Título
                </label>
                <input
                  id={`edit-notebook-title-${NotebookId}`}
                  required
                  {...register("title")}
                  placeholder="Digite o título"
                  className={`text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2 rounded-lg border-2 font-semibold text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] focus:outline-none focus:bg-white dark:focus:bg-[#232329] ${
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

              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`edit-notebook-category-${NotebookId}`}
                  className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300"
                >
                  Categoria / Matéria (opcional)
                </label>
                <input
                  id={`edit-notebook-category-${NotebookId}`}
                  {...register("category")}
                  placeholder="Ex.: Faculdade, Engenharia, Trabalho"
                  className="text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2 rounded-lg border-2 border-stone-900 dark:border-stone-200 font-semibold text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] focus:outline-none focus:bg-white dark:focus:bg-[#232329]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`edit-notebook-description-${NotebookId}`}
                  className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300"
                >
                  Descrição curta (opcional)
                </label>
                <textarea
                  id={`edit-notebook-description-${NotebookId}`}
                  rows={2}
                  {...register("description")}
                  placeholder="Ex.: Resumos, listas de exercícios e fórmulas."
                  className="text-sm w-full resize-none bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2 rounded-lg border-2 border-stone-900 dark:border-stone-200 font-semibold text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] focus:outline-none focus:bg-white dark:focus:bg-[#232329]"
                />
              </div>
            </div>
          </div>

          {/* Cor da capa */}
          <div className="space-y-2 pt-2 border-t-2 border-dashed border-stone-200 dark:border-stone-700">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                Cor da capa
              </span>
              <div className="flex items-center gap-3 text-xs font-bold text-stone-600 dark:text-stone-300">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <span>Capa</span>
                  <input
                    type="color"
                    value={watched.coverColor}
                    onChange={(e) => setValue("coverColor", e.target.value)}
                    className="h-6 w-8 cursor-pointer rounded border border-stone-900 bg-transparent p-0"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <span>Destaque</span>
                  <input
                    type="color"
                    value={watched.accentColor}
                    onChange={(e) => setValue("accentColor", e.target.value)}
                    className="h-6 w-8 cursor-pointer rounded border border-stone-900 bg-transparent p-0"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {NOTEBOOK_COVER_COLORS.map((swatch) => {
                const active =
                  watched.coverColor?.toLowerCase() ===
                  swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    title={swatch.label}
                    aria-label={`Cor ${swatch.label}`}
                    onClick={() => {
                      setValue("coverColor", swatch.hex);
                      setValue("accentColor", swatch.accent);
                    }}
                    style={{ backgroundColor: swatch.hex }}
                    className={`h-8 w-8 rounded-full border-2 transition-transform ${
                      active
                        ? "border-stone-900 dark:border-white scale-110 ring-2 ring-amber-400"
                        : "border-stone-900/60 dark:border-stone-400 hover:scale-105"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Estilo */}
          <div className="space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300">
              Estilo da capa
            </span>
            <div className="flex flex-wrap gap-2">
              {NOTEBOOK_COVER_STYLES.map((styleOpt) => {
                const active = watched.coverStyle === styleOpt.id;
                return (
                  <button
                    key={styleOpt.id}
                    type="button"
                    title={styleOpt.description}
                    onClick={() => setValue("coverStyle", styleOpt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border-2 transition-all ${
                      active
                        ? "bg-sky-200 dark:bg-sky-400 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917]"
                        : "bg-[#FAF6EE] dark:bg-[#1B1B1F] text-stone-700 dark:text-stone-300 border-stone-900/30 dark:border-stone-600 hover:border-stone-900 dark:hover:border-stone-200"
                    }`}
                  >
                    {styleOpt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ícone */}
          <div className="space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300">
              Ícone
            </span>
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
              {NOTEBOOK_ICONS.map(({ id, label, Icon }) => {
                const active = watched.icon === id;
                return (
                  <button
                    key={id}
                    type="button"
                    title={label}
                    aria-label={`Ícone ${label}`}
                    onClick={() => setValue("icon", id)}
                    className={`flex h-9 w-full items-center justify-center rounded-lg border-2 transition-all ${
                      active
                        ? "bg-amber-200 dark:bg-amber-400 text-stone-900 border-stone-900 dark:border-stone-100 shadow-[2px_2px_0px_#1c1917]"
                        : "bg-[#FAF6EE] dark:bg-[#1B1B1F] text-stone-700 dark:text-stone-300 border-stone-900/25 dark:border-stone-600 hover:border-stone-900"
                    }`}
                  >
                    <Icon size={16} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* URL da imagem */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`edit-notebook-img-${NotebookId}`}
              className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300"
            >
              URL da Imagem de Capa (opcional)
            </label>
            <input
              id={`edit-notebook-img-${NotebookId}`}
              {...register("image")}
              placeholder="https://exemplo.com/capa.jpg"
              className={`text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2 rounded-lg border-2 font-semibold text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] focus:outline-none focus:bg-white dark:focus:bg-[#232329] ${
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

          <DialogFooter className="mt-2 flex justify-end gap-2">
            <DrawnButton
              type="button"
              variant="cancel"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </DrawnButton>
            <DrawnButton type="submit" variant="primary" disabled={loading}>
              {loading ? "Salvando..." : "Salvar Alterações"}
            </DrawnButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
