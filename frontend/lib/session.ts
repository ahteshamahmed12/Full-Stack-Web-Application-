import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";

export type User = { id: string; name: string };

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session ? { id: session.user.id, name: session.user.name } : null;
});

export async function requireUser(): Promise<User> {
  return (await getCurrentUser()) ?? redirect("/sign-in");
}

/** A signed JWT for the API. It stays on the server and never reaches the browser. */
export const getApiToken = cache(async (): Promise<string> => {
  await requireUser();
  const { token } = await auth.api.getToken({ headers: await headers() });
  return token;
});
