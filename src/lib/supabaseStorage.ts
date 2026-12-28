import { randomUUID } from "crypto";

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export type UploadFolder = "notebooks" | "notes" | "diary";

export class SupabaseStorageConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SupabaseStorageConfigError";
  }
}

export function detectImageType(
  bytes: Uint8Array
): { mimeType: string; ext: string } | null {
  if (bytes.length < 12) return null;

  // PNG: 89 50 4E 47
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { mimeType: "image/png", ext: "png" };
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mimeType: "image/jpeg", ext: "jpg" };
  }

  // GIF: 47 49 46 38 ("GIF8")
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  ) {
    return { mimeType: "image/gif", ext: "gif" };
  }

  // WebP: "RIFF"...."WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mimeType: "image/webp", ext: "webp" };
  }

  return null;
}

function getStorageConfig() {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  const secretKey = (
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  )?.trim();
  const bucket =
    process.env.SUPABASE_STORAGE_BUCKET?.trim() || "notebookly-media";

  if (!rawUrl || !secretKey) {
    throw new SupabaseStorageConfigError(
      "Upload não configurado: defina SUPABASE_URL e SUPABASE_SECRET_KEY no ambiente."
    );
  }

  const supabaseUrl = rawUrl.replace(/\/+$/, "");
  return { supabaseUrl, secretKey, bucket };
}

async function ensurePublicBucket(
  supabaseUrl: string,
  secretKey: string,
  bucket: string
) {
  const res = await fetch(`${supabaseUrl}/storage/v1/bucket`, {
    method: "POST",
    headers: {
      apikey: secretKey,
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: bucket,
      name: bucket,
      public: true,
      file_size_limit: MAX_IMAGE_UPLOAD_BYTES,
      allowed_mime_types: [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    // 409/already exists pode acontecer em corrida — segue para retry do upload
    if (res.status !== 409 && !/already exists/i.test(text)) {
      throw new Error(`Não foi possível criar o bucket de imagens: ${text}`);
    }
  }
}

export async function uploadImageToSupabaseStorage({
  bytes,
  mimeType,
  ext,
  folder,
  userId,
}: {
  bytes: Uint8Array;
  mimeType: string;
  ext: string;
  folder: UploadFolder;
  userId: string;
}): Promise<{ url: string; path: string }> {
  const { supabaseUrl, secretKey, bucket } = getStorageConfig();
  const safeUserId = userId.replace(/[^a-zA-Z0-9_-]/g, "");
  const objectPath = `${folder}/${safeUserId}/${Date.now()}-${randomUUID().slice(
    0,
    8
  )}.${ext}`;

  const doUpload = () =>
    fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}`, {
      method: "POST",
      headers: {
        apikey: secretKey,
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": mimeType,
        "x-upsert": "false",
        "cache-control": "31536000",
      },
      body: Buffer.from(bytes),
    });

  let res = await doUpload();

  if (!res.ok) {
    const errText = await res.text();
    if (res.status === 404 || /bucket not found/i.test(errText)) {
      await ensurePublicBucket(supabaseUrl, secretKey, bucket);
      res = await doUpload();
      if (!res.ok) {
        const retryText = await res.text();
        throw new Error(`Falha ao enviar imagem para o storage: ${retryText}`);
      }
    } else {
      throw new Error(`Falha ao enviar imagem para o storage: ${errText}`);
    }
  }

  return {
    url: `${supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`,
    path: objectPath,
  };
}
