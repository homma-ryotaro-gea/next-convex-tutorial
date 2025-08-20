import { v } from "convex/values";
import { mutation } from "./_generated/server";

// デフォルトチャンネルを作成するセットアップ関数
export const createDefaultChannels = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    // 既存のチャンネルがあるかチェック
    const existingChannels = await ctx.db.query("channels").collect();
    
    if (existingChannels.length === 0) {
      // デフォルトチャンネルを作成
      await ctx.db.insert("channels", {
        name: "general",
        description: "一般的な話題について話しましょう",
        createdAt: Date.now(),
      });
      
      await ctx.db.insert("channels", {
        name: "random",
        description: "何でも話せる雑談チャンネル",
        createdAt: Date.now(),
      });
      
      await ctx.db.insert("channels", {
        name: "help",
        description: "質問やサポートが必要な場合",
        createdAt: Date.now(),
      });
      
      console.log("デフォルトチャンネルを作成しました");
    }
    
    return null;
  },
});
