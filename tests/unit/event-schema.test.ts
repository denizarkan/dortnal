import { describe, expect, it } from "vitest";
import { getTableConfig, PgDialect } from "drizzle-orm/pg-core";
import { events } from "../../src/db/schema";
import { EVENT_TYPES } from "../../src/i18n/event-catalog";

describe("description-only event schema", () => {
  it("has no artist/host columns or artist constraint and retains rich descriptions", () => {
    const config = getTableConfig(events);
    const names = config.columns.map(column => column.name);
    expect(names).not.toContain("artists");
    expect(names).not.toContain("host_tr");
    expect(names).not.toContain("host_en");
    expect(config.checks.map(check => check.name)).not.toContain("event_artists");
    expect(names).toContain("description_tr");
    expect(names).toContain("description_rich_tr");
  });
  it("allows the same event categories in the database and input catalog", () => {
    const constraint = getTableConfig(events).checks.find(check => check.name === "event_type");
    if (!constraint) throw new Error("Missing event type constraint");
    const { sql } = new PgDialect().sqlToQuery(constraint.value);
    expect([...sql.matchAll(/'([^']+)'/g)].map(match => match[1])).toEqual([...EVENT_TYPES]);
  });
});
