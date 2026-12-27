import React from "react";

interface SketchLogoProps {
  className?: string;
}

export default function SketchLogo({ className = "" }: SketchLogoProps) {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Ícone de caderno desenhado à mão */}
      <svg
        width="46"
        height="46"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        {/* Sombra deslocada estilo sketch */}
        <rect
          x="11"
          y="8"
          width="30"
          height="36"
          rx="4"
          className="fill-amber-200 dark:fill-amber-400/30"
        />
        {/* Capa do caderno */}
        <path
          d="M11 7.5C11 6.1 12.1 5 13.5 5H36.5C37.9 5 39 6.1 39 7.5V39.5C39 40.9 37.9 42 36.5 42H13.5C12.1 42 11 40.9 11 39.5V7.5Z"
          className="fill-[#FFFDF9] dark:fill-[#27272C] stroke-stone-900 dark:stroke-stone-100"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Espiral */}
        <path
          d="M7.5 13H13.5M7.5 20H13.5M7.5 27H13.5M7.5 34H13.5"
          className="stroke-stone-900 dark:stroke-stone-100"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Linhas internas rabiscadas */}
        <path
          d="M18 15H32M18 22H29M18 29H25"
          className="stroke-stone-500 dark:stroke-stone-400"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Lápis pequeno inclinado */}
        <path
          d="M29.5 34.5L39.5 24.5L42.5 27.5L32.5 37.5L28 39L29.5 34.5Z"
          className="fill-sky-300 dark:fill-sky-400 stroke-stone-900 dark:stroke-stone-100"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>

      {/* Wordmark com destaque de marca-texto */}
      <div className="relative flex flex-col">
        <span className="relative z-10 font-edu text-4xl font-bold tracking-tight text-stone-900 dark:text-stone-100 leading-none">
          Notebookly
        </span>
        <svg
          viewBox="0 0 180 12"
          fill="none"
          className="w-full h-3 -mt-1.5"
          aria-hidden="true"
        >
          <path
            d="M3 8.5C45 3.5 125 2.5 177 7.5"
            className="stroke-amber-300 dark:stroke-amber-400/70"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
