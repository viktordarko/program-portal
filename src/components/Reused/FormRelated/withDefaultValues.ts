/**
 * Fills each field definition's `defaultValue` from a user object.
 *
 * Auth0's `User` carries an index signature typed `any`, so reading a field by
 * id would otherwise spread `any` through the whole form. The guard both fixes
 * that and gives a real fallback when a field is absent or non-string.
 */
export const withDefaultValues = <T extends { id: string }>(
  fields: readonly T[],
  source: Record<string, unknown> | null | undefined,
): Array<T & { defaultValue: string }> =>
  fields.map((field) => {
    const value = source?.[field.id];
    return Object.assign({}, field, {
      defaultValue: typeof value === "string" ? value : "",
    });
  });
