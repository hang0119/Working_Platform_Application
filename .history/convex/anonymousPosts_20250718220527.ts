import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

// 创建匿名帖子的函数
export const createAnonymousPost = mutation({
  args: {
    body: v.string(),
    workspaceId: v.id("workspaces"),
    channelId: v.id("channels"),
    image: v.optional(v.id("_storage")),  
  },
  handler: async (ctx, args) => {
    // 创建新帖子
    const postId = await ctx.db.insert("anonymousPosts", {
      body: args.body,
      workspaceId: args.workspaceId,
      channelId: args.channelId,
      image: args.image, 
      createdAt: Date.now(),
    });

    // 通知频道所有成员
    const members = await ctx.db
      .query("members")
      .withIndex("by_workspace_id", (q) => q.eq("workspaceId", args.workspaceId))
      .collect();

    for (const m of members) {
      await ctx.runMutation(api.notifications.create, {
        userId: m.userId,
        type: "anonymous_post",
        content: "A new anonymous post was published in the channel.",
        link: `/workspace/${args.workspaceId}/channel/${args.channelId}/anonymous`,
      });
    }

    return postId;
  },
});

// 获取匿名帖子的函数
export const getAnonymousPosts = query({
  args: {
    channelId: v.id("channels"),
    workspaceId: v.id("workspaces"),
  },
  handler: async (ctx, args) => {
    // 查询指定频道的帖子，按时间倒序排列
    const posts = await ctx.db
      .query("anonymousPosts")
      .withIndex("by_channel_createdAt", (q) => 
        q.eq("channelId", args.channelId)
      )
      .order("desc")
      .collect();

    return posts;
  },
}); 