export interface MembershipConfig {
  id: string;
  name: string;
  level: number | null; // null for independent memberships
  color: string;
  isIndependent?: boolean; // flag for independent memberships
}

export const MEMBERSHIPS_CONFIG: Record<string, MembershipConfig> = {
  tier3: {
    id: "tier3",
    name: "All-Access",
    level: 3,
    color: "#d7a663",
  },
  tier2: {
    id: "tier2",
    name: "Pro",
    level: 2,
    color: "#bf9b30",
  },
  tier1: {
    id: "tier1",
    name: "Starter",
    level: 1,
    color: "#ffbf00",
  },
  "studio-pass": {
    id: "studio-pass",
    name: "Studio Pass",
    level: null,
    color: "#D9D8D1",
    isIndependent: true,
  },
  testmembership: {
    id: "testmembership",
    name: "Test Membership",
    level: null,
    color: "#D9D8D1",
    isIndependent: true,
  },
};

// Type guard for tiered memberships
const isTieredMembership = (
  membership: MembershipConfig,
): membership is MembershipConfig & { level: number } => membership.level !== null;

// Precomputed arrays for memberships
const TIERED_MEMBERSHIPS = Object.values(MEMBERSHIPS_CONFIG).filter((config) =>
  isTieredMembership(config),
);

const INDEPENDENT_MEMBERSHIPS = Object.values(MEMBERSHIPS_CONFIG).filter(
  (membership) => membership.isIndependent,
);

// Helper function to get membership config by ID - O(1) lookup
export const getMembershipConfig = (id: string) => MEMBERSHIPS_CONFIG[id];

// Get only tiered memberships (exclude independent ones)
export const getTieredMemberships = () => TIERED_MEMBERSHIPS;

// Get only independent memberships
export const getIndependentMemberships = () => INDEPENDENT_MEMBERSHIPS;
