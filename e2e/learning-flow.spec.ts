import { test, expect, type Page } from "@playwright/test";

// Self-contained: the instructor creates its own course through the UI and the
// student registers with a unique email, so the test never depends on seed data.
const runId = Date.now().toString();
const courseTitle = `E2E Course ${runId}`;
const lessonTitle = `E2E Lesson ${runId}`;
const studentEmail = `e2e-${runId}@example.com`;
const studentPassword = "Passw0rd-e2e-test";

async function logout(page: Page) {
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/\/login/);
}

test("instructor publishes a course, student enrolls and completes a lesson", async ({
  page,
}) => {
  // 1) Instructor (demo login) creates and publishes a course with one lesson
  await page.goto("/login");
  await page.getByRole("button", { name: "Try as an instructor" }).click();
  await expect(page).toHaveURL(/\/instructor/);

  await page.goto("/instructor/courses/new");
  await page.getByLabel("Title").fill(courseTitle);
  await page
    .getByLabel("Description")
    .fill(
      "A course created by the Playwright end-to-end test to check the full learning flow.",
    );
  await page.getByLabel(/Price/i).fill("0");
  await page.getByLabel(/Publish now/i).check();
  await page.getByRole("button", { name: "Create course" }).click();
  await expect(page).toHaveURL(/\/instructor$/);

  // The slug comes from the title, so the run id is inside the link.
  const manageLink = page
    .locator(`a[href*="${runId}"][href$="/lessons"]`)
    .first();
  await expect(manageLink).toBeVisible();
  const lessonsHref = await manageLink.getAttribute("href");
  const slug = lessonsHref!.split("/")[3];
  await manageLink.click();
  await expect(page).toHaveURL(
    new RegExp(`/instructor/courses/${slug}/lessons`),
  );

  await page.locator("#lesson-title").fill(lessonTitle);
  await page
    .locator("#lesson-content")
    .fill(
      "This lesson text is long enough to pass validation in the E2E test.",
    );
  await page.getByRole("button", { name: "Add lesson" }).click();
  await expect(page.getByText(lessonTitle).first()).toBeVisible();

  await page.goto("/instructor");
  await logout(page);

  // 2) Student registers (lands on /login or /dashboard depending on auto-login)
  await page.goto("/register");
  await page.getByLabel("Name").fill("E2E Student");
  await page.getByLabel("Email").fill(studentEmail);
  await page.getByLabel("Password").fill(studentPassword);
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page).toHaveURL(/\/(login|dashboard)/);

  if (page.url().includes("/login")) {
    await page.getByLabel("Email").fill(studentEmail);
    await page.getByLabel("Password").fill(studentPassword);
    await page.getByRole("button", { name: "Log in" }).click();
  }
  await expect(page).toHaveURL(/\/dashboard/);

  // 3) Enroll
  await page.goto(`/courses/${slug}`);
  await expect(page.getByText("Enroll to unlock")).toBeVisible();
  await page.getByRole("button", { name: "Enroll now" }).click();
  await expect(page.getByText("✓ You are enrolled")).toBeVisible();

  // 4) Open the lesson and mark it complete
  await page.getByRole("link", { name: new RegExp(lessonTitle) }).click();
  await expect(page).toHaveURL(new RegExp(`/courses/${slug}/lessons/1`));
  await page.getByRole("button", { name: "Mark as complete" }).click();
  await expect(page.getByText("✓ Completed")).toBeVisible();

  // 5) Dashboard reflects the progress
  await page.goto("/dashboard");
  const stat = page.getByText("Lessons completed").locator("..");
  await expect(stat).toContainText("1");
});
