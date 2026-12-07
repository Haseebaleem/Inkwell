import { isAxiosError } from "axios";

export function apiErrorMessage(err: unknown, fallback: string): string {
  if (isAxiosError(err)) {
    const msg = (err.response?.data as { message?: string } | undefined)?.message;
    if (msg) return msg;
    if (!err.response) return "Can't reach the server. Check your connection.";
  }
  return fallback;
}
