// One place for contact details. Empty strings are hidden by the UI,
// so nothing placeholder ever shows on the live site.
export const SITE = {
  name: "Vasanthan A.",
  fullName: "vasanthan arutselvan",
  role: "AI Engineer",
  location: "Chennai",
  github: "", // not linked yet: code is available on request
  email: "vasanthan.prof@gmail.com",
  linkedin: "https://www.linkedin.com/in/vasanthan-arutselvan",
  upwork: "", // add before launch
} as const;

export function contactLinks(): { label: string; href: string; external: boolean }[] {
  const out: { label: string; href: string; external: boolean }[] = [];
  if (SITE.email) out.push({ label: "email", href: `mailto:${SITE.email}`, external: false });
  if (SITE.github) out.push({ label: "github", href: SITE.github, external: true });
  if (SITE.linkedin) out.push({ label: "linkedin", href: SITE.linkedin, external: true });
  if (SITE.upwork) out.push({ label: "upwork", href: SITE.upwork, external: true });
  return out;
}
