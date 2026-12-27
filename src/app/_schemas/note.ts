import { NoteEmotion } from "@prisma/client";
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

export const newNoteSchema = z.object({
  title: z.string().min(1, { message: "O título deve ser informado." }),
  image: optionalUrlSchema,
  NoteEmotion: z.string().min(1, { message: "Selecione uma emoção." }),
});

export type FormDataNewNote = z.infer<typeof newNoteSchema>;

export const editNoteSchema = z.object({
  title: z.string().min(1, { message: "O título deve ser informado." }),
  image: optionalUrlSchema,
  NoteEmotion: z.nativeEnum(NoteEmotion, {
    errorMap: () => ({ message: "Selecione uma emoção válida." }),
  }),
});

export type FormDataEditNote = z.infer<typeof editNoteSchema>;
