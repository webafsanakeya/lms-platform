import { describe, it, expect } from "vitest";
import { DEMO_ACCOUNTS, isDemoEmail } from "./demo";

describe("isDemoEmail", () => {
  it("recognises the demo accounts", () => {
    expect(isDemoEmail(DEMO_ACCOUNTS.STUDENT.email)).toBe(true);
    expect(isDemoEmail(DEMO_ACCOUNTS.INSTRUCTOR.email)).toBe(true);
  });

  it("recognises any address on the reserved domain, in any letter case", () => {
    expect(isDemoEmail("Someone@DEMO.LMS")).toBe(true);
    expect(isDemoEmail("  admin@demo.lms  ")).toBe(true);
  });

  it("does not match normal addresses", () => {
    expect(isDemoEmail("keya@example.com")).toBe(false);
    expect(isDemoEmail("admin@lms.test")).toBe(false);
  });

  it("does not match a lookalike domain", () => {
    expect(isDemoEmail("x@notdemo.lms")).toBe(false);
    expect(isDemoEmail("x@demo.lms.evil.com")).toBe(false);
  });
});