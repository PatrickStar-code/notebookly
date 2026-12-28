import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  detectImageType,
  MAX_IMAGE_UPLOAD_BYTES,
  SupabaseStorageConfigError,
  UploadFolder,
  uploadImageToSupabaseStorage,
} from "@/lib/supabaseStorage";

export const runtime = "nodejs";

const ALLOWED_FOLDERS: UploadFolder[] = ["notebooks", "notes", "diary"];

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Você precisa estar autenticado para enviar imagens." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const rawFolder = formData.get("folder");

    const folder: UploadFolder =
      typeof rawFolder === "string" &&
      ALLOWED_FOLDERS.includes(rawFolder as UploadFolder)
        ? (rawFolder as UploadFolder)
        : "notebooks";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Nenhum arquivo de imagem foi enviado." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "O arquivo enviado está vazio." },
        { status: 400 }
      );
    }

    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "A imagem deve ter no máximo 5 MB." },
        { status: 400 }
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const detected = detectImageType(bytes);

    if (!detected) {
      return NextResponse.json(
        { error: "Formato inválido. Envie apenas JPG, PNG, WebP ou GIF." },
        { status: 400 }
      );
    }

    const result = await uploadImageToSupabaseStorage({
      bytes,
      mimeType: detected.mimeType,
      ext: detected.ext,
      folder,
      userId: session.user.id,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof SupabaseStorageConfigError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("[api/upload]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Erro inesperado ao enviar imagem.",
      },
      { status: 502 }
    );
  }
}
