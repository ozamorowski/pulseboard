import { BackLink, EmptyState } from "@/components/states";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-8">
      <EmptyState title="Page not found" action={<BackLink />}>
        This page does not exist or was moved.
      </EmptyState>
    </main>
  );
}
