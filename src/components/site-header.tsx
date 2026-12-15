import Link from "next/link";
import { Suspense } from "react";
import { AuthButton } from "./auth-button";
import { ThemeToggle } from "./theme";

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <nav className="flex items-center gap-3 whitespace-nowrap sm:gap-5">
          <Link href="/" className="font-bold">
            Pulseboard
          </Link>
          <Link href="/demo" className="text-sm text-zinc-600 hover:underline dark:text-zinc-400">
            Demo
          </Link>
          <Link href="/repos" className="text-sm text-zinc-600 hover:underline dark:text-zinc-400">
            <span className="sm:hidden">Repos</span>
            <span className="hidden sm:inline">Your repos</span>
          </Link>
        </nav>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <ThemeToggle />
          <Suspense
            fallback={
              <div className="h-8 w-36 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
            }
          >
            <AuthButton />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
