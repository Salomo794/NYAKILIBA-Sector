import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import sharp from "sharp";

const MAX_INPUT_BYTES = 10 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 300 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

export function getUploadFile(formData: FormData, name: string): File | null {
  const value = formData.get(name);
  if (value instanceof File && value.size > 0) return value;
  return null;
}

async function encodeWithinLimit(input: Buffer): Promise<Buffer> {
  const widths = [1600, 1200, 900, 640];
  const qualities = [82, 74, 66, 58, 50, 42];

  for (const width of widths) {
    for (const quality of qualities) {
      const output = await sharp(input)
        .rotate()
        .resize({ width, height: width, fit: "inside", withoutEnlargement: true })
        .webp({ quality })
        .toBuffer();
      if (output.byteLength <= MAX_OUTPUT_BYTES) return output;
    }
  }

  throw new Error("Image could not be compressed below 300 KB.");
}

export async function uploadImage(file: File, folder = "general"): Promise<UploadResult> {
  try {
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return { ok: false, error: "Only JPG, PNG, WebP and AVIF images are allowed." };
    }
    if (file.size > MAX_INPUT_BYTES) {
      return { ok: false, error: "The image is larger than 10 MB." };
    }

    const input = Buffer.from(await file.arrayBuffer());
    const metadata = await sharp(input).metadata();
    if (!metadata.format || !["jpeg", "png", "webp", "avif", "heif"].includes(metadata.format)) {
      return { ok: false, error: "The file is not a valid image." };
    }

    const output = await encodeWithinLimit(input);
    const safeFolder = /^[a-z0-9-]{1,40}$/.test(folder) ? folder : "general";
    const filename = `${Date.now()}-${randomUUID().slice(0, 8)}.webp`;

    const driver = process.env.STORAGE_DRIVER ?? "local";

    if (driver === "s3") {
      const bucket = process.env.S3_BUCKET;
      const publicUrl = process.env.S3_PUBLIC_URL;
      if (!bucket || !publicUrl || !process.env.S3_ACCESS_KEY_ID) {
        return { ok: false, error: "S3 storage is not configured." };
      }

      const client = new S3Client({
        region: process.env.S3_REGION ?? "auto",
        endpoint: process.env.S3_ENDPOINT || undefined,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID,
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
        },
      });

      const key = `uploads/${safeFolder}/${filename}`;
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: output,
          ContentType: "image/webp",
          CacheControl: "public, max-age=31536000, immutable",
        }),
      );

      return { ok: true, url: `${publicUrl.replace(/\/$/, "")}/${key}` };
    }

    if (driver !== "local") {
      return { ok: false, error: "Unknown storage driver." };
    }

    if (process.env.VERCEL) {
      return {
        ok: false,
        error:
          "Local uploads do not persist on Vercel. Configure STORAGE_DRIVER=s3 and the S3 settings.",
      };
    }

    const directory = path.join(process.cwd(), "public", "uploads", safeFolder);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), output);
    return { ok: true, url: `/uploads/${safeFolder}/${filename}` };
  } catch (error) {
    console.error("[upload] failed", error);
    return { ok: false, error: "The image could not be processed." };
  }
}
