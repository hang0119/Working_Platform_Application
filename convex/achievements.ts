import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Clean up old achievements data that doesn't match schema
export const cleanupOldAchievements = mutation({
  args: {},
  handler: async (ctx, args) => {
    // Get all achievements
    const achievements = await ctx.db.query("achievements").collect();
    
    // Delete achievements that don't have a title field
    for (const ach of achievements) {
      if (!('title' in ach)) {
        await ctx.db.delete(ach._id);
      }
    }
    
    return "Cleaned up old achievements";
  },
});

export const seedAchievements = mutation({
  args: {},
  handler: async (ctx, args) => {
    const achievements = [
      {
        type: "user",
        key: "first_message",
        name: "First Message",
        description: "Sent your first message",
        icon: "trophy",
      },
      {
        type: "user",
        key: "100_messages",
        name: "100 Messages",
        description: "Sent 100 messages",
        icon: "trophy",
      },
      {
        type: "user",
        key: "first_like",
        name: "First Like",
        description: "Received your first like",
        icon: "trophy",
      },
      {
        type: "user",
        key: "100_likes",
        name: "100 Likes",
        description: "Received 100 likes",
        icon: "trophy",
      },
      {
        type: "user",
        key: "first_task",
        name: "First Task Completed",
        description: "Completed your first task",
        icon: "trophy",
      },
      {
        type: "user",
        key: "10_tasks",
        name: "10 Tasks Completed",
        description: "Completed 10 tasks",
        icon: "trophy",
      },
      {
        type: "team",
        key: "team_goal_week",
        name: "Weekly Team Goal Achieved",
        description: "Your team achieved a weekly goal",
        icon: "trophy",
      },
    ] as const;
    for (const ach of achievements) {
      // Check if already exists
      const exists = await ctx.db
        .query("achievements")
        .filter(q => q.eq(q.field("key"), ach.key))
        .first();
      if (!exists) {
        await ctx.db.insert("achievements", {
          type: ach.type,
          key: ach.key,
          name: ach.name,
          title: ach.name, // Use name as title
          description: ach.description,
          icon: ach.icon,
        });
      }
    }
    return "Seeded achievements";
  },
});

export const getUserAchievements = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const userAchievements = await ctx.db
      .query("user_achievements")
      .filter(q => q.eq(q.field("userId"), args.userId))
      .collect();

    if (!userAchievements.length) return [];

    const achievementIds = userAchievements.map(a => a.achievementId);
    const achievements = await Promise.all(
      achievementIds.map(id => ctx.db.get(id))
    );

    return userAchievements.map((ua, i) => {
      const ach = achievements[i];
      if (!ach) return null;
      return {
        key: ach.key,
        name: ach.name,
        description: ach.description,
        icon: ach.icon,
        grantedAt: ua.grantedAt,
      };
    }).filter(Boolean);
  }
}); 