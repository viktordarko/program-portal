# Program Portal

A members' portal for video programs, where the hard part is deciding what any given person
is allowed to open. Programs are owned directly, or through bundles, or through memberships
that contain bundles that contain programs — several levels deep — and each level can change
what the levels beneath it are worth. Expiry dates are inherited, some content is activated
on a per-member schedule, and content added to a membership _after_ it lapsed stays locked
even though the member still sees the membership.

This is a portfolio rebuild of an application originally delivered for a client. Every
program, product, image and video is a placeholder and nothing is for sale. The parts that
are real are the access engine, the API contract, and the landing-page renderer.

**Live demo:** _add the deploy URL here after the first publish._
No account needed — the demo has a **View as guest** button.

---

## What is in it

- **My Programs** — the grid, with cards locked, greyed, or drilled into by combo.
- **Watch page** — Vimeo playback, timestamped notes, per-module progress, and a workbook PDF.
- **Program welcome page** — the page a member lands on after being granted something.
- **Profile** — editable details, an avatar upload, and every grant listed with its expiry.
- **Memberships** — the tier comparison, and the gate a member without the tier hits.
- **Shop** — mock products, including a sold-out one.
- **Landing pages** — JSON documents rendered by a published npm package, with a signup form.

## The part worth reading

`src/components/Reused/handlers/programProcessing/` decides, for one member and the whole
catalog, what is playable today. It resolves inherited expiry (`"same"`, `"default"`,
`Lifetime Access`), merges duplicate grants so a lifetime purchase is never downgraded by a
lapsed bundle that also contains it, honours per-member activation dates, and applies the
post-expiry content lock by comparing each link's `addedAt` against an expired ancestor's
date.

[`docs/ACCESS_RULES.md`](docs/ACCESS_RULES.md) writes the rules out in priority order with
worked examples, and marks which of them ran on the server and which run in the client.

## No server: the API is a service worker

The original backend is not part of this repository. Instead, `src/mocks/` reproduces its
HTTP contract with [MSW](https://mswjs.io), registered before the first render, so the app
makes real `fetch` calls and gets real responses — including `ETag`/`If-None-Match` round
trips and the status codes the UI branches on.

Three things fall out of that choice:

- **The app is unmodified.** No hook, no query, no component knows it is talking to a mock.
- **The same handlers run in the tests**, through `msw/node`, so the contract is verified
  rather than described.
- **The mock reuses the client's own access engine** to answer the watch-page route. That is
  not laziness: `useGetVideos` responds to a `403` by navigating to the same route again, so
  a mock that disagreed with the grid about one card would spin forever.

### The contract it reproduces

| Endpoint                                 | Auth   | Success                              | Other statuses the UI acts on                                                               |
| ---------------------------------------- | ------ | ------------------------------------ | ------------------------------------------------------------------------------------------- |
| `GET /api/loginV2`                       | bearer | `200`/`201 { user }`                 | `401`                                                                                       |
| `GET /api/get-all-programs-and-featured` | —      | `200` + `ETag`                       | `304`                                                                                       |
| `GET /api/get-products`                  | —      | `200` + `ETag`                       | `304`                                                                                       |
| `GET /api/get-welcome-program/:id`       | —      | `200`                                | `404`                                                                                       |
| `GET /api/get-videos/:id?combo=`         | bearer | `200 { data, modulesStatus, notes }` | `204` no modules → grid · `402` denied or expired → not-authorized · `403` broken hierarchy |
| `POST /api/add-note`                     | bearer | `201`                                | `400` over 500 characters                                                                   |
| `PATCH /api/edit-note`                   | bearer | `200`                                | `404`                                                                                       |
| `DELETE /api/delete-note`                | bearer | `200`                                | `404`                                                                                       |
| `PATCH /api/update-completed-modules/`   | bearer | `200`                                | `304` on a no-op                                                                            |
| `PATCH /api/update-user`                 | bearer | `200`                                | `409` on a no-op                                                                            |
| `POST /api/upload-user-image`            | bearer | `200 { imageUrl }`                   | `400`                                                                                       |
| `POST /api/sign-up-email`                | —      | `200`                                | non-ok message is thrown                                                                    |

One route is not from the original: `POST /api/demo/reset` backs the "Reset demo data"
button on the profile page.

### Signing in, or not

Auth0 is wired up exactly as it shipped, and `VITE_API_MODE=remote` points the app at a real
`VITE_BACKEND_URL` instead of the worker. On top of it, **guest mode** skips the identity
provider entirely so the demo can be looked at without an account. Either way the app hands
the API a bearer token; in mock mode that token carries the identity instead of a signature.

Notes, progress, profile edits and the avatar are stored per identity in the browser, so two
people looking at the demo never see each other's work — and nothing leaves the device.

## Landing pages

`/landing/:slug` renders a JSON document through
[`@viktordarko/fullmode-renderer`](https://www.npmjs.com/package/@viktordarko/fullmode-renderer),
a published package that turns a page description into a page: images, marquees, galleries,
countdowns, core-program cards. The documents live in `src/landing/content/` behind dynamic
imports, so a page's content only reaches the browser when someone opens it. `/landing/signup`
posts to the mocked signup endpoint and shows the confirmation screen.

The two documents here are deliberately plain — they exist to exercise the integration, not
to show off what the renderer can do.

## Running it

Requires **Node 24** and **pnpm 11** (`corepack enable` picks up the version pinned in
`package.json`).

```bash
pnpm install
cp .env.example .env      # optional: guest mode needs none of it
pnpm dev                  # http://localhost:5173
```

The whole demo — guest mode, the seeded grid, the watch page, both landing pages — runs with
an empty `.env`. Fill it in only for the sign-in button (Auth0) and for images (Cloudinary).

### Configuration

| Variable                                                           | What it does                                                                     |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID`, `VITE_AUTH0_AUDIENCE` | The Auth0 single-page application. Only the sign-in path needs them.             |
| `VITE_API_MODE`                                                    | `mock` (default) registers the service worker; `remote` talks to a real backend. |
| `VITE_BACKEND_URL`                                                 | Empty in mock mode — requests go to same-origin `/api/*`.                        |
| `VITE_CLOUDINARY_CLOUD_NAME`                                       | The cloud every image URL is built from.                                         |
| `VITE_GDRIVE_API_KEY`                                              | Optional, only for workbooks hosted on Google Drive.                             |

Every `VITE_*` value is inlined into the bundle at build time and is readable by anyone who
opens the deployed site. Nothing secret belongs in any of them.

### Scripts

| Command                               |                                |
| ------------------------------------- | ------------------------------ |
| `pnpm dev`                            | Vite dev server                |
| `pnpm build`                          | typecheck and build to `dist/` |
| `pnpm preview`                        | serve the built app            |
| `pnpm test`                           | vitest, once                   |
| `pnpm lint`                           | oxlint, type-aware over `src`  |
| `pnpm typecheck`                      | `tsc -b` plus the test project |
| `pnpm format:check` / `pnpm lint:fix` | oxfmt                          |
| `pnpm analyze`                        | build with a bundle treemap    |

## Tests

`pnpm test` runs the unit suites, the mock-contract suites over `msw/node` (including a
status matrix for the watch-page route and an invariant that every card the grid renders as
playable resolves to a playable response), and a set of repository invariants:

- the committed service worker matches the installed MSW version, which MSW checks at
  runtime and would otherwise only fail after deploy;
- landing documents parse and use element types the renderer knows.

CI runs lint, format, typecheck, tests and build on every push.

## Images

Every image URL is built in `src/config/cloudinary.ts` from `VITE_CLOUDINARY_CLOUD_NAME`;
no other file names the host. Seed and content JSON carry a `{{CDN}}` placeholder that is
expanded at load time, so moving accounts is one environment variable.

The account needs these named transformations to exist, because the URLs reference them by
name — the locked-card effect, for instance, is the same public id with `t_programImage`
swapped for `t_lockedProgram`:

| Name                | Starting point                                            |
| ------------------- | --------------------------------------------------------- |
| `programImage`      | `c_fill,w_800,q_auto,f_auto`                              |
| `lockedProgram`     | `c_fill,w_800,q_auto,f_auto,e_grayscale,e_brightness:-40` |
| `logo`              | `w_400,c_fit,q_auto,f_auto`                               |
| `smallLogo`         | `w_96,c_fit,q_auto,f_auto`                                |
| `landingPage`       | `w_1600,q_auto,f_auto`                                    |
| `landingPageMobile` | `w_800,q_auto,f_auto`                                     |
| `homebanners`       | `w_1600,c_fill,q_auto,f_auto`                             |

## What the original was

A React single-page app against an Express and MongoDB API. Auth0 issued the tokens and the API
verified them with `jose`; grants lived on the user document; images and signed uploads went
through Cloudinary; the catalog was cached in-process and served with `ETag`s.

This repository is the frontend, rebuilt around a mock of the contract it spoke, with none of the
client's content.

## Trade-offs worth knowing

- **A service worker answering the API in production is unusual.** It is deliberate: the
  alternative was a stubbed data layer, which would have meant the app no longer exercising
  its own network code.
- **Guest data is per-browser.** Clearing site data resets the demo, and so does the "Reset
  demo data" button.
- **The avatar upload never leaves the page.** It is downscaled in a canvas and stored as a
  data URL, because a demo should not be an image host.
- **Two copies of `motion` are installed** — the renderer pins 12, the portal uses 13. It
  costs a few kilobytes in one chunk and goes away when either moves.

## License and credits

MIT, see [LICENSE](LICENSE).

Landing pages are rendered by
[`@viktordarko/fullmode-renderer`](https://www.npmjs.com/package/@viktordarko/fullmode-renderer).
Built on work originally delivered for a client; the architecture is mine, and all content,
branding and assets have been replaced.
