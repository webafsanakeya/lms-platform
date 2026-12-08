import { describe, it, expect } from "vitest";
import { createLessonSchema, updateLessonSchema } from "./lesson";

describe("createLessonSchema", () => {
  const valid = {
    title: "Variables and types",
    content: "A variable is a named place to keep a value.",
  };

  it("accepts a valid lesson", () => {
    expect(createLessonSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a short title", () => {
    expect(
      createLessonSchema.safeParse({ ...valid, title: "Hi" }).success,
    ).toBe(false);
  });

  it("rejects content that is too short", () => {
    expect(
      createLessonSchema.safeParse({ ...valid, content: "Short" }).success,
    ).toBe(false);
  });

  it("trims spaces before checking the length", () => {
    expect(
      createLessonSchema.safeParse({ ...valid, title: "   ab   " }).success,
    ).toBe(false);
  });

  it("rejects a missing field", () => {
    expect(createLessonSchema.safeParse({ title: valid.title }).success).toBe(
      false,
    );
  });
});

describe("updateLessonSchema", () => {
  it("accepts a single field", () => {
    expect(updateLessonSchema.safeParse({ title: "New title" }).success).toBe(
      true,
    );
    expect(
      updateLessonSchema.safeParse({ content: "Content that is long enough." })
        .success,
    ).toBe(true);
  });

  it("rejects an empty body", () => {
    expect(updateLessonSchema.safeParse({}).success).toBe(false);
  });

  it("still validates the fields that are sent", () => {
    expect(updateLessonSchema.safeParse({ title: "Hi" }).success).toBe(false);
    expect(updateLessonSchema.safeParse({ content: "short" }).success).toBe(
      false,
    );
  });
});
