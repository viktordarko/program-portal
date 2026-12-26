export interface MembershipConfig {
  id: string;
  name: string;
  /** The ticket stock the pass is printed on, and the ink that reads on it. */
  color: string;
  ink: string;
}

/**
 * The passes, in the order the box office sells them: each of the first three opens everything the
 * next one does, and the Documentary Pass stands beside them.
 */
export const MEMBERSHIP_TIERS: readonly MembershipConfig[] = [
  { id: "festival-pass", name: "Festival Pass", color: "#c8283a", ink: "#ffffff" },
  { id: "weekend-pass", name: "Weekend Pass", color: "#17697a", ink: "#ffffff" },
  { id: "matinee-pass", name: "Matinee Pass", color: "#f08a3c", ink: "#26140a" },
  {
    id: "documentary-pass",
    name: "Documentary Pass",
    color: "#5a4fa3",
    ink: "#ffffff",
  },
];

export const MEMBERSHIPS_CONFIG: Record<string, MembershipConfig> = Object.fromEntries(
  MEMBERSHIP_TIERS.map((tier) => [tier.id, tier]),
);

/** O(1) lookup by program id. */
export const getMembershipConfig = (id: string) => MEMBERSHIPS_CONFIG[id];
