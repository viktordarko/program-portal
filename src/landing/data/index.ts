import { expandMedia } from "@/config/cloudinary";

import type { SignUpPageData, TestimonialsData } from "../types";

/**
 * Signup copy and testimonial galleries, one document per landing page. The original fetched
 * these from `/data/...` with a fallback file; here they are dynamic imports, and the
 * fallback is the `default` entry.
 */
const SIGNUP_DATA = {
  default: () => import("./signup-default.json"),
  "program-a": () => import("./signup-program-a.json"),
  "tier-3": () => import("./signup-tier-3.json"),
} as const;

const TESTIMONIALS_DATA = {
  "program-a": () => import("./testimonials-program-a.json"),
} as const;

export type SignUpSlug = keyof typeof SIGNUP_DATA;
export type TestimonialsSlug = keyof typeof TESTIMONIALS_DATA;

export const isTestimonialsSlug = (slug: string | undefined): slug is TestimonialsSlug =>
  slug !== undefined && slug in TESTIMONIALS_DATA;

const isSignUpSlug = (slug: string | null | undefined): slug is SignUpSlug =>
  slug !== null && slug !== undefined && slug in SIGNUP_DATA;

const resolveSignupSlug = (slug: string | null | undefined): SignUpSlug =>
  isSignUpSlug(slug) ? slug : "default";

export const loadSignUpData = async (slug: string | null | undefined): Promise<SignUpPageData> => {
  const loaded = await SIGNUP_DATA[resolveSignupSlug(slug)]();
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- JSON widens literals; shape covered by tests
  return expandMedia(loaded.default as SignUpPageData);
};

export const loadTestimonials = async (slug: TestimonialsSlug): Promise<TestimonialsData> => {
  const loaded = await TESTIMONIALS_DATA[slug]();
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- JSON widens literals; shape covered by tests
  return expandMedia(loaded.default as TestimonialsData);
};
