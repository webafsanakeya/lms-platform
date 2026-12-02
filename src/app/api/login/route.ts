import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/prisma/db";
import { loginSchema } from "@/lib/validations";
import { createSession } from "@/lib/session";
import { getClientIp, loginEmailKey, loginIpKey } from "@/lib/rate-limit";
import {
  checkLoginAllowed,
  recordLoginFailure,
  clearLoginFailures,
} from "@/lib/login-limit";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }
  const { password } = parsed.data;
  const email = parsed.data.email.toLowerCase();

  // Too many wrong passwords for this email or from this address? Stop here,
  // before any password is checked. The keys are built after validation, so
  // they can never be huge.
  const emailKey = loginEmailKey(email);
  const ipKey = loginIpKey(getClientIp(request.headers));

  const gate = await checkLoginAllowed(emailKey, ipKey);
  if (gate.blocked) {
    const minutes = Math.ceil(gate.retryAfterSec / 60);
    return NextResponse.json(
      {
        error: `Too many login attempts. Try again in ${minutes} ${
          minutes === 1 ? "minute" : "minutes"
        }.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(gate.retryAfterSec) },
      },
    );
  }

  const user = await db.orm.public.User.where({ email }).first();
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    // Unknown emails are counted too, so the limit does not reveal which accounts exist
    await recordLoginFailure(emailKey, ipKey);
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 },
    );
  }

  // A correct password starts the count again for this email
  await clearLoginFailures(emailKey);
  await createSession({ userId: user.id, role: user.role });

  return NextResponse.json(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    { status: 200 },
  );
}