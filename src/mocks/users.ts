import { handleMembershipLevel } from "@/context/handleMembershipLevel";
import type { LoggedInUser } from "@/interfaces";

import { SEED_CUSTOM_EXPIRY, SEED_GRANTS } from "./seed";
import { type DemoUserRecord, readUser, writeUser } from "./store";
import { type DemoIdentity, GUEST_IDENTITY } from "./subject";

/**
 * What the original `loginV2` did on a first visit: create the member from the identity
 * claims. A guest starts confirmed so the welcome flow never blocks them; an Auth0 sign-up
 * starts unconfirmed and meets the confirm-account form on the memberships page, as a
 * real member did.
 */
export const newUserRecord = (identity: DemoIdentity): DemoUserRecord => ({
  v: 1,
  profile: {
    given_name: identity.given_name ?? "",
    family_name: identity.family_name ?? "",
    nickname: identity.nickname ?? "",
    birthday: "",
    facebook: "",
    instagram: "",
    picture: identity.picture ?? "",
    confirmed: identity.sub === GUEST_IDENTITY.sub,
    emailConsent: false,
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
    email_verified: true,
    picture: profile.picture,
    given_name: profile.given_name,
    family_name: profile.family_name,
    nickname: profile.nickname,
    birthday: profile.birthday,
    facebook: profile.facebook === "" ? null : profile.facebook,
    instagram: profile.instagram === "" ? null : profile.instagram,
    programs: SEED_GRANTS,
    customExpiryDates: SEED_CUSTOM_EXPIRY,
    isActive: true,
    isAdmin: false,
    confirmed: profile.confirmed,
    userLevel: handleMembershipLevel({ userPrograms: SEED_GRANTS }),
  };
};
