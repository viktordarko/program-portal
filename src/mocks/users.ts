import type { LoggedInUser } from "@/interfaces";

import { SEED_CUSTOM_EXPIRY, SEED_GRANTS } from "./seed";
import { type DemoUserRecord, readUser, writeUser } from "./store";
import type { DemoIdentity } from "./subject";

/**
 * What the original `loginV2` did on a first visit: create the member from the identity
 * claims.
 */
export const newUserRecord = (identity: DemoIdentity): DemoUserRecord => ({
  v: 1,
  profile: {
    given_name: identity.given_name ?? "",
    family_name: identity.family_name ?? "",
    nickname: identity.nickname ?? "",
    picture: identity.picture ?? "",
  },
  notes: {},
  modulesStatus: {},
});

export const ensureUser = (identity: DemoIdentity): DemoUserRecord => {
  const existing = readUser(identity.sub);
  if (existing) return existing;
  const record = newUserRecord(identity);
  writeUser(identity.sub, record);
  return record;
};

/** The `user` object of `GET /api/loginV2`: identity claims, stored profile, seeded grants. */
export const toLoggedInUser = (identity: DemoIdentity, record: DemoUserRecord): LoggedInUser => {
  const { profile } = record;
  return {
    _id: identity.sub,
    sub: identity.sub,
    email: identity.email,
    picture: profile.picture,
    given_name: profile.given_name,
    family_name: profile.family_name,
    nickname: profile.nickname,
    programs: SEED_GRANTS,
    customExpiryDates: SEED_CUSTOM_EXPIRY,
  };
};
