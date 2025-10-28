import { query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentWeek, getCurrentMonth } from "./utils";
import { Id } from "./_generated/dataModel";

export const getLeaderboard = query({
  args: {
    workspaceId: v.id("workspaces"),
    channelId: v.id("channels"),
    period: v.union(v.literal("week"), v.literal("month"), v.literal("all")),
    type: v.union(v.literal("message"), v.literal("like"), v.literal("help")),
  },
  handler: async (ctx, args) => {
    let stats: {
      _id: Id<"user_stats">;
      _creationTime: number;
      userId: Id<"users">;
      workspaceId: Id<"workspaces">;
      channelId?: Id<"channels">;
      week: string;
      messageCount: number;
      likeCount: number;
      helpCount: number;
      points?: number;
    }[] = [];
    if (args.period === "week") {
      const week = getCurrentWeek();
      stats = (await ctx.db
        .query("user_stats")
        .withIndex("by_workspace_channel_week", q =>
          q.eq("workspaceId", args.workspaceId)
            .eq("channelId", args.channelId)
            .eq("week", week)
        )
        .collect()).filter(s => s.channelId === args.channelId);
    } else if (args.period === "month") {
      const month = getCurrentMonth();
      console.log("getLeaderboard - Current month format:", month);
      
      // Get all stats for debugging
      const allStats = await ctx.db
        .query("user_stats")
        .withIndex("by_workspace_channel_week", q =>
          q.eq("workspaceId", args.workspaceId)
            .eq("channelId", args.channelId)
        )
        .collect();
      
      console.log("getLeaderboard - All stats for this workspace/channel:", allStats.map(s => ({ week: s.week, userId: s.userId })));
      
      stats = allStats.filter(s => {
        const matches = s.week.startsWith(month) && s.channelId === args.channelId;
        console.log(`getLeaderboard - Week ${s.week} starts with ${month}: ${matches}`);
        return matches;
      });
    } else {
      // all time
      stats = (await ctx.db
        .query("user_stats")
        .withIndex("by_workspace_channel_week", q =>
          q.eq("workspaceId", args.workspaceId)
            .eq("channelId", args.channelId)
        )
        .collect()).filter(s => s.channelId === args.channelId);
    }
    // 按 type 排序
    let sortField: "messageCount" | "likeCount" | "helpCount" = "messageCount";
    if (args.type === "like") sortField = "likeCount";
    if (args.type === "help") sortField = "helpCount";
    return stats
      .sort((a, b) => (b[sortField] ?? 0) - (a[sortField] ?? 0))
      .slice(0, 10);
  }
});

export const getActiveGoals = query({
  args: { workspaceId: v.id("workspaces"), channelId: v.id("channels") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("team_goals")
      .withIndex("by_workspace_channel", q =>
        q.eq("workspaceId", args.workspaceId)
         .eq("channelId", args.channelId)
      )
      .filter(q => q.eq(q.field("status"), "active"))
      .collect();
  }
});

export const getGoals = query({
  args: { workspaceId: v.id("workspaces"), channelId: v.id("channels") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("team_goals")
      .withIndex("by_workspace_channel", q =>
        q.eq("workspaceId", args.workspaceId)
         .eq("channelId", args.channelId)
      )
      .collect();
  }
});

export const getTeamStats = query({
  args: {
    workspaceId: v.id("workspaces"),
    channelId: v.id("channels"),
    period: v.union(v.literal("week"), v.literal("month"), v.literal("all")),
    type: v.union(v.literal("message"), v.literal("like"), v.literal("help")),
  },
  handler: async (ctx, args) => {
    let stats: {
      messageCount: number;
      likeCount: number;
      helpCount: number;
      week: string;
    }[] = [];
    if (args.period === "week") {
      const week = getCurrentWeek();
      stats = (await ctx.db
        .query("user_stats")
        .withIndex("by_workspace_channel_week", q =>
          q.eq("workspaceId", args.workspaceId)
            .eq("channelId", args.channelId)
            .eq("week", week)
        )
        .collect()).filter(s => s.channelId === args.channelId);
    } else if (args.period === "month") {
      const month = getCurrentMonth();
      console.log("getTeamStats - Current month format:", month);
      
      // Get all stats for debugging
      const allStats = await ctx.db
        .query("user_stats")
        .withIndex("by_workspace_channel_week", q =>
          q.eq("workspaceId", args.workspaceId)
            .eq("channelId", args.channelId)
        )
        .collect();
      
      console.log("getTeamStats - All stats for this workspace/channel:", allStats.map(s => ({ week: s.week, userId: s.userId })));
      
      stats = allStats.filter(s => {
        const matches = s.week.startsWith(month) && s.channelId === args.channelId;
        console.log(`getTeamStats - Week ${s.week} starts with ${month}: ${matches}`);
        return matches;
      });
    } else {
      // all time
      stats = (await ctx.db
        .query("user_stats")
        .withIndex("by_workspace_channel_week", q =>
          q.eq("workspaceId", args.workspaceId)
            .eq("channelId", args.channelId)
        )
        .collect()).filter(s => s.channelId === args.channelId);
    }
    let total = 0;
    if (args.type === "message") {
      total = stats.reduce((sum, s) => sum + (s.messageCount ?? 0), 0);
    } else if (args.type === "like") {
      total = stats.reduce((sum, s) => sum + (s.likeCount ?? 0), 0);
    } else if (args.type === "help") {
      total = stats.reduce((sum, s) => sum + (s.helpCount ?? 0), 0);
    }
    return { total };
  }
}); 