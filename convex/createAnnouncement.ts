import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// 创建公告（仅限 admin）
export const createAnnouncement = mutation({
  args: {
    workspaceId: v.id("workspaces"),
    title: v.string(),
    body: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized!");

    const member = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", args.workspaceId).eq("userId", userId)
      )
      .unique();
    if (!member || member.role !== "admin") throw new Error("Unauthorized!");

    const now = Date.now();
    return await ctx.db.insert("announcements", {
      workspaceId: args.workspaceId,
      title: args.title,
      body: args.body,
      authorId: member._id,
      createdAt: now,
      updatedAt: now,
      pinned: false,
    });
  },
});

// 获取公告列表（置顶优先，按创建时间倒序）
export const getAnnouncements = query({
  args: {
    workspaceId: v.id("workspaces"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const member = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", args.workspaceId).eq("userId", userId)
      )
      .unique();
    if (!member) return [];

    const announcements = await ctx.db
      .query("announcements")
      .withIndex("by_workspace_id_createdAt", (q) =>
        q.eq("workspaceId", args.workspaceId)
      )
      .collect();

    return announcements.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.createdAt - a.createdAt;
    });
  },
});

// 更新公告（仅限 admin）
export const updateAnnouncement = mutation({
  args: {
    id: v.id("announcements"),
    title: v.string(),
    body: v.string(),
    pinned: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized!");

    const announcement = await ctx.db.get(args.id);
    if (!announcement) throw new Error("Announcement Not Found!");

    const member = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", announcement.workspaceId).eq("userId", userId)
      )
      .unique();
    if (!member || member.role !== "admin") throw new Error("Unauthorized!");

    await ctx.db.patch(args.id, {
      title: args.title,
      body: args.body,
      updatedAt: Date.now(),
      pinned: args.pinned ?? false,
    });

    return args.id;
  },
});

// 删除公告（仅限 admin）
export const removeAnnouncement = mutation({
  args: {
    id: v.id("announcements"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized!");

    const announcement = await ctx.db.get(args.id);
    if (!announcement) throw new Error("Announcement Not Found!");

    const member = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", announcement.workspaceId).eq("userId", userId)
      )
      .unique();
    if (!member || member.role !== "admin") throw new Error("Unauthorized!");

    await ctx.db.delete(args.id);
    return args.id;
  },
});
