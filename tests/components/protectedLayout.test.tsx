// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { LoggedInUser } from "@/interfaces";

/**
 * The guard's whole job is that nothing downstream mounts before the check passes.
 * Its predecessor redirected from a `useEffect`, which runs after paint, so every
 * unauthorized visitor got one full render of the protected component first. Each case
 * here therefore asserts the *absence* of the protected content, not just the redirect.
 */

const auth = vi.hoisted(() => ({ current: { isAuthenticated: false, auth0Loading: false } }));
const userQuery = vi.hoisted(() => ({
  current: {
    user: undefined as LoggedInUser | undefined | null,
    isLoading: false,
  },
}));

vi.mock("@/context/useAuth", () => ({ useAuth: () => auth.current }));
vi.mock("@/context/useUserQuery", () => ({ useUserQuery: () => userQuery.current }));

const { default: ProtectedLayout } = await import("@/components/ProtectedLayout");
const { useLoggedInUser } = await import("@/context/useLoggedInUser");

const member = { _id: "member", programs: {} } as LoggedInUser;

const Secret = () => <div data-testid="secret">{useLoggedInUser()._id}</div>;

/** Reports what the guard handed the page it bounced to. */
const Landing = () => {
  const state = useLocation().state as { from?: string } | null;
  return <div data-testid="landing" data-from={state?.from ?? ""} />;
};

const renderAt = (at = "/secret") =>
  render(
    <MemoryRouter initialEntries={[at]}>
      <Routes>
        <Route element={<ProtectedLayout />}>
          <Route path="secret" element={<Secret />} />
        </Route>
        <Route path="/enter" element={<Landing />} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  auth.current = { isAuthenticated: false, auth0Loading: false };
  userQuery.current = { user: undefined, isLoading: false };
});
afterEach(cleanup);

describe("ProtectedLayout", () => {
  it("hands the attempted route to the door", () => {
    // A film link opened without a pass used to end on a page that never mentioned the film.
    // `/enter` reads this back out, for a guest and for `useAuth.logIn` alike.
    renderAt("/secret?tab=notes");
    expect(screen.getByTestId("landing").dataset.from).toBe("/secret?tab=notes");
  });

  it("renders the route once the member is known", () => {
    auth.current = { isAuthenticated: true, auth0Loading: false };
    userQuery.current = { user: member, isLoading: false };
    renderAt();
    expect(screen.getByTestId("secret").textContent).toBe("member");
  });

  it("holds while Auth0 is still resolving, without redirecting", () => {
    auth.current = { isAuthenticated: false, auth0Loading: true };
    renderAt();
    expect(screen.queryByTestId("secret")).toBeNull();
    expect(screen.queryByTestId("landing"), "a slow Auth0 is not a rejection").toBeNull();
  });

  it("redirects an unauthenticated visitor without rendering the route", () => {
    renderAt();
    expect(screen.queryByTestId("secret")).toBeNull();
    expect(screen.getByTestId("landing")).toBeTruthy();
  });

  it("holds during the window where the member is authenticated but the user has not resolved", () => {
    // A query that is enabled but has not begun fetching reports isLoading: false with
    // no data. Treating that as a failed lookup bounced real members to the landing page.
    auth.current = { isAuthenticated: true, auth0Loading: false };
    renderAt();
    expect(screen.queryByTestId("secret")).toBeNull();
    expect(screen.queryByTestId("landing"), "this is a pending lookup, not a rejection").toBeNull();
  });
});
