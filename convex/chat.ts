import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// 現在のユーザーIDを取得
export const getCurrentUserId = query({
  args: {},
  returns: v.union(v.id("users"), v.null()),
  handler: async (ctx) => {
    return await getAuthUserId(ctx);
  },
});

// チャンネル一覧を取得
export const listChannels = query({
  args: {},
  returns: v.array(v.object({
    _id: v.id("channels"),
    _creationTime: v.number(),
    name: v.string(),
    description: v.optional(v.string()),
    createdAt: v.number(),
  })),
  handler: async (ctx) => {
    const channels = await ctx.db
      .query("channels")
      .withIndex("by_createdAt")
      .order("desc")
      .collect();
    
    return channels;
  },
});

// チャンネルを作成
export const createChannel = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
  },
  returns: v.object({
    channelId: v.id("channels"),
  }),
  handler: async (ctx, args) => {
    const channelId = await ctx.db.insert("channels", {
      name: args.name,
      description: args.description,
      createdAt: Date.now(),
    });

    return { channelId };
  },
});

// チャンネルのメッセージ一覧を取得（最新50件）
export const listMessages = query({
  args: {
    channelId: v.id("channels"),
  },
  returns: v.array(v.object({
    _id: v.id("messages"),
    _creationTime: v.number(),
    channelId: v.id("channels"),
    authorId: v.optional(v.id("users")),
    author: v.union(
      v.object({
        _id: v.id("users"),
        email: v.optional(v.string()),
        name: v.optional(v.string()),
      }),
      v.null()
    ),
    content: v.string(),
    messageType: v.union(v.literal("user"), v.literal("system")),
    createdAt: v.number(),
  })),
  handler: async (ctx, args) => {
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_channelId_and_createdAt", (q) => 
        q.eq("channelId", args.channelId)
      )
      .order("desc")
      .take(50);
    
    // 各メッセージのユーザー情報を取得
    const messagesWithUsers = await Promise.all(
      messages.map(async (message) => {
        let author = null;
        if (message.authorId) {
          const user = await ctx.db.get(message.authorId);
          if (user) {
            author = {
              _id: user._id,
              email: user.email,
              name: user.name,
            };
          }
        }
        
        return {
          ...message,
          author,
        };
      })
    );
    
    return messagesWithUsers.reverse(); // 古い順に並べ替え
  },
});

// メッセージを送信
export const sendMessage = mutation({
  args: {
    channelId: v.id("channels"),
    content: v.string(),
  },
  returns: v.object({
    messageId: v.id("messages"),
  }),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    
    const messageId = await ctx.db.insert("messages", {
      channelId: args.channelId,
      authorId: userId ?? undefined,
      content: args.content,
      messageType: "user" as const,
      createdAt: Date.now(),
    });

    return { messageId };
  },
});

// システムメッセージを送信（AI応答など）
export const sendSystemMessage = mutation({
  args: {
    channelId: v.id("channels"),
    content: v.string(),
  },
  returns: v.object({
    messageId: v.id("messages"),
  }),
  handler: async (ctx, args) => {
    const messageId = await ctx.db.insert("messages", {
      channelId: args.channelId,
      authorId: undefined,
      content: args.content,
      messageType: "system" as const,
      createdAt: Date.now(),
    });

    return { messageId };
  },
});

// チャンネル情報を取得
export const getChannel = query({
  args: {
    channelId: v.id("channels"),
  },
  returns: v.union(
    v.object({
      _id: v.id("channels"),
      _creationTime: v.number(),
      name: v.string(),
      description: v.optional(v.string()),
      createdAt: v.number(),
    }),
    v.null()
  ),
  handler: async (ctx, args) => {
    const channel = await ctx.db.get(args.channelId);
    return channel;
  },
});
