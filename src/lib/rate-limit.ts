// Pure helpers for a "fixed window" rate limit. They know nothing about the
// database, so they are easy to test. Times are in seconds.

export type RateWindow = { count: number; windowStart: number } | null;

// How many attempts are counted right now? An old window counts as zero.
export function currentCount(win: RateWindow, now: number, windowSec: number) {
  if (!win) return 0;
  if (now - win.windowStart >= windowSec) return 0;
  return win.count;
}

// Is this key blocked, and if so, how many seconds until it is allowed again?
export function checkLimit(
  win: RateWindow,
  now: number,
  limit: number,
  windowSec: number,
) {
  const count = currentCount(win, now, windowSec);
  if (count < limit) return { blocked: false, retryAfterSec: 0 };

  const start = win ? win.windowStart : now;
  const remaining = start + windowSec - now;
  return { blocked: true, retryAfterSec: Math.max(1, remaining) };
}

// The state to save after one more failed attempt.
export function nextWindow(win: RateWindow, now: number, windowSec: number) {
  if (!win || now - win.windowStart >= windowSec) {
    return { count: 1, windowStart: now };
  }
  return { count: win.count + 1, windowStart: win.windowStart };
}

// The visitor's IP address. On Vercel the first two headers are set by the
// platform and cannot be faked by the client.
export function getClientIp(headers: Headers) {
  const vercel = headers.get("x-vercel-forwarded-for");
  if (vercel) return vercel.split(",")[0].trim();

  const real = headers.get("x-real-ip");
  if (real) return real.trim();

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();

  return "unknown";
}

export const loginEmailKey = (email: string) =>
  `login:email:${email.trim().toLowerCase()}`;

export const loginIpKey = (ip: string) => `login:ip:${ip}`;