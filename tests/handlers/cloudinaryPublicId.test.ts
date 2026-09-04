import { describe, expect, it } from "vitest";

import { publicIdFromUrl } from "@/components/ProgramWelcome/helpers/createCloudinaryImage";

/**
 * The welcome page re-derives a public id from a delivery URL so it can re-transform the image.
 * Its predecessor took the last two path segments, which worked only for assets exactly one
 * folder deep: this app's ids are two deep, so every welcome-page banner 404'd.
 */
describe("publicIdFromUrl", () => {
  const CDN = "https://res.cloudinary.com/demo-cloud/image/upload";

  it.each([
    [
      "a named transformation and two folders",
      `${CDN}/t_landingPage/portal/programs/banner-01`,
      "portal/programs/banner-01",
    ],
    ["no transformation at all", `${CDN}/portal/programs/banner-01`, "portal/programs/banner-01"],
    [
      "stacked transformations and a version",
      `${CDN}/t_landingPage/c_scale,w_1200/v1700000000/portal/programs/banner-01`,
      "portal/programs/banner-01",
    ],
    [
      "a single folder, the shape this replaced",
      `${CDN}/t_programImage/f_auto/v1700000000/logos/logo-white_abc123`,
      "logos/logo-white_abc123",
    ],
    ["an id at the root", `${CDN}/f_auto/banner`, "banner"],
    [
      "an extension",
      `${CDN}/t_landingPage/portal/shop/morning-mug.jpg`,
      "portal/shop/morning-mug.jpg",
    ],
  ])("reads %s", (_case, url, expected) => {
    expect(publicIdFromUrl(url)).toBe(expected);
  });

  it("keeps an id that only looks like a transformation", () => {
    // Four letters before the underscore, so it is a name, not a `c_fill`-style directive.
    expect(publicIdFromUrl(`${CDN}/team_photo`)).toBe("team_photo");
  });

  it("never strips the last segment, whatever it looks like", () => {
    expect(publicIdFromUrl(`${CDN}/t_landingPage/f_auto`)).toBe("f_auto");
  });

  it("returns a non-delivery string unchanged", () => {
    expect(publicIdFromUrl("portal/programs/banner-01")).toBe("portal/programs/banner-01");
    expect(publicIdFromUrl("")).toBe("");
  });
});
