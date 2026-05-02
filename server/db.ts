import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import type { InsertUser, Channel, InsertChannel, ViewerStat } from "../drizzle/schema";
import { users, channels, viewerStats } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Channel queries
export async function createChannel(channel: InsertChannel): Promise<Channel | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create channel: database not available");
    return undefined;
  }

  try {
    const result = await db.insert(channels).values(channel);
    const id = (result as any).insertId;
    const created = await db.select().from(channels).where(eq(channels.id, id)).limit(1);
    return created.length > 0 ? created[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to create channel:", error);
    throw error;
  }
}

export async function getChannelsByUserId(userId: number): Promise<Channel[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get channels: database not available");
    return [];
  }

  try {
    return await db.select().from(channels).where(eq(channels.userId, userId));
  } catch (error) {
    console.error("[Database] Failed to get channels:", error);
    throw error;
  }
}

export async function getChannelById(id: number): Promise<Channel | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get channel: database not available");
    return undefined;
  }

  try {
    const result = await db.select().from(channels).where(eq(channels.id, id)).limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get channel:", error);
    throw error;
  }
}

export async function updateChannel(id: number, data: Partial<InsertChannel>): Promise<Channel | undefined> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update channel: database not available");
    return undefined;
  }

  try {
    await db.update(channels).set(data).where(eq(channels.id, id));
    return getChannelById(id);
  } catch (error) {
    console.error("[Database] Failed to update channel:", error);
    throw error;
  }
}

export async function deleteChannel(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete channel: database not available");
    return false;
  }

  try {
    await db.delete(channels).where(eq(channels.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete channel:", error);
    throw error;
  }
}

export async function getChannelStats(channelId: number): Promise<ViewerStat[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get stats: database not available");
    return [];
  }

  try {
    return await db.select().from(viewerStats).where(eq(viewerStats.channelId, channelId));
  } catch (error) {
    console.error("[Database] Failed to get stats:", error);
    throw error;
  }
}
