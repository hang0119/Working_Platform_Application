import { mutation, query, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";
import { getCurrentWeek } from "./utils";
import { getAuthUserId } from "@convex-dev/auth/server";

// 初始化积分规则
export const seedPointRules = mutation({
  args: {},
  handler: async (ctx) => {
    const rules = [
      { type: "message", points: 1, description: "发送消息" },
      { type: "like", points: 2, description: "获得点赞" },
      { type: "help", points: 5, description: "完成任务" },
    ];

    // 检查并添加每个规则
    for (const rule of rules) {
      const exists = await ctx.db
        .query("point_rules")
        .filter(q => q.eq(q.field("type"), rule.type))
        .first();
      
      if (!exists) {
        await ctx.db.insert("point_rules", rule);
        console.log(`Added point rule for ${rule.type}`);
      }
    }

    return true;
  },
});

// 辅助函数：标准化用户ID
function normalizeUserId(userId: string | Id<"users">): Id<"users"> {
  // 如果ID包含 |，取第一部分
  const normalizedId = userId.toString().split('|')[0];
  return normalizedId as Id<"users">;
}

// 获取用户积分
export const getUserPoints = query({
  args: {
    userId: v.union(v.id("users"), v.string()),
    workspaceId: v.id("workspaces"),
  },
  handler: async (ctx, args) => {
    let targetUserId = args.userId;
    
    // 如果是 "current"，获取当前认证用户的 ID
    if (args.userId === "current") {
      const currentUserId = await getAuthUserId(ctx);
      if (!currentUserId) {
        return 0;
      }
      targetUserId = currentUserId;
    }

    // 标准化用户ID
    const normalizedUserId = normalizeUserId(targetUserId);

    // 获取所有统计记录
    const allStats = await ctx.db
      .query("user_stats")
      .collect();

    // 过滤出用户的统计记录
    const userStats = allStats.filter(stat => 
      normalizeUserId(stat.userId) === normalizedUserId && 
      stat.workspaceId === args.workspaceId
    );

    // 计算总积分
    const totalPoints = userStats.reduce((sum, stat) => sum + (stat.points ?? 0), 0);

    return totalPoints;
  },
});

// 获取用户积分历史
export const getPointHistory = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("point_history")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

// 添加积分
export const addPoints = mutation({
  args: {
    userId: v.id("users"),
    workspaceId: v.id("workspaces"),
    type: v.string(),
    points: v.number(),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    // 标准化用户ID
    const normalizedUserId = normalizeUserId(args.userId);

    console.log("Adding points:", {
      ...args,
      originalUserId: args.userId,
      normalizedUserId
    });

    // 获取所有统计记录
    const allStats = await ctx.db
      .query("user_stats")
      .collect();

    console.log("All stats in database:", allStats);

    // 过滤出用户的统计记录
    const userStats = allStats.filter(stat => 
      normalizeUserId(stat.userId) === normalizedUserId && 
      stat.workspaceId === args.workspaceId
    );

    console.log("Filtered user stats:", userStats);

    // 找到最新的统计记录或创建新的
    const latestStat = userStats[userStats.length - 1];
    if (latestStat) {
      await ctx.db.patch(latestStat._id, {
        points: (latestStat.points ?? 0) + args.points,
      });
      console.log("Updated existing stats");
    } else {
      const newStats = await ctx.db.insert("user_stats", {
        userId: normalizedUserId,
        workspaceId: args.workspaceId,
        week: getCurrentWeek(),
        messageCount: 0,
        likeCount: 0,
        helpCount: 0,
        points: args.points
      });
      console.log("Created new stats:", newStats);
    }

    // Record point history
    await ctx.db.insert("point_history", {
      userId: normalizedUserId,
      workspaceId: args.workspaceId,
      type: args.type,
      points: args.points,
      description: args.description,
      createdAt: Date.now(),
    });
  },
});

// 获取可兑换的奖励列表
export const getRewards = query({
  args: {
    workspaceId: v.id("workspaces"),
  },
  handler: async (ctx, args) => {
    const rewards = await ctx.db
      .query("rewards")
      .filter((q) => q.eq(q.field("workspaceId"), args.workspaceId))
      .collect();
    return rewards;
  },
});

// 兑换奖励
export const redeemReward = mutation({
  args: {
    rewardId: v.id("rewards"),
    workspaceId: v.id("workspaces"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const userId = identity.subject as Id<"users">;
    // 标准化用户ID
    const normalizedUserId = normalizeUserId(userId);

    const reward = await ctx.db.get(args.rewardId);
    if (!reward) {
      throw new Error("Reward not found");
    }

    // 获取所有统计记录
    const allStats = await ctx.db
      .query("user_stats")
      .collect();

    // 过滤出用户的统计记录
    const userStats = allStats.filter(stat => 
      normalizeUserId(stat.userId) === normalizedUserId && 
      stat.workspaceId === args.workspaceId
    );

    // 计算总积分
    const totalPoints = userStats.reduce((sum, stat) => sum + (stat.points ?? 0), 0);

    // 检查积分是否足够
    if (totalPoints < reward.points) {
      throw new Error(`Not enough points. You have ${totalPoints} points, but need ${reward.points} points.`);
    }

    // Create redemption record
    try {
      const redemptionId = await ctx.db.insert("reward_redemptions", {
        userId: normalizedUserId,
        workspaceId: reward.workspaceId,
        rewardId: args.rewardId,
        points: reward.points,
        status: "completed",
        createdAt: Date.now(),
      });
    } catch (error) {
      console.error("Error creating redemption record:", error);
      throw new Error(`Failed to create redemption record: ${error}`);
    }

    // 找到最新的统计记录来扣除积分
    const latestStat = userStats[userStats.length - 1];
    if (latestStat) {
      await ctx.db.patch(latestStat._id, {
        points: (latestStat.points ?? 0) - reward.points,
      });
    } else {
      // 如果没有找到统计记录，创建一个新的
      await ctx.db.insert("user_stats", {
        userId: normalizedUserId,
        workspaceId: args.workspaceId,
        week: getCurrentWeek(),
        messageCount: 0,
        likeCount: 0,
        helpCount: 0,
        points: -reward.points
      });
    }

    // Update reward stock if applicable
    if (reward.stock !== undefined) {
      await ctx.db.patch(args.rewardId, {
        stock: reward.stock - 1,
      });
    }
  },
});

// 获取用户的兑换记录
export const getRedemptions = query({
  args: {
    userId: v.union(v.id("users"), v.string()),
  },
  handler: async (ctx, args) => {
    
    let targetUserId = args.userId;
    
    // 如果是 "current"，获取当前认证用户的 ID
    if (args.userId === "current") {
      const currentUserId = await getAuthUserId(ctx);
      if (!currentUserId) {
        return [];
      }
      targetUserId = currentUserId;
    }

    // 标准化用户ID
    const normalizedUserId = normalizeUserId(targetUserId);

    // First, let's get all redemptions to see what's in the database
    const allRedemptions = await ctx.db.query("reward_redemptions").collect();

    // Let's also check if there are any redemptions for this specific user
    const userRedemptions = await ctx.db
      .query("reward_redemptions")
      .filter((q) => q.eq(q.field("userId"), normalizedUserId))
      .collect();

    const redemptions = await ctx.db
      .query("reward_redemptions")
      .filter((q) => q.eq(q.field("userId"), normalizedUserId))
      .order("desc")
      .collect();

    return redemptions;
  },
});

export const seedRewards = mutation({
  args: {
    workspaceId: v.id("workspaces")
  },
  handler: async (ctx, args) => {
    const rewards = [
      {
        name: "Exclusive Avatar Frame",
        description: "Get a unique avatar frame to showcase your achievements",
        points: 100,
        type: "virtual",
        status: "active",
        image: "/rewards/avatar-frame.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Custom Theme",
        description: "Unlock dark mode or custom theme colors",
        points: 200,
        type: "virtual",
        status: "active",
        image: "/rewards/theme.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Team Badge",
        description: "Get a special team badge displayed in your profile",
        points: 300,
        type: "virtual",
        status: "active",
        image: "/rewards/badge.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Priority Message",
        description: "Your messages will get special marking for better visibility",
        points: 150,
        type: "virtual",
        status: "active",
        image: "/rewards/priority.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Custom Emoji",
        description: "Get permission to use custom emojis",
        points: 250,
        type: "virtual",
        status: "active",
        image: "/rewards/emoji.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Coffee Voucher",
        description: "Redeem a Starbucks coffee voucher",
        points: 500,
        type: "physical",
        status: "active",
        image: "/rewards/coffee.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Team Lunch",
        description: "Redeem a team lunch opportunity",
        points: 1000,
        type: "physical",
        status: "active",
        image: "/rewards/lunch.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Remote Work Day",
        description: "Redeem a day of remote work opportunity",
        points: 800,
        type: "physical",
        status: "active",
        image: "/rewards/remote.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Team Building Activity",
        description: "Redeem a team building activity opportunity",
        points: 2000,
        type: "physical",
        status: "active",
        image: "/rewards/team.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Annual Membership",
        description: "Redeem one year of premium membership",
        points: 3000,
        type: "virtual",
        status: "active",
        image: "/rewards/premium.svg",
        workspaceId: args.workspaceId
      }
    ];

    for (const reward of rewards) {
      await ctx.db.insert("rewards", reward);
    }
  },
});

// Initialize team pet
export const initTeamPet = mutation({
  args: { workspaceId: v.id("workspaces"), appearance: v.string() },
  handler: async (ctx, args) => {
    // Check if already exists
    const exists = await ctx.db
      .query("team_pet")
      .filter(q => q.eq(q.field("workspaceId"), args.workspaceId))
      .first();
    if (exists) return exists._id;
    return await ctx.db.insert("team_pet", {
      workspaceId: args.workspaceId,
      name: args.appearance === "gou" ? "Team Puppy" : "Team Dragon",
      type: args.appearance, // Type of pet
      appearance: args.appearance, // "long" or "gou"
      level: 1,
      exp: 0,
      happiness: 100,
      health: 100,
      lastFed: Date.now(),
      lastCared: Date.now(),
      status: "healthy",
      history: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

// Add experience to pet
export const addPetExp = mutation({
  args: {
    workspaceId: v.id("workspaces"),
    type: v.string(), // Action type
    value: v.number(), // Experience to add
  },
  handler: async (ctx, args) => {
    const pet = await ctx.db
      .query("team_pet")
      .filter(q => q.eq(q.field("workspaceId"), args.workspaceId))
      .first();
    if (!pet) return;
    let newExp = pet.exp + args.value;
    let newLevel = pet.level;
    // Level up every 100 exp
    while (newExp >= 100) {
      newExp -= 100;
      newLevel += 1;
    }
    await ctx.db.patch(pet._id, {
      exp: newExp,
      level: newLevel,
      updatedAt: Date.now(),
      history: [
        ...(pet.history ?? []),
        { type: args.type, value: args.value, at: Date.now() } as any,
      ],
    });
  },
});

export const getTeamPet = query({
  args: { workspaceId: v.id("workspaces") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("team_pet")
      .filter(q => q.eq(q.field("workspaceId"), args.workspaceId))
      .first();
  },
});

export const updateTeamPet = mutation({
  args: {
    workspaceId: v.id("workspaces"),
    name: v.optional(v.string()),
    appearance: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const pet = await ctx.db
      .query("team_pet")
      .filter(q => q.eq(q.field("workspaceId"), args.workspaceId))
      .first();
    if (!pet) return;
    const patch: { name?: string; appearance?: string; updatedAt: number } = { updatedAt: Date.now() };
    if (args.name !== undefined) patch.name = args.name;
    if (args.appearance !== undefined) patch.appearance = args.appearance;
    await ctx.db.patch(pet._id, patch);
  },
}); 

export const clearAndReseedRewards = internalMutation({
  args: {
    workspaceId: v.id("workspaces")
  },
  handler: async (ctx, args) => {
    // Delete all existing rewards for this workspace
    const existingRewards = await ctx.db
      .query("rewards")
      .filter((q) => q.eq(q.field("workspaceId"), args.workspaceId))
      .collect();
    
    for (const reward of existingRewards) {
      await ctx.db.delete(reward._id);
    }

    // Re-seed with new rewards using local images
    const rewards = [
      {
        name: "Exclusive Avatar Frame",
        description: "Get a unique avatar frame to showcase your achievements",
        points: 100,
        type: "virtual",
        status: "active",
        image: "/rewards/avatar-frame.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Custom Theme",
        description: "Unlock dark mode or custom theme colors",
        points: 200,
        type: "virtual",
        status: "active",
        image: "/rewards/theme.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Team Badge",
        description: "Get a special team badge displayed in your profile",
        points: 300,
        type: "virtual",
        status: "active",
        image: "/rewards/badge.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Priority Message",
        description: "Your messages will get special marking for better visibility",
        points: 150,
        type: "virtual",
        status: "active",
        image: "/rewards/priority.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Custom Emoji",
        description: "Get permission to use custom emojis",
        points: 250,
        type: "virtual",
        status: "active",
        image: "/rewards/emoji.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Coffee Voucher",
        description: "Redeem a Starbucks coffee voucher",
        points: 500,
        type: "physical",
        status: "active",
        image: "/rewards/coffee.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Team Lunch",
        description: "Redeem a team lunch opportunity",
        points: 1000,
        type: "physical",
        status: "active",
        image: "/rewards/lunch.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Remote Work Day",
        description: "Redeem a day of remote work opportunity",
        points: 800,
        type: "physical",
        status: "active",
        image: "/rewards/remote.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Team Building Activity",
        description: "Redeem a team building activity opportunity",
        points: 2000,
        type: "physical",
        status: "active",
        image: "/rewards/team.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Annual Membership",
        description: "Redeem one year of premium membership",
        points: 3000,
        type: "virtual",
        status: "active",
        image: "/rewards/premium.svg",
        workspaceId: args.workspaceId
      }
    ];

    for (const reward of rewards) {
      await ctx.db.insert("rewards", reward);
    }
    
    return { success: true, message: "Rewards cleared and reseeded successfully" };
  },
});

export const fixRewards = mutation({
  args: {
    workspaceId: v.id("workspaces")
  },
  handler: async (ctx, args) => {
    // Delete all existing rewards for this workspace
    const existingRewards = await ctx.db
      .query("rewards")
      .filter((q) => q.eq(q.field("workspaceId"), args.workspaceId))
      .collect();
    
    for (const reward of existingRewards) {
      await ctx.db.delete(reward._id);
    }

    // Re-seed with new rewards using local images
    const rewards = [
      {
        name: "Exclusive Avatar Frame",
        description: "Get a unique avatar frame to showcase your achievements",
        points: 100,
        type: "virtual",
        status: "active",
        image: "/rewards/avatar-frame.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Custom Theme",
        description: "Unlock dark mode or custom theme colors",
        points: 200,
        type: "virtual",
        status: "active",
        image: "/rewards/theme.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Team Badge",
        description: "Get a special team badge displayed in your profile",
        points: 300,
        type: "virtual",
        status: "active",
        image: "/rewards/badge.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Priority Message",
        description: "Your messages will get special marking for better visibility",
        points: 150,
        type: "virtual",
        status: "active",
        image: "/rewards/priority.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Custom Emoji",
        description: "Get permission to use custom emojis",
        points: 250,
        type: "virtual",
        status: "active",
        image: "/rewards/emoji.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Coffee Voucher",
        description: "Redeem a Starbucks coffee voucher",
        points: 500,
        type: "physical",
        status: "active",
        image: "/rewards/coffee.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Team Lunch",
        description: "Redeem a team lunch opportunity",
        points: 1000,
        type: "physical",
        status: "active",
        image: "/rewards/lunch.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Remote Work Day",
        description: "Redeem a day of remote work opportunity",
        points: 800,
        type: "physical",
        status: "active",
        image: "/rewards/remote.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Team Building Activity",
        description: "Redeem a team building activity opportunity",
        points: 2000,
        type: "physical",
        status: "active",
        image: "/rewards/team.svg",
        workspaceId: args.workspaceId
      },
      {
        name: "Annual Membership",
        description: "Redeem one year of premium membership",
        points: 3000,
        type: "virtual",
        status: "active",
        image: "/rewards/premium.svg",
        workspaceId: args.workspaceId
      }
    ];

    for (const reward of rewards) {
      await ctx.db.insert("rewards", reward);
    }
    
    return { success: true, message: "Rewards cleared and reseeded successfully" };
  },
}); 