import z from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: "O email deve ser informado." })
    .email("Este email é inválido."),
  password: z
    .string()
    .min(6, { message: "A senha deve ter pelo menos 6 caracteres" }),
});

export type FormDataLogin = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    user: z.string().min(1, { message: "O usuario deve ser informado." }),
    email: z
      .string()
      .min(1, { message: "O email deve ser informado." })
      .email("Este email é inválido."),
    password: z
      .string()
      .min(6, { message: "A senha deve ter pelo menos 6 caracteres" }),
    confirmPassword: z
      .string()
      .min(1, { message: "A confirmação de senha deve ser informada." }),
    image: z
      .string()
      .optional()
      .refine(
        (url) =>
          url === undefined || url === "" || /(http|https):\/\//.test(url),
        {
          message:
            "A URL precisa começar com http ou https, ou pode ser deixada em branco.",
        }
      ),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export type FormDataRegister = z.infer<typeof registerSchema>;
