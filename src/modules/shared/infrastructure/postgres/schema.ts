import { integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const posts = pgTable("posts", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  status: text("status", { enum: ["draft", "published"] }).notNull(),
  coverPieceId: text("cover_piece_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
});

export const pieces = pgTable("pieces", {
  id: text("id").primaryKey(),
  postId: text("post_id")
    .notNull()
    .references(() => posts.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  type: text("type", { enum: ["text", "image", "video", "audio"] }).notNull(),
  width: text("width", { enum: ["third", "half", "two-thirds", "full"] }).notNull(),
  content: jsonb("content").$type<Record<string, unknown>>().notNull(),
});

export const mediaAssets = pgTable("media_assets", {
  id: text("id").primaryKey(),
  kind: text("kind", { enum: ["image", "video", "audio"] }).notNull(),
  contentType: text("content_type").notNull(),
  sizeInBytes: integer("size_in_bytes").notNull(),
  storageKey: text("storage_key").notNull().unique(),
  status: text("status", { enum: ["pending", "ready"] }).notNull(),
  requestedAt: timestamp("requested_at", { withTimezone: true }).notNull(),
});

export const authors = pgTable("authors", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  sessionVersion: integer("session_version").notNull(),
});

export const readerAccess = pgTable("reader_access", {
  id: text("id").primaryKey(),
  passwordHash: text("password_hash").notNull(),
  sessionVersion: integer("session_version").notNull(),
});
