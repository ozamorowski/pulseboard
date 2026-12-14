"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/states";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-8">
      <ErrorState
        title="Something went wrong"
        action={
          <button
            onClick={retry}
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-700"
          >
            Try again
          </button>
        }
      >
        The dashboard could not load. It is usually temporary.
      </ErrorState>
    </main>
  );
}
