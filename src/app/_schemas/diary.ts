import { NoteEmotion } from "@prisma/client";
import z from "zod";
import { isValidDateKey } from "../_lib/dateKey";

const optionalUrlSchema = z
  .string()
  .optional()
  .refine(
    (url) => url === undefined || url === "" || /^(http|https):\/\//.test(url),
    {
      message:
        "A URL precisa começar com http ou https, ou pode ser deixada em branco.",
    }
  );

export const newDiaryEntrySchema = z.object({
  title: z.string().min(1, { message: "O título deve ser informado." }),
  image: optionalUrlSchema,
  NoteEmotion: z.string().min(1, { message: "Selecione uma emoção." }),
  entryDate: z
    .string()
    .refine(isValidDateKey, { message: "Data do diário inválida." }),
});

export type FormDataNewDiaryEntry = z.infer<typeof newDiaryEntrySchema>;

export const editDiaryEntrySchema = z.object({
  title: z.string().min(1, { message: "O título deve ser informado." }),
  image: optionalUrlSchema,
  NoteEmotion: z.nativeEnum(NoteEmotion, {
    errorMap: () => ({ message: "Selecione uma emoção válida." }),
  }),
});

export type FormDataEditDiaryEntry = z.infer<typeof editDiaryEntrySchema>;
