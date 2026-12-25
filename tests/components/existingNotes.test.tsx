// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it } from "vitest";

import Notes from "@/components/ProgramVideos/ExtraOptions/Notes";

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

const note = (timestamp: number, content: string) => ({
  date: "1 Dec 2026",
  time: `00:00:0${timestamp}`,
  timestamp,
  content,
  videoUrl: "1",
});

it("keeps an edit in progress when another note is opened", () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <Notes
          notes={{ Film: [note(1, "The first"), note(2, "The second")] }}
          programId="film"
          selectedModule="Film"
          videoToPlay="1"
        />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  const first = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Note at 00:00:01" });
  const second = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Note at 00:00:02" });
  const [editFirst, editSecond] = screen.getAllByRole("button", { name: "Edit note" });
  if (!editFirst || !editSecond) throw new Error("Both notes should offer an edit.");

  fireEvent.click(editFirst);
  expect(document.activeElement).toBe(first);
  fireEvent.change(first, { target: { value: "The first, longer" } });
  fireEvent.click(editSecond);
  expect(document.activeElement).toBe(second);
  expect(first.value).toBe("The first, longer");
  expect(first.readOnly).toBe(false);
});
