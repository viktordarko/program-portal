/**
 * The guarded route a visitor was turned away from, which `ProtectedLayout` leaves in the history
 * entry. `location.state` is typed `any` and anything can write to it, so it is narrowed here
 * instead of trusted: only a path on this site counts, never `//elsewhere.example`.
 */
export const attemptedRoute = (state: unknown): string | undefined => {
  if (typeof state !== "object" || state === null || !("from" in state)) return undefined;
  const { from } = state;
  return typeof from === "string" && /^\/(?![/\\])/u.test(from) ? from : undefined;
};
