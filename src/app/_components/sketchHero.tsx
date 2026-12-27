import React from "react";

export default function SketchHero() {
  return (
    <div className="hidden lg:flex flex-col justify-center max-w-lg w-full select-none">
      {/* Tag estilo post-it */}
      <div className="inline-flex items-center gap-2 self-start mb-4 px-3 py-1 rounded-full bg-amber-200/90 dark:bg-amber-400/20 border-2 border-stone-900 dark:border-stone-200 shadow-[2px_2px_0px_#1c1917] dark:shadow-[2px_2px_0px_#000] -rotate-1">
        <span className="text-xs font-extrabold tracking-wide uppercase text-stone-900 dark:text-amber-200">
          Seu caderno digital desenhado
        </span>
      </div>

      {/* Headline manuscrita */}
      <h1 className="font-edu text-5xl font-bold leading-[1.12] text-stone-900 dark:text-stone-100">
        Suas ideias, do jeitinho que nascem{" "}
        <span className="relative inline-block">
          <span className="relative z-10">no papel.</span>
          <span
            aria-hidden="true"
            className="absolute left-0 bottom-1 w-full h-3.5 bg-amber-300/80 dark:bg-amber-400/35 -rotate-1 rounded-sm"
          />
        </span>
      </h1>

      <p className="mt-4 text-base text-stone-600 dark:text-stone-300 leading-relaxed max-w-md">
        Organize cadernos, escreva notas livres e registre como você se sentia
        em cada momento — simples, leve e com cara de papel.
      </p>

      {/* Ilustração principal de caderno aberto desenhado à mão */}
      <div className="relative mt-8 w-full max-w-[460px]">
        <svg
          viewBox="0 0 460 300"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto drop-shadow-[6px_6px_0px_rgba(28,25,23,0.9)] dark:drop-shadow-[6px_6px_0px_rgba(0,0,0,0.85)]"
          role="img"
          aria-label="Ilustração de um caderno aberto desenhado à mão com notas, rabiscos e um lápis"
        >
          {/* Estrelinhas e rabiscos decorativos ao redor */}
          <path
            d="M32 42L35 50L43 53L35 56L32 64L29 56L21 53L29 50L32 42Z"
            className="fill-amber-300 dark:fill-amber-400 stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M425 28L427 33L432 35L427 37L425 42L423 37L418 35L423 33L425 28Z"
            className="fill-sky-300 dark:fill-sky-400 stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle
            cx="438"
            cy="88"
            r="4.5"
            className="fill-rose-300 dark:fill-rose-400 stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="1.6"
          />

          {/* Capa traseira do caderno aberto */}
          <rect
            x="38"
            y="48"
            width="370"
            height="218"
            rx="14"
            className="fill-sky-200 dark:fill-sky-900/60 stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="2.8"
          />

          {/* Página esquerda */}
          <path
            d="M52 58H218C221 58 223 60 223 63V250C223 253 221 255 218 255H52C49 255 47 253 47 250V63C47 60 49 58 52 58Z"
            className="fill-[#FFFDF9] dark:fill-[#26262B] stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="2.5"
          />

          {/* Página direita */}
          <path
            d="M228 58H394C397 58 399 60 399 63V250C399 253 397 255 394 255H228C225 255 223 253 223 250V63C223 60 225 58 228 58Z"
            className="fill-[#FFFDF9] dark:fill-[#26262B] stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="2.5"
          />

          {/* Argolas da espiral central */}
          {[78, 108, 138, 168, 198, 228].map((y) => (
            <g key={y}>
              <path
                d={`M214 ${y}C217 ${y - 6} 229 ${y - 6} 232 ${y}`}
                className="stroke-stone-900 dark:stroke-stone-100"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <circle
                cx="214"
                cy={y}
                r="2.4"
                className="fill-stone-400 dark:fill-stone-500"
              />
              <circle
                cx="232"
                cy={y}
                r="2.4"
                className="fill-stone-400 dark:fill-stone-500"
              />
            </g>
          ))}

          {/* Conteúdo da página esquerda: título + pautas + checklist */}
          <rect
            x="66"
            y="78"
            width="92"
            height="12"
            rx="4"
            className="fill-amber-200 dark:fill-amber-400/35"
          />
          <path
            d="M68 85H150"
            className="stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          {/* Linhas de texto rabiscadas */}
          <path
            d="M68 110H194M68 128H182M68 146H190"
            className="stroke-stone-400 dark:stroke-stone-500"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Checklist desenhada */}
          <rect
            x="68"
            y="168"
            width="15"
            height="15"
            rx="3"
            className="fill-emerald-200 dark:fill-emerald-500/30 stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="2"
          />
          <path
            d="M71.5 175.5L74.5 178.5L80 172"
            className="stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M92 176H172"
            className="stroke-stone-700 dark:stroke-stone-300"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          <rect
            x="68"
            y="196"
            width="15"
            height="15"
            rx="3"
            className="fill-emerald-200 dark:fill-emerald-500/30 stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="2"
          />
          <path
            d="M71.5 203.5L74.5 206.5L80 200"
            className="stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M92 204H158"
            className="stroke-stone-700 dark:stroke-stone-300"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          <rect
            x="68"
            y="224"
            width="15"
            height="15"
            rx="3"
            className="fill-transparent stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="2"
          />
          <path
            d="M92 232H145"
            className="stroke-stone-400 dark:stroke-stone-500"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Conteúdo da página direita: post-it colado + rabisco de emoção */}
          <g transform="rotate(2.5 315 125)">
            {/* Fita adesiva */}
            <rect
              x="294"
              y="72"
              width="42"
              height="12"
              rx="2"
              className="fill-rose-200/90 dark:fill-rose-400/40 stroke-stone-900 dark:stroke-stone-200"
              strokeWidth="1.5"
            />
            {/* Post-it amarelo */}
            <rect
              x="256"
              y="80"
              width="118"
              height="92"
              rx="6"
              className="fill-amber-200 dark:fill-amber-300/25 stroke-stone-900 dark:stroke-stone-100"
              strokeWidth="2.2"
            />
            {/* Rostinho feliz desenhado (representando emoções das notas) */}
            <circle
              cx="284"
              cy="112"
              r="14"
              className="fill-[#FFFDF9] dark:fill-[#26262B] stroke-stone-900 dark:stroke-stone-100"
              strokeWidth="2"
            />
            <circle
              cx="279.5"
              cy="109.5"
              r="1.8"
              className="fill-stone-900 dark:fill-stone-100"
            />
            <circle
              cx="288.5"
              cy="109.5"
              r="1.8"
              className="fill-stone-900 dark:fill-stone-100"
            />
            <path
              d="M279 115.5C281 118.5 287 118.5 289 115.5"
              className="stroke-stone-900 dark:stroke-stone-100"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M308 106H358M308 118H348M272 142H356M272 155H336"
              className="stroke-stone-800 dark:stroke-stone-200"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>

          {/* Mini rabisco de aviãozinho de papel + trilha pontilhada */}
          <path
            d="M255 228C275 215 296 238 320 218"
            className="stroke-stone-500 dark:stroke-stone-400"
            strokeWidth="2"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
          <path
            d="M326 208L364 196L348 228L339 216L326 208Z"
            className="fill-sky-200 dark:fill-sky-400/50 stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M364 196L339 216"
            className="stroke-stone-900 dark:stroke-stone-100"
            strokeWidth="2"
          />

          {/* Lápis grande apoiado na lateral direita */}
          <g transform="rotate(-14 405 185)">
            <rect
              x="396"
              y="108"
              width="20"
              height="122"
              rx="3"
              className="fill-amber-300 dark:fill-amber-400 stroke-stone-900 dark:stroke-stone-100"
              strokeWidth="2.4"
            />
            {/* Borracha */}
            <rect
              x="396"
              y="92"
              width="20"
              height="18"
              rx="4"
              className="fill-rose-300 dark:fill-rose-400 stroke-stone-900 dark:stroke-stone-100"
              strokeWidth="2.4"
            />
            {/* Virola metálica */}
            <rect
              x="396"
              y="107"
              width="20"
              height="9"
              className="fill-stone-300 dark:fill-stone-400 stroke-stone-900 dark:stroke-stone-100"
              strokeWidth="2"
            />
            {/* Ponta de madeira + grafite */}
            <path
              d="M396 230L406 254L416 230H396Z"
              className="fill-orange-100 dark:fill-amber-200 stroke-stone-900 dark:stroke-stone-100"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M402.5 245L406 254L409.5 245H402.5Z"
              className="fill-stone-900"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
