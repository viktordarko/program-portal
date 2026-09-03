import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";

import type { Note, VideosFetchedObject } from "@/components/ProgramVideos/interfaces";
import type { LoggedInUser, Product, Program } from "@/interfaces";
import { server } from "@/mocks/server";
import { memoryStorage, setStorage } from "@/mocks/store";
import { type DemoIdentity, encodeDemoToken, GUEST_IDENTITY } from "@/mocks/subject";

/**
 * The contract the portal's fetch hooks were written against, replayed through the MSW
 * handlers in Node. The hooks themselves are untouched, so what matters here is that each
 * route answers with the status code and body shape the hook switches on.
 */

const ORIGIN = "http://demo.test";

const MEMBER: DemoIdentity = {
  sub: "auth0|member-1",
  email: "member@example.com",
  given_name: "Mara",
  family_name: "Quinn",
  nickname: "mara",
};

const bearer = (identity: DemoIdentity = GUEST_IDENTITY) => ({
  Authorization: `Bearer ${encodeDemoToken(identity)}`,
});

const api = (path: string, init?: RequestInit) => fetch(`${ORIGIN}/api${path}`, init);

const send = (method: string, path: string, body: unknown, identity = GUEST_IDENTITY) =>
  api(path, {
    method,
    headers: { ...bearer(identity), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const videos = (programId: string, combo = "", identity = GUEST_IDENTITY) =>
  api(`/get-videos/${programId}${combo ? `?combo=${combo}` : ""}`, { headers: bearer(identity) });

const login = async (identity = GUEST_IDENTITY) => {
  const response = await api("/loginV2", { headers: bearer(identity) });
  return ((await response.json()) as { user: LoggedInUser }).user;
};

const addNote = (content: string, identity = GUEST_IDENTITY) =>
  send(
    "POST",
    "/add-note",
    {
      programId: "program-lifetime",
      selectedModule: "module1",
      videoTimeStamp: "00:01:30",
      content,
      videoUrl: "1084537",
    },
    identity,
  );

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
beforeEach(() => setStorage(memoryStorage()));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("GET /api/loginV2", () => {
  it("answers 401 to a missing bearer and to a real-looking JWT", async () => {
    expect((await api("/loginV2")).status).toBe(401);
    const jwt = await api("/loginV2", {
      headers: { Authorization: "Bearer eyJhbGciOiJSUzI1NiJ9.e30.x" },
    });
    expect(jwt.status).toBe(401);
  });

  it("seeds every identity with the same grants and its own profile", async () => {
    const guest = await login();
    expect(guest).toMatchObject({ _id: "guest", isActive: true, confirmed: true });
    expect(Object.keys(guest.programs)).toContain("tier-3");
    expect(guest.customExpiryDates).toEqual({ "program-pending-active": "same" });

    const member = await login(MEMBER);
    expect(member).toMatchObject({
      _id: MEMBER.sub,
      email: MEMBER.email,
      given_name: "Mara",
      confirmed: false,
    });
    expect(member.programs).toEqual(guest.programs);
  });
});

describe("catalog and products", () => {
  it("serves the catalog without modules and honours If-None-Match", async () => {
    const first = await api("/get-all-programs-and-featured");
    expect(first.status).toBe(200);
    const etag = first.headers.get("ETag");
    expect(etag).toMatch(/^"[0-9a-f]{8}"$/u);

    const body = (await first.json()) as {
      allPrograms: Program[];
      featuredPrograms: Record<string, string | null>;
    };
    expect(body.allPrograms.length).toBeGreaterThan(10);
    expect(body.allPrograms.every((program) => program.modules === undefined)).toBe(true);
    expect(body.featuredPrograms).toEqual({ 1: "program-a", 2: "program-lifetime", 3: null });

    const second = await api("/get-all-programs-and-featured", {
      headers: { "If-None-Match": etag ?? "" },
    });
    expect(second.status).toBe(304);
  });

  it("serves products with an ETag and one category outside the shop's order", async () => {
    const response = await api("/get-products");
    expect(response.status).toBe(200);
    expect(response.headers.get("ETag")).toBeTruthy();
    const { allProducts } = (await response.json()) as { allProducts: Product[] };
    expect(allProducts.length).toBeGreaterThanOrEqual(6);
    expect(allProducts.some((product) => product.category === "tote")).toBe(true);
  });

  it("returns welcome fields only for programs that carry them", async () => {
    expect((await api("/get-welcome-program/program-b")).status).toBe(200);
    expect((await api("/get-welcome-program/program-a")).status).toBe(404);
  });
});

describe("GET /api/get-videos/:id", () => {
  it("requires a bearer", async () => {
    expect((await api("/get-videos/program-lifetime")).status).toBe(401);
  });

  // [program, combo, status] — one row per rule the server enforced.
  it.each([
    ["program-a", "bundle-b,bundle-a,tier-3", 200],
    ["program-a", "bundle-a,tier-3", 403],
    ["program-a", "bundle-b,tier-3", 403],
    ["program-a", "nope", 403],
    ["program-a", "", 402],
    ["program-b", "tier-2", 402],
    ["program-lifetime", "", 200],
    ["program-lifetime", "bundle-a,tier-3", 200],
    ["program-dated", "", 200],
    ["program-past", "", 402],
    ["program-default", "", 200],
    ["program-default-unresolved", "", 402],
    ["program-pending-active", "tier-3", 200],
    ["program-pending-locked", "tier-3", 402],
    ["program-soon", "tier-3", 204],
    ["program-light", "tier-3", 200],
    ["program-legacy", "bundle-expired", 402],
    ["program-late", "bundle-expired", 402],
    ["program-archive-1", "bundle-retired", 200],
    ["program-bonus", "", 200],
    ["program-no-modules", "", 204],
    ["nope", "", 402],
  ])("%s via %o answers %i", async (programId, combo, expected) => {
    expect((await videos(programId, combo)).status).toBe(expected);
  });

  it("returns modules, progress and notes for a granted program", async () => {
    const response = await videos("program-a", "bundle-b,bundle-a,tier-3");
    const body = (await response.json()) as VideosFetchedObject;
    expect(Object.keys(body.data ?? {})).toEqual(
      expect.arrayContaining(["welcomeCall", "module1", "module2", "bonusCall1"]),
    );
    expect(body.modulesStatus).toEqual({});
    expect(body.notes).toEqual({});
  });
});

describe("notes", () => {
  it("adds, edits and deletes a note, and keeps it between requests", async () => {
    const created = await addNote("First thought at ninety seconds");
    expect(created.status).toBe(201);
    const { note } = (await created.json()) as { note: Note };
    expect(note).toMatchObject({ time: "00:01:30", content: "First thought at ninety seconds" });
    expect(typeof note.timestamp).toBe("number");

    const afterAdd = (await (await videos("program-lifetime")).json()) as VideosFetchedObject;
    expect(afterAdd.notes.module1).toHaveLength(1);

    const edited = await send("PATCH", "/edit-note", {
      programId: "program-lifetime",
      selectedModule: "module1",
      noteId: note.timestamp,
      content: "Second thought",
    });
    expect(edited.status).toBe(200);
    expect(await edited.json()).toMatchObject({ data: "Second thought" });

    const deleted = await send("DELETE", "/delete-note", {
      programId: "program-lifetime",
      selectedModule: "module1",
      noteId: note.timestamp,
    });
    expect(deleted.status).toBe(200);

    const afterDelete = (await (await videos("program-lifetime")).json()) as VideosFetchedObject;
    expect(afterDelete.notes.module1).toEqual([]);
  });

  it("answers 404 for an unchanged edit, an unknown note and a repeated delete", async () => {
    const { note } = (await (await addNote("Keep me")).json()) as { note: Note };
    const unchanged = await send("PATCH", "/edit-note", {
      programId: "program-lifetime",
      selectedModule: "module1",
      noteId: note.timestamp,
      content: "Keep me",
    });
    expect(unchanged.status).toBe(404);
    const unknown = await send("PATCH", "/edit-note", {
      programId: "program-lifetime",
      selectedModule: "module1",
      noteId: 1,
      content: "Nothing here",
    });
    expect(unknown.status).toBe(404);

    const body = {
      programId: "program-lifetime",
      selectedModule: "module1",
      noteId: note.timestamp,
    };
    expect((await send("DELETE", "/delete-note", body)).status).toBe(200);
    expect((await send("DELETE", "/delete-note", body)).status).toBe(404);
  });

  it("rejects an over-long note and a missing field with 400", async () => {
    expect((await addNote("x".repeat(501))).status).toBe(400);
    const missing = await send("POST", "/add-note", {
      programId: "program-lifetime",
      content: "no module",
    });
    expect(missing.status).toBe(400);
  });

  it("keeps notes per identity", async () => {
    await addNote("Guest note");
    const member = (await (
      await videos("program-lifetime", "", MEMBER)
    ).json()) as VideosFetchedObject;
    expect(member.notes).toEqual({});
  });
});

describe("PATCH /api/update-completed-modules/", () => {
  const body = { programId: "program-lifetime", modulesStatus: { module1: true } };

  it("stores the map, answers 304 to a no-op, and reflects it on the watch page", async () => {
    expect((await send("PATCH", "/update-completed-modules/", body)).status).toBe(200);
    expect((await send("PATCH", "/update-completed-modules/", body)).status).toBe(304);
    const page = (await (await videos("program-lifetime")).json()) as VideosFetchedObject;
    expect(page.modulesStatus).toEqual({ module1: true });
  });

  it("rejects a malformed map", async () => {
    const malformed = await send("PATCH", "/update-completed-modules/", {
      programId: "program-lifetime",
      modulesStatus: { module1: "yes" },
    });
    expect(malformed.status).toBe(400);
  });
});

describe("PATCH /api/update-user", () => {
  it("applies a change, answers 409 to a no-op, and shows it on the next login", async () => {
    expect((await send("PATCH", "/update-user", { nickname: "Wanderer" })).status).toBe(200);
    expect((await send("PATCH", "/update-user", { nickname: "Wanderer" })).status).toBe(409);
    expect((await send("PATCH", "/update-user", { emailConsent: true })).status).toBe(409);
    expect((await login()).nickname).toBe("Wanderer");
  });

  it("confirms an account the way the welcome-page form does", async () => {
    expect((await login(MEMBER)).confirmed).toBe(false);
    const confirm = await send(
      "PATCH",
      "/update-user",
      { given_name: "Mara", family_name: "Quinn", confirmed: true, email: MEMBER.email },
      MEMBER,
    );
    expect(confirm.status).toBe(200);
    expect((await login(MEMBER)).confirmed).toBe(true);
  });
});

describe("POST /api/upload-user-image", () => {
  const PNG_1X1 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

  it("answers with a data URL instead of a Cloudinary URL", async () => {
    const form = new FormData();
    form.append(
      "file",
      new File([Buffer.from(PNG_1X1, "base64")], "avatar.png", { type: "image/png" }),
    );
    form.append("cloudinaryFolder", "profile-photos");
    const response = await api("/upload-user-image", {
      method: "POST",
      headers: bearer(),
      body: form,
    });
    expect(response.status).toBe(200);
    const { imageUrl } = (await response.json()) as { imageUrl: string };
    expect(imageUrl.startsWith("data:image/png;base64,")).toBe(true);
  });

  it("answers 400 without a file", async () => {
    const form = new FormData();
    form.append("cloudinaryFolder", "profile-photos");
    const response = await api("/upload-user-image", {
      method: "POST",
      headers: bearer(),
      body: form,
    });
    expect(response.status).toBe(400);
  });
});

describe("POST /api/sign-up-email", () => {
  it("acknowledges a submission and rejects a malformed one", async () => {
    const ok = await api("/sign-up-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "someone@example.com", tags: ["demo"] }),
    });
    expect(ok.status).toBe(200);
    const bad = await api("/sign-up-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "", tags: "demo" }),
    });
    expect(bad.status).toBe(400);
  });
});

describe("POST /api/demo/reset", () => {
  it("forgets notes and profile edits for the caller only", async () => {
    await addNote("Forget me");
    await send("PATCH", "/update-user", { nickname: "Temporary" });
    await addNote("Keep me", MEMBER);

    expect((await api("/demo/reset", { method: "POST", headers: bearer() })).status).toBe(200);

    const guestPage = (await (await videos("program-lifetime")).json()) as VideosFetchedObject;
    expect(guestPage.notes).toEqual({});
    expect((await login()).nickname).toBe("Guest");
    const memberPage = (await (
      await videos("program-lifetime", "", MEMBER)
    ).json()) as VideosFetchedObject;
    expect(memberPage.notes.module1).toHaveLength(1);
  });
});
