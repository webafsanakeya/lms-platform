import { test, expect } from "@playwright/test";

// Request-level checks: no browser UI, just the API contract.
test.describe("API security rules", () => {
  test("completing a lesson without a session returns 401", async ({ request }) => {
    const res = await request.post("/api/lessons/1/complete");
    expect(res.status()).toBe(401);
  });

  test("editing and deleting without a session returns 401", async ({ request }) => {
    const course = "/api/instructor/courses/some-course";
    expect((await request.patch(course, { data: { title: "Hacked" } })).status()).toBe(401);
    expect((await request.delete(course)).status()).toBe(401);
    expect(
      (await request.patch(`${course}/lessons/1`, { data: { title: "Hacked" } })).status(),
    ).toBe(401);
    expect((await request.delete(`${course}/lessons/1`)).status()).toBe(401);
  });

  test("a student cannot edit or delete courses and lessons (403)", async ({ request }) => {
    const login = await request.post("/api/demo-login", { data: { role: "STUDENT" } });
    expect(login.status()).toBe(200);

    const course = "/api/instructor/courses/some-course";
    expect((await request.patch(course, { data: { title: "Hacked" } })).status()).toBe(403);
    expect((await request.delete(course)).status()).toBe(403);
    expect((await request.delete(`${course}/lessons/1`)).status()).toBe(403);
  });

  test("an instructor gets 404 for a course that is not theirs", async ({ request }) => {
    const login = await request.post("/api/demo-login", { data: { role: "INSTRUCTOR" } });
    expect(login.status()).toBe(200);

    const course = "/api/instructor/courses/html-and-css-foundations";
    expect((await request.patch(course, { data: { title: "Hacked title" } })).status()).toBe(404);
    expect((await request.delete(course)).status()).toBe(404);
  });

  test("demo login refuses the ADMIN role", async ({ request }) => {
    const res = await request.post("/api/demo-login", { data: { role: "ADMIN" } });
    expect(res.status()).toBe(400);
  });

  test("registering with the reserved demo domain is rejected", async ({ request }) => {
    const res = await request.post("/api/register", {
      data: {
        name: "Fake Demo",
        email: `fake-${Date.now()}@demo.lms`,
        password: "Passw0rd-e2e-test",
      },
    });
    expect(res.status()).toBe(400);
  });

  test("six wrong logins in a row get rate limited (429)", async ({ request }) => {
    const email = `ratelimit-${Date.now()}@example.com`;
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const res = await request.post("/api/login", {
        data: { email, password: "wrong-password-123" },
      });
      statuses.push(res.status());
    }
    expect(statuses.slice(0, 5).every((s) => s === 401)).toBe(true);
    expect(statuses[5]).toBe(429);
  });
});