import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { db } from "@/prisma/db";
import { createSession } from "@/lib/session";
import { DEMO_ACCOUNTS, DEMO_STARTER_COURSE_SLUG } from "@/lib/demo";

// Only student and instructor demos exist. There is no admin demo on purpose.
const bodySchema = z.object({ role: z.enum(["STUDENT", "INSTRUCTOR"]) });

// Give a brand new demo student something to look at: one enrolled course
// and one finished lesson. The demo works without it, so errors are ignored.
async function addStarterData(userId: number) {
  try {
    const course = await db.orm.public.Course
      .where({ slug: DEMO_STARTER_COURSE_SLUG, published: true })
      .select("id")
      .first();
    if (!course) return;

    await db.orm.public.Enrollment.create({ userId, courseId: course.id });

    const lesson = await db.orm.public.Lesson
      .where({ courseId: course.id, position: 1 })
      .select("id")
      .first();
    if (lesson) {
      await db.orm.public.LessonProgress.create({ userId, lessonId: lesson.id });
    }
  } catch {
    // ignore: the starter data is a nicety
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid demo role" }, { status: 400 });
  }

  const role = parsed.data.role;
  const demo = DEMO_ACCOUNTS[role];
  const findUser = () => db.orm.public.User.where({ email: demo.email }).first();

  let user = await findUser();

  // The demo account is created the first time somebody asks for it.
  // Its password is random and thrown away, so nobody can log in with a password.
  if (!user) {
    const passwordHash = await bcrypt.hash(randomBytes(32).toString("hex"), 10);
    try {
      user = await db.orm.public.User.create({
        name: demo.name,
        email: demo.email,
        passwordHash,
        role,
      });
    } catch (error) {
      // Two visitors at the same moment: the other request created it first
      user = await findUser();
      if (!user) throw error;
    }

    if (role === "STUDENT") {
      await addStarterData(user.id);
    }
  }

  // If an admin ever changed the role of a demo account, refuse to sign in
  // without a password. This stops the demo from turning into a privileged account.
  if (user.role !== role) {
    return NextResponse.json(
      { error: "The demo account is not available right now" },
      { status: 403 },
    );
  }

  await createSession({ userId: user.id, role: user.role });

  return NextResponse.json({ id: user.id, name: user.name, role: user.role });
}