import { NeoCard } from "@/components/neo";
import { Tilt } from "@/components/tilt";

// The floating preview cards in the hero. They show real features of the app
// (progress, locked lessons, role-based access) with an example, not made-up
// statistics. Each one floats on its own timing and tilts in 3D on hover.
export function HeroCards() {
  return (
    <div className="relative hidden h-[420px] lg:block">
      <span
        aria-hidden
        className="absolute right-6 top-2 h-3 w-3 rotate-12 border-2 border-ink bg-brand-purple"
      />
      <span
        aria-hidden
        className="absolute bottom-8 left-6 h-4 w-4 -rotate-12 border-2 border-ink bg-brand-yellow"
      />

      {/* Progress tracking */}
      <Tilt className="absolute left-8 top-0 w-72">
        <div className="animate-float" style={{ animationDelay: "0s" }}>
          <NeoCard className="rotate-1 p-0">
            <div className="p-4 text-sm font-semibold">Track your progress</div>
            <div className="rounded-b-2xl bg-brand-green p-4">
              <p className="font-display text-lg font-bold">2 of 3 lessons done</p>
              <div className="mt-3 h-2 rounded-full bg-white/60">
                <div className="h-2 w-2/3 rounded-full bg-ink" />
              </div>
              <p className="mt-2 text-xs">Example view</p>
            </div>
          </NeoCard>
        </div>
      </Tilt>

      {/* Lesson states */}
      <Tilt className="absolute left-0 top-44 w-64">
        <div className="animate-float" style={{ animationDelay: "1.2s" }}>
          <NeoCard className="-rotate-1">
            <p className="text-sm font-semibold">Lessons unlock when you enroll</p>
            <div className="mt-3 space-y-2">
              <div className="flex items-center gap-2 rounded-lg border-2 border-ink bg-white px-3 py-2 text-sm font-semibold">
                <span aria-hidden>✓</span> Lesson 1
              </div>
              <div className="flex items-center justify-between rounded-lg border-2 border-ink bg-white px-3 py-2 text-sm font-semibold">
                Lesson 2
                <span className="border-2 border-ink px-1.5 py-0.5 text-[10px]">
                  Enroll to unlock
                </span>
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Example view</p>
          </NeoCard>
        </div>
      </Tilt>

      {/* Roles */}
      <Tilt className="absolute right-0 top-52 w-64">
        <div className="animate-float" style={{ animationDelay: "2.4s" }}>
          <NeoCard className="rotate-2">
            <p className="text-sm font-semibold">Three roles, one platform</p>
            <div className="mt-3 space-y-2">
              <div className="rounded-lg border-2 border-ink bg-brand-purple px-3 py-2 text-sm font-semibold text-white">
                Student: learn
              </div>
              <div className="rounded-lg border-2 border-ink bg-brand-yellow px-3 py-2 text-sm font-semibold">
                Instructor: teach
              </div>
              <div className="rounded-lg border-2 border-ink bg-white px-3 py-2 text-sm font-semibold">
                Admin: manage
              </div>
            </div>
          </NeoCard>
        </div>
      </Tilt>
    </div>
  );
}