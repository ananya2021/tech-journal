import { describe, expect, it } from "vitest";

import { safeHref } from "@/lib/safe-href";
import {
  PostInputSchema,
  PublishPostInputSchema,
  SlugSchema,
} from "@/lib/validation";

describe("SlugSchema", () => {
  it("accepts valid lowercase hyphenated slugs", () => {
    expect(SlugSchema.safeParse("welcome").success).toBe(true);
    expect(SlugSchema.safeParse("transformer-architecture-101").success).toBe(true);
  });

  it("rejects traversal, slashes, empty, and over-length slugs", () => {
    expect(SlugSchema.safeParse("../x").success).toBe(false);
    expect(SlugSchema.safeParse("a/b").success).toBe(false);
    expect(SlugSchema.safeParse("").success).toBe(false);
    expect(SlugSchema.safeParse("   ").success).toBe(false);
    expect(SlugSchema.safeParse("a".repeat(500)).success).toBe(false);
    expect(SlugSchema.safeParse("Upper-Case").success).toBe(false);
    expect(SlugSchema.safeParse("-leading").success).toBe(false);
  });
});

describe("safeHref", () => {
  it("allows http, https, mailto, relative paths, and fragments", () => {
    expect(safeHref("https://example.com/a?b=1")).toBe("https://example.com/a?b=1");
    expect(safeHref("http://localhost:3000/test")).toBe("http://localhost:3000/test");
    expect(safeHref("mailto:me@example.com")).toBe("mailto:me@example.com");
    expect(safeHref("/journal/welcome")).toBe("/journal/welcome");
    expect(safeHref("#section-1")).toBe("#section-1");
  });

  it("rejects javascript:, data:, vbscript:, protocol-relative //, and control chars", () => {
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("JAVASCRIPT:alert(1)")).toBeNull();
    expect(safeHref("java\nscript:alert(1)")).toBeNull();
    expect(safeHref("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(safeHref("vbscript:msgbox(1)")).toBeNull();
    expect(safeHref("//evil.com")).toBeNull();
    expect(safeHref("/\\evil.com")).toBeNull();
    expect(safeHref("")).toBeNull();
    expect(safeHref(null)).toBeNull();
  });
});

describe("PostInputSchema & PublishPostInputSchema", () => {
  const validDraft = {
    title: "Understanding Attention",
    excerpt: "Short summary",
    date: "2026-12-09",
    tags: ["AI", "LLMs"],
    content: "## Hello world",
    collection: "",
    project: null,
  };

  it("allows draft input without collection and rejects missing title/content/tags", () => {
    expect(PostInputSchema.safeParse(validDraft).success).toBe(true);
    expect(
      PostInputSchema.safeParse({ ...validDraft, title: "   " }).success
    ).toBe(false);
    expect(
      PostInputSchema.safeParse({ ...validDraft, content: "" }).success
    ).toBe(false);
    expect(
      PostInputSchema.safeParse({ ...validDraft, tags: [] }).success
    ).toBe(false);
    expect(
      PostInputSchema.safeParse({ ...validDraft, date: "12/09/2026" }).success
    ).toBe(false);
  });

  it("requires non-empty collection to publish and caps oversized content", () => {
    expect(PublishPostInputSchema.safeParse(validDraft).success).toBe(false);
    expect(
      PublishPostInputSchema.safeParse({
        ...validDraft,
        collection: "ai-engineering",
      }).success
    ).toBe(true);
    expect(
      PublishPostInputSchema.safeParse({
        ...validDraft,
        collection: "ai-engineering",
        content: "x".repeat(600_000),
      }).success
    ).toBe(false);
  });
});
