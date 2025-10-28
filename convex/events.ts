import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";


export const getByWorkspace = query({
  args: {
    workspaceId: v.id("workspaces"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("events")
      .withIndex("by_workspace_id", (q) => q.eq("workspaceId", args.workspaceId))
      .collect();
  },
});

export const createEvent = mutation({
  args: {
    workspaceId: v.id("workspaces"),
    title: v.string(),
    description: v.optional(v.string()),
    startTime: v.number(),
    endTime: v.number(),
    attendees: v.optional(v.array(v.id("members"))),
    createdBy: v.id("users"),
  },
  handler: async (ctx, args) => {
    const eventId = await ctx.db.insert("events", {
      workspaceId: args.workspaceId,
      title: args.title,
      description: args.description,
      startTime: args.startTime,
      endTime: args.endTime,
      attendees: args.attendees,
      createdBy: args.createdBy,
    });

    // 通知所有参与者
    if (args.attendees && args.attendees.length > 0) {
      for (const memberId of args.attendees) {
        const member = await ctx.db.get(memberId);
        if (member && member.userId) {
          await ctx.runMutation(api.notifications.create, {
            userId: member.userId,
            type: "event",
            content: `You have been invited to the event: ${args.title}`,
            link: `/workspace/${args.workspaceId}/events/${eventId}`,
          });
        }
      }
    }

    return eventId;
  },
});

export const updateEvent = mutation({
  args: {
    eventId: v.id("events"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    startTime: v.optional(v.number()),
    endTime: v.optional(v.number()),
    attendees: v.optional(v.array(v.id("members"))),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.eventId, {
      ...(args.title && { title: args.title }),
      ...(args.description && { description: args.description }),
      ...(args.startTime && { startTime: args.startTime }),
      ...(args.endTime && { endTime: args.endTime }),
      ...(args.attendees && { attendees: args.attendees }),
    });
  },
});


export const deleteEvent = mutation({
  args: {
    eventId: v.id("events"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.eventId);
  },
});

export const events = {
  getByWorkspace,
  createEvent,
  updateEvent,
  deleteEvent,
};