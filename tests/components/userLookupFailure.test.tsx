// @vitest-environment jsdom
import { QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";

import AppErrorBoundary from "@/components/ErrorBoundary";
import ProtectedLayout from "@/components/ProtectedLayout";
import { writeGuestFlag } from "@/context/guestMode";
import GuestModeProvider from "@/context/GuestModeProvider";
import { server } from "@/mocks/server";
import { queryClient } from "@/utilities/queryClient";

/**
 * A member whose profile did not load used to be bounced to the front page, or left with a
 * spinner, with nothing on screen to say so or to try again with.
 */
beforeAll(() => {
  vi.stubEnv("VITE_BACKEND_URL", "http://localhost");
  server.listen({ onUnhandledFrame: "error" });
});
beforeEach(() => {
  writeGuestFlag(true);
  // React logs every error a boundary catches; here that is the subject.
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  server.resetHandlers();
  queryClient.clear();
  localStorage.clear();
  vi.restoreAllMocks();
});
afterAll(() => {
  server.close();
  vi.unstubAllEnvs();
});

it("says the page did not load, and loads it on a second try", async () => {
  server.use(
    http.get("*/api/loginV2", () => HttpResponse.json({ message: "Down" }, { status: 503 }), {
      once: true,
    }),
  );
  render(
    <QueryClientProvider client={queryClient}>
      <GuestModeProvider>
        <MemoryRouter initialEntries={["/films"]}>
          <AppErrorBoundary>
            <Routes>
              <Route element={<ProtectedLayout />}>
                <Route path="films" element={<p>The films</p>} />
              </Route>
            </Routes>
          </AppErrorBoundary>
        </MemoryRouter>
      </GuestModeProvider>
    </QueryClientProvider>,
  );

  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(screen.getByText("Down")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText("The films")).toBeTruthy();
});
