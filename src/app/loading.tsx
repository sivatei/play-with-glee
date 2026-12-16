import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading page">
      <div className="flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
        <div className="h-7 w-44 rounded-xl bg-surface-soft" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-32 rounded-3xl border border-line bg-surface p-6" />
        <div className="h-32 rounded-3xl border border-line bg-surface p-6" />
        <div className="h-32 rounded-3xl border border-line bg-surface p-6 sm:col-span-2 lg:col-span-1" />
      </div>

      <div className="h-64 rounded-3xl border border-line bg-surface p-6" />
    </div>
  );
}
