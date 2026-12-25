import type { GetTokenSilentlyOptions, User } from "@auth0/auth0-react";

/**
 * The identity claims as a plain object type. Auth0 declares `User` as a class, and the guest
 * profile and the mock's member are object literals, never instances of it.
 */
export type AuthUser = { [Claim in keyof User]: User[Claim] };

export const AUTH_FAILURE_MESSAGE = "Authentication failed. Please sign in again.";

export type GetAccessTokenSilently = (options?: GetTokenSilentlyOptions) => Promise<string>;
