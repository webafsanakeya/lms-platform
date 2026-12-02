import { describe, it, expect } from "vitest";
import {
  currentCount,
  checkLimit,
  nextWindow,
  getClientIp,
  loginEmailKey,
  loginIpKey,
} from "./rate-limit";

const WINDOW = 900; // 15 minutes

describe("currentCount", () => {
  it("is 0 when there is no record", () => {
    expect(currentCount(null, 1000, WINDOW)).toBe(0);
  });

  it("returns the count while the window is open", () => {
    expect(currentCount({ count: 3, windowStart: 1000 }, 1500, WINDOW)).toBe(3);
  });

  it("is 0 once the window has ended", () => {
    expect(currentCount({ count: 3, windowStart: 1000 }, 1000 + WINDOW, WINDOW)).toBe(0);
  });
});

describe("checkLimit", () => {
  it("allows attempts below the limit", () => {
    const result = checkLimit({ count: 4, windowStart: 1000 }, 1100, 5, WINDOW);
    expect(result.blocked).toBe(false);
    expect(result.retryAfterSec).toBe(0);
  });

  it("blocks at the limit and says how long to wait", () => {
    const result = checkLimit({ count: 5, windowStart: 1000 }, 1100, 5, WINDOW);
    expect(result.blocked).toBe(true);
    expect(result.retryAfterSec).toBe(800); // 1000 + 900 - 1100
  });

  it("allows again after the window has ended", () => {
    const result = checkLimit({ count: 5, windowStart: 1000 }, 2000, 5, WINDOW);
    expect(result.blocked).toBe(false);
  });

  it("always asks to wait at least one second", () => {
    const result = checkLimit({ count: 5, windowStart: 1000 }, 1899, 5, WINDOW);
    expect(result.blocked).toBe(true);
    expect(result.retryAfterSec).toBe(1);
  });
});

describe("nextWindow", () => {
  it("starts a new window with a count of 1", () => {
    expect(nextWindow(null, 1000, WINDOW)).toEqual({ count: 1, windowStart: 1000 });
  });

  it("adds one inside an open window and keeps its start", () => {
    expect(nextWindow({ count: 2, windowStart: 1000 }, 1200, WINDOW)).toEqual({
      count: 3,
      windowStart: 1000,
    });
  });

  it("starts over when the old window has ended", () => {
    expect(nextWindow({ count: 5, windowStart: 1000 }, 3000, WINDOW)).toEqual({
      count: 1,
      windowStart: 3000,
    });
  });
});

describe("getClientIp", () => {
  it("prefers the Vercel header", () => {
    const headers = new Headers({
      "x-vercel-forwarded-for": "1.1.1.1",
      "x-forwarded-for": "2.2.2.2",
    });
    expect(getClientIp(headers)).toBe("1.1.1.1");
  });

  it("uses the first address of x-forwarded-for", () => {
    const headers = new Headers({ "x-forwarded-for": "3.3.3.3, 4.4.4.4" });
    expect(getClientIp(headers)).toBe("3.3.3.3");
  });

  it("falls back to unknown", () => {
    expect(getClientIp(new Headers())).toBe("unknown");
  });
});

describe("keys", () => {
  it("normalises the email so letter case cannot dodge the limit", () => {
    expect(loginEmailKey("  Keya@Example.COM ")).toBe("login:email:keya@example.com");
  });

  it("builds an ip key", () => {
    expect(loginIpKey("1.2.3.4")).toBe("login:ip:1.2.3.4");
  });
});