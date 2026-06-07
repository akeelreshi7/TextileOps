import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function sanitizeErrorMessage(message: string | undefined | null, fallback = "An unexpected error occurred. Please try again."): string {
  if (!message) return fallback;
  if (message.includes("An error occurred in the Server Components render") || message.includes("digest property is included")) {
    return fallback;
  }
  return message;
}
