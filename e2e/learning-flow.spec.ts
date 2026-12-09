import { test, expect, type Page } from "@playwright/test";

// Self-contained: the instructor creates its own course through the UI and the
// student registers with a unique email, so the test never depends on seed data.
const runId = Date.now().toString();
const courseTitle = `E2E Course ${runId}`;
const editedCourseTitle = `E2E Course ${runId} edited`;
const lessonTitle = `E2E Lesson ${runId}`;
const editedLessonTitle = `E2E Lesson ${runId} edited`;
const secondLessonTitle = `E2E Second ${runId}`;
const studentEmail = `e2e-${runId}@example.com`;
const studentPassword = "Passw0rd-e2e-test";

let createdSlug: string | null = null;

async function logout(page: Page) {
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL(/\/login/);
}

// Runs even when the test fails, so the shared demo instructor never fills up
// with leftover courses (it is limited to 20).
test.afterEach(async ({ page }) => {
  if (!createdSlug) return;
  await page.request.post("/api/demo-login", { data: { role: "INSTRUCTOR" } });
  await page.request.delete(`/api/instructor/courses/${createdSlug}`);
  createdSlug = null;
});

test("instructor manages a course, student enrolls and completes a lesson", async ({
  page,
}) => {
  test.setTimeout(120_000);

  // 1) Instructor (demo login) creates and publishes a course
  await page.goto("/login");
  await page.getByRole("button", { name: "Try as an instructor" }).click();
  await expect(page).toHaveURL(/\/instructor/);

  await page.goto("/instructor/courses/new");
  await page.locator("#title").fill(courseTitle);
  await page
    .locator("#description")
    .fill(
      "A course created by the Playwright end-to-end test to check the full learning flow.",
    );
  await page.locator("#price").fill("0");
  await page.getByLabel(/Publish now/).check();
  await page.getByRole("button", { name: "Create course" }).click();
  await expect(page).toHaveURL(/\/instructor$/);

  // The slug comes from the title, so the run id is inside the link.
  const manageLink = page
    .locator(`a[href*="${runId}"][href$="/lessons"]`)
    .first();
  await expect(manageLink).toBeVisible();
  const lessonsHref = await manageLink.getAttribute("href");
  const slug = lessonsHref!.split("/")[3];
  createdSlug = slug;

  // 2) Instructor edits the course. The slug (public URL) must stay the same.
  const courseCard = page.locator("li").filter({ hasText: courseTitle });
  await expect(courseCard.getByRole("link", { name: "Edit" })).toBeVisible();
  await page.goto(`/instructor/courses/${slug}/edit`);
  await expect(page.getByRole("heading", { name: /^Edit / })).toBeVisible();
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill(editedCourseTitle);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(/\/instructor$/);
  await expect(
    page.locator("li").filter({ hasText: editedCourseTitle }),
  ).toBeVisible();

  // 3) Instructor adds two lessons, edits the first and deletes the second
  await page
    .locator("li")
    .filter({ hasText: editedCourseTitle })
    .getByRole("link", { name: "Manage lessons" })
    .click();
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

  await page.locator("#lesson-title").fill(secondLessonTitle);
  await page
    .locator("#lesson-content")
    .fill("A second lesson that the test deletes again later on.");
  await page.getByRole("button", { name: "Add lesson" }).click();
  await expect(page.getByText(secondLessonTitle).first()).toBeVisible();

  // edit lesson 1
  const editLink = page
    .locator("li")
    .filter({ hasText: lessonTitle })
    .getByRole("link", { name: "Edit" });
  const editHref = await editLink.getAttribute("href");
  expect(editHref).toMatch(/\/lessons\/\d+\/edit$/);
  await page.goto(editHref!);
  await expect(page.locator("#lesson-title")).toBeVisible();
  await page.locator("#lesson-title").fill(editedLessonTitle);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(
    new RegExp(`/instructor/courses/${slug}/lessons$`),
  );
  await expect(page.getByText(editedLessonTitle).first()).toBeVisible();

  // delete lesson 2 (two-step confirm)
  const secondRow = page.locator("li").filter({ hasText: secondLessonTitle });
  await secondRow.getByRole("button", { name: "Delete" }).click();
  await secondRow.getByRole("button", { name: "Yes, delete" }).click();
  await expect(page.getByText(secondLessonTitle)).toHaveCount(0);
  await expect(page.getByText("1 lesson", { exact: true })).toBeVisible();

  await page.goto("/instructor");
  await logout(page);

  // 4) Student registers (lands on /login or /dashboard depending on auto-login)
  await page.goto("/register");
  await page.locator("#name").fill("E2E Student");
  await page.locator("#email").fill(studentEmail);
  await page.locator("#password").fill(studentPassword);
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page).toHaveURL(/\/(login|dashboard)/);

  if (page.url().includes("/login")) {
    await page.locator("#email").fill(studentEmail);
    await page.locator("#password").fill(studentPassword);
    await page.getByRole("button", { name: "Log in" }).click();
  }
  await expect(page).toHaveURL(/\/dashboard/);

  // 5) Enroll. The public URL still works and shows the edited title.
  await page.goto(`/courses/${slug}`);
  await expect(
    page.getByRole("heading", { name: editedCourseTitle }),
  ).toBeVisible();
  await expect(page.getByText("Enroll to unlock")).toBeVisible();
  await page.getByRole("button", { name: "Enroll now" }).click();
  await expect(page.getByText("✓ You are enrolled")).toBeVisible();

  // 6) Open the (edited) lesson and mark it complete
  await page.getByRole("link", { name: new RegExp(editedLessonTitle) }).click();
  await expect(page).toHaveURL(new RegExp(`/courses/${slug}/lessons/1`));
  await page.getByRole("button", { name: "Mark as complete" }).click();
  await expect(page.getByText("✓ Completed")).toBeVisible();

  // 7) Dashboard reflects the progress
  await page.goto("/dashboard");
  const stat = page.getByText("Lessons completed").locator("..");
  await expect(stat).toContainText("1");
});
