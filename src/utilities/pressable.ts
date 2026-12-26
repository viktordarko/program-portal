import type { KeyboardEvent, MouseEvent } from "react";

interface PressableOptions {
  /** Announced name, when the element's own text is not descriptive enough. */
  label?: string;
  /** Set for toggles, so assistive tech announces the current state. */
  pressed?: boolean;
  /**
   * Whether a pointer click may focus the element. Defaults to `true`, matching what a
   * real control does. Set `false` on a self-contained toggle — an SVG checkbox, say —
   * where the focus a click leaves behind reads as a stuck selection rather than as
   * "this is where the keyboard is". Only safe when the element has no focusable
   * descendants: suppressing the default stops a click focusing anything inside it too.
   */
  focusOnPointer?: boolean;
}

/**
 * Makes a non-interactive element operable by keyboard.
 *
 * A large part of this app's UI hangs click handlers on `<div>`, `<h3>`, `<h4>`, `<img>`
 * and SVG icons. On desktop those are the *only* path to the feature — the module list,
 * the completion checkboxes, the video picker, the content tabs, the new-note trigger —
 * so a keyboard-only member could not operate the product at all. The mobile layout uses
 * real buttons, which is why this stayed invisible to anyone testing on a phone.
 *
 * A real `<button>` is still the better answer wherever the layout can absorb one; this
 * exists so the fix is one implementation rather than seven hand-rolled ones, and so it
 * carries no risk of shifting the layout it is retrofitted onto.
 *
 * `stopPropagation` matters: these elements nest (a checkbox inside a module row), and
 * without it one keypress would fire both handlers.
 */
export const pressable = (
  onPress: () => void,
  { label, pressed, focusOnPointer = true }: PressableOptions = {},
) => ({
  role: "button",
  tabIndex: 0,
  "aria-label": label,
  "aria-pressed": pressed,
  onMouseDown: focusOnPointer
    ? undefined
    : (event: MouseEvent) => {
        event.preventDefault();
      },
  onKeyDown: (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    // Key presses bubble. One made inside a descendant, a text field above all, is that
    // element's own: cancelling it here is how the notes editor lost its space bar.
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    event.stopPropagation();
    onPress();
  },
});
