// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it } from "vitest";

import { useUserPrograms } from "@/components/UserProfile/hooks/useUserPrograms";
import { catalogQuery } from "@/hooks/useAllPrograms";
import type { ModifiedProgramWithExpiryDetails } from "@/interfaces";
import { CATALOG } from "@/mocks/seed";
import { GUEST_IDENTITY } from "@/mocks/subject";
import { newUserRecord, toLoggedInUser } from "@/mocks/users";

const everything = (programs: ModifiedProgramWithExpiryDetails[]): Map<string, Set<string>> => {
  const texts = new Map<string, Set<string>>();
  const visit = ({ _id, expiryText, programs: nested }: ModifiedProgramWithExpiryDetails) => {
    texts.set(_id, (texts.get(_id) ?? new Set()).add(expiryText));
    for (const program of nested ?? []) visit(program);
  };
  for (const program of programs) visit(program);
  return texts;
};

it("gives a kept film one answer wherever the profile lists it, and no date to one still to come", () => {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(catalogQuery.queryKey, {
    allPrograms: CATALOG,
    featuredPrograms: { 1: null, 2: null, 3: null },
  });
  const guest = toLoggedInUser(GUEST_IDENTITY, newUserRecord(GUEST_IDENTITY));
  const { result } = renderHook(() => useUserPrograms(guest), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  const texts = everything(Object.values(result.current).flat());
  expect(texts.get("sintel")).toEqual(new Set(["Yours to keep"]));
  expect(texts.get("big-buck-bunny")).toEqual(new Set(["Yours to keep"]));
  expect(texts.get("charge")).toEqual(new Set(["Coming soon"]));
});
