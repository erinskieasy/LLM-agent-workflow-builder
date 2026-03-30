import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const savedCanvases = pgTable("saved_canvases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  nodes: jsonb("nodes").notNull(),
  edges: jsonb("edges").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertCanvasSchema = createInsertSchema(savedCanvases).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertCanvas = z.infer<typeof insertCanvasSchema>;
export type SavedCanvas = typeof savedCanvases.$inferSelect;

export const globalConfig = pgTable("global_config", {
  id: varchar("id").primaryKey().default(sql`'default'`),
  settings: jsonb("settings").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type GlobalConfig = typeof globalConfig.$inferSelect;
