// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { createMemoryRouter, Link, Outlet, RouterProvider } from "react-router-dom";
import { afterEach, expect, it } from "vitest";

import { useFocusOnNavigation } from "@/hooks/useFocusOnNavigation";

afterEach(cleanup);

const Layout = () => {
  const content = useRef<HTMLElement>(null);
  useFocusOnNavigation(content);
  return (
    <>
      <Link to="/films">Films</Link>
      <input aria-label="Search" />
      <main ref={content} tabIndex={-1}>
        <Outlet />
      </main>
    </>
  );
};

const open = () => {
  const router = createMemoryRouter([
    { element: <Layout />, children: [{ path: "*", element: <p>A page</p> }] },
  ]);
  render(<RouterProvider router={router} />);
  return (to: string) => act(() => router.navigate(to));
};

it("moves the focus to a new page, but not on the first one", async () => {
  const go = open();
  expect(document.activeElement).toBe(document.body);
  screen.getByRole("link").focus();
  await go("/films");
  expect(document.activeElement).toBe(screen.getByRole("main"));
});

it("leaves somebody who is typing where they are when only the query changes", async () => {
  const go = open();
  const field = screen.getByRole("textbox");
  field.focus();
  await go("/?q=koro");
  expect(document.activeElement).toBe(field);
});
