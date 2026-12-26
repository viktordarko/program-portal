// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * `Auth0Provider` throws on an empty domain, so a deploy without a tenant used to render the
 * error page and nothing else while every unit test stayed green. The provider is now left out
 * instead, and these pin what the rest of the app sees when it is.
 */
beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

const renderUseAuth = async () => {
  const { useAuth } = await import("@/context/useAuth");
  const { useGuestMode } = await import("@/context/guestMode");
  const { default: GuestModeProvider } = await import("@/context/GuestModeProvider");
  const client = new QueryClient();
  return renderHook(() => ({ auth: useAuth(), guest: useGuestMode() }), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <GuestModeProvider>{children}</GuestModeProvider>
        </MemoryRouter>
      </QueryClientProvider>
    ),
  });
};

describe("without an Auth0 tenant", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_AUTH0_DOMAIN", "");
    vi.stubEnv("VITE_AUTH0_CLIENT_ID", "");
  });

  it("reports sign-in as unavailable", async () => {
    const { AUTH0_ENABLED } = await import("@/config/auth");
    expect(AUTH0_ENABLED).toBe(false);
  });

  it("settles as signed out instead of loading for ever", async () => {
    const { result } = await renderUseAuth();
    expect(result.current.auth.auth0Loading).toBe(false);
    expect(result.current.auth.isAuthenticated).toBe(false);
    expect(() => result.current.auth.logIn()).not.toThrow();
  });

  it("still signs a guest in, with a token the mock API accepts", async () => {
    const { result } = await renderUseAuth();
    act(() => result.current.guest.enterGuest());
    expect(result.current.auth.isAuthenticated).toBe(true);
    await expect(result.current.auth.getAccessTokenSilently()).resolves.toMatch(/^demo:/u);
  });
});

it("needs both the domain and the client id", async () => {
  vi.stubEnv("VITE_AUTH0_DOMAIN", "your-tenant.us.auth0.com");
  vi.stubEnv("VITE_AUTH0_CLIENT_ID", "");
  const { AUTH0_ENABLED } = await import("@/config/auth");
  expect(AUTH0_ENABLED).toBe(false);
});
