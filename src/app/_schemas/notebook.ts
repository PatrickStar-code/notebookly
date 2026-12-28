import z from "zod";

const optionalUrlSchema = z
  .string()
  .optional()
  .refine(
    (url) => url === undefined || url === "" || /^https?:\/\//i.test(url),
    {
      message:
        "A URL precisa começar com http ou https, ou pode ser deixada em branco.",
    }
  );

const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, { message: "Escolha uma cor válida." });

const coverStyleSchema = z.enum([
  "classic",
  "lined",
  "grid",
  "bold",
  "minimal",
]);

const iconKeySchema = z.enum([
  "book",
  "calculator",
  "code",
  "flask",
  "palette",
  "music",
  "briefcase",
  "graduation",
  "globe",
  "lightbulb",
  "star",
  "file",
]);

const notebookFieldsSchema = {
  title: z.string().min(1, { message: "O título deve ser informado." }),
  description: z
    .string()
    .max(160, { message: "A descrição deve ter no máximo 160 caracteres." })
    .optional()
    .default(""),
  image: optionalUrlSchema,
  coverColor: hexColorSchema.default("#f59e0b"),
  accentColor: hexColorSchema.default("#0284c7"),
  coverStyle: coverStyleSchema.default("classic"),
  icon: iconKeySchema.default("book"),
  category: z
    .string()
    .max(40, { message: "A categoria deve ter no máximo 40 caracteres." })
    .optional()
    .default(""),
};

export const newNotebookSchema = z.object(notebookFieldsSchema);
export type FormDataNewNotebook = z.infer<typeof newNotebookSchema>;

export const editNotebookSchema = z.object(notebookFieldsSchema);
export type FormDataEdit = z.infer<typeof editNotebookSchema>;
