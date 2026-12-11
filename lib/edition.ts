import type { AppRecord, RegistryEntry } from "./types.ts";

/** Which app is asking the registry. Gratux (Play) never sends the parameter. */
export type Edition = "gratux" | "pro";

/** Pro-only extension permissions all start with this prefix (Gratux does not know them). */
export const PRO_PERMISSION_PREFIX = "pro.";

export const isProPermission = (permission: string) => permission.startsWith(PRO_PERMISSION_PREFIX);

/** `?edition=pro` or header `X-Gratux-Edition: pro`. Anything else is plain Gratux. */
export function editionOf(req: Request): Edition {
  const url = new URL(req.url);
  const raw = (url.searchParams.get("edition") || req.headers.get("x-gratux-edition") || "").trim().toLowerCase();
  return raw === "pro" ? "pro" : "gratux";
}

/** An extension is Pro-only when it declares any pro.* permission. */
export function isProEntry(entry: Pick<RegistryEntry, "permissions">): boolean {
  return entry.permissions.some(isProPermission);
}

/** Registry visibility: Pro sees everything, Gratux sees no Pro-only extensions. */
export function visibleIn(edition: Edition, entry: Pick<RegistryEntry, "permissions">): boolean {
  return edition === "pro" || !isProEntry(entry);
}

/** Highest versionCode among live releases flagged as mandatory (0 = none). */
export function requiredVersionCode(record: AppRecord): number {
  return record.releases
    .filter((r) => r.required && !r.yanked)
    .reduce((max, r) => Math.max(max, r.versionCode), 0);
}
