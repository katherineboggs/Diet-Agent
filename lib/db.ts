import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import { buildDoorDashSearchUrl } from "./doordash";

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, "diet-agent.db");

declare global {
  var __dietAgentDb: Database.Database | undefined;
}

interface SeedItem {
  restaurant: string;
  itemName: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

function seedRestaurantItems(db: Database.Database): void {
  const { count } = db.prepare(`SELECT COUNT(*) as count FROM restaurant_item`).get() as {
    count: number;
  };
  if (count > 0) return;

  const seedPath = path.join(process.cwd(), "data", "restaurant-items.seed.json");
  if (!fs.existsSync(seedPath)) return;

  const items = JSON.parse(fs.readFileSync(seedPath, "utf-8")) as SeedItem[];
  const insert = db.prepare(
    `INSERT INTO restaurant_item (restaurant, item_name, calories, protein_g, carbs_g, fat_g, doordash_search_url)
     VALUES (@restaurant, @itemName, @calories, @proteinG, @carbsG, @fatG, @doordashSearchUrl)`
  );
  const insertMany = db.transaction((rows: SeedItem[]) => {
    for (const row of rows) {
      insert.run({
        ...row,
        doordashSearchUrl: buildDoorDashSearchUrl(row.restaurant),
      });
    }
  });
  insertMany(items);
}

function createConnection(): Database.Database {
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_goal (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      calories REAL NOT NULL,
      protein_g REAL NOT NULL,
      carbs_g REAL NOT NULL,
      fat_g REAL NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS logged_meal (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      source TEXT NOT NULL CHECK (source IN ('manual', 'photo')),
      calories REAL NOT NULL,
      protein_g REAL NOT NULL,
      carbs_g REAL NOT NULL,
      fat_g REAL NOT NULL,
      logged_date TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_logged_meal_date ON logged_meal (logged_date);

    CREATE TABLE IF NOT EXISTS restaurant_item (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      restaurant TEXT NOT NULL,
      item_name TEXT NOT NULL,
      calories REAL NOT NULL,
      protein_g REAL NOT NULL,
      carbs_g REAL NOT NULL,
      fat_g REAL NOT NULL,
      doordash_search_url TEXT NOT NULL
    );
  `);
  seedRestaurantItems(db);
  return db;
}

export function getDb(): Database.Database {
  if (!global.__dietAgentDb) {
    global.__dietAgentDb = createConnection();
  }
  return global.__dietAgentDb;
}
