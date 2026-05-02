import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Channels table for storing live streaming channel information
 */
export const channels = mysqlTable("channels", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  streamUrl: text("streamUrl").notNull(), // M3U8 URL
  thumbnailUrl: text("thumbnailUrl"),
  isActive: int("isActive").default(1).notNull(), // 1 = active, 0 = inactive
  viewerCount: int("viewerCount").default(0).notNull(),
  isOnline: int("isOnline").default(0).notNull(), // 1 = online, 0 = offline
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Channel = typeof channels.$inferSelect;
export type InsertChannel = typeof channels.$inferInsert;

/**
 * Viewer statistics table for tracking channel performance
 */
export const viewerStats = mysqlTable("viewerStats", {
  id: int("id").autoincrement().primaryKey(),
  channelId: int("channelId").notNull().references(() => channels.id, { onDelete: "cascade" }),
  viewerCount: int("viewerCount").notNull(),
  peakViewers: int("peakViewers").default(0).notNull(),
  recordedAt: timestamp("recordedAt").defaultNow().notNull(),
});

export type ViewerStat = typeof viewerStats.$inferSelect;
export type InsertViewerStat = typeof viewerStats.$inferInsert;