// Demo accounts let a visitor try the app without signing up.
// They live on a reserved email domain, so nobody can register with those addresses.

export const DEMO_EMAIL_DOMAIN = "demo.lms";

export const DEMO_ACCOUNTS = {
  STUDENT: {
    email: `demo-student@${DEMO_EMAIL_DOMAIN}`,
    name: "Demo Student",
  },
  INSTRUCTOR: {
    email: `demo-instructor@${DEMO_EMAIL_DOMAIN}`,
    name: "Demo Instructor",
  },
} as const;

// The demo student starts enrolled in this course (if it exists)
export const DEMO_STARTER_COURSE_SLUG = "html-and-css-foundations";

export function isDemoEmail(email: string) {
  return email.trim().toLowerCase().endsWith(`@${DEMO_EMAIL_DOMAIN}`);
}