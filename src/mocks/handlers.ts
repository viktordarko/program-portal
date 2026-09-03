import { http, HttpResponse, type JsonBodyType, type PathParams } from "msw";

import type { ModulesStatus, Note } from "@/components/ProgramVideos/interfaces";

import { decideVideoAccess } from "./access";
import { etagFor, isNotModified } from "./etag";
import { fileToDataUrl } from "./image";
import { CATALOG, CATALOG_PUBLIC, FEATURED, PRODUCTS, WELCOME_FIELDS } from "./seed";
import { appendSignup, deleteUser, type DemoUserRecord, writeUser } from "./store";
import { type DemoIdentity, identityFromRequest } from "./subject";
import { ensureUser, toLoggedInUser } from "./users";

/**
 * The twelve routes of the original Express API, plus one demo-only reset, answered from
 * the seed catalog and a per-identity record in browser storage. Status codes and body
 * shapes follow the server the portal shipped against (README "API contract"); the fetch
 * hooks in src/ are unchanged and react to these exactly as they did in production.
 *
 * The wildcard prefix matches any origin, so the same handlers serve the browser
 * (same-origin `/api`) and the Node test runner (absolute URLs).
 */
const API = "*/api";
const NOTE_CHARACTER_LIMIT = 500;

type Body = Partial<Record<string, unknown>>;

interface Session {
  identity: DemoIdentity;
  record: DemoUserRecord;
}

const text = (value: unknown): string | null =>
  typeof value === "string" && value.length > 0 ? value : null;

const authenticate = (request: Request): Session | null => {
  const identity = identityFromRequest(request);
  return identity ? { identity, record: ensureUser(identity) } : null;
};

const unauthorized = () =>
  HttpResponse.json({ status: 401, message: "Unauthorized" }, { status: 401 });

const withStatus = (status: number, message: string) =>
  HttpResponse.json({ status, message }, { status });

/** Writes the session's record back; the error message when storage refuses. */
const persist = ({ identity, record }: Session): string | null => {
  try {
    writeUser(identity.sub, record);
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : "Browser storage refused the write";
  }
};

const conditional = (request: Request, body: JsonBodyType, etag: string) =>
  isNotModified(request, etag)
    ? new HttpResponse(null, { status: 304, headers: { ETag: etag } })
    : HttpResponse.json(body, { headers: { ETag: etag } });

const CATALOG_BODY = { allPrograms: CATALOG_PUBLIC, featuredPrograms: FEATURED };
const CATALOG_ETAG = etagFor(CATALOG_BODY);
const PRODUCTS_BODY = { allProducts: PRODUCTS };
const PRODUCTS_ETAG = etagFor(PRODUCTS_BODY);

const isModulesStatus = (value: unknown): value is ModulesStatus =>
  typeof value === "object" &&
  value !== null &&
  Object.values(value).every((entry) => typeof entry === "boolean");

const sameStatus = (a: ModulesStatus, b: ModulesStatus): boolean => {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => a[key] === b[key]);
};

/** Notes are keyed by their creation time, so two saves in one millisecond must not collide. */
const nextTimestamp = (existing: Note[]): number =>
  Math.max(Date.now(), (existing.at(-1)?.timestamp ?? 0) + 1);

const STRING_PROFILE_FIELDS = [
  "given_name",
  "family_name",
  "nickname",
  "birthday",
  "facebook",
  "instagram",
  "picture",
] as const;

export const handlers = [
  http.get(`${API}/loginV2`, ({ request }) => {
    const session = authenticate(request);
    if (!session) return unauthorized();
    return HttpResponse.json({ user: toLoggedInUser(session.identity, session.record) });
  }),

  http.get(`${API}/get-all-programs-and-featured`, ({ request }) =>
    conditional(request, CATALOG_BODY, CATALOG_ETAG),
  ),

  http.get(`${API}/get-products`, ({ request }) =>
    conditional(request, PRODUCTS_BODY, PRODUCTS_ETAG),
  ),

  http.get<{ programId: string }>(`${API}/get-welcome-program/:programId`, ({ params }) => {
    const fields = WELCOME_FIELDS[params.programId];
    return fields
      ? HttpResponse.json(fields)
      : withStatus(404, `No program found with ${params.programId} id`);
  }),

  http.get<{ programId: string }>(`${API}/get-videos/:programId`, ({ request, params }) => {
    const session = authenticate(request);
    if (!session) return unauthorized();

    const { programId } = params;
    const combo = new URL(request.url).searchParams.get("combo") ?? "";
    const user = toLoggedInUser(session.identity, session.record);
    const decision = decideVideoAccess({ user, catalog: CATALOG, programId, combo });

    if (decision.status === 204) return new HttpResponse(null, { status: 204 });
    if (decision.status !== 200) return withStatus(decision.status, decision.message);

    return HttpResponse.json(
      {
        status: 200,
        data: CATALOG[programId]?.modules ?? {},
        modulesStatus: session.record.modulesStatus[programId] ?? {},
        notes: session.record.notes[programId] ?? {},
      },
      { headers: { "Cache-Control": "private, no-cache", Vary: "Authorization" } },
    );
  }),

  http.post<PathParams, Body>(`${API}/add-note`, async ({ request }) => {
    const session = authenticate(request);
    if (!session) return unauthorized();

    const body = await request.json();
    const programId = text(body.programId);
    const selectedModule = text(body.selectedModule);
    const videoTimeStamp = text(body.videoTimeStamp);
    const content = text(body.content);
    const videoUrl = text(body.videoUrl);
    if (!programId || !selectedModule || !videoTimeStamp || !content || !videoUrl) {
      return withStatus(
        400,
        "programId, selectedModule, videoTimeStamp, content and videoUrl are required",
      );
    }
    if (content.length > NOTE_CHARACTER_LIMIT) {
      return withStatus(400, "Please provide a note with less than 500 characters");
    }

    const programNotes = (session.record.notes[programId] ??= {});
    const moduleNotes = (programNotes[selectedModule] ??= []);
    const note: Note = {
      timestamp: nextTimestamp(moduleNotes),
      date: new Date().toDateString(),
      time: videoTimeStamp,
      content,
      videoUrl,
    };
    moduleNotes.push(note);

    const failure = persist(session);
    if (failure) return withStatus(500, failure);
    return HttpResponse.json({ note, message: "Note added successfully" }, { status: 201 });
  }),

  http.patch<PathParams, Body>(`${API}/edit-note`, async ({ request }) => {
    const session = authenticate(request);
    if (!session) return unauthorized();

    const body = await request.json();
    const programId = text(body.programId);
    const selectedModule = text(body.selectedModule);
    const content = text(body.content);
    const noteId = typeof body.noteId === "number" ? body.noteId : null;
    if (!programId || !selectedModule || !content || noteId === null) {
      return withStatus(400, "programId, noteId, selectedModule and content are required");
    }
    if (content.length > NOTE_CHARACTER_LIMIT) {
      return withStatus(400, "Please provide a note with less than 500 characters");
    }

    const note = session.record.notes[programId]?.[selectedModule]?.find(
      (entry) => entry.timestamp === noteId,
    );
    // Mongo reported "modified: 0" both for a missing note and for an unchanged one, and
    // the server mapped either to a 404.
    if (!note || note.content === content) {
      return withStatus(404, "There was a problem saving your edited note, please try again");
    }
    note.content = content;

    const failure = persist(session);
    if (failure) return withStatus(500, failure);
    return HttpResponse.json({ data: content, message: "Note was edited successfully" });
  }),

  http.delete<PathParams, Body>(`${API}/delete-note`, async ({ request }) => {
    const session = authenticate(request);
    if (!session) return unauthorized();

    const body = await request.json();
    const programId = text(body.programId);
    const selectedModule = text(body.selectedModule);
    const noteId = typeof body.noteId === "number" ? body.noteId : null;
    if (!programId || !selectedModule || noteId === null) {
      return withStatus(400, "programId, selectedModule and noteId are required");
    }

    const programNotes = session.record.notes[programId];
    const moduleNotes = programNotes?.[selectedModule];
    const remaining = moduleNotes?.filter((entry) => entry.timestamp !== noteId);
    if (!programNotes || !moduleNotes || !remaining || remaining.length === moduleNotes.length) {
      return withStatus(404, "There was a problem deleting your note, please try again");
    }
    programNotes[selectedModule] = remaining;

    const failure = persist(session);
    if (failure) return withStatus(500, failure);
    return HttpResponse.json({ message: "Note was deleted successfully" });
  }),

  // Registered with the trailing slash the client sends (useEditModulesStatus.ts).
  http.patch<PathParams, Body>(`${API}/update-completed-modules/`, async ({ request }) => {
    const session = authenticate(request);
    if (!session) return unauthorized();

    const body = await request.json();
    const programId = text(body.programId);
    if (!programId || !isModulesStatus(body.modulesStatus)) {
      return withStatus(400, "programId and modulesStatus are required");
    }

    // The server upserted and answered 304 when Mongo reported nothing modified.
    const current = session.record.modulesStatus[programId];
    if (current && sameStatus(current, body.modulesStatus)) {
      return new HttpResponse(null, { status: 304 });
    }
    session.record.modulesStatus[programId] = { ...body.modulesStatus };

    const failure = persist(session);
    if (failure) return withStatus(500, failure);
    return withStatus(200, "Successfully updated modules status");
  }),

  http.patch<PathParams, Body>(`${API}/update-user`, async ({ request }) => {
    const session = authenticate(request);
    if (!session) return unauthorized();

    const body = await request.json();
    const { profile } = session.record;
    let modified = false;
    for (const field of STRING_PROFILE_FIELDS) {
      const value = body[field];
      if (typeof value === "string" && value !== profile[field]) {
        profile[field] = value;
        modified = true;
      }
    }
    if (typeof body.confirmed === "boolean" && body.confirmed !== profile.confirmed) {
      profile.confirmed = body.confirmed;
      modified = true;
    }
    // Recorded, but as on the server it never counted as a modification on its own.
    if (typeof body.emailConsent === "boolean") profile.emailConsent = body.emailConsent;

    if (!modified) return withStatus(409, "User not modified, try again later");

    const failure = persist(session);
    if (failure) return withStatus(500, failure);
    return withStatus(200, "User updated successfully");
  }),

  http.post(`${API}/upload-user-image`, async ({ request }) => {
    if (!identityFromRequest(request)) return unauthorized();

    const form = await request.formData();
    const file = form.get("file");
    const folder = form.get("cloudinaryFolder");
    if (!(file instanceof Blob) || typeof folder !== "string" || folder === "") {
      return withStatus(400, "Please provide all valid data");
    }

    const imageUrl = await fileToDataUrl(file);
    if (!imageUrl) {
      return withStatus(400, "That image is too large for the demo (about 700 KB after resizing).");
    }
    // Like the server, this does not touch the profile: the PATCH that follows does.
    return HttpResponse.json({ status: 200, imageUrl, message: "Image uploaded successfully" });
  }),

  http.post<PathParams, Body>(`${API}/sign-up-email`, async ({ request }) => {
    const body = await request.json();
    const email = text(body.email)?.trim() ?? "";
    const tags = Array.isArray(body.tags)
      ? body.tags.filter((tag): tag is string => typeof tag === "string")
      : null;
    if (!email || !tags) {
      return withStatus(400, "Invalid request data, please try again later.");
    }
    try {
      appendSignup({ email, tags, receivedAt: new Date().toISOString() });
    } catch {
      // Storage refused: the acknowledgement stays honest, nothing is sent anywhere either way.
    }
    return withStatus(200, "You're on the list. This is a demo, so nothing was sent.");
  }),

  // Demo-only: forgets the caller's notes, progress and profile edits.
  http.post(`${API}/demo/reset`, ({ request }) => {
    const identity = identityFromRequest(request);
    if (!identity) return unauthorized();
    deleteUser(identity.sub);
    return withStatus(200, "Demo data reset");
  }),
];
