import { ProgramData } from "@/interfaces";

export const selectedProgram: ProgramData = {
  images: {
    bannerImgSrc: "https://res.cloudinary.com/demo/image/upload/t_landingPage/portal/gate-banner",
  },
  requirement: {
    _id: "tier3",
    name: "All-Access",
    type: "membership",
    details: "https://example.com/memberships",
    level: 3,
  },
  gradientColor: "black, var(--background-color-dark)",
};
