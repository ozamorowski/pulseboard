import Link from "next/link";
import { type Filters, RANGE_DAYS, toQuery } from "@/lib/metrics/filters";

interface FilterBarProps {
  basePath: string;
  filters: Filters;
  environments: string[];
}

function Pill({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={`rounded-md px-3 py-1 text-sm ${
        active
          ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
          : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
      }`}
    >
      {children}
    </Link>
  );
}

/** Filters are plain links: state lives in the URL, so every view is shareable. */
export function FilterBar({ basePath, filters, environments }: FilterBarProps) {
  return (
    <nav aria-label="Filters" className="flex flex-wrap items-center gap-4">
      <div className="flex gap-1" role="group" aria-label="Date range">
        {RANGE_DAYS.map((days) => (
          <Pill
            key={days}
            href={basePath + toQuery({ ...filters, days, page: 1 })}
            active={filters.days === days}
          >
            {days}d
          </Pill>
        ))}
      </div>
      <div className="flex gap-1" role="group" aria-label="Environment">
        {environments.map((env) => (
          <Pill
            key={env}
            href={basePath + toQuery({ ...filters, env, page: 1 })}
            active={filters.env === env}
          >
            {env}
          </Pill>
        ))}
      </div>
    </nav>
  );
}
