import React from "react";
import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import RegisterForm from "../_components/registerForm";
import SketchHero from "../_components/sketchHero";
import SketchLogo from "../_components/sketchLogo";

export default async function RegisterPage() {
  const session = await auth();
  if (session) {
    return redirect("/Main");
  }

  return (
    <main className="min-h-screen w-full bg-sketch-grid flex items-center justify-center px-6 py-10 overflow-x-hidden">
      <div className="w-full max-w-5xl flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16">
        {/* Coluna Esquerda: Identidade visual desenhada à mão */}
        <SketchHero />

        {/* Coluna Direita: Folha de caderno com o formulário de cadastro */}
        <section className="w-full max-w-[400px] flex flex-col items-center gap-5">
          <div className="relative w-full bg-[#FFFDF9] dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-2xl px-8 pt-10 pb-8 shadow-[6px_6px_0px_#1c1917] dark:shadow-[6px_6px_0px_#000]">
            {/* Fita adesiva decorativa no topo do card */}
            <div
              aria-hidden="true"
              className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-28 h-6 bg-amber-200/90 dark:bg-amber-400/35 border-2 border-stone-900 dark:border-stone-200 -rotate-2 rounded-sm"
            />

            {/* Logo desenhada */}
            <div className="flex flex-col items-center text-center">
              <SketchLogo />
              <p className="mt-3 text-sm text-stone-600 dark:text-stone-300">
                Crie sua conta e comece seu primeiro caderno.
              </p>
            </div>

            <RegisterForm />
          </div>

          {/* Card de acesso combinando com a estética de caderno */}
          <div className="w-full bg-amber-100/80 dark:bg-[#222227] border-2 border-stone-900 dark:border-stone-200 rounded-xl px-6 py-4 text-center shadow-[4px_4px_0px_#1c1917] dark:shadow-[4px_4px_0px_#000]">
            <span className="text-sm text-stone-700 dark:text-stone-300">
              Já tem uma conta?{" "}
            </span>
            <Link
              href="/"
              className="text-sm font-extrabold text-stone-900 dark:text-amber-300 underline decoration-2 decoration-amber-400 dark:decoration-amber-400 underline-offset-4 hover:text-sky-700 dark:hover:text-sky-300 transition-colors"
            >
              Entrar
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
