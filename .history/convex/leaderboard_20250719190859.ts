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
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth() + 1;
      
      console.log("getLeaderboard - Current year/month:", currentYear, currentMonth);
      
      // Get all stats for this month
      const allStats = await ctx.db
        .query("user_stats")
        .withIndex("by_workspace_channel_week", q =>
          q.eq("workspaceId", args.workspaceId)
            .eq("channelId", args.channelId)
        )
        .collect();
      
      console.log("getLeaderboard - All stats for this workspace/channel:", allStats.map(s => ({ week: s.week, userId: s.userId })));
      
      stats = allStats.filter(s => {
        // Check if this week falls within the current month
        const weekMatch = s.week.match(/^(\d{4})-W(\d+)$/);
        if (!weekMatch) {
          console.log(`getLeaderboard - Invalid week format: ${s.week}`);
          return false;
        }
        
        const weekYear = parseInt(weekMatch[1]);
        const weekNumber = parseInt(weekMatch[2]);
        
        // Calculate the date of the first day of this week
        const jan1 = new Date(weekYear, 0, 1);
        const firstDayOfYear = jan1.getDay();
        const daysToFirstMonday = firstDayOfYear === 0 ? 1 : 8 - firstDayOfYear;
        const firstMonday = new Date(jan1.getTime() + daysToFirstMonday * 24 * 60 * 60 * 1000);
        const weekStartDate = new Date(firstMonday.getTime() + (weekNumber - 1) * 7 * 24 * 60 * 60 * 1000);
        
        const weekMonth = weekStartDate.getMonth() + 1;
        const matches = weekYear === currentYear && weekMonth === currentMonth && s.channelId === args.channelId;
        
        console.log(`getLeaderboard - Week ${s.week} (year: ${weekYear}, week: ${weekNumber}, month: ${weekMonth}) matches current (${currentYear}, ${currentMonth}): ${matches}`);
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
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth() + 1;
      
      console.log("getTeamStats - Current year/month:", currentYear, currentMonth);
      
      // Get all stats for this month
      const allStats = await ctx.db
        .query("user_stats")
        .withIndex("by_workspace_channel_week", q =>
          q.eq("workspaceId", args.workspaceId)
            .eq("channelId", args.channelId)
        )
        .collect();
      
      console.log("getTeamStats - All stats for this workspace/channel:", allStats.map(s => ({ week: s.week, userId: s.userId })));
      
      stats = allStats.filter(s => {
        // Check if this week falls within the current month
        const weekMatch = s.week.match(/^(\d{4})-W(\d+)$/);
        if (!weekMatch) {
          console.log(`getTeamStats - Invalid week format: ${s.week}`);
          return false;
        }
        
        const weekYear = parseInt(weekMatch[1]);
        const weekNumber = parseInt(weekMatch[2]);
        
        // Calculate the date of the first day of this week
        const jan1 = new Date(weekYear, 0, 1);
        const firstDayOfYear = jan1.getDay();
        const daysToFirstMonday = firstDayOfYear === 0 ? 1 : 8 - firstDayOfYear;
        const firstMonday = new Date(jan1.getTime() + daysToFirstMonday * 24 * 60 * 60 * 1000);
        const weekStartDate = new Date(firstMonday.getTime() + (weekNumber - 1) * 7 * 24 * 60 * 60 * 1000);
        
        const weekMonth = weekStartDate.getMonth() + 1;
        const matches = weekYear === currentYear && weekMonth === currentMonth && s.channelId === args.channelId;
        
        console.log(`getTeamStats - Week ${s.week} (year: ${weekYear}, week: ${weekNumber}, month: ${weekMonth}) matches current (${currentYear}, ${currentMonth}): ${matches}`);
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