// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";

import ProgramPage from "@/components/ProgramPage";
import UserPrograms from "@/components/UserPrograms";
import type { ProtectedOutletContext } from "@/context/useLoggedInUser";
import { catalogQuery } from "@/hooks/useAllPrograms";
import { CATALOG } from "@/mocks/seed";
import { GUEST_IDENTITY } from "@/mocks/subject";
import { newUserRecord, toLoggedInUser } from "@/mocks/users";

afterEach(cleanup);

const context: ProtectedOutletContext = {
  loggedInUser: toLoggedInUser(GUEST_IDENTITY, newUserRecord(GUEST_IDENTITY)),
};

const visit = (address: string) => {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(catalogQuery.queryKey, {
    allPrograms: CATALOG,
    featuredPrograms: { 1: null, 2: null, 3: null },
  });
  const router = createMemoryRouter(
    [
      {
        element: <Outlet context={context} />,
        children: [
          { path: "myprograms", element: <UserPrograms /> },
          { path: "program/:_id", element: <ProgramPage /> },
          { path: "landing/:slug", element: <p>A landing page</p> },
          { path: "memberships", element: <p>The passes</p> },
        ],
      },
    ],
    { initialEntries: [address] },
  );
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
};

const heading = async () => (await screen.findByRole("heading", { level: 1 })).textContent;

describe("My films", () => {
  it("shows a search from the address, accents or not", async () => {
    visit("/myprograms?q=hjalmarsson");
    expect(await heading()).toBe("Results for “hjalmarsson”");
    expect(screen.getByRole("link", { name: /Coffee Run/u })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Hjalti Hjálmarsson/u })).toBeTruthy();
  });

  it("says so when nothing matches", async () => {
    visit("/myprograms?q=jaws");
    expect(await screen.findByText("No film, director or series matches “jaws”.")).toBeTruthy();
  });

  it("finds a film whose ticket has ended", async () => {
    visit("/myprograms?q=glass+half");
    expect((await screen.findByRole("link", { name: /Glass Half/u })).textContent).toContain(
      "Locked",
    );
  });

  it("files what has ended under that name, not in the library", async () => {
    visit("/myprograms?q=glass+half");
    expect(await screen.findByRole("heading", { level: 2, name: "Ended" })).toBeTruthy();
    expect(screen.queryByRole("heading", { level: 2, name: "In the library" })).toBeNull();
  });

  it("keeps somebody who clears the search in the search box", async () => {
    const router = visit("/myprograms?q=coffee");
    const box = await screen.findByRole<HTMLInputElement>("combobox");
    expect(box.value).toBe("coffee");
    box.focus();
    fireEvent.change(box, { target: { value: "" } });
    expect(await heading()).toBe("My films");
    expect(router.state.location.search).toBe("");
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
    // And the box follows the address back.
    await act(() => router.navigate("/myprograms?q=koro"));
    expect(screen.getByRole<HTMLInputElement>("combobox").value).toBe("koro");
  });

  it("puts a typed search in the address", async () => {
    const router = visit("/myprograms");
    const box = await screen.findByRole("combobox");
    fireEvent.change(box, { target: { value: "caminandes" } });
    // The first suggestion, "Show all", is the one Enter takes.
    fireEvent.keyDown(box, { key: "Enter" });
    expect(await heading()).toBe("Results for “caminandes”");
    expect(router.state.location.search).toBe("?q=caminandes");
  });

  it("opens the one title a search can mean", async () => {
    const router = visit("/myprograms");
    const box = await screen.findByRole("combobox");
    fireEvent.change(box, { target: { value: "coffee" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(await heading()).toBe("Coffee Run");
    expect(router.state.location.pathname).toBe("/program/coffee-run");
  });

  it("opens a title picked from the suggestions", async () => {
    const router = visit("/myprograms");
    const box = await screen.findByRole("combobox");
    fireEvent.change(box, { target: { value: "coffee" } });
    fireEvent.click(await screen.findByRole("option", { name: /Coffee Run/u }));
    expect(await heading()).toBe("Coffee Run");
    expect(router.state.location.pathname).toBe("/program/coffee-run");
  });

  it("names a collection and the way back out of it", async () => {
    visit("/myprograms?combo=sardinia");
    expect(await heading()).toBe("Sardinia");
    const trail = within(screen.getByRole("navigation", { name: "Breadcrumb" }));
    expect(trail.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "My films",
      "Vincent Moon",
      "Sardinia",
    ]);
    expect(screen.getByRole("link", { name: /Mezzo Morra/iu }).textContent).toMatch(
      /Until \d+ \w+ \d{4}/u,
    );
  });
});

describe("/program/:id", () => {
  it("sends a collection to its shelf, or to the page that presents it", async () => {
    const held = visit("/program/caminandes");
    expect(await heading()).toBe("Caminandes");
    expect(held.state.location.search).toBe("?combo=caminandes");
    cleanup();
    const other = visit("/program/weekend-pass");
    expect(await screen.findByText("The passes")).toBeTruthy();
    expect(other.state.location.pathname).toBe("/memberships");
  });

  it("points at the film's own source when this site cannot play it", async () => {
    visit("/program/charge");
    const elsewhere = await screen.findByRole("link", { name: "Watch it at Blender Studio" });
    expect(elsewhere.getAttribute("href")).toBe("https://studio.blender.org/projects/charge/");
    expect(screen.queryByRole("link", { name: "See what each pass opens" })).toBeNull();
  });

  it("only offers the passes for a film that is on one", async () => {
    visit("/program/glass-half");
    expect(await screen.findByText(/Your ticket for this film has ended/u)).toBeTruthy();
    expect(screen.queryByRole("link", { name: "See what each pass opens" })).toBeNull();
  });
});
