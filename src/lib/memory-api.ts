import { createServerFn } from "@tanstack/react-start";
import {
  coerceSaved,
  encodeSelfContainedId,
  hasErrors,
  validateMemory,
  type SavedMemory,
} from "./memory";

/*
 * Persistence
 * -----------
 * Server functions talk to Supabase over its REST API using server-only
 * environment variables (never shipped to the browser):
 *
 *   SUPABASE_URL                e.g. https://xxxx.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY   (or SUPABASE_ANON_KEY if your RLS policies allow insert/select)
 *
 * If they are missing, or Supabase is unreachable, the app keeps working:
 * the memory is packed into the share link itself (see encodeSelfContainedId).
 * The SQL for the table lives in README.md.
 */

const ID_ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";
const ID_PATTERN = /^[a-z0-9]{6,24}$/;

const newId = () => {
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ID_ALPHABET[b % ID_ALPHABET.length]).join("");
};

function supabase() {
  const url = process.env["SUPABASE_URL"]?.replace(/\/$/, "");
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"] || process.env["SUPABASE_ANON_KEY"];
  if (!url || !key) return null;
  return {
    endpoint: `${url}/rest/v1/memories`,
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  };
}

export type SaveResult = { status: "saved"; id: string } | { status: "unconfigured" } | { status: "error" };
export type LoadResult =
  | { status: "found"; saved: SavedMemory }
  | { status: "missing" }
  | { status: "unconfigured" }
  | { status: "error" };

const parseSaved = (input: unknown): SavedMemory => {
  const saved = coerceSaved(input);
  if (!saved || hasErrors(validateMemory(saved.memory))) throw new Error("Invalid memory");
  return saved;
};

export const saveMemoryFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseSaved(input))
  .handler(async ({ data }): Promise<SaveResult> => {
    const db = supabase();
    if (!db) return { status: "unconfigured" };
    const id = newId();
    try {
      const res = await fetch(db.endpoint, {
        method: "POST",
        headers: { ...db.headers, Prefer: "return=minimal" },
        body: JSON.stringify({ id, data: { ...data.memory, template: data.template, photos: data.photos ?? null } }),
      });
      if (!res.ok) {
        console.error("Supabase insert failed", res.status);
        return { status: "error" };
      }
      return { status: "saved", id };
    } catch (error) {
      console.error("Supabase insert error", error);
      return { status: "error" };
    }
  });

export const getMemoryFn = createServerFn({ method: "GET" })
  .validator((id: unknown) => {
    if (typeof id !== "string" || !ID_PATTERN.test(id)) throw new Error("Invalid id");
    return id;
  })
  .handler(async ({ data: id }): Promise<LoadResult> => {
    const db = supabase();
    if (!db) return { status: "unconfigured" };
    try {
      const res = await fetch(`${db.endpoint}?id=eq.${encodeURIComponent(id)}&select=data&limit=1`, {
        headers: db.headers,
      });
      if (!res.ok) return { status: "error" };
      const rows = (await res.json()) as { data: unknown }[];
      const saved = rows[0] ? coerceSaved(rows[0].data) : null;
      return saved ? { status: "found", saved } : { status: "missing" };
    } catch (error) {
      console.error("Supabase select error", error);
      return { status: "error" };
    }
  });

/**
 * Saves to the database when configured (photos included), otherwise returns a
 * self-contained id that carries the text and template (photos are too large for a URL).
 * Never throws.
 */
export async function saveMemory(
  saved: SavedMemory,
): Promise<{ id: string; stored: "database" | "link" }> {
  try {
    const result = await saveMemoryFn({ data: { ...saved.memory, template: saved.template, photos: saved.photos ?? null } });
    if (result.status === "saved") return { id: result.id, stored: "database" };
  } catch (error) {
    console.warn("Falling back to a self-contained link", error);
  }
  return { id: encodeSelfContainedId(saved), stored: "link" };
}
