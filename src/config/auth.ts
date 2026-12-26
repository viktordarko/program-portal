/**
 * The Auth0 single-page application, if there is one.
 *
 * Sign-in is optional: guest mode runs the whole demo without an account. `Auth0Provider`
 * validates its domain when it is constructed and throws on an empty one, which takes the app
 * down with it, so `App` mounts the provider only when both values are present and every
 * sign-in control reads `AUTH0_ENABLED` before it renders.
 */
const read = (value: string | undefined): string => value?.trim() ?? "";

export const AUTH0 = {
  domain: read(import.meta.env.VITE_AUTH0_DOMAIN),
  clientId: read(import.meta.env.VITE_AUTH0_CLIENT_ID),
  audience: read(import.meta.env.VITE_AUTH0_AUDIENCE),
} as const;

export const AUTH0_ENABLED = AUTH0.domain !== "" && AUTH0.clientId !== "";
