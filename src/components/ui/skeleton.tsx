import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-white/[0.05]", className)}
      {...props}
    />
  )
}

export function TableSkeleton() {
  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-pulse">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2.5">
          {/* Title block */}
          <Skeleton className="h-8 w-64 bg-white/[0.06]" />
          {/* Subtitle block */}
          <Skeleton className="h-4 w-96 bg-white/[0.03]" />
        </div>
        {/* Actions buttons */}
        <div className="flex gap-3 shrink-0">
          <Skeleton className="h-10 w-36 rounded-xl bg-white/[0.05]" />
          <Skeleton className="h-10 w-36 rounded-xl bg-white/[0.05]" />
        </div>
      </div>

      {/* Toolbar filter console */}
      <div className="bg-navy-900 border border-white/5 p-2 rounded-2xl flex flex-col md:flex-row items-center gap-4">
        <Skeleton className="h-12 w-full md:flex-1 rounded-xl bg-white/[0.03]" />
        <Skeleton className="h-12 w-full md:w-48 rounded-xl bg-white/[0.03]" />
      </div>

      {/* High-density grid/table */}
      <div className="bg-navy-900 border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-4 bg-navy-950/50 border-b border-white/5 flex justify-between">
          <Skeleton className="h-4 w-40 bg-white/[0.06]" />
          <Skeleton className="h-4 w-28 bg-white/[0.05]" />
          <Skeleton className="h-4 w-20 bg-white/[0.05]" />
          <Skeleton className="h-4 w-24 bg-white/[0.05]" />
          <Skeleton className="h-4 w-24 bg-white/[0.05]" />
        </div>
        <div className="divide-y divide-white/5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="p-6 flex items-center justify-between">
              <div className="space-y-2 flex-1 min-w-[200px]">
                <Skeleton className="h-5 w-48 bg-white/[0.06]" />
                <Skeleton className="h-3 w-32 bg-white/[0.03]" />
              </div>
              <div className="flex items-center gap-12 shrink-0">
                <Skeleton className="h-6 w-28 rounded-lg bg-white/[0.04]" />
                <Skeleton className="h-6 w-16 bg-white/[0.04]" />
                <Skeleton className="h-6.5 w-20 rounded bg-white/[0.04]" />
                <Skeleton className="h-8 w-8 rounded-lg bg-white/[0.05]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function DetailSkeleton() {
  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-pulse">
      {/* Header back-navigation & titles */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-5">
          {/* Back button */}
          <Skeleton className="h-12 w-12 rounded-xl bg-white/[0.05]" />
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-72 bg-white/[0.06]" />
              <Skeleton className="h-6 w-24 rounded-full bg-white/[0.04]" />
            </div>
            <Skeleton className="h-4.5 w-56 bg-white/[0.03]" />
          </div>
        </div>
        {/* Actions buttons */}
        <div className="flex gap-3">
          <Skeleton className="h-12 w-32 rounded-xl bg-white/[0.05]" />
          <Skeleton className="h-12 w-36 rounded-xl bg-white/[0.05]" />
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-navy-900 p-5 rounded-2xl border border-white/5 flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-3 w-28 bg-white/[0.03]" />
              <Skeleton className="h-8 w-16 bg-white/[0.06]" />
            </div>
            <Skeleton className="w-12 h-12 rounded-xl bg-white/[0.04]" />
          </div>
        ))}
      </div>

      {/* Timeline Status tracker */}
      <div className="bg-navy-900 border border-white/5 p-6 rounded-2xl flex items-center justify-between">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex-1 flex flex-col items-start gap-2.5">
            <div className="flex items-center w-full">
              <Skeleton className="w-8 h-8 rounded-full bg-white/[0.05]" />
              {i < 5 && <div className="flex-1 h-1 mx-2 bg-white/[0.02] rounded-full" />}
            </div>
            <Skeleton className="h-3 w-16 bg-white/[0.03]" />
          </div>
        ))}
      </div>

      {/* Content panel split */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left main side */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tabs bar */}
          <div className="flex space-x-2 bg-navy-900 p-1.5 rounded-xl border border-white/5 overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-28 rounded-lg bg-white/[0.04]" />
            ))}
          </div>
          {/* Content area */}
          <div className="bg-navy-900 border border-white/5 rounded-2xl p-6 min-h-[450px] space-y-5">
            <Skeleton className="h-5 w-48 bg-white/[0.06]" />
            <Skeleton className="h-4 w-full bg-white/[0.02]" />
            <Skeleton className="h-4 w-5/6 bg-white/[0.02]" />
            <Skeleton className="h-4.5 w-4/5 bg-white/[0.02]" />
            <div className="pt-6 space-y-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="h-14 w-full rounded-xl bg-white/[0.03]" />
              ))}
            </div>
          </div>
        </div>

        {/* Right side activity pane */}
        <div className="space-y-6">
          <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 space-y-4">
            <Skeleton className="h-4 w-32 bg-white/[0.05]" />
            <Skeleton className="h-10 w-full rounded-xl bg-white/[0.03]" />
            <Skeleton className="h-10 w-full rounded-xl bg-white/[0.03]" />
          </div>
          <div className="bg-navy-900 p-6 rounded-2xl border border-white/5 min-h-[300px] space-y-5">
            <Skeleton className="h-4.5 w-36 bg-white/[0.05]" />
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="flex gap-3">
                  <Skeleton className="w-6 h-6 rounded-full bg-white/[0.04] shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-3/4 bg-white/[0.03]" />
                    <Skeleton className="h-2.5 w-1/2 bg-white/[0.02]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function CardGridSkeleton() {
  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-6 animate-pulse">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64 bg-white/[0.06]" />
          <Skeleton className="h-4 w-96 bg-white/[0.03]" />
        </div>
        <div className="flex gap-3 shrink-0">
          <Skeleton className="h-10 w-36 rounded-xl bg-white/[0.05]" />
        </div>
      </div>

      {/* Toolbar */}
      <div className="p-2 bg-navy-900 border border-white/5 rounded-2xl flex items-center gap-4">
        <Skeleton className="h-12 flex-1 rounded-xl bg-white/[0.03]" />
      </div>

      {/* Grid of cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-navy-900 p-6 rounded-2xl border border-white/5 space-y-4 shadow-xl">
            <div className="flex justify-between items-start">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5.5 w-3/4 bg-white/[0.05]" />
                <Skeleton className="h-3.5 w-1/2 bg-white/[0.03]" />
              </div>
              <Skeleton className="h-8 w-8 rounded-lg bg-white/[0.05]" />
            </div>
            <div className="pt-4 border-t border-white/5 space-y-3">
              <div className="flex justify-between">
                <Skeleton className="h-3 w-16 bg-white/[0.03]" />
                <Skeleton className="h-3 w-24 bg-white/[0.03]" />
              </div>
              <div className="flex justify-between">
                <Skeleton className="h-3 w-28 bg-white/[0.03]" />
                <Skeleton className="h-3 w-12 bg-white/[0.03]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export { Skeleton }
