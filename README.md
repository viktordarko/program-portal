# Commons Cinema

A small cinema of openly licensed films, played from their makers' own Vimeo uploads, on top of
an access engine that decides what each visitor may open. A pass opens directors and seasons, a
director holds series, a series holds films. Dates are inherited on the way down, some films are
yours to keep, some open only once your seat is confirmed, and what joined a season after your
ticket ran out stays shut.

The engine, the API contract and the portal come from an application I built for a client, where
the films were courses. This is that application rebuilt as a portfolio piece with a programme of
its own. The films, their credits and their licences are real. The passes, dates and memberships
are invented, and nothing is for sale.

No account needed: "Enter as guest" opens everything a Festival Pass does.

---

## What is in it

- **Home, Directors, Passes, About** are the public side. Every licence is credited in About.
- **Twenty landing pages**, for the Festival Pass, every director, series and season, and the films
  with most to say, drawn from data by a published npm package.
- **My films** is what a visitor's passes open: drill down from a pass to a film, or search.
- **Film pages** carry the credits, the licence and the reason a film is open or shut.
- **The watch page** plays from Vimeo and keeps timestamped notes and what has been watched.
- **Profile** lists every pass and ticket with how long it lasts.

### The programme

| Level    | What it is                                  | Where                          |
| -------- | ------------------------------------------- | ------------------------------ |
| Pass     | Festival, Weekend, Matinee, Documentary     | `src/mocks/seed.ts` → `PASSES` |
| Director | Six: four in animation, two in documentary  | `src/catalogue/directors.ts`   |
| Series   | A director's films that belong together     | `src/catalogue/collections.ts` |
| Season   | A theme that cuts across directors          | `src/catalogue/collections.ts` |
| Film     | Facts, credits, licence and Vimeo addresses | `src/catalogue/films.ts`       |

To add a film: give it an entry in `films.ts`, a card and a poster in `scripts/assets/stills.mjs`,
and a link from a series or a director in `seed.ts`. `tests/catalogue` fails until it has a licence,
an attribution, a credit, a playable address and a way to reach it.

What every guest holds is chosen to exercise the rules: an active pass, a film owned for life that
is also part of a season that closes, a confirmed seat at a premiere, and a ticket that has ended
with three films in it, each answering that differently.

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

- **The data layer does not know.** No query and no mutation can tell it is talking to a mock. Only
  sign-in, the guest's door and the demo reset ask which API is in use.
- **The same handlers run in the tests**, through `msw/node`, so the contract is verified
  rather than described.
- **The mock reuses the app's own access engine** to answer the watch-page route, so the
  grid and the player cannot disagree about whether a film is open.

### The contract it reproduces

| Endpoint                                 | Auth   | Success                              | Other statuses the UI acts on                                                                         |
| ---------------------------------------- | ------ | ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `GET /api/loginV2`                       | bearer | `200 { user }`                       | `401`                                                                                                 |
| `GET /api/get-all-programs-and-featured` | —      | `200` + `ETag`                       | `304`                                                                                                 |
| `GET /api/get-videos/:id?combo=`         | bearer | `200 { data, modulesStatus, notes }` | `204` nothing to play · `402` denied or expired, `403` broken chain → the film's page, which says why |
| `POST /api/add-note`                     | bearer | `201`                                | `400` over 500 characters                                                                             |
| `PATCH /api/edit-note`                   | bearer | `200`                                | `404`                                                                                                 |
| `DELETE /api/delete-note`                | bearer | `200`                                | `404`                                                                                                 |
| `PATCH /api/update-completed-modules/`   | bearer | `200`                                | `304` on a no-op                                                                                      |
| `PATCH /api/update-user`                 | bearer | `200`                                | `409` on a no-op                                                                                      |
| `POST /api/upload-user-image`            | bearer | `200 { imageUrl }`                   | `400`                                                                                                 |

One route is not from the original: `POST /api/demo/reset` backs the "Reset demo data"
button on the profile page.

### Signing in, or not

**Guest mode** needs no account and no configuration. Auth0 is optional: its code is only loaded
when a domain and a client id are set, and `VITE_API_MODE=remote` points the app at a real
`VITE_BACKEND_URL` instead of the worker. Either way the app hands the API a bearer token; in mock
mode that token carries the identity instead of a signature.

Notes, progress, profile edits and the avatar are stored per identity in the browser, so two
people looking at the demo never see each other's work, and nothing leaves the device.

## Landing pages

`/landing/:slug` draws a page document through
[`@viktordarko/fullmode-renderer`](https://www.npmjs.com/package/@viktordarko/fullmode-renderer),
a published package that turns a list of elements into a page: heroes, marquees, coverflows, card
stacks, galleries, scroll-driven video, countdowns.

A document written by hand repeats the same measurements hundreds of times, so the pages in
`src/landing/pages/` are lists of calls to a kit (`src/landing/kit/`): `over`, `split`, `filmRow`,
`wheel`, `billing`. What comes out is still plain JSON, exactly what a CMS would store, and
`tests/invariants/landingContent.test.ts` checks it as such: every link leads to a page that
exists, every button starts a film that can be played, and every ink can be read on its ground.

Each page takes its palette from the films it presents. Visitors who asked for less motion get the
same page with stills where films would run.

## Running it

Requires **Node 24** and **pnpm 11** (`corepack enable` picks up the version pinned in
`package.json`).

```bash
pnpm install
cp .env.example .env      # optional: guest mode needs none of it
pnpm dev                  # http://localhost:5173
```

Everything runs with an empty `.env` except the images, which are not in the repository: see
[Images](#images) to build them and put them on a Cloudinary cloud of your own. Fill in the rest
only for a sign-in button (Auth0) or a real backend.

### Configuration

| Variable                                                           | What it does                                                                     |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID`, `VITE_AUTH0_AUDIENCE` | The Auth0 single-page application. Only the sign-in path needs them.             |
| `VITE_API_MODE`                                                    | `mock` (default) registers the service worker; `remote` talks to a real backend. |
| `VITE_BACKEND_URL`                                                 | Empty in mock mode — requests go to same-origin `/api/*`.                        |
| `VITE_CLOUDINARY_CLOUD_NAME`                                       | The cloud every image URL is built from.                                         |

Every `VITE_*` value is inlined into the bundle at build time and is readable by anyone who
opens the deployed site. Nothing secret belongs in any of them.

### Scripts

| Command              |                                  |
| -------------------- | -------------------------------- |
| `pnpm dev`           | Vite dev server                  |
| `pnpm build`         | typecheck and build to `dist/`   |
| `pnpm preview`       | serve the built app              |
| `pnpm test`          | vitest, once                     |
| `pnpm lint`          | oxlint, type-aware over `src`    |
| `pnpm typecheck`     | `tsc -b` plus the test project   |
| `pnpm format:check`  | oxfmt, checking only             |
| `pnpm lint:fix`      | oxlint fixes, then oxfmt         |
| `pnpm analyze`       | build with a bundle treemap      |
| `pnpm assets:build`  | make every image from its source |
| `pnpm assets:upload` | put them on Cloudinary           |
| `pnpm assets:icons`  | redraw the favicons              |

## Tests

`pnpm test` runs the unit suites, the mock-contract suites over `msw/node` (including a
status matrix for the watch-page route and an invariant that every card the grid renders as
playable resolves to a playable response), and a set of repository invariants:

- no copy of the service worker is committed, because one from another version would only fail
  after deploy;
- every film has a licence, an attribution, a credit and an address that plays;
- the pictures the pages use are the pictures the asset script makes, and nothing published
  without a right to derivatives is cropped;
- landing pages link to pages and films that exist, in colours that can be read.

CI runs lint, typecheck, tests and build on every pull request and every push to `main`, and warns
about formatting.

## Images

Every image is a frame, a poster or production art from the films themselves. `scripts/assets/`
keeps the list with each one's source, author and licence, and builds the crops the site asks for
into `assets-to-upload/` (ignored by git). `pnpm assets:build` needs `ffmpeg` for the frames taken
out of films, and the network the first time.

```bash
pnpm assets:build
CLOUDINARY_URL=cloudinary://<key>:<secret>@<cloud> pnpm assets:upload
```

The second command also defines the named transformations the site is delivered with, which an
account with strict transformations needs. The address holds a secret: it belongs in the shell,
never in `.env`. Every image address in the app is built in `src/config/cloudinary.ts` from
`VITE_CLOUDINARY_CLOUD_NAME`, so moving accounts is one variable and one upload.

`public/social-card.jpg`, the picture a shared link shows, is made by hand from three of them:
_Sintel_ (CC BY 3.0) at the top, _Caminandes: Gran Dillama_ (CC BY 3.0) in the middle and _Spring_
(CC BY-SA 4.0) at the bottom, all by the Blender Foundation. The card is therefore shared under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## What the original was

A React single-page app against an Express and MongoDB API. Auth0 issued the tokens and the API
verified them with `jose`; grants lived on the user document; images and signed uploads went
through Cloudinary; the catalog was cached in-process and served with `ETag`s. The landing pages
were documents served by an API and drawn by the same renderer.

This repository is the frontend, rebuilt around a mock of the contract it spoke, with none of the
client's content. What only made sense for courses, such as workbooks, homework and a shop, is
gone.

## Trade-offs worth knowing

- **A service worker answering the API in production is unusual.** It is deliberate: the
  alternative was a stubbed data layer, which would have meant the app no longer exercising
  its own network code.
- **Guest data is per-browser.** Clearing site data resets the demo, and so does the "Reset
  demo data" button.
- **The avatar upload never leaves the page.** It is downscaled in a canvas and stored as a
  data URL, because a demo should not be an image host.
- **The catalogue ships with the app.** A real one would be fetched; here it is what the mock
  serves, and being typed is what lets a wrong film id fail the build.
- **Link previews share one picture.** Crawlers do not run the app, so a landing page of its own
  preview would need rendering on a server, which this site does without.

## License and credits

The code is MIT, see [LICENSE](LICENSE). The films and the pictures taken from them are not: each
belongs to its makers and is shown under the Creative Commons licence on its page, some of which
forbid commercial use or changes. `src/catalogue/films.ts` and `scripts/assets/stills.mjs` say
which.

Landing pages are drawn by
[`@viktordarko/fullmode-renderer`](https://www.npmjs.com/package/@viktordarko/fullmode-renderer).
Built on work originally delivered for a client; the architecture is mine, and none of the client's
content, branding or assets are here.
