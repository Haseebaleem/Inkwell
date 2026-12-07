import { describe, expect, it } from "vitest";
import { noteExcerpt, noteTitle, relativeTime } from "@/lib/notes";

describe("note helpers", () => {
  it("strips Markdown from the excerpt", () => {
    const content = "# Plan\n\n- [ ] **ship** the [docs](https://x.y)\n\n```js\nconst a = 1\n```\n`code` done";
    expect(noteExcerpt({ content })).toBe("Plan [ ] ship the docs code done");
  });

  it("truncates long excerpts with an ellipsis", () => {
    expect(noteExcerpt({ content: "a".repeat(300) }, 10)).toBe(`${"a".repeat(9)}…`);
  });

  it("falls back to Untitled", () => {
    expect(noteTitle({ title: "   " })).toBe("Untitled");
  });

  it("formats relative times", () => {
    const now = Date.parse("2026-12-07T12:00:00Z");
    expect(relativeTime("2026-12-07T11:59:50Z", now)).toBe("just now");
    expect(relativeTime("2026-12-07T09:00:00Z", now)).toMatch(/3 hours ago/);
  });
});
