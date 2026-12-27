"use server";

import { signIn } from "@/auth";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { FormDataLogin } from "../_schemas/auth";

export default async function login(formData: FormDataLogin) {
    const email = formData.email;
    const password = formData.password;

    try {
        await signIn("credentials", {
            email,
            password,
            redirect: false,
        });
    } catch (e) {
        if (e instanceof AuthError) {
            switch (e.type) {
                case "CredentialsSignin":
                    return { success: false, error: "Email ou senha inválidos." };
                case "CallbackRouteError": {
                    const cause = (e.cause as { err?: Error } | undefined)?.err;
                    console.error("[login] CallbackRouteError:", cause ?? e);
                    return {
                        success: false,
                        error:
                            process.env.NODE_ENV === "development" && cause?.message
                                ? `Erro ao autenticar: ${cause.message}`
                                : "Erro ao conectar com o servidor de autenticação.",
                    };
                }
                default:
                    console.error("[login] AuthError:", e.type, e);
                    return { success: false, error: `Erro de autenticação (${e.type}).` };
            }
        }

        console.error("[login] Erro inesperado:", e);
        return { success: false, error: "Erro desconhecido ao tentar fazer login." };
    }

    redirect("/Main");
}
