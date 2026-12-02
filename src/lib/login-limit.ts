import "server-only";
import { db } from "@/prisma/db";
import { checkLimit, nextWindow } from "@/lib/rate-limit";

// 5 wrong passwords per email and 20 per IP address, in any 15 minutes
export const LOGIN_WINDOW_SEC = 15 * 60;
export const EMAIL_LIMIT = 5;
export const IP_LIMIT = 20;

const nowSec = () => Math.floor(Date.now() / 1000);

const getWindow = (key: string) =>
  db.orm.public.RateLimit.where({ key }).first();

// Call this before checking the password
export async function checkLoginAllowed(emailKey: string, ipKey: string) {
  const now = nowSec();
  const [emailRow, ipRow] = await Promise.all([
    getWindow(emailKey),
    getWindow(ipKey),
  ]);

  const byEmail = checkLimit(emailRow, now, EMAIL_LIMIT, LOGIN_WINDOW_SEC);
  const byIp = checkLimit(ipRow, now, IP_LIMIT, LOGIN_WINDOW_SEC);

  return {
    blocked: byEmail.blocked || byIp.blocked,
    retryAfterSec: Math.max(byEmail.retryAfterSec, byIp.retryAfterSec),
  };
}

async function recordFailure(key: string) {
  const now = nowSec();
  const row = await getWindow(key);
  const next = nextWindow(row, now, LOGIN_WINDOW_SEC);

  if (row) {
    await db.orm.public.RateLimit.where({ key }).update(next);
    return;
  }

  try {
    await db.orm.public.RateLimit.create({ key, ...next });
  } catch {
    // Two requests at the same moment: the other one created the row first
    const again = await getWindow(key);
    if (again) {
      await db.orm.public.RateLimit
        .where({ key })
        .update(nextWindow(again, now, LOGIN_WINDOW_SEC));
    }
  }
}

// Call this after a wrong email or password
export async function recordLoginFailure(emailKey: string, ipKey: string) {
  await Promise.all([recordFailure(emailKey), recordFailure(ipKey)]);
}

// Call this after a successful login, so a real user starts fresh
export async function clearLoginFailures(emailKey: string) {
  await db.orm.public.RateLimit
    .where({ key: emailKey })
    .update({ count: 0, windowStart: nowSec() });
}