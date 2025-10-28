import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";
import { getCurrentWeek } from "./utils";


export const createTask = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    workspaceId: v.id("workspaces"),
    channelId: v.id("channels"),
    assignedTo: v.id("members"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const member = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", args.workspaceId).eq("userId", userId)
      )
      .unique();
    if (!member) throw new Error("You are not a member of this workspace");

    // 插入新任务
    const taskId = await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      dueDate: args.dueDate,
      status: "todo",
      assignedTo: args.assignedTo,
      workspaceId: args.workspaceId,
      channelId: args.channelId,
      createdAt: Date.now(),
    });

    // 通知被分配人
    const assignedMember = await ctx.db.get(args.assignedTo);
    if (assignedMember) {
      await ctx.runMutation(api.notifications.create, {
        userId: assignedMember.userId,
        type: "task",
        content: `You have been assigned a new task: ${args.title}`,
        link: `/workspace/${args.workspaceId}/channel/${args.channelId}/task`,
      });
    }

    return taskId;
  },
});


export const getTasks = query({
  args: {
    workspaceId: v.id("workspaces"),
    channelId: v.id("channels"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return ctx.db
      .query("tasks")
      .withIndex("by_workspace_id", (q) =>
        q.eq("workspaceId", args.workspaceId)
      )
      .collect();
  },
});

/**
 * 更新任务状态
 */
export const updateTaskStatus = mutation({
  args: {
    taskId: v.id("tasks"),
    status: v.union(
      v.literal("todo"),
      v.literal("in_progress"),
      v.literal("done")
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const task = await ctx.db.get(args.taskId);
    if (!task) throw new Error("Task not found");

    // 验证调用者是同一 workspace 的成员
    const member = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", task.workspaceId).eq("userId", userId)
      )
      .unique();
    if (!member) throw new Error("Not a member of this workspace");

    // 只有 admin 或被指派者可以更新状态
    if (member.role !== "admin" && task.assignedTo !== member._id) {
      throw new Error("Unauthorized to update status");
    }

    await ctx.db.patch(args.taskId, { status: args.status });

    // ===== 新增：推送通知给被指派人 =====
    const assignee = await ctx.db.get(task.assignedTo);
    if (assignee && assignee.userId) {
      let statusText = "";
      if (args.status === "done") statusText = "Completed";
      else if (args.status === "in_progress") statusText = "In Progress";
      else if (args.status === "todo") statusText = "To Do";
      if (statusText) {
        await ctx.runMutation(api.notifications.create, {
          userId: assignee.userId,
          type: "task_status",
          content: `Your task "${task.title}" status changed to: ${statusText}`,
          link: `/workspace/${task.workspaceId}/channel/${task.channelId}/task`,
        });
      }
    }
    // ===== END =====

    // === 新增：统计 team_goals type: 'task' ===
    if (args.status === "done") {
      const taskGoals = await ctx.db
        .query("team_goals")
        .withIndex("by_workspace_channel", q =>
          q.eq("workspaceId", task.workspaceId)
           .eq("channelId", task.channelId || "")
        )
        .filter(q =>
          q.eq(q.field("type"), "task") &&
          q.eq(q.field("period"), "week") &&
          q.eq(q.field("status"), "active")
        )
        .collect();
      for (const goal of taskGoals) {
        const newCurrent = (goal.current ?? 0) + 1;
        await ctx.db.patch(goal._id, { current: newCurrent });
        if (newCurrent >= goal.target) {
          await ctx.db.patch(goal._id, { status: "completed" });
        }
      }
    }
    return args.taskId;
  },
});

/**
 * 更新任务描述
 */
export const updateTaskDescription = mutation({
  args: {
    taskId: v.id("tasks"),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const task = await ctx.db.get(args.taskId);
    if (!task) throw new Error("Task not found");

    // 同样可以加权限校验（admin 或被指派者）
    await ctx.db.patch(args.taskId, { description: args.description });

    // ===== 新增：推送通知给被指派人 =====
    const assignee = await ctx.db.get(task.assignedTo);
    if (assignee && assignee.userId) {
      await ctx.runMutation(api.notifications.create, {
        userId: assignee.userId,
        type: "task_status",
        content: `Your task "${task.title}" description has been updated`,
        link: `/workspace/${task.workspaceId}/channel/${task.channelId}/task`,
      });
    }
    // ===== END =====

    return args.taskId;
  },
});

/**
 * 更新任务截止日期
 */
export const updateTaskDueDate = mutation({
  args: {
    taskId: v.id("tasks"),
    dueDate: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const task = await ctx.db.get(args.taskId);
    if (!task) throw new Error("Task not found");

    // 同样可以加权限校验
    await ctx.db.patch(args.taskId, { dueDate: args.dueDate });

    // ===== 新增：推送通知给被指派人 =====
    const assignee = await ctx.db.get(task.assignedTo);
    if (assignee && assignee.userId) {
      await ctx.runMutation(api.notifications.create, {
        userId: assignee.userId,
        type: "task_status",
        content: `Your task "${task.title}" due date has been updated`,
        link: `/workspace/${task.workspaceId}/channel/${task.channelId}/task`,
      });
    }
    // ===== END =====

    return args.taskId;
  },
});

/**
 * 删除任务
 */
export const deleteTask = mutation({
  args: {
    taskId: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const task = await ctx.db.get(args.taskId);
    if (!task) throw new Error("Task not found");

    // 只有 admin 能删除
    const member = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", task.workspaceId).eq("userId", userId)
      )
      .unique();
    if (!member || member.role !== "admin") {
      throw new Error("Only admin can delete tasks");
    }

    await ctx.db.delete(args.taskId);
    return args.taskId;
  },
});

export const completeTask = mutation({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized!");

    const task = await ctx.db.get(args.taskId);
    if (!task) throw new Error("Task not found!");
    if (!task.channelId) return; // 没有 channelId 直接返回

    // 校验 admin
    const member = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", q =>
        q.eq("workspaceId", task.workspaceId).eq("userId", userId)
      )
      .unique();
    if (!member || member.role !== "admin") throw new Error("Only admin can complete tasks!");

    // 1. 标记任务为完成
    await ctx.db.patch(args.taskId, { status: "done" });

    // 2. 统计帮助
    const week = getCurrentWeek();
    const assignedMemberId = task.assignedTo;
    const assignedMember = await ctx.db.get(assignedMemberId);
    if (!assignedMember) return;
    const assignedUserId = assignedMember.userId;

    // 更新 user_stats
    const existingStats = await ctx.db
      .query("user_stats")
      .withIndex("by_workspace_channel_week", q =>
        q.eq("workspaceId", task.workspaceId)
         .eq("channelId", task.channelId!)
         .eq("week", week)
      )
      .filter(q => q.eq(q.field("userId"), assignedUserId))
      .first();

    if (existingStats) {
      await ctx.db.patch(existingStats._id, {
        helpCount: (existingStats.helpCount ?? 0) + 1
      });
    } else {
      await ctx.db.insert("user_stats", {
        userId: assignedUserId,
        workspaceId: task.workspaceId,
        channelId: task.channelId!,
        week,
        messageCount: 0,
        likeCount: 0,
        helpCount: 1,
        points: 0
      });
    }

    // 3. 同步团队目标
    // === help 统计 ===
    const helpGoals = await ctx.db
      .query("team_goals")
      .withIndex("by_workspace_channel", q =>
        q.eq("workspaceId", task.workspaceId)
         .eq("channelId", task.channelId!)
      )
      .filter(q =>
        q.eq(q.field("type"), "help") &&
        q.eq(q.field("period"), "week") &&
        q.eq(q.field("status"), "active")
      )
      .collect();
    for (const goal of helpGoals) {
      const newCurrent = (goal.current ?? 0) + 1;
      await ctx.db.patch(goal._id, { current: newCurrent });
      if (newCurrent >= goal.target) {
        await ctx.db.patch(goal._id, { status: "completed" });
      }
    }
    // === task 统计 ===
    const taskGoals = await ctx.db
      .query("team_goals")
      .withIndex("by_workspace_channel", q =>
        q.eq("workspaceId", task.workspaceId)
         .eq("channelId", task.channelId!)
      )
      .filter(q =>
        q.eq(q.field("type"), "task") &&
        q.eq(q.field("period"), "week") &&
        q.eq(q.field("status"), "active")
      )
      .collect();
    for (const goal of taskGoals) {
      const newCurrent = (goal.current ?? 0) + 1;
      await ctx.db.patch(goal._id, { current: newCurrent });
      if (newCurrent >= goal.target) {
        await ctx.db.patch(goal._id, { status: "completed" });
      }
    }

    // 4. 通知被指派者
    if (assignedMember && assignedMember.userId) {
      await ctx.runMutation(api.notifications.create, {
        userId: assignedMember.userId,
        type: "task_status",
        content: `Your task "${task.title}" has been completed`,
        link: `/workspace/${task.workspaceId}/channel/${task.channelId}/task`,
      });
    }

    // 给任务完成者添加积分
    if (assignedMember && assignedMember.userId) {
      const pointRule = await ctx.db
        .query("point_rules")
        .filter(q => q.eq(q.field("type"), "help"))
        .first();

      if (pointRule) {
        await ctx.runMutation(api.points.addPoints, {
          userId: assignedMember.userId,
          workspaceId: task.workspaceId,
          type: "help",
          points: pointRule.points,
          description: pointRule.description,
        });
        // 给团队宠物加经验
        await ctx.runMutation(api.points.addPetExp, {
          workspaceId: task.workspaceId,
          type: "help",
          value: 5,
        });
      }
    }

    return args.taskId;
  }
});