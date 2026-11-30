import { cn } from "@/lib/utils";

// A grey placeholder block. The pulse stops for people who prefer reduced motion.
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "animate-pulse rounded-md bg-ink/10 motion-reduce:animate-none",
        className,
      )}
    />
  );
}

// Screen readers hear one short message instead of a pile of empty boxes
function Status({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

const cardShell =
  "rounded-2xl border-2 border-ink bg-white shadow-hard overflow-hidden";

export function CourseGridSkeleton() {
  return (
    <Status label="Loading courses">
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={cardShell}>
            <div className="border-b-2 border-ink bg-ink/5 p-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="mt-2 h-3 w-1/3" />
            </div>
            <div className="p-4">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="mt-2 h-3 w-full" />
              <Skeleton className="mt-2 h-3 w-2/3" />
              <Skeleton className="mt-5 h-7 w-16" />
            </div>
          </div>
        ))}
      </div>
    </Status>
  );
}

export function CourseDetailSkeleton() {
  return (
    <Status label="Loading course">
      <div className="mt-6 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="mt-4 h-12 w-3/4" />
          <Skeleton className="mt-4 h-4 w-40" />
          <Skeleton className="mt-6 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-2/3" />

          <Skeleton className="mt-10 h-7 w-32" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className={cn(cardShell, "flex items-center gap-4 p-4")}>
                <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </div>

        <div className={cn(cardShell, "h-52 p-6")}>
          <Skeleton className="h-4 w-16" />
          <Skeleton className="mt-3 h-10 w-28" />
          <Skeleton className="mt-8 h-11 w-full" />
        </div>
      </div>
    </Status>
  );
}

export function DashboardSkeleton() {
  return (
    <Status label="Loading your dashboard">
      <Skeleton className="h-10 w-72" />
      <Skeleton className="mt-3 h-7 w-24" />

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className={cn(cardShell, "p-6")}>
            <Skeleton className="h-4 w-32" />
            <Skeleton className="mt-4 h-12 w-16" />
          </div>
        ))}
      </div>

      <Skeleton className="mt-12 h-7 w-40" />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className={cn(cardShell, "p-4")}>
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="mt-4 h-3 w-full" />
            <Skeleton className="mt-4 h-3 w-24" />
          </div>
        ))}
      </div>
    </Status>
  );
}

export function LessonSkeleton() {
  return (
    <Status label="Loading lesson">
      <div className="mt-6 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="mt-4 h-10 w-2/3" />
          <div className={cn(cardShell, "mt-6 p-6")}>
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton
                key={i}
                className={cn("mt-3 h-4 first:mt-0", i % 3 === 2 ? "w-2/3" : "w-full")}
              />
            ))}
          </div>
          <Skeleton className="mt-8 h-11 w-44" />
        </div>

        <div className={cn(cardShell, "h-64 bg-brand-lilac p-5")}>
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="mt-4 h-3 w-full" />
          <Skeleton className="mt-4 h-9 w-full" />
          <Skeleton className="mt-2 h-9 w-full" />
          <Skeleton className="mt-2 h-9 w-full" />
        </div>
      </div>
    </Status>
  );
}