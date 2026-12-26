// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Program } from "@/interfaces";

/**
 * Locks the forward-compatibility contract for per-program theming: the backend does
 * not send `theme` yet, so the field is optional and every read must fall back to
 * "dark". If the fallback is ever dropped, `data-theme` goes undefined and the whole
 * ProgramVideos subtree loses its --theme-* tokens — a total loss of styling that no
 * type error would catch, since the attribute accepts anything.
 */

const allPrograms = vi.hoisted(() => ({
  current: {} as Record<string, Program>,
  isProgramsLoading: false,
}));

vi.mock("@/hooks/useAllPrograms", () => ({
  useAllPrograms: () => ({
    allPrograms: allPrograms.current,
    featuredPrograms: [],
    isProgramsLoading: allPrograms.isProgramsLoading,
  }),
}));

vi.mock("@/components/ProgramVideos/VideoPage", () => ({
  default: () => <div data-testid="video-page" />,
}));

const { default: ProgramVideos } = await import("@/components/ProgramVideos");

const program = (overrides: Partial<Program> = {}): Program =>
  ({
    _id: "p1",
    name: "A Program",
    details: undefined,
    videoTrailer: undefined,
    bannerImgSrc: undefined,
    squareImgSrc: undefined,
    posterImgSrc: undefined,
    availability: "Now Playing",
    hideFromPrograms: false,
    ...overrides,
  }) as Program;

const renderRoute = () =>
  render(
    <MemoryRouter initialEntries={["/program/watch/p1"]}>
      <Routes>
        <Route path="/program/watch/:_id" element={<ProgramVideos />} />
      </Routes>
    </MemoryRouter>,
  );

const renderWithProgram = async (p: Program) => {
  allPrograms.current = { p1: p };
  allPrograms.isProgramsLoading = false;
  render(
    <MemoryRouter initialEntries={["/program/watch/p1"]}>
      <Routes>
        <Route path="/program/watch/:_id" element={<ProgramVideos />} />
      </Routes>
    </MemoryRouter>,
  );
  return (await screen.findByTestId("video-page")).closest<HTMLElement>("[data-theme]");
};

afterEach(cleanup);

describe("ProgramVideos theming", () => {
  it("falls back to dark when the backend omits theme", async () => {
    const container = await renderWithProgram(program());
    expect(
      container?.dataset.theme,
      "the field ships before the backend sends it; without the fallback the tokens vanish",
    ).toBe("dark");
  });

  it("renders the program's theme when the backend sends one", async () => {
    const container = await renderWithProgram(program({ theme: "light" }));
    expect(container?.dataset.theme).toBe("light");
  });

  it("still renders dark when the backend sends dark explicitly", async () => {
    const container = await renderWithProgram(program({ theme: "dark" }));
    expect(container?.dataset.theme).toBe("dark");
  });
});

describe("ProgramVideos while the catalog is still loading", () => {
  afterEach(() => {
    allPrograms.current = {};
    allPrograms.isProgramsLoading = false;
  });

  it("does not call a valid program missing before the catalog arrives", () => {
    // The catalogue once defaulted to `{}`, which is truthy, so the first render of a cold direct
    // link found no program and went to the 404 page. The member owns the program; they simply
    // opened the link before the fetch resolved.
    allPrograms.current = {};
    allPrograms.isProgramsLoading = true;
    renderRoute();
    expect(
      screen.queryByText("There is no page here"),
      "a pending catalog fetch is not a missing program",
    ).toBeNull();
  });

  it("still shows 404 once the catalog has loaded and the program really is absent", () => {
    allPrograms.current = {};
    allPrograms.isProgramsLoading = false;
    renderRoute();
    expect(screen.getByText("There is no page here")).toBeTruthy();
  });
});
