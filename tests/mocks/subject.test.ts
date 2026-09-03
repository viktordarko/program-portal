import { describe, expect, it } from "vitest";

import { decodeDemoToken, encodeDemoToken, identityFromRequest } from "@/mocks/subject";

const request = (authorization?: string) =>
  new Request("http://demo.test/api/loginV2", {
    headers: authorization ? { Authorization: authorization } : {},
  });

describe("demo tokens", () => {
  it("round-trips an identity, non-ASCII names included", () => {
    const identity = {
      sub: "google-oauth2|1",
      email: "zoë@example.com",
      given_name: "Zoë",
      picture: "https://x/y.png",
    };
    expect(decodeDemoToken(encodeDemoToken(identity))).toEqual({
      ...identity,
      family_name: undefined,
      nickname: undefined,
    });
  });

  it("rejects anything that is not a demo token", () => {
    expect(decodeDemoToken("eyJhbGciOiJSUzI1NiJ9.e30.x")).toBeNull();
    expect(decodeDemoToken("demo:not*base64")).toBeNull();
    expect(decodeDemoToken(`demo:${btoa('{"sub":""}')}`)).toBeNull();
    expect(decodeDemoToken(`demo:${btoa("[1,2]")}`)).toBeNull();
  });

  it("reads only a Bearer header", () => {
    const token = encodeDemoToken({ sub: "guest", email: "guest@example.com" });
    expect(identityFromRequest(request(`Bearer ${token}`))?.sub).toBe("guest");
    expect(identityFromRequest(request(`Basic ${token}`))).toBeNull();
    expect(identityFromRequest(request())).toBeNull();
  });
});
