export interface MembershipConfig {
  id: string;
  name: string;
  /** null for independent memberships, which sit outside the tier ladder */
  level: number | null;
  color: string;
  isIndependent?: boolean;
}

/**
 * Ordered ladder, highest tier first. Nothing else keys on these ids: the membership grid
 * lays itself out from the count of tiered entries, and the access gate reads its level
 * from `accessGate.ts`, so ids can be renamed here without touching CSS or components.
 */
export const MEMBERSHIP_TIERS: readonly MembershipConfig[] = [
  { id: "tier-3", name: "All-Access", level: 3, color: "#d7a663" },
  { id: "tier-2", name: "Pro", level: 2, color: "#bf9b30" },
  { id: "tier-1", name: "Starter", level: 1, color: "#ffbf00" },
  { id: "studio-pass", name: "Studio Pass", level: null, color: "#d9d8d1", isIndependent: true },
];

export const MEMBERSHIPS_CONFIG: Record<string, MembershipConfig> = Object.fromEntries(
  MEMBERSHIP_TIERS.map((tier) => [tier.id, tier]),
);

const isTieredMembership = (
  membership: MembershipConfig,
): membership is MembershipConfig & { level: number } => membership.level !== null;

const TIERED_MEMBERSHIPS = MEMBERSHIP_TIERS.filter((config) => isTieredMembership(config));
const INDEPENDENT_MEMBERSHIPS = MEMBERSHIP_TIERS.filter((membership) => membership.isIndependent);

/** O(1) lookup by program id. */
export const getMembershipConfig = (id: string) => MEMBERSHIPS_CONFIG[id];
export const getTieredMemberships = () => TIERED_MEMBERSHIPS;
export const getIndependentMemberships = () => INDEPENDENT_MEMBERSHIPS;
