import type { GetTokenSilentlyOptions } from "@auth0/auth0-react";

export const AUTH_FAILURE_MESSAGE = "Authentication failed. Please sign in again.";

export type GetAccessTokenSilently = (options?: GetTokenSilentlyOptions) => Promise<string>;
