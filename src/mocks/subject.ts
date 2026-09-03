/**
 * How the mock knows who is calling.
 *
 * The original server verified an Auth0 JWT with `jose` and looked the member up by `sub`.
 * The mock never sees a signature: `useAuth` wraps `getAccessTokenSilently` and hands the
 * fetch hooks a bearer of the form `demo:<base64url JSON>` carrying the identity claims the
 * server used to seed a new member (sub, email, names, picture). Anything else, a genuine
 * Auth0 token included, is a 401, which is what the server answered to a bad bearer too.
 */
export interface DemoIdentity {
  sub: string;
  email: string;
  given_name?: string;
  family_name?: string;
  nickname?: string;
  picture?: string;
}

export const GUEST_IDENTITY: DemoIdentity = {
  sub: "guest",
  email: "guest@example.com",
  given_name: "Guest",
  family_name: "Visitor",
  nickname: "Guest",
};

const PREFIX = "demo:";

const toBase64Url = (text: string): string => {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCodePoint(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/u, "");
};

const fromBase64Url = (encoded: string): string | null => {
  try {
    const padded = encoded
      .replaceAll("-", "+")
      .replaceAll("_", "/")
      .padEnd(Math.ceil(encoded.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.codePointAt(0) ?? 0);
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const optionalString = (record: Record<string, unknown>, key: string): string | undefined => {
  const value = record[key];
  return typeof value === "string" ? value : undefined;
};

export const encodeDemoToken = (identity: DemoIdentity): string =>
  `${PREFIX}${toBase64Url(JSON.stringify(identity))}`;

export const decodeDemoToken = (token: string): DemoIdentity | null => {
  if (!token.startsWith(PREFIX)) return null;
  const json = fromBase64Url(token.slice(PREFIX.length));
  if (json === null) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return null;
  }
  if (!isRecord(parsed)) return null;

  const sub = optionalString(parsed, "sub");
  const email = optionalString(parsed, "email");
  if (!sub || !email) return null;

  return {
    sub,
    email,
    given_name: optionalString(parsed, "given_name"),
    family_name: optionalString(parsed, "family_name"),
    nickname: optionalString(parsed, "nickname"),
    picture: optionalString(parsed, "picture"),
  };
};

export const identityFromRequest = (request: Request): DemoIdentity | null => {
  const header = request.headers.get("Authorization") ?? "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return decodeDemoToken(token);
};
