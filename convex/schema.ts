import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// The schema is normally optional, but Convex Auth
// requires indexes defined on `authTables`.
// The schema provides more precise TypeScript types.
export default defineSchema({
  ...authTables,
  numbers: defineTable({
    value: v.number(),
  }),
  
  // チャットチャンネル
  channels: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_createdAt", ["createdAt"]),
  
  // チャットメッセージ
  messages: defineTable({
    channelId: v.id("channels"),
    authorId: v.optional(v.id("users")),
    content: v.string(),
    messageType: v.union(v.literal("user"), v.literal("system")),
    createdAt: v.number(),
  })
    .index("by_channelId", ["channelId"])
    .index("by_channelId_and_createdAt", ["channelId", "createdAt"]),
});
