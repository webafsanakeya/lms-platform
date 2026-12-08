"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = { slug: string; lessonId: number };

// Two steps instead of window.confirm: first "Delete", then "Yes, delete".
export function DeleteLessonButton({ slug, lessonId }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(
        `/api/instructor/courses/${slug}/lessons/${lessonId}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Could not delete the lesson");
        return;
      }
      setConfirming(false);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-block py-1 text-sm font-semibold text-red-700 underline"
      >
        Delete
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="font-medium">
        Delete this lesson? Student progress for it will be removed too.
      </span>
      <button
        type="button"
        onClick={handleDelete}
        disabled={loading}
        className="rounded-lg border-2 border-ink bg-red-100 px-2 py-1 font-semibold disabled:opacity-60"
      >
        {loading ? "Deleting..." : "Yes, delete"}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        disabled={loading}
        className="rounded-lg border-2 border-ink bg-white px-2 py-1 font-semibold disabled:opacity-60"
      >
        Cancel
      </button>
      {error && (
        <p role="alert" className="w-full font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}