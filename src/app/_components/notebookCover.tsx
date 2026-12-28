"use client";

import React, { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import {
  getNotebookIcon,
  isLightColor,
  NotebookCoverStyle,
} from "../_constants/notebookThemes";

export interface NotebookCoverProps {
  title: string;
  category?: string;
  image?: string;
  coverColor?: string;
  accentColor?: string;
  coverStyle?: string;
  icon?: string;
  notesCount?: number;
  size?: "card" | "preview" | "list";
  className?: string;
}

export default function NotebookCover({
  title,
  category = "",
  image = "",
  coverColor = "#f59e0b",
  accentColor = "#0284c7",
  coverStyle = "classic",
  icon = "book",
  notesCount,
  size = "card",
  className = "",
}: NotebookCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [image]);

  const Icon = getNotebookIcon(icon);
  const safeColor = /^#[0-9a-fA-F]{6}$/.test(coverColor)
    ? coverColor
    : "#f59e0b";
  const safeAccent = /^#[0-9a-fA-F]{6}$/.test(accentColor)
    ? accentColor
    : "#0284c7";
  const lightBg = isLightColor(safeColor);
  const style = (coverStyle as NotebookCoverStyle) || "classic";
  const showImage = Boolean(image) && !imgFailed;

  const textClass = lightBg ? "text-stone-900" : "text-[#FFFDF9]";
  const mutedTextClass = lightBg ? "text-stone-700" : "text-white/80";

  const heightClass =
    size === "list"
      ? "h-20 w-16 shrink-0"
      : size === "preview"
      ? "h-52 w-full"
      : "h-48 w-full";

  const patternStyle: React.CSSProperties =
    style === "lined"
      ? {
          backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent 21px, ${
            lightBg ? "rgba(28,25,23,0.12)" : "rgba(255,255,255,0.16)"
          } 22px)`,
        }
      : style === "grid"
      ? {
          backgroundImage: `radial-gradient(${
            lightBg ? "rgba(28,25,23,0.22)" : "rgba(255,255,255,0.28)"
          } 1.3px, transparent 1.3px)`,
          backgroundSize: "16px 16px",
        }
      : {};

  return (
    <div
      style={{ backgroundColor: safeColor, ...patternStyle }}
      className={`relative overflow-hidden rounded-xl border-2 border-stone-900 dark:border-stone-200 select-none ${heightClass} ${className}`}
    >
      {/* Imagem de capa opcional */}
      {showImage && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            alt={`Capa do caderno ${title || "sem título"}`}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-stone-950/75 via-stone-950/25 to-transparent"
          />
        </>
      )}

      {/* Lombada realista do caderno */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: safeAccent }}
        className={`absolute inset-y-0 left-0 ${
          size === "list" ? "w-2.5" : "w-4"
        } border-r-2 border-stone-900/70 opacity-95`}
      />

      {/* Faixa diagonal no estilo marcante */}
      {style === "bold" && !showImage && (
        <div
          aria-hidden="true"
          style={{ backgroundColor: safeAccent }}
          className="absolute -right-8 -top-6 h-24 w-44 rotate-12 border-2 border-stone-900/60 opacity-90"
        />
      )}

      {/* Elástico vertical no estilo clássico */}
      {style === "classic" && size !== "list" && (
        <div
          aria-hidden="true"
          style={{ backgroundColor: safeAccent }}
          className="absolute inset-y-0 right-5 w-2.5 border-x border-stone-900/70 shadow-sm opacity-95"
        />
      )}

      {/* Versão compacta para modo Lista */}
      {size === "list" ? (
        <div className="relative z-10 flex h-full w-full items-center justify-center pl-2.5">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-lg border-2 border-stone-900 bg-[#FFFDF9]/95 text-stone-900 shadow-[1.5px_1.5px_0px_#1c1917]`}
          >
            <Icon size={17} strokeWidth={2.4} />
          </div>
        </div>
      ) : (
        <div
          className={`relative z-10 flex h-full w-full flex-col justify-between p-4 pl-7 ${
            showImage ? "text-[#FFFDF9]" : textClass
          }`}
        >
          {/* Topo: Ícone + Categoria / Contador */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-stone-900 bg-[#FFFDF9] text-stone-900 shadow-[2px_2px_0px_#1c1917]">
              <Icon size={20} strokeWidth={2.4} />
            </div>

            <div className="flex flex-col items-end gap-1 min-w-0 pr-5">
              {category.trim() && (
                <span className="max-w-[130px] truncate rounded-full border-2 border-stone-900 bg-[#FFFDF9] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-stone-900 shadow-[1.5px_1.5px_0px_#1c1917]">
                  {category}
                </span>
              )}
              {typeof notesCount === "number" && (
                <span className="inline-flex items-center gap-1 rounded-full border border-stone-900 bg-stone-900/85 px-2 py-0.5 text-[10px] font-bold text-[#FFFDF9]">
                  <FileText size={10} />
                  {notesCount}
                </span>
              )}
            </div>
          </div>

          {/* Rodapé: Etiqueta do título */}
          {style === "classic" && !showImage ? (
            <div className="mr-5 rounded-lg border-2 border-stone-900 bg-[#FFFDF9] px-3 py-2 shadow-[2px_2px_0px_#1c1917]">
              <p className="font-edu text-xl font-bold leading-tight text-stone-900 truncate">
                {title || "Novo Caderno"}
              </p>
              {category.trim() && (
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500 truncate">
                  {category}
                </p>
              )}
            </div>
          ) : (
            <div className={style === "classic" ? "mr-5" : ""}>
              <p
                className={`font-edu text-2xl font-bold leading-tight truncate ${
                  showImage ? "text-white drop-shadow" : textClass
                }`}
              >
                {title || "Novo Caderno"}
              </p>
              {category.trim() && style === "minimal" && !showImage && (
                <p
                  className={`text-[11px] font-bold uppercase tracking-wider truncate ${mutedTextClass}`}
                >
                  {category}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
