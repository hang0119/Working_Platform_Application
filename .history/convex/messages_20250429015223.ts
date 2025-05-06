import { v } from "convex/values";
import { mutation, QueryCtx, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { Id, Doc } from "./_generated/dataModel";
import { paginationOptsValidator } from "convex/server";

// 获取子线程信息
const populateThread = async (ctx: QueryCtx, messageId: Id<"messages">) => {
  const messages = await ctx.db
    .query("messages")
    .withIndex("by_parent_message_id", (q) =>
      q.eq("parentMessageId", messageId)
    )
    .order("desc")  // 加上按时间最新
    .collect();

  if (messages.length === 0) {
    return { count: 0, image: undefined, timestamp: 0 };
  }

  const lastMessage = messages[0];
  const lastMessageMember = lastMessage ? await ctx.db.get(lastMessage.memberId) : null;
  const lastMessageUser = lastMessageMember ? await ctx.db.get(lastMessageMember.userId) : null;

  return {
    count: messages.length,
    image: lastMessageUser?.image,
    timestamp: lastMessage._creationTime,
  };
};

// 获取 reactions 列表
const populateReactions = (ctx: QueryCtx, messageId: Id<"messages">) => {
  return ctx.db
    .query("reactions")
    .withIndex("by_message_id", (q) => q.eq("messageId", messageId))
    .collect();
};

// 获取用户、成员
const populateUser = (ctx: QueryCtx, userId: Id<"users">) => ctx.db.get(userId);
const populateMember = (ctx: QueryCtx, memberId: Id<"members">) => ctx.db.get(memberId);

// 获取某个 workspace 的 member
const getMember = (ctx: QueryCtx, workspaceId: Id<"workspaces">, userId: Id<"users">) => {
  return ctx.db
    .query("members")
    .withIndex("by_workspace_id_user_id", (q) =>
      q.eq("workspaceId", workspaceId).eq("userId", userId)
    )
    .unique();
};

// 查询 messages
export const get = query({
  args: {
    channelId: v.optional(v.id("channels")),
    conversationId: v.optional(v.id("conversations")),
    parentMessageId: v.optional(v.id("messages")),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized: No userId found.");

    let _conversationId = args.conversationId;
    if (!_conversationId && args.parentMessageId) {
      const parentMessage = await ctx.db.get(args.parentMessageId);
      if (!parentMessage) throw new Error("Parent Message Not Found!");
      _conversationId = parentMessage.conversationId;
    }

    const results = await ctx.db
      .query("messages")
      .withIndex("by_channel_id_parent_message_id_conversation_id", (q) =>
        q
          .eq("channelId", args.channelId)
          .eq("parentMessageId", args.parentMessageId)
          .eq("conversationId", _conversationId)
      )
      .order("desc")
      .paginate(args.paginationOpts);

    const enrichedMessages = await Promise.all(
      results.page.map(async (message) => {
        const member = await populateMember(ctx, message.memberId);
        const user = member ? await populateUser(ctx, member.userId) : null;
        if (!member || !user) return null;

        const [reactions, thread] = await Promise.all([
          populateReactions(ctx, message._id),
          populateThread(ctx, message._id),
        ]);

        const image = message.image ? await ctx.storage.getUrl(message.image) : undefined;

        // 优化 reactions 去重 & 计数
        const dedupedReactions = reactions.reduce(
          (acc, reaction) => {
            const existing = acc.find(r => r.value === reaction.value);
            if (existing) {
              existing.count += 1;
              existing.memberIds.push(reaction.memberId);
            } else {
              acc.push({
                ...reaction,
                count: 1,
                memberIds: [reaction.memberId],
              });
            }
            return acc;
          },
          [] as (Doc<"reactions"> & { count: number; memberIds: Id<"members">[] })[]
        );

        const reactionsFormatted = dedupedReactions.map(({ memberId, ...rest }) => rest);

        return {
          ...message,
          image,
          member,
          user,
          reactions: reactionsFormatted,
          thread: {
            count: thread.count,
            image: thread.image,
            timestamp: thread.timestamp,
          },
        };
      })
    );

    return {
      ...results,
      page: enrichedMessages.filter((msg): msg is NonNullable<typeof msg> => msg !== null),
    };
  },
});

// 新建 message
export const create = mutation({
  args: {
    body: v.string(),
    image: v.optional(v.id("_storage")),
    workspaceId: v.id("workspaces"),
    channelId: v.optional(v.id("channels")),
    conversationId: v.optional(v.id("conversations")),
    parentMessageId: v.optional(v.id("messages")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized: No userId found.");

    const member = await getMember(ctx, args.workspaceId, userId);
    if (!member) throw new Error("Unauthorized: User not a workspace member.");

    let _conversationId = args.conversationId;
    if (!_conversationId && args.parentMessageId) {
      const parentMessage = await ctx.db.get(args.parentMessageId);
      if (!parentMessage) throw new Error("Parent Message Not Found!");
      _conversationId = parentMessage.conversationId;
    }

    const messageId = await ctx.db.insert("messages", {
      memberId: member._id,
      body: args.body,
      image: args.image,
      channelId: args.channelId,
      conversationId: _conversationId,
      workspaceId: args.workspaceId,
      parentMessageId: args.parentMessageId,
      updatedAt: Date.now(),
    });

    return messageId;
  },
});
