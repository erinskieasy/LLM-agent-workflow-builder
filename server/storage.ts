import { type User, type InsertUser, type SavedCanvas, type InsertCanvas, type GlobalConfig } from "@shared/schema";
import { randomUUID } from "crypto";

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

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private canvases: Map<string, SavedCanvas>;
  private config: GlobalConfig | undefined;

  constructor() {
    this.users = new Map();
    this.canvases = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async listCanvases(): Promise<SavedCanvas[]> {
    return Array.from(this.canvases.values()).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getCanvas(id: string): Promise<SavedCanvas | undefined> {
    return this.canvases.get(id);
  }

  async createCanvas(insert: InsertCanvas): Promise<SavedCanvas> {
    const id = randomUUID();
    const now = new Date();
    const canvas: SavedCanvas = {
      id,
      name: insert.name,
      nodes: insert.nodes,
      edges: insert.edges,
      createdAt: now,
      updatedAt: now,
    };
    this.canvases.set(id, canvas);
    return canvas;
  }

  async updateCanvas(id: string, update: Partial<InsertCanvas>): Promise<SavedCanvas | undefined> {
    const existing = this.canvases.get(id);
    if (!existing) return undefined;
    const updated: SavedCanvas = {
      ...existing,
      ...update,
      updatedAt: new Date(),
    };
    this.canvases.set(id, updated);
    return updated;
  }

  async deleteCanvas(id: string): Promise<boolean> {
    return this.canvases.delete(id);
  }

  async getGlobalConfig(): Promise<GlobalConfig | undefined> {
    return this.config;
  }

  async saveGlobalConfig(settings: unknown): Promise<GlobalConfig> {
    this.config = {
      id: 'default',
      settings,
      updatedAt: new Date(),
    };
    return this.config;
  }
}

export const storage = new MemStorage();
