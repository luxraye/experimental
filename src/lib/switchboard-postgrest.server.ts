import { getRequest } from "@tanstack/react-start/server";

function requestCredentials() {
  const url = process.env["SUPABASE_URL"]?.replace(/\/+$/, "");
  const apiKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const authorization = getRequest()?.headers.get("authorization");
  if (!url || !apiKey) {
    throw new Error(
      "Switchboard storage is not configured. Connect the Supabase project before importing data.",
    );
  }
  if (!authorization?.startsWith("Bearer ")) {
    throw new Error("Sign in before using the switchboard.");
  }
  return { url, apiKey, authorization };
}

export async function postgrest(path: string, init?: RequestInit): Promise<unknown> {
  const { url, apiKey, authorization } = requestCredentials();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: apiKey,
      Authorization: authorization,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const body = await response.text();
  if (!response.ok) {
    const detail = body.slice(0, 500);
    throw new Error(
      `Switchboard storage returned ${response.status}: ${detail || response.statusText}`,
    );
  }
  if (!body) return null;
  try {
    return JSON.parse(body);
  } catch {
    throw new Error("Switchboard storage returned an unreadable response.");
  }
}
