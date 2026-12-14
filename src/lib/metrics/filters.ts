import { z } from "zod";
import type { DateRange } from "./types";

export const RANGE_DAYS = [7, 30, 90] as const;
export const SORT_KEYS = ["deployed", "lead"] as const;
export const PAGE_SIZE = 10;

const DAY = 86_400_000;

const schema = z.object({
  days: z.coerce
    .number()
    .refine((v): v is (typeof RANGE_DAYS)[number] => (RANGE_DAYS as readonly number[]).includes(v))
    .catch(30),
  env: z.string().max(50).catch("production"),
  q: z.string().max(100).catch(""),
  sort: z.enum(SORT_KEYS).catch("deployed"),
  dir: z.enum(["asc", "desc"]).catch("desc"),
  page: z.coerce.number().int().min(1).catch(1),
});

export type Filters = z.infer<typeof schema>;
export type SearchParams = Record<string, string | string[] | undefined>;

/** Parse URL search params; bad values fall back to defaults instead of throwing. */
export function parseFilters(sp: SearchParams): Filters {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return schema.parse({
    days: first(sp.days) ?? 30,
    env: first(sp.env) ?? "production",
    q: first(sp.q) ?? "",
    sort: first(sp.sort) ?? "deployed",
    dir: first(sp.dir) ?? "desc",
    page: first(sp.page) ?? 1,
  });
}

const DEFAULTS = parseFilters({});

/** Build a query string, dropping defaults so URLs stay short. */
export function toQuery(f: Partial<Filters>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) {
    if (v !== undefined && v !== DEFAULTS[k as keyof Filters]) q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

export function rangeEnding(end: Date, days: number): DateRange {
  return { from: new Date(end.getTime() - days * DAY), to: end };
}
