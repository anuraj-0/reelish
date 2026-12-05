import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MIGRATIONS, migrate, openDb, revertLastMigration, type Db } from "@/lib/db";
import { dividedButterSynthetic } from "@/lib/fixtures/divided-butter-synthetic";
import { soupYoutube } from "@/lib/fixtures/soup-youtube";
import { getStoredRecipe, saveRecipe } from "@/lib/jobs/store";
import type { Recipe } from "@/lib/recipe/schema";

/** A step as version 1 stored it: everything but `portions`. */
const withoutPortions = (st: object) => Object.fromEntries(Object.entries(st).filter(([k]) => k !== "portions"));

const columns = (db: Db, table: string) => (db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((c) => c.name);
const applied = (db: Db) => (db.prepare("SELECT id FROM schema_migrations ORDER BY id").all() as { id: number }[]).map((r) => r.id);

/** The soup as stored before part 03 (schema version 1). */
const soupV1 = () => ({ ...structuredClone(soupYoutube), schemaVersion: 1, steps: soupYoutube.steps.map(withoutPortions) });

/** Writes a row the way the pre-part-03 code did: no schema_version column in the INSERT. */
function insertOldRow(db: Db, id: string, data: unknown) {
  db.prepare("INSERT INTO recipes (id, video_key, pipeline_version, data, created_at) VALUES (?, ?, ?, ?, ?)").run(id, "youtube:x", "yt-1", JSON.stringify(data), 1);
}

let dir: string;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "reelish-db-"));
});
afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("Recipe persistence", () => {
  it("saves a version 2 recipe and reads back exactly the same recipe", () => {
    const db = openDb(":memory:");
    saveRecipe(db, dividedButterSynthetic, "youtube:synthDivid0");
    expect(getStoredRecipe(db, dividedButterSynthetic.id)).toEqual(dividedButterSynthetic);
    expect(db.prepare("SELECT schema_version FROM recipes WHERE id = ?").get(dividedButterSynthetic.id)).toEqual({ schema_version: 2 });
  });

  it("reads a stored version 1 recipe as version 2 and never rewrites the stored row", () => {
    const db = openDb(":memory:");
    const v1 = soupV1();
    insertOldRow(db, v1.id, v1);
    const before = db.prepare("SELECT data, schema_version FROM recipes WHERE id = ?").get(v1.id);

    const read = getStoredRecipe(db, v1.id) as Recipe;
    expect(read.schemaVersion).toBe(2);
    expect(read.steps.map((s) => s.portions)).toEqual(soupYoutube.steps.map(() => []));
    expect(read).toEqual(soupYoutube);

    expect(db.prepare("SELECT data, schema_version FROM recipes WHERE id = ?").get(v1.id)).toEqual(before);
    expect(before).toMatchObject({ schema_version: 1 });
  });

  it("returns null for a missing recipe or one that fails validation", () => {
    const db = openDb(":memory:");
    expect(getStoredRecipe(db, "yt-nothing-here")).toBeNull();
    insertOldRow(db, "yt-broken", { ...soupV1(), ingredients: "not a list" });
    expect(getStoredRecipe(db, "yt-broken")).toBeNull();
  });
});

describe("Migrations", () => {
  it("records every migration on a new database", () => {
    const db = openDb(":memory:");
    expect(applied(db)).toEqual(MIGRATIONS.map((m) => m.id));
    expect(columns(db, "recipes")).toContain("schema_version");
    expect(columns(db, "processing_runs")).toEqual(expect.arrayContaining(["credits", "worst_case_credits"]));
  });

  it("does nothing the second time", () => {
    const db = openDb(":memory:");
    const before = db.prepare("SELECT * FROM schema_migrations").all();
    migrate(db);
    migrate(db);
    expect(db.prepare("SELECT * FROM schema_migrations").all()).toEqual(before);
  });

  // Production today: M3's credit columns exist, there is no schema_migrations table, rows are version 1.
  it.each([
    ["after M3 (credit columns already added)", 1],
    ["before M3 (no credit columns)", 2],
  ])("upgrades a database from %s and keeps its recipes readable", (_name, revert) => {
    const file = path.join(dir, "old.db");
    const old = openDb(file);
    for (let i = 0; i < revert; i++) revertLastMigration(old);
    old.exec("DROP TABLE schema_migrations");
    expect(columns(old, "recipes")).not.toContain("schema_version");
    const v1 = soupV1();
    insertOldRow(old, v1.id, v1);
    old.close();

    const db = openDb(file);
    expect(applied(db)).toEqual([1, 2]);
    expect(columns(db, "processing_runs")).toEqual(expect.arrayContaining(["credits", "worst_case_credits"]));
    expect(db.prepare("SELECT schema_version FROM recipes WHERE id = ?").get(v1.id)).toEqual({ schema_version: 1 });
    expect(getStoredRecipe(db, v1.id)).toEqual(soupYoutube);
    db.close();
  });

  it("reverts the newest migration and applies it again", () => {
    const db = openDb(":memory:");
    saveRecipe(db, dividedButterSynthetic, "youtube:synthDivid0");
    expect(revertLastMigration(db)).toBe(2);
    expect(columns(db, "recipes")).not.toContain("schema_version");
    expect(applied(db)).toEqual([1]);
    // The recipe itself survives a rollback: its version is inside the JSON.
    expect(getStoredRecipe(db, dividedButterSynthetic.id)).toEqual(dividedButterSynthetic);

    migrate(db);
    expect(applied(db)).toEqual([1, 2]);
    // Backfilled from the version inside the stored JSON.
    expect(db.prepare("SELECT schema_version FROM recipes").get()).toEqual({ schema_version: 2 });
  });

  it("lets two processes open the same database at once (web and worker)", () => {
    const file = path.join(dir, "shared.db");
    const a = openDb(file);
    const b = openDb(file);
    expect(applied(a)).toEqual([1, 2]);
    expect(applied(b)).toEqual([1, 2]);
    a.close();
    b.close();
  });
});
