import { ProgramData } from "@/interfaces";

import { asset } from "./cloudinary";
import { site } from "./site";

/**
 * The membership a visitor needs before the portal's navigation opens up. The level here
 * is compared against `MEMBERSHIP_TIERS` in `handleMembershipLevel`; `details` is where
 * the "learn more" links send someone who does not hold it.
 */
export const ACCESS_GATE: ProgramData = {
  images: {
    bannerImgSrc: asset(site.assets.gateBanner, "landingPage"),
  },
  requirement: {
    _id: "tier-3",
    name: "All-Access",
    type: "membership",
    details: "/landing/tier-3",
    level: 3,
  },
  gradientColor: "black, var(--background-color-dark)",
};
