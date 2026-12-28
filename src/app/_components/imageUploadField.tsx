"use client";

import React, { useRef, useState } from "react";
import { Link2, Loader2, Trash2, UploadCloud, X } from "lucide-react";
import { toast } from "react-toastify";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
const MAX_BYTES = 5 * 1024 * 1024;

export interface ImageUploadFieldProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  folder: "notebooks" | "notes" | "diary";
  placeholder?: string;
  error?: string;
  showPreview?: boolean;
  inputId?: string;
}

export default function ImageUploadField({
  label = "Imagem (opcional)",
  value,
  onChange,
  folder,
  placeholder = "https://exemplo.com/imagem.jpg",
  error,
  showPreview = true,
  inputId,
}: ImageUploadFieldProps) {
  const [mode, setMode] = useState<"upload" | "url">("upload");
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const uploadFile = async (file: File) => {
    const isDark = document.documentElement.classList.contains("dark");

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Formato inválido. Use JPG, PNG, WebP ou GIF.", {
        theme: isDark ? "dark" : "light",
      });
      return;
    }

    if (file.size > MAX_BYTES) {
      toast.error("A imagem deve ter no máximo 5 MB.", {
        theme: isDark ? "dark" : "light",
      });
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as { url?: string; error?: string };

      if (!res.ok || !payload.url) {
        throw new Error(payload.error || "Não foi possível enviar a imagem.");
      }

      setPreviewFailed(false);
      onChange(payload.url);
      toast.success("Imagem enviada com sucesso!", {
        theme: isDark ? "dark" : "light",
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast.error(err?.message || "Erro ao enviar imagem.", {
        theme: isDark ? "dark" : "light",
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void uploadFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void uploadFile(file);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300"
        >
          {label}
        </label>

        <div className="inline-flex items-center rounded-lg border-2 border-stone-900 dark:border-stone-200 bg-[#FAF6EE] dark:bg-[#1B1B1F] p-0.5 text-[11px] font-extrabold">
          <button
            type="button"
            onClick={() => setMode("upload")}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 transition-all ${
              mode === "upload"
                ? "bg-sky-200 dark:bg-sky-400 text-stone-900"
                : "text-stone-600 dark:text-stone-300"
            }`}
          >
            <UploadCloud size={12} />
            <span>Enviar imagem</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("url")}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 transition-all ${
              mode === "url"
                ? "bg-sky-200 dark:bg-sky-400 text-stone-900"
                : "text-stone-600 dark:text-stone-300"
            }`}
          >
            <Link2 size={12} />
            <span>Usar URL</span>
          </button>
        </div>
      </div>

      {mode === "upload" ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!uploading) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => {
            if (!uploading) fileInputRef.current?.click();
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (!uploading) fileInputRef.current?.click();
            }
          }}
          className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-4 text-center cursor-pointer transition-all ${
            dragging
              ? "border-sky-500 bg-sky-100/70 dark:bg-sky-400/15"
              : "border-stone-900/50 dark:border-stone-400 bg-[#FAF6EE] dark:bg-[#1B1B1F] hover:border-stone-900 dark:hover:border-stone-200 hover:bg-amber-50/70 dark:hover:bg-[#23232A]"
          } ${uploading ? "opacity-75 cursor-wait" : ""}`}
        >
          <input
            ref={fileInputRef}
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="sr-only"
          />

          {uploading ? (
            <>
              <Loader2
                size={22}
                className="animate-spin text-sky-600 dark:text-sky-400"
              />
              <span className="text-xs font-extrabold text-stone-700 dark:text-stone-200">
                Enviando imagem...
              </span>
            </>
          ) : (
            <>
              <UploadCloud
                size={22}
                className="text-stone-700 dark:text-amber-300"
              />
              <span className="text-xs font-extrabold text-stone-800 dark:text-stone-100">
                {value
                  ? "Clique ou arraste para trocar a imagem"
                  : "Clique ou arraste uma imagem aqui"}
              </span>
              <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                JPG, PNG, WebP ou GIF (máx. 5 MB)
              </span>
            </>
          )}
        </div>
      ) : (
        <div className="relative">
          <input
            id={inputId}
            type="url"
            value={value}
            onChange={(e) => {
              setPreviewFailed(false);
              onChange(e.target.value);
            }}
            placeholder={placeholder}
            className={`text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2 pr-9 rounded-lg border-2 font-semibold text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] focus:outline-none focus:bg-white dark:focus:bg-[#232329] ${
              error
                ? "border-rose-500"
                : "border-stone-900 dark:border-stone-200"
            }`}
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                setPreviewFailed(false);
                onChange("");
              }}
              aria-label="Limpar URL da imagem"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
            >
              <X size={15} />
            </button>
          )}
        </div>
      )}

      {showPreview && value && !previewFailed && (
        <div className="relative w-full h-32 rounded-xl overflow-hidden border-2 border-stone-900 dark:border-stone-200 bg-stone-100 dark:bg-[#1B1B1F]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Pré-visualização da imagem"
            onError={() => setPreviewFailed(true)}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={() => {
              setPreviewFailed(false);
              onChange("");
            }}
            aria-label="Remover imagem"
            title="Remover imagem"
            className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full border-2 border-stone-900 bg-rose-200 hover:bg-rose-300 px-2.5 py-1 text-[11px] font-extrabold text-stone-900 shadow-[2px_2px_0px_#1c1917]"
          >
            <Trash2 size={12} />
            <span>Remover</span>
          </button>
        </div>
      )}

      {!showPreview && value && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-stone-900/20 dark:border-stone-600 bg-emerald-50/70 dark:bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-bold text-stone-700 dark:text-emerald-200">
          <span className="truncate">Imagem selecionada</span>
          <button
            type="button"
            onClick={() => {
              setPreviewFailed(false);
              onChange("");
            }}
            className="inline-flex items-center gap-1 shrink-0 text-rose-700 dark:text-rose-300 hover:underline"
          >
            <Trash2 size={12} />
            <span>Remover</span>
          </button>
        </div>
      )}

      {error && (
        <p className="text-rose-600 dark:text-rose-400 text-xs font-semibold">
          {error}
        </p>
      )}
    </div>
  );
}
