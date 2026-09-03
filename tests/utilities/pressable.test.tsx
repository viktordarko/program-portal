// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { pressable } from "@/utilities/pressable";

/** A press handler these cases do not care about. */
const noop = () => {
  /* intentionally empty */
};

afterEach(cleanup);

describe("pressable", () => {
  it("exposes the element as a button to assistive tech and puts it in the tab order", () => {
    render(<div data-testid="target" {...pressable(noop)} />);
    const el = screen.getByTestId("target");
    expect(el.getAttribute("role")).toBe("button");
    expect(el.tabIndex).toBe(0);
  });

  it.each(["Enter", " "])("activates on %s", (key) => {
    const onPress = vi.fn();
    render(<div data-testid="target" {...pressable(onPress)} />);
    fireEvent.keyDown(screen.getByTestId("target"), { key });
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it.each(["Tab", "a", "Escape", "ArrowDown"])("ignores %s", (key) => {
    const onPress = vi.fn();
    render(<div data-testid="target" {...pressable(onPress)} />);
    fireEvent.keyDown(screen.getByTestId("target"), { key });
    expect(onPress).not.toHaveBeenCalled();
  });

  it("does not also fire the enclosing control when the inner one is pressed", () => {
    // The checkbox sits inside the module row, and both are pressable. Without
    // stopPropagation a single Enter would toggle completion *and* expand the module.
    const outer = vi.fn();
    const inner = vi.fn();
    render(
      <div {...pressable(outer)}>
        <span data-testid="inner" {...pressable(inner)} />
      </div>,
    );
    fireEvent.keyDown(screen.getByTestId("inner"), { key: "Enter" });
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer, "the keypress must not bubble to the row behind it").not.toHaveBeenCalled();
  });

  it("announces toggle state when one is given, and omits it otherwise", () => {
    const { rerender } = render(<div data-testid="t" {...pressable(noop, { pressed: true })} />);
    expect(screen.getByTestId("t").getAttribute("aria-pressed")).toBe("true");

    rerender(<div data-testid="t" {...pressable(noop)} />);
    expect(screen.getByTestId("t").hasAttribute("aria-pressed")).toBe(false);
  });

  it("carries an explicit label when the element has no readable text of its own", () => {
    render(<div {...pressable(noop, { label: "Mark module complete" })} />);
    expect(screen.getByRole("button", { name: "Mark module complete" })).toBeTruthy();
  });

  it("lets a pointer click focus the element by default", () => {
    render(<div data-testid="t" {...pressable(noop)} />);
    const cancelled = !fireEvent.mouseDown(screen.getByTestId("t"));
    expect(cancelled, "a plain pressable must behave like any other control").toBe(false);
  });

  it("keeps a pointer click from focusing an opted-out toggle", () => {
    // The module checkboxes: clicking one left a focus ring behind that read as a stuck
    // selection. Keyboard focus is untouched — only the pointer's default is cancelled.
    render(<div data-testid="t" {...pressable(noop, { focusOnPointer: false })} />);
    const cancelled = !fireEvent.mouseDown(screen.getByTestId("t"));
    expect(cancelled).toBe(true);
  });

  it("still fires on Enter when pointer focus is suppressed", () => {
    const onPress = vi.fn();
    render(<div data-testid="t" {...pressable(onPress, { focusOnPointer: false })} />);
    fireEvent.keyDown(screen.getByTestId("t"), { key: "Enter" });
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
