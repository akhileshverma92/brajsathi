import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getGoogleMapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function formatVerificationLabel(status: "sample" | "unverified" | "verified"): string {
  switch (status) {
    case "verified":
      return "Verified";
    case "unverified":
      return "Details not verified";
    case "sample":
    default:
      return "Sample listing";
  }
}
