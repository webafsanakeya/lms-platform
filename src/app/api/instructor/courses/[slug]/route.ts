import { NextResponse } from "next/server";
import { db } from "@/prisma/db";
import { requireRole } from "@/lib/guards";
import { updateCourseSchema } from "@/lib/course";

type Context = { params: Promise<{ slug: string }> };

// Update one of the instructor's own courses: publish or unpublish it, or
// edit its title, description and price. The slug never changes.
export async function PATCH(request: Request, { params }: Context) {
  const result = await requireRole(["INSTRUCTOR"]);
  if ("error" in result) return result.error;
  const { session } = result;

  const { slug } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateCourseSchema.safeParse(body);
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

  // Ownership: match the slug AND the owner. Someone else's course answers
  // 404, the same as a course that does not exist, so nothing is leaked.
  const updated = await db.orm.public.Course
    .where({ slug, instructorId: session.userId })
    .update(parsed.data);

  if (!updated) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  return NextResponse.json({
    slug: updated.slug,
    title: updated.title,
    description: updated.description,
    priceCents: updated.priceCents,
    published: updated.published,
  });
}

// Delete one of the instructor's own courses. Its lessons, enrollments and
// lesson progress are removed with it (onDelete: Cascade in the contract).
export async function DELETE(_request: Request, { params }: Context) {
  const result = await requireRole(["INSTRUCTOR"]);
  if ("error" in result) return result.error;
  const { session } = result;

  const { slug } = await params;

  // Ownership: match the slug AND the owner. Someone else's course answers
  // 404, the same as a course that does not exist.
  const deleted = await db.orm.public.Course
    .where({ slug, instructorId: session.userId })
    .delete();

  if (!deleted) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}