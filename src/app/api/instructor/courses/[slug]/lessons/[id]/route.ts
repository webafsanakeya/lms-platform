import { NextResponse } from "next/server";
import { db } from "@/prisma/db";
import { requireRole } from "@/lib/guards";
import { updateLessonSchema } from "@/lib/lesson";

type Context = { params: Promise<{ slug: string; id: string }> };

// Both checks in one place: the course must belong to this instructor, and
// the lesson must belong to that course. Anything else looks like "not found".
async function findOwnLesson(slug: string, rawId: string, instructorId: number) {
  const lessonId = Number(rawId);
  if (!Number.isInteger(lessonId) || lessonId <= 0) return null;

  const course = await db.orm.public.Course
    .where({ slug, instructorId })
    .select("id")
    .first();
  if (!course) return null;

  const lesson = await db.orm.public.Lesson
    .where({ id: lessonId, courseId: course.id })
    .select("id", "courseId")
    .first();
  return lesson;
}

// Edit the title and/or content of one lesson. The position never changes.
export async function PATCH(request: Request, { params }: Context) {
  const result = await requireRole(["INSTRUCTOR"]);
  if ("error" in result) return result.error;
  const { session } = result;

  const { slug, id } = await params;
  const lesson = await findOwnLesson(slug, id, session.userId);
  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateLessonSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        issues: parsed.error.issues.map((i) => ({
          field: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }

  const updated = await db.orm.public.Lesson
    .where({ id: lesson.id, courseId: lesson.courseId })
    .update(parsed.data);

  if (!updated) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  return NextResponse.json({
    id: updated.id,
    title: updated.title,
    position: updated.position,
  });
}

// Delete one lesson. Student progress for the lesson is removed with it
// (onDelete: Cascade in the contract). Positions of the other lessons do not
// change, so a gap in the numbering is fine and student bookmarks keep working.
export async function DELETE(_request: Request, { params }: Context) {
  const result = await requireRole(["INSTRUCTOR"]);
  if ("error" in result) return result.error;
  const { session } = result;

  const { slug, id } = await params;
  const lesson = await findOwnLesson(slug, id, session.userId);
  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  const deleted = await db.orm.public.Lesson
    .where({ id: lesson.id, courseId: lesson.courseId })
    .delete();

  if (!deleted) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}