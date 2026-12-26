// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";

import NewNote from "@/components/ProgramVideos/ExtraOptions/NewNote";

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

const renderNote = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <NewNote programId="film" selectedModule="Film" canAddNote videoToPlay="1" />
      </MemoryRouter>
    </QueryClientProvider>,
  );

it.each([" ", "Enter"])("leaves %j to the text field while a note is being written", (key) => {
  // The whole box was one `role="button"` that cancelled Space and Enter to act like a button.
  // The text field sat inside it, so a note could not contain a space.
  renderNote();
  fireEvent.click(screen.getByRole("button", { name: /write a note/iu }));

  const field = screen.getByPlaceholderText("Write your note here.");
  const press = createEvent.keyDown(field, { key });
  fireEvent(field, press);
  expect(press.defaultPrevented).toBe(false);
});

it("gives the focus back to its button when a note is cancelled", () => {
  renderNote();
  fireEvent.click(screen.getByRole("button", { name: /write a note/iu }));
  fireEvent.click(screen.getByRole("button", { name: /cancel/iu }));
  expect(document.activeElement).toBe(screen.getByRole("button", { name: /write a note/iu }));
});

it("names the field, since a placeholder goes once something is typed", () => {
  renderNote();
  fireEvent.click(screen.getByRole("button", { name: /write a note/iu }));
  expect(screen.getByRole("textbox", { name: "New note" })).toBeTruthy();
});

const start = () => fireEvent.click(screen.getByRole("button", { name: /write a note/iu }));
const field = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "New note" });

describe("a draft", () => {
  it("is still there after a look at another page, without taking the focus", () => {
    renderNote();
    start();
    fireEvent.change(field(), { target: { value: "Half written" } });
    cleanup();
    renderNote();
    expect(field().value).toBe("Half written");
    expect(document.activeElement).toBe(document.body);
  });

  it("goes with the note it was cancelled with, and an empty one is not kept", () => {
    renderNote();
    start();
    fireEvent.change(field(), { target: { value: "Half written" } });
    fireEvent.click(screen.getByRole("button", { name: /cancel/iu }));
    cleanup();
    renderNote();
    start();
    expect(field().value).toBe("");
    cleanup();
    renderNote();
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});
