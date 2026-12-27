import z from "zod";

const optionalUrlSchema = z
  .string()
  .optional()
  .refine(
    (url) => url === undefined || url === "" || /(http|https):\/\//.test(url),
    {
      message:
        "A URL precisa começar com http ou https, ou pode ser deixada em branco.",
    }
  );

export const newNotebookSchema = z.object({
  title: z.string().min(1, { message: "O titulo deve ser informado." }),
  image: optionalUrlSchema,
});

export type FormDataNewNotebook = z.infer<typeof newNotebookSchema>;

export const editNotebookSchema = z.object({
  title: z.string().min(1, { message: "O titulo deve ser informado." }),
  image: optionalUrlSchema,
});

export type FormDataEdit = z.infer<typeof editNotebookSchema>;
