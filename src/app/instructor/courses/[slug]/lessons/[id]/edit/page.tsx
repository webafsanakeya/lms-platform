import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { db } from "@/prisma/db";
import { Sticker } from "@/components/neo";
import { EditLessonForm } from "@/components/edit-lesson-form";

type Props = { params: Promise<{ slug: string; id: string }> };

async function EditLessonContent({ params }: Props) {
  const { slug, id } = await params;

  // The proxy already checks the role, but every page checks it again on the server
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "INSTRUCTOR") redirect("/instructor");

  const lessonId = Number(id);
  if (!Number.isInteger(lessonId) || lessonId <= 0) notFound();

  // The course must be the instructor's own, and the lesson must be in that course.
  // Anything else is a 404, the same rule as the API.
  const course = await db.orm.public.Course
    .where({ slug, instructorId: session.userId })
    .select("id")
    .first();
  if (!course) notFound();

  const lesson = await db.orm.public.Lesson
    .where({ id: lessonId, courseId: course.id })
    .select("id", "title", "content")
    .first();
  if (!lesson) notFound();

  return (
    <>
      <Sticker className="bg-brand-yellow">Edit lesson</Sticker>
      <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight">
        Edit {lesson.title}
      </h1>
      <EditLessonForm
        slug={slug}
        lessonId={lesson.id}
        initial={{ title: lesson.title, content: lesson.content }}
      />
    </>
  );
}

export default function EditLessonPage({ params }: Props) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      {/* slug is only needed after params resolve, so the back link lives in the content below */}
      <div className="mt-4">
        <Suspense fallback={<p className="text-sm font-medium">Loading...</p>}>
          <EditLessonContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}