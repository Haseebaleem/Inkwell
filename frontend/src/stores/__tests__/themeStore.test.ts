import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { useThemeStore } from "../themeStore";

describe("themeStore", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    useThemeStore.setState({ theme: "dark" });
  });

  afterEach(() => {
    localStorage.clear();
  });

  test("toggle flips theme and persists", () => {
    useThemeStore.getState().toggle();
    expect(useThemeStore.getState().theme).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    useThemeStore.getState().toggle();
    expect(useThemeStore.getState().theme).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    const persisted = localStorage.getItem("inkwell.theme");
    expect(persisted).toContain('"theme":"dark"');
  });
});
