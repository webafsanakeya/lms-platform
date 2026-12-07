import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { db } from "@/prisma/db";
import { Sticker } from "@/components/neo";
import { EditCourseForm } from "@/components/edit-course-form";

type Props = { params: Promise<{ slug: string }> };

async function EditCourseContent({ params }: Props) {
  const { slug } = await params;

  // The proxy already checks the role, but every page checks it again on the server
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "INSTRUCTOR") redirect("/instructor");

  // Only the owner can edit a course; anything else is a 404
  const course = await db.orm.public.Course
    .where({ slug, instructorId: session.userId })
    .select("slug", "title", "description", "priceCents")
    .first();
  if (!course) notFound();

  return (
    <>
      <Sticker className="bg-brand-yellow">Edit course</Sticker>
      <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight">
        Edit {course.title}
      </h1>
      <EditCourseForm
        slug={course.slug}
        initial={{
          title: course.title,
          description: course.description,
          priceCents: course.priceCents,
        }}
      />
    </>
  );
}

export default function EditCoursePage({ params }: Props) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <Link href="/instructor" className="inline-block py-2 text-sm font-semibold underline">
        ← Back to your courses
      </Link>
      <div className="mt-4">
        <Suspense fallback={<p className="text-sm font-medium">Loading...</p>}>
          <EditCourseContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}