import { auth } from "@/lib/firebase";

export type CloudinaryFolder =
  | "destinations"
  | "temples"
  | "local-places"
  | "guides"
  | "gallery"
  | "videos"
  | "thumbnails";

export interface CloudinaryUploadResult {
  url: string;
  publicId: string | null;
  resourceType: "image" | "video" | string;
  width: number | null;
  height: number | null;
  duration: number | null;
}

export async function uploadMediaToCloudinary(
  file: File,
  folder: CloudinaryFolder = "temples"
): Promise<CloudinaryUploadResult> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error("You must be signed in as an admin to upload media.");
  }

  const idToken = await currentUser.getIdToken();
  const body = new FormData();
  body.append("file", file);
  body.append("folder", folder);

  const resp = await fetch("/api/upload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
    body,
  });

  const data = (await resp.json().catch(() => ({}))) as Partial<CloudinaryUploadResult> & {
    error?: string;
  };

  if (!resp.ok || !data.url) {
    throw new Error(data.error || "Failed to upload media to Cloudinary.");
  }

  return {
    url: data.url,
    publicId: data.publicId ?? null,
    resourceType:
      data.resourceType ?? (file.type.startsWith("video/") ? "video" : "image"),
    width: data.width ?? null,
    height: data.height ?? null,
    duration: data.duration ?? null,
  };
}
