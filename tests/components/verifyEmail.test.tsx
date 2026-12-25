// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

/** Auth0 is switched off by default, so nobody would notice this notice breaking by using the site. */
const auth = vi.hoisted(() => ({
  current: { auth0User: undefined as { email_verified?: boolean } | undefined },
}));
vi.mock("@/context/useAuth", () => ({ useAuth: () => auth.current }));

const { default: VerifyEmail } = await import("@/components/Passes/VerifyEmail");

afterEach(cleanup);

it("asks an account with an unverified address to confirm it", () => {
  auth.current = { auth0User: { email_verified: false } };
  render(<VerifyEmail />);
  expect(screen.getByRole("region", { name: "One more step" })).toBeTruthy();
});

it.each([
  ["a guest or a verified account", { email_verified: true }],
  ["a signed-out visitor", undefined],
])("shows nothing to %s", (_who, auth0User) => {
  auth.current = { auth0User };
  const { container } = render(<VerifyEmail />);
  expect(container.childElementCount).toBe(0);
});
