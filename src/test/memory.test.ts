import { describe, expect, it } from "vitest";
import {
  decodeSelfContainedId,
  emptyMemory,
  encodeSelfContainedId,
  formatDate,
  sampleMemory,
  validateMemory,
  withPlaceholders,
} from "@/lib/memory";

describe("validateMemory", () => {
  it("flags every empty field", () => {
    const errors = validateMemory(emptyMemory, "2025-01-01");
    expect(Object.keys(errors)).toHaveLength(7);
  });
  it("accepts a complete memory", () => {
    expect(validateMemory(sampleMemory, "2025-01-01")).toEqual({});
  });
  it("rejects dates in the future and over-long text", () => {
    const errors = validateMemory({ ...sampleMemory, date: "2030-01-01", quote: "x".repeat(300) }, "2025-01-01");
    expect(errors.date).toBeTruthy();
    expect(errors.quote).toBeTruthy();
  });
});

describe("self-contained share ids", () => {
  it("round-trips unicode memories", () => {
    const saved = { memory: { ...sampleMemory, place: "Café du Märchen 🌙 東京" }, template: "film" as const };
    expect(decodeSelfContainedId(encodeSelfContainedId(saved))).toEqual(saved);
  });
  it("returns null for garbage", () => {
    expect(decodeSelfContainedId("s_!!!")).toBeNull();
    expect(decodeSelfContainedId("plain-id")).toBeNull();
  });
});

describe("helpers", () => {
  it("fills empty fields with placeholders only", () => {
    const out = withPlaceholders({ ...emptyMemory, nameA: "Ava" });
    expect(out.nameA).toBe("Ava");
    expect(out.nameB).not.toBe("");
  });
  it("formats dates", () => {
    expect(formatDate("2024-09-14")).toBe("14 September 2024");
    expect(formatDate("")).toBe("");
  });
});
