import { describe, expect, it } from "vitest";
import tr from "../../src/i18n/locales/tr.json";
import en from "../../src/i18n/locales/en.json";

function messageKeys(value: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, entry]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof entry === "object" && entry !== null
      ? messageKeys(entry as Record<string, unknown>, path)
      : [path];
  }).sort();
}

describe("locale content contract", () => {
  it("keeps English and Turkish message keys in sync", () => {
    expect(messageKeys(en)).toEqual(messageKeys(tr));
  });

  it("has nonempty translations for every message", () => {
    for (const messages of [tr, en]) {
      const check = (value: Record<string, unknown>) => {
        for (const entry of Object.values(value)) {
          if (typeof entry === "object" && entry !== null) check(entry as Record<string, unknown>);
          else expect(typeof entry === "string" && entry.trim().length > 0).toBe(true);
        }
      };
      check(messages);
    }
  });
});
