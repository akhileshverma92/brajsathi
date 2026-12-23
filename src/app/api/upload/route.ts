import crypto from "crypto";
import { NextResponse } from "next/server";

const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB

const ALLOWED_FOLDERS = new Set([
  "braj-saarthi",
  "destinations",
  "temples",
  "local-places",
  "guides",
  "gallery",
  "videos",
  "thumbnails",
]);

export async function POST(request: Request) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    const missing = [
      !cloudName ? "CLOUDINARY_CLOUD_NAME" : null,
      !apiKey ? "CLOUDINARY_API_KEY" : null,
      !apiSecret ? "CLOUDINARY_API_SECRET" : null,
    ].filter(Boolean);

    return NextResponse.json(
      {
        error: `Cloudinary is not configured. Missing ${missing.join(", ")} in .env.local.`,
      },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form data." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const isImage = file.type.startsWith("image/");
  const isVideo = file.type.startsWith("video/");
  if (!isImage && !isVideo) {
    return NextResponse.json(
      { error: "Only image and video files are supported." },
      { status: 400 }
    );
  }

  const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (file.size > maxBytes) {
    return NextResponse.json(
      {
        error: isVideo
          ? "Video must be 100 MB or smaller."
          : "Image must be 15 MB or smaller.",
      },
      { status: 400 }
    );
  }

  const rawFolder = String(formData.get("folder") || "braj-saarthi")
    .trim()
    .toLowerCase();
  const folder = ALLOWED_FOLDERS.has(rawFolder)
    ? `braj-saarthi/${rawFolder === "braj-saarthi" ? "uploads" : rawFolder}`
    : "braj-saarthi/uploads";

  const timestamp = Math.floor(Date.now() / 1000);
  // Cloudinary signature requires alphabetical sorting of signed parameters
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(paramsToSign)
    .digest("hex");

  const uploadPayload = new FormData();
  uploadPayload.append("file", file);
  uploadPayload.append("api_key", apiKey);
  uploadPayload.append("timestamp", String(timestamp));
  uploadPayload.append("folder", folder);
  uploadPayload.append("signature", signature);

  const resourceEndpoint = isVideo ? "video" : "image";

  try {
    const resp = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceEndpoint}/upload`,
      {
        method: "POST",
        body: uploadPayload,
      }
    );

    const data = (await resp.json().catch(() => ({}))) as {
      secure_url?: string;
      public_id?: string;
      resource_type?: string;
      width?: number;
      height?: number;
      duration?: number;
      error?: { message?: string };
    };

    if (!resp.ok || !data.secure_url) {
      return NextResponse.json(
        {
          error:
            data.error?.message ||
            `Cloudinary upload failed (${resp.status}).`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      url: data.secure_url,
      publicId: data.public_id ?? null,
      resourceType: data.resource_type ?? resourceEndpoint,
      width: data.width ?? null,
      height: data.height ?? null,
      duration: data.duration ?? null,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Cloudinary upload error: ${err.message}`
            : "Failed to upload media to Cloudinary.",
      },
      { status: 502 }
    );
  }
}
