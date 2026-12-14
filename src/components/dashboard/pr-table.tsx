import Link from "next/link";
import { type Filters, PAGE_SIZE, toQuery } from "@/lib/metrics/filters";
import { type PrRow, slowThreshold } from "@/lib/metrics/series";
import { fmt } from "@/lib/metrics/summary";

interface PrTableProps {
  rows: PrRow[];
  filters: Filters;
  basePath: string;
}

export function filterAndSort(rows: PrRow[], f: Filters): PrRow[] {
  const q = f.q.trim().toLowerCase();
  const filtered = q
    ? rows.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.author.toLowerCase().includes(q) ||
          `#${r.number}` === q,
      )
    : rows;
  const key = (r: PrRow) => (f.sort === "lead" ? r.leadTimeHours : r.deployedAt.getTime());
  const sign = f.dir === "asc" ? 1 : -1;
  return [...filtered].sort((a, b) => sign * (key(a) - key(b)));
}

function SortHeader({
  label,
  sortKey,
  f,
  basePath,
}: {
  label: string;
  sortKey: Filters["sort"];
  f: Filters;
  basePath: string;
}) {
  const active = f.sort === sortKey;
  const dir = active && f.dir === "desc" ? "asc" : "desc";
  return (
    <th
      scope="col"
      aria-sort={active ? (f.dir === "asc" ? "ascending" : "descending") : "none"}
      className="px-3 py-2 text-right whitespace-nowrap"
    >
      <Link
        href={basePath + toQuery({ ...f, sort: sortKey, dir, page: 1 })}
        scroll={false}
        className="hover:underline"
      >
        {label} {active ? (f.dir === "asc" ? "↑" : "↓") : ""}
      </Link>
    </th>
  );
}

export function PrTable({ rows, filters: f, basePath }: PrTableProps) {
  const slow = slowThreshold(rows);
  const sorted = filterAndSort(rows, f);
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(f.page, pages);
  const visible = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <section
      aria-labelledby="pr-heading"
      className="rounded-xl border border-zinc-200 dark:border-zinc-800"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <h2 id="pr-heading" className="text-sm font-medium">
          Deployed pull requests <span className="text-zinc-500">({sorted.length})</span>
        </h2>
        <form action={basePath} className="flex w-full gap-2 sm:w-auto" role="search">
          <input type="hidden" name="days" value={f.days} />
          <input type="hidden" name="env" value={f.env} />
          <label htmlFor="pr-search" className="sr-only">
            Search pull requests
          </label>
          <input
            id="pr-search"
            name="q"
            defaultValue={f.q}
            placeholder="Search title, author, #number"
            className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-transparent px-3 py-1 text-sm sm:w-64 sm:flex-none dark:border-zinc-700"
          />
          <button className="rounded-md border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700">
            Search
          </button>
        </form>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-y border-zinc-200 text-left text-zinc-500 dark:border-zinc-800">
            <tr>
              <th scope="col" className="px-3 py-2">
                PR
              </th>
              <th scope="col" className="hidden px-3 py-2 sm:table-cell">
                Author
              </th>
              <SortHeader label="Lead time" sortKey="lead" f={f} basePath={basePath} />
              <SortHeader label="Deployed" sortKey="deployed" f={f} basePath={basePath} />
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => {
              const isSlow = r.leadTimeHours >= slow;
              return (
                <tr
                  key={r.number}
                  className={`border-b border-zinc-100 last:border-0 dark:border-zinc-900 ${isSlow ? "bg-amber-50 dark:bg-amber-950/30" : ""}`}
                >
                  <td className="px-3 py-2">
                    <a
                      href={r.url}
                      className="font-medium hover:underline"
                      target="_blank"
                      rel="noreferrer"
                    >
                      #{r.number} {r.title}
                    </a>
                    {isSlow && (
                      <span className="ml-2 rounded bg-amber-200 px-1.5 py-0.5 text-xs text-amber-900">
                        slow
                      </span>
                    )}
                    <span className="block text-xs text-zinc-500 sm:hidden">{r.author}</span>
                    {r.failedAttempts > 0 && (
                      <span className="ml-2 rounded bg-red-100 px-1.5 py-0.5 text-xs text-red-800">
                        {r.failedAttempts} failed deploy{r.failedAttempts > 1 ? "s" : ""}
                      </span>
                    )}
                  </td>
                  <td className="hidden px-3 py-2 text-zinc-600 sm:table-cell dark:text-zinc-400">
                    {r.author}
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                    {fmt.hours(r.leadTimeHours)}
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap text-zinc-600 tabular-nums dark:text-zinc-400">
                    {r.deployedAt.toISOString().slice(0, 10)}
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={4} className="px-3 py-8 text-center text-zinc-500">
                  No pull requests match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between p-3 text-sm">
          <span className="text-zinc-500">
            Page {page} of {pages}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={basePath + toQuery({ ...f, page: page - 1 })}
                scroll={false}
                className="rounded-md border px-3 py-1"
              >
                Previous
              </Link>
            )}
            {page < pages && (
              <Link
                href={basePath + toQuery({ ...f, page: page + 1 })}
                scroll={false}
                className="rounded-md border px-3 py-1"
              >
                Next
              </Link>
            )}
          </div>
        </nav>
      )}
    </section>
  );
}
