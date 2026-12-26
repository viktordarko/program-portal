import { setupServer } from "msw/node";

import { handlers } from "./handlers";

/** The same handlers, for vitest. Tests call `server.listen({ onUnhandledFrame: "error" })`. */
export const server = setupServer(...handlers);
