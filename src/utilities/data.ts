import type { SectionProps } from "@/interfaces";

/** Header navigation. `id` is the route's first segment, which is also how the active link is found. */
export const SECTIONS_DATA: SectionProps[] = [
  { id: "myprograms", label: "My films", authenticatedOnly: true },
  { id: "landing", label: "Directors" },
  { id: "memberships", label: "Passes" },
  { id: "about", label: "About" },
];

// User notes on videopage
export const ALLOWED_CHARACTERS = 500;
export const MAX_NOTES = 20;

// Profile Management
export const PROFILE_MANAGEMENT_FIELDS = [
  { id: "picture", label: "Profile picture" },
  { id: "given_name", label: "First name", validation: { required: true } },
  { id: "family_name", label: "Last name", validation: { required: true } },
  { id: "nickname", label: "Nickname (optional)" },
];
