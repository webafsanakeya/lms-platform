"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = { slug: string };

// Two steps instead of window.confirm: first "Delete", then "Yes, delete".
export function DeleteCourseButton({ slug }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/instructor/courses/${slug}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Could not delete the course");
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
    <div className="w-full space-y-2 border-2 border-ink bg-red-50 p-3 text-xs">
      <p className="font-medium">
        Delete this course for good? Its lessons, student enrollments and
        progress will be removed too. This cannot be undone.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleDelete}
          disabled={loading}
          className="rounded-lg border-2 border-ink bg-red-100 px-2 py-1 font-semibold disabled:opacity-60"
        >
          {loading ? "Deleting..." : "Yes, delete the course"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={loading}
          className="rounded-lg border-2 border-ink bg-white px-2 py-1 font-semibold disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
      {error && (
        <p role="alert" className="font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}