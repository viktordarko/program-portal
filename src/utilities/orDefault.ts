/**
 * Falls back when a value is null, undefined, **or the empty string**.
 *
 * `??` is wrong for these cases — an absent URL search param arrives as `""`,
 * not `null`, and an empty API string means "not set" rather than "set to
 * empty". `||` has the right behavior but says so only by accident, and reads
 * as an oversight next to the `??` used everywhere else. This states it.
 */
export const orDefault = <T extends string, F extends string | null | undefined>(
  value: T | null | undefined,
  fallback: F,
): T | F => (value === null || value === undefined || value === "" ? fallback : value);
