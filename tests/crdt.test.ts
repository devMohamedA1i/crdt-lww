import { describe, expect, it } from "vitest";
import { LwwElementSet, createRegister, mergeRegisters, setRegister } from "../src/crdt";

describe("LWW register", () => {
  it("keeps the newer timestamp and breaks ties by actor", () => {
    const a = createRegister("a", "actor-a", 100);
    const b = createRegister("b", "actor-b", 100);
    expect(mergeRegisters(a, b).value).toBe("b");
    expect(setRegister(a, "old", "actor-a", 50).value).toBe("a");
  });
});

describe("LwwElementSet", () => {
  it("adds, removes, and merges by timestamp", () => {
    const left = new LwwElementSet<string>("left");
    const right = new LwwElementSet<string>("right");
    left.add("x", 100);
    right.add("x", 90);
    right.remove("x", 110);
    left.merge(right);
    expect(left.has("x")).toBe(false);
    expect(left.values()).toEqual([]);
    left.add("y", 120);
    right.merge(left.snapshot());
    expect(right.values()).toEqual(["y"]);
  });

  it("snapshot round-trips", () => {
    const set = new LwwElementSet<string>("a");
    set.add("one", 1);
    const restored = LwwElementSet.fromSnapshot<string>("b", set.snapshot());
    expect(restored.values()).toEqual(["one"]);
  });
});
