import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  boolean,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Better Auth core tables
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull(),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull(),
  updatedAt: timestamp("updatedAt").notNull(),

  // Custom fields
  role: text("role", { enum: ["student", "admin"] }).default("student").notNull(),
  batchYear: integer("batchYear"),
  gender: text("gender", { enum: ["male", "female"] }),
  roommateEmail: text("roommateEmail"),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull(),
  updatedAt: timestamp("updatedAt").notNull(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull(),
  updatedAt: timestamp("updatedAt").notNull(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt"),
  updatedAt: timestamp("updatedAt"),
});

// Hostel tables
export const hostelBlocks = pgTable("hostel_blocks", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // Block A, Block B, Block C
  gender: text("gender", { enum: ["male", "female"] }).notNull(),
});

export const floors = pgTable("floors", {
  id: serial("id").primaryKey(),
  blockId: integer("block_id")
    .notNull()
    .references(() => hostelBlocks.id),
  floorNumber: integer("floor_number").notNull(),
  name: text("name").notNull(), // e.g., "Ground Floor"
});

export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  floorId: integer("floor_id")
    .notNull()
    .references(() => floors.id),
  roomNumber: text("room_number").notNull(),
  type: text("type", { enum: ["standard", "balcony", "single"] })
    .default("standard")
    .notNull(),
  capacity: integer("capacity").default(2).notNull(),
  isAvailable: boolean("is_available").default(true).notNull(),
  isUnderMaintenance: boolean("is_under_maintenance").default(false).notNull(),
});

export const roomAllocations = pgTable(
  "room_allocations",
  {
    id: serial("id").primaryKey(),
    roomId: integer("room_id")
      .notNull()
      .references(() => rooms.id),
    studentId: text("student_id")
      .notNull()
      .references(() => user.id),
    roommateId: text("roommate_id").references(() => user.id),
    status: text("status", { enum: ["pending", "approved", "rejected"] })
      .default("pending")
      .notNull(),
    requestedAt: timestamp("requested_at").defaultNow().notNull(),
    processedAt: timestamp("processed_at"),
  },
  (table) => [
    uniqueIndex("unique_room_student").on(table.roomId, table.studentId),
  ]
);

// Relations
export const hostelBlocksRelations = relations(hostelBlocks, ({ many }) => ({
  floors: many(floors),
}));

export const floorsRelations = relations(floors, ({ one, many }) => ({
  block: one(hostelBlocks, {
    fields: [floors.blockId],
    references: [hostelBlocks.id],
  }),
  rooms: many(rooms),
}));

export const roomsRelations = relations(rooms, ({ one, many }) => ({
  floor: one(floors, {
    fields: [rooms.floorId],
    references: [floors.id],
  }),
  allocations: many(roomAllocations),
}));

export const roomAllocationsRelations = relations(
  roomAllocations,
  ({ one }) => ({
    room: one(rooms, {
      fields: [roomAllocations.roomId],
      references: [rooms.id],
    }),
    student: one(user, {
      fields: [roomAllocations.studentId],
      references: [user.id],
    }),
    roommate: one(user, {
      fields: [roomAllocations.roommateId],
      references: [user.id],
    }),
  })
);
