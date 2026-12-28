"use client";
import z from "zod";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { hashSync } from "bcrypt-ts";
import { toast, ToastContainer } from "react-toastify";
import registerUser from "../_actions/register";
import { FormDataRegister, registerSchema } from "../_schemas/auth";

export default function RegisterForm() {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormDataRegister>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      user: "",
      email: "",
      password: "",
      confirmPassword: "",
      image: "",
    },
  });

  const Submit = async (data: FormDataRegister) => {
    const isDark = document.documentElement.classList.contains("dark");
    try {
      setLoading(true);

      const validatedData = await registerSchema.parseAsync(data);
      const { confirmPassword: _confirmPassword, ...payload } = validatedData;
      void _confirmPassword;
      payload.password = hashSync(payload.password, 10);

      const response = await registerUser(payload);

      if (response?.error) {
        toast.error(response.error, {
          position: "bottom-left",
          theme: isDark ? "dark" : "light",
        });
        return; // Interrompe o fluxo caso haja erro
      }

      toast.success("Cadastro efetuado com sucesso!", {
        theme: isDark ? "dark" : "light",
      });
      reset();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      const errorMessage =
        error instanceof z.ZodError
          ? error.errors.map((err) => err.message).join(", ")
          : error.message || "Ocorreu um erro inesperado";

      toast.error(errorMessage, {
        position: "bottom-left",
        theme: isDark ? "dark" : "light",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form
        className="mt-6 w-full flex flex-col gap-3.5"
        onSubmit={handleSubmit(Submit)}
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="usuario"
            className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300"
          >
            Usuário *
          </label>
          <input
            autoFocus
            className={`text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2.5 rounded-lg border-2 font-semibold text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] transition-all duration-150 ease-in-out focus:outline-none focus:bg-white dark:focus:bg-[#232329] focus:shadow-[4px_4px_0px_#1c1917] dark:focus:shadow-[4px_4px_0px_#000] focus:-translate-x-[1px] focus:-translate-y-[1px] ${
              errors.user
                ? "border-rose-500"
                : "border-stone-900 dark:border-stone-200"
            }`}
            id="usuario"
            {...register("user")}
            placeholder="Como quer ser chamado?"
            type="text"
            required
          />
          {errors.user && (
            <p className="text-rose-600 dark:text-rose-400 text-xs font-semibold">
              {errors.user.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="email"
            className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300"
          >
            Email *
          </label>
          <input
            className={`text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2.5 rounded-lg border-2 font-semibold text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] transition-all duration-150 ease-in-out focus:outline-none focus:bg-white dark:focus:bg-[#232329] focus:shadow-[4px_4px_0px_#1c1917] dark:focus:shadow-[4px_4px_0px_#000] focus:-translate-x-[1px] focus:-translate-y-[1px] ${
              errors.email
                ? "border-rose-500"
                : "border-stone-900 dark:border-stone-200"
            }`}
            id="email"
            {...register("email")}
            placeholder="voce@exemplo.com"
            type="email"
            required
          />
          {errors.email && (
            <p className="text-rose-600 dark:text-rose-400 text-xs font-semibold">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="password"
            className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300"
          >
            Senha *
          </label>
          <input
            className={`text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2.5 rounded-lg border-2 font-semibold text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] transition-all duration-150 ease-in-out focus:outline-none focus:bg-white dark:focus:bg-[#232329] focus:shadow-[4px_4px_0px_#1c1917] dark:focus:shadow-[4px_4px_0px_#000] focus:-translate-x-[1px] focus:-translate-y-[1px] ${
              errors.password
                ? "border-rose-500"
                : "border-stone-900 dark:border-stone-200"
            }`}
            id="password"
            placeholder="Mínimo 6 caracteres"
            type="password"
            {...register("password")}
            required
          />
          {errors.password && (
            <p className="text-rose-600 dark:text-rose-400 text-xs font-semibold">
              {errors.password.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="confirmPassword"
            className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300"
          >
            Confirmar senha *
          </label>
          <input
            className={`text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2.5 rounded-lg border-2 font-semibold text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] transition-all duration-150 ease-in-out focus:outline-none focus:bg-white dark:focus:bg-[#232329] focus:shadow-[4px_4px_0px_#1c1917] dark:focus:shadow-[4px_4px_0px_#000] focus:-translate-x-[1px] focus:-translate-y-[1px] ${
              errors.confirmPassword
                ? "border-rose-500"
                : "border-stone-900 dark:border-stone-200"
            }`}
            id="confirmPassword"
            placeholder="Repita sua senha"
            type="password"
            {...register("confirmPassword")}
            required
          />
          {errors.confirmPassword && (
            <p className="text-rose-600 dark:text-rose-400 text-xs font-semibold">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="imagem"
            className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300"
          >
            Foto de perfil{" "}
            <span className="font-normal normal-case text-stone-400">
              (opcional)
            </span>
          </label>
          <input
            className={`text-sm w-full bg-[#FFFDF9] dark:bg-[#1B1B1F] px-3 py-2.5 rounded-lg border-2 font-semibold text-stone-800 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] transition-all duration-150 ease-in-out focus:outline-none focus:bg-white dark:focus:bg-[#232329] focus:shadow-[4px_4px_0px_#1c1917] dark:focus:shadow-[4px_4px_0px_#000] focus:-translate-x-[1px] focus:-translate-y-[1px] ${
              errors.image
                ? "border-rose-500"
                : "border-stone-900 dark:border-stone-200"
            }`}
            id="imagem"
            {...register("image")}
            placeholder="https://..."
            type="text"
          />
          {errors.image && (
            <p className="text-rose-600 dark:text-rose-400 text-xs font-semibold">
              {errors.image.message}
            </p>
          )}
        </div>

        <button
          disabled={loading}
          type="submit"
          className="mt-2 w-full text-sm text-center bg-sky-200 hover:bg-sky-300 dark:bg-sky-400 dark:hover:bg-sky-300 py-2.5 rounded-lg border-2 border-stone-900 dark:border-stone-100 font-extrabold text-stone-900 shadow-[3px_3px_0px_#1c1917] dark:shadow-[3px_3px_0px_#000] transition-all duration-150 ease-in-out hover:shadow-[4px_4px_0px_#1c1917] dark:hover:shadow-[4px_4px_0px_#000] hover:-translate-x-[1px] hover:-translate-y-[1px] active:shadow-[1px_1px_0px_#1c1917] active:translate-x-[2px] active:translate-y-[2px] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? "Criando caderno..." : "Cadastrar"}
        </button>
      </form>
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  );
}
