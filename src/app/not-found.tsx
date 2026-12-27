"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import SketchLogo from "./_components/sketchLogo";

export default function Custom404() {
  return (
    <main className="min-h-screen w-full bg-sketch-grid flex items-center justify-center px-6 py-10 overflow-x-hidden">
      <motion.section
        className="relative w-full max-w-[440px] bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl px-8 pt-10 pb-8 shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000] overflow-visible"
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        {/* Fita adesiva decorativa no topo do card */}
        <div
          aria-hidden="true"
          className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-28 h-6 bg-amber-200/90 dark:bg-amber-400/35 border-2 border-stone-900 dark:border-stone-200 -rotate-2 rounded-sm z-20"
        />

        {/* Linha de margem de caderno */}
        <motion.div
          aria-hidden="true"
          className="absolute top-0 left-9 w-[1.5px] h-full bg-rose-300/80 dark:bg-rose-400/30 rounded-full"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        />

        {/* Rabiscos decorativos nos cantos */}
        <motion.span
          aria-hidden="true"
          className="absolute top-5 right-6 font-edu text-2xl font-bold text-stone-400 dark:text-stone-500 select-none rotate-12"
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 0.8, x: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          ?
        </motion.span>
        <motion.span
          aria-hidden="true"
          className="absolute bottom-4 right-6 font-edu text-sm italic text-stone-400 dark:text-stone-500 select-none"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 0.85, y: 0 }}
          transition={{ delay: 0.55, duration: 0.4 }}
        >
          &quot;Perdido?&quot;
        </motion.span>

        {/* Conteúdo */}
        <div className="relative z-10 flex flex-col items-center text-center">
          <SketchLogo className="scale-90" />

          {/* Ilustração desenhada de página rasgada / perdida */}
          <motion.div
            className="mt-5"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.15 }}
          >
            <svg
              width="124"
              height="108"
              viewBox="0 0 124 108"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {/* Folha amassada / rasgada */}
              <path
                d="M28 14H86L98 26V86L88 80L78 88L68 81L58 89L48 82L38 89L28 82V14Z"
                className="fill-amber-100/80 dark:fill-amber-400/15 stroke-stone-900 dark:stroke-stone-100"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Dobra da folha */}
              <path
                d="M86 14V26H98"
                className="stroke-stone-900 dark:stroke-stone-100"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Rostinho confuso desenhado */}
              <circle
                cx="51"
                cy="45"
                r="2.6"
                className="fill-stone-900 dark:fill-stone-100"
              />
              <circle
                cx="73"
                cy="45"
                r="2.6"
                className="fill-stone-900 dark:fill-stone-100"
              />
              <path
                d="M53 60C57 55 67 55 71 60"
                className="stroke-stone-900 dark:stroke-stone-100"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Estrelinha solta */}
              <path
                d="M16 32L18 37L23 39L18 41L16 46L14 41L9 39L14 37L16 32Z"
                className="fill-sky-300 dark:fill-sky-400 stroke-stone-900 dark:stroke-stone-100"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <circle
                cx="109"
                cy="62"
                r="3.5"
                className="fill-rose-300 dark:fill-rose-400 stroke-stone-900 dark:stroke-stone-100"
                strokeWidth="1.5"
              />
            </svg>
          </motion.div>

          {/* Número 404 com grifo de marca-texto */}
          <motion.h1
            className="relative font-edu text-7xl font-bold text-stone-900 dark:text-stone-100 leading-none mt-1"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <span className="relative z-10">404</span>
            <span
              aria-hidden="true"
              className="absolute left-0 bottom-1 w-full h-4 bg-amber-300/80 dark:bg-amber-400/35 -rotate-1 rounded-sm"
            />
          </motion.h1>

          <p className="mt-4 font-edu text-2xl font-bold text-stone-800 dark:text-stone-100">
            Página não encontrada
          </p>
          <p className="mt-1.5 text-sm text-stone-600 dark:text-stone-300 max-w-xs">
            Parece que esta folha foi arrancada do caderno ou o endereço não
            existe.
          </p>

          <div className="mt-7 w-full flex flex-col gap-3">
            <Link
              href="/Main"
              className="w-full text-sm text-center bg-sky-200 hover:bg-sky-300 dark:bg-sky-400 dark:hover:bg-sky-300 py-2.5 px-5 rounded-lg border-2 border-stone-900 dark:border-stone-100 font-extrabold text-stone-900 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] transition-all duration-150 ease-in-out hover:shadow-[4px_4px_0px_#1c1917] dark:hover:shadow-[4px_4px_0px_#000] hover:-translate-x-[1px] hover:-translate-y-[1px] active:shadow-[1px_1px_0px_#1c1917] active:translate-x-[2px] active:translate-y-[2px]"
            >
              Voltar para a página principal
            </Link>

            <Link
              href="/"
              className="text-xs font-bold text-stone-600 dark:text-stone-300 underline decoration-2 decoration-amber-400 underline-offset-4 hover:text-stone-900 dark:hover:text-amber-300 transition-colors"
            >
              Ir para o login
            </Link>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
