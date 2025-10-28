import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const checkIn = mutation({
  args: {
    userId: v.string(),
    userName: v.optional(v.string()),
    workspaceId: v.string(),
    channelId: v.string(),
    emotion: v.string(),
    note: v.optional(v.string()),
    anonymous: v.optional(v.boolean()),
    date: v.string(), // YYYY-MM-DD
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("emotions")
      .withIndex("byUserChannelDate", q =>
        q
          .eq("userId", args.userId)
          .eq("channelId", args.channelId)
          .eq("date", args.date)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        emotion: args.emotion,
        note: args.note,
        anonymous: args.anonymous,
        userName: args.userName,
      });
      return { updated: true };
    } else {
      await ctx.db.insert("emotions", {
        ...args,
        createdAt: Date.now(),
        reactions: { like: 0, comment: 0 },
      });
      return { created: true };
    }
  },
});

// Add a mutation to add a reaction to a check-in
export const addReaction = mutation({
  args: {
    emotionId: v.id("emotions"),
    type: v.string(), // 'like' or 'comment'
  },
  handler: async (ctx, args) => {
    const emotion = await ctx.db.get(args.emotionId);
    if (!emotion) throw new Error("Emotion not found");
    const reactions = emotion.reactions || { like: 0, comment: 0 };
    if (args.type === "like") reactions.like += 1;
    if (args.type === "comment") reactions.comment += 1;
    await ctx.db.patch(args.emotionId, { reactions });
    return { success: true, reactions };
  },
});

// Add a mutation to delete an emotion check-in
export const deleteEmotion = mutation({
  args: {
    emotionId: v.id("emotions"),
    userId: v.string(), // To ensure only the user who created it can delete it
  },
  handler: async (ctx, args) => {
    const emotion = await ctx.db.get(args.emotionId);
    if (!emotion) throw new Error("Emotion not found");
    
    // Only allow the user who created the emotion to delete it
    if (emotion.userId !== args.userId) {
      throw new Error("You can only delete your own emotion check-ins");
    }
    
    await ctx.db.delete(args.emotionId);
    return { success: true };
  },
});

// Query: get stats for channel (counts per emotion for today)
export const getStatsForChannel = query({
  args: {
    channelId: v.string(),
    date: v.string(),
  },
  handler: async (ctx, args) => {
    const all = await ctx.db
      .query("emotions")
      .withIndex("byChannelDate", q =>
        q.eq("channelId", args.channelId).eq("date", args.date)
      )
      .collect();
    const stats: Record<string, number> = {};
    for (const e of all) {
      stats[e.emotion] = (stats[e.emotion] || 0) + 1;
    }
    return stats;
  },
});

// Query: get history for user (last N check-ins)
export const getHistoryForUser = query({
  args: {
    userId: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db
      .query("emotions")
      .withIndex("byUserDate", q => q.eq("userId", args.userId))
      .order("desc");
    if (args.limit) {
      return await query.take(args.limit);
    }
    return await query.collect();
  },
});

export const getToday = query({
  args: {
    userId: v.string(),
    channelId: v.string(),
    date: v.string(),
  },
  handler: async (ctx, args) => {
    const record = await ctx.db
      .query("emotions")
      .withIndex("byUserChannelDate", q =>
        q
          .eq("userId", args.userId)
          .eq("channelId", args.channelId)
          .eq("date", args.date)
      )
      .unique();
    return record;
  },
});

export const getTodayForChannel = query({
  args: {
    channelId: v.string(),
    date: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("emotions")
      .withIndex("byChannelDate", q =>
        q.eq("channelId", args.channelId).eq("date", args.date)
      )
      .collect();
  },
}); 