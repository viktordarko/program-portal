import { beforeEach, describe, expect, it } from "vitest";

import { memoryStorage, readUser, setStorage, writeUser } from "@/mocks/store";
import { GUEST_IDENTITY } from "@/mocks/subject";
import { newUserRecord } from "@/mocks/users";

describe("store", () => {
  const storage = memoryStorage();
  beforeEach(() => setStorage(storage));

  it("keeps one record per subject", () => {
    const record = newUserRecord(GUEST_IDENTITY);
    writeUser("guest", record);
    expect(readUser("guest")).toEqual(record);
    expect(readUser("someone-else")).toBeNull();
  });

  it("ignores records written by another version of the store, and corrupt ones", () => {
    storage.setItem(
      "demo:user:old",
      JSON.stringify({ v: 0, profile: {}, notes: {}, modulesStatus: {} }),
    );
    storage.setItem("demo:user:broken", "{not json");
    expect(readUser("old")).toBeNull();
    expect(readUser("broken")).toBeNull();
  });
});
