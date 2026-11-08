import { describe, expect, it } from "vitest";
import {
  formatDate,
  localized,
  pageRange,
  slugify,
  splitLines,
  splitParagraphs,
  truncate,
  uniqueTrackingCode,
} from "@/lib/utils";

describe("content helpers", () => {
  it("picks localized fields with fallback", () => {
    const record = { titleRw: "Umutwe", titleEn: "Title", titleFr: "" };
    expect(localized(record, "title", "rw")).toBe("Umutwe");
    expect(localized(record, "title", "fr")).toBe("");
  });

  it("splits steps and paragraphs", () => {
    expect(splitLines("one\ntwo\n\nthree")).toEqual(["one", "two", "three"]);
    expect(splitParagraphs("one\n\ntwo")).toEqual(["one", "two"]);
  });

  it("creates url safe slugs", () => {
    expect(slugify("Nyakiliba Sector - News")).toBe("nyakiliba-sector-news");
    expect(slugify("Amakuru y'Umurenge")).toBe("amakuru-y-umurenge");
  });

  it("truncates long text", () => {
    expect(truncate("abcdefghij", 5)).toBe("abcd…");
    expect(truncate("abc", 5)).toBe("abc");
  });

  it("formats dates", () => {
    expect(formatDate("2026-11-07T08:00:00.000Z", "en")).toContain("2026");
  });

  it("creates tracking codes", () => {
    expect(uniqueTrackingCode()).toMatch(/^NYK-[A-Z2-9]{8}$/);
  });

  it("builds pagination ranges", () => {
    expect(pageRange(1, 1)).toEqual([1]);
    expect(pageRange(1, 3)).toEqual([1, 2, 3]);
    expect(pageRange(5, 10)).toEqual([1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
  });
});
