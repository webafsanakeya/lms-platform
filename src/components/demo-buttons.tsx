"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const options = [
  { role: "STUDENT", label: "Try as a student", redirect: "/dashboard" },
  { role: "INSTRUCTOR", label: "Try as an instructor", redirect: "/instructor" },
] as const;

export function DemoButtons({ className }: { className?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function start(role: string, redirect: string) {
    setError("");
    setLoading(role);
    try {
      const res = await fetch("/api/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Could not start the demo");
        return;
      }

      router.push(redirect);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className={className}>
      <p className="text-sm font-medium">
        Just looking? Try the live demo, no sign-up needed:
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        {options.map((o) => (
          <button
            key={o.role}
            type="button"
            onClick={() => start(o.role, o.redirect)}
            disabled={loading !== null}
            className={cn(
              "rounded-lg border-2 border-ink bg-brand-yellow px-4 py-2 text-sm font-semibold text-ink shadow-[3px_3px_0_0_#111111] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none disabled:opacity-60",
            )}
          >
            {loading === o.role ? "Starting..." : o.label}
          </button>
        ))}
      </div>
      {error && (
        <p
          role="alert"
          className="mt-3 border-2 border-ink bg-red-100 px-3 py-2 text-sm font-medium"
        >
          {error}
        </p>
      )}
    </div>
  );
}