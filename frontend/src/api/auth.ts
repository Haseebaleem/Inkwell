import { client } from "./client";
import type { AuthData, AuthUser } from "@/stores/authStore";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export async function registerRequest(payload: RegisterPayload): Promise<AuthData> {
  const res = await client.post<AuthData>("/api/auth/register", payload);
  return res.data;
}

export async function loginRequest(payload: LoginPayload): Promise<AuthData> {
  const res = await client.post<AuthData>("/api/auth/login", payload);
  return res.data;
}

export async function logoutRequest(refreshToken: string): Promise<void> {
  await client.post("/api/auth/logout", { refreshToken });
}

export async function meRequest(): Promise<{ user: AuthUser }> {
  const res = await client.get<{ user: AuthUser }>("/api/auth/me");
  return res.data;
}
