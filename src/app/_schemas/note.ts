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
  NoteEmotion: z.string().optional(),
});

export type FormDataNewNote = z.infer<typeof newNoteSchema>;

export const editNoteSchema = z.object({
  title: z.string().min(1, { message: "O título deve ser informado." }),
  image: optionalUrlSchema,
  NoteEmotion: z
    .union([z.literal("NONE"), z.literal(""), z.nativeEnum(NoteEmotion)])
    .optional(),
});

export type FormDataEditNote = z.infer<typeof editNoteSchema>;
