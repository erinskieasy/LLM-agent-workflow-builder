import { eq, desc } from "drizzle-orm";
import { db } from "./db";
import { users, savedCanvases, globalConfig } from "@shared/schema";
import type { User, InsertUser, SavedCanvas, InsertCanvas, GlobalConfig } from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  listCanvases(): Promise<SavedCanvas[]>;
  getCanvas(id: string): Promise<SavedCanvas | undefined>;
  createCanvas(canvas: InsertCanvas): Promise<SavedCanvas>;
  updateCanvas(id: string, canvas: Partial<InsertCanvas>): Promise<SavedCanvas | undefined>;
  deleteCanvas(id: string): Promise<boolean>;

  getGlobalConfig(): Promise<GlobalConfig | undefined>;
  saveGlobalConfig(settings: unknown): Promise<GlobalConfig>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async listCanvases(): Promise<SavedCanvas[]> {
    return db.select().from(savedCanvases).orderBy(desc(savedCanvases.updatedAt));
  }

  async getCanvas(id: string): Promise<SavedCanvas | undefined> {
    const [canvas] = await db.select().from(savedCanvases).where(eq(savedCanvases.id, id));
    return canvas;
  }

  async createCanvas(insert: InsertCanvas): Promise<SavedCanvas> {
    const [canvas] = await db.insert(savedCanvases).values(insert).returning();
    return canvas;
  }

  async updateCanvas(id: string, update: Partial<InsertCanvas>): Promise<SavedCanvas | undefined> {
    const [canvas] = await db
      .update(savedCanvases)
      .set({ ...update, updatedAt: new Date() })
      .where(eq(savedCanvases.id, id))
      .returning();
    return canvas;
  }

  async deleteCanvas(id: string): Promise<boolean> {
    const result = await db.delete(savedCanvases).where(eq(savedCanvases.id, id)).returning();
    return result.length > 0;
  }

  async getGlobalConfig(): Promise<GlobalConfig | undefined> {
    const [config] = await db.select().from(globalConfig).where(eq(globalConfig.id, 'default'));
    return config;
  }

  async saveGlobalConfig(settings: unknown): Promise<GlobalConfig> {
    const existing = await this.getGlobalConfig();
    if (existing) {
      const [config] = await db
        .update(globalConfig)
        .set({ settings, updatedAt: new Date() })
        .where(eq(globalConfig.id, 'default'))
        .returning();
      return config;
    }
    const [config] = await db
      .insert(globalConfig)
      .values({ id: 'default', settings })
      .returning();
    return config;
  }
}

export const storage = new DatabaseStorage();
