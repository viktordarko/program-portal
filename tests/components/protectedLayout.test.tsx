// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { LoggedInUser, ProgramsOfUser } from "@/interfaces";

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
    isUserError: false,
  },
}));

vi.mock("@/context/useAuth", () => ({ useAuth: () => auth.current }));
vi.mock("@/context/useUserQuery", () => ({ useUserQuery: () => userQuery.current }));

const { default: ProtectedLayout } = await import("@/components/ProtectedLayout");
const { useLoggedInUser } = await import("@/context/useLoggedInUser");

const owning = (...programIds: string[]): LoggedInUser["programs"] =>
  Object.fromEntries(
    programIds.map((programId) => [
      programId,
      { programId, expiryDate: "Lifetime Access" } satisfies ProgramsOfUser,
    ]),
  );

const member = (overrides: Partial<LoggedInUser> = {}): LoggedInUser =>
  ({ isActive: true, programs: owning(), ...overrides }) as LoggedInUser;

const Secret = () => <div data-testid="secret">{useLoggedInUser().isActive ? "in" : "?"}</div>;

/** Reports what the guard handed the page it bounced to. */
const Landing = () => {
  const state = useLocation().state as { from?: string } | null;
  return <div data-testid="landing" data-from={state?.from ?? ""} />;
};

const renderAt = (requiredPrograms?: string[], at = "/secret") =>
  render(
    <MemoryRouter initialEntries={[at]}>
      <Routes>
        <Route element={<ProtectedLayout requiredPrograms={requiredPrograms} />}>
          <Route path="secret" element={<Secret />} />
        </Route>
        <Route path="/" element={<Landing />} />
        <Route path="/userprofile" element={<div data-testid="profile" />} />
        <Route path="/notauthorized" element={<div data-testid="notauthorized" />} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  auth.current = { isAuthenticated: false, auth0Loading: false };
  userQuery.current = { user: undefined, isLoading: false, isUserError: false };
});
afterEach(cleanup);

describe("ProtectedLayout", () => {
  it("hands the attempted route to the page it bounces to", () => {
    // Signing in from a guarded route used to land on the landing page and stop there:
    // by the time the visitor reached a log-in button, the route they wanted was gone.
    // `useAuth.logIn` reads this back out and sends it to Auth0 as `appState.returnTo`.
    renderAt(undefined, "/secret?tab=notes");
    expect(screen.getByTestId("landing").dataset.from).toBe("/secret?tab=notes");
  });

  it("renders the route once the member is authenticated and active", () => {
    auth.current = { isAuthenticated: true, auth0Loading: false };
    userQuery.current = { user: member(), isLoading: false, isUserError: false };
    renderAt();
    expect(screen.getByTestId("secret")).toBeTruthy();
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

  it("stops waiting and redirects when the user lookup fails", () => {
    auth.current = { isAuthenticated: true, auth0Loading: false };
    userQuery.current = { user: undefined, isLoading: false, isUserError: true };
    renderAt();
    expect(screen.queryByTestId("secret")).toBeNull();
    expect(screen.getByTestId("landing"), "an errored lookup must not spin forever").toBeTruthy();
  });

  it("sends an unconfirmed account to the profile page", () => {
    auth.current = { isAuthenticated: true, auth0Loading: false };
    userQuery.current = { user: member({ isActive: false }), isLoading: false, isUserError: false };
    renderAt();
    expect(screen.queryByTestId("secret")).toBeNull();
    expect(screen.getByTestId("profile")).toBeTruthy();
  });

  describe("requiredPrograms", () => {
    beforeEach(() => {
      auth.current = { isAuthenticated: true, auth0Loading: false };
    });

    it("rejects a member who lacks one of the required programs", () => {
      userQuery.current = {
        user: member({ programs: owning("p1") }),
        isLoading: false,
        isUserError: false,
      };
      renderAt(["p1", "p2"]);
      expect(screen.queryByTestId("secret")).toBeNull();
      expect(screen.getByTestId("notauthorized")).toBeTruthy();
    });

    it("admits a member who holds every required program", () => {
      userQuery.current = {
        user: member({ programs: owning("p1", "p2") }),
        isLoading: false,
        isUserError: false,
      };
      renderAt(["p1", "p2"]);
      expect(screen.getByTestId("secret")).toBeTruthy();
    });
  });
});
