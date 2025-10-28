import { v } from "convex/values";
import { mutation, QueryCtx, query} from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { Id, Doc } from "./_generated/dataModel";
import { paginationOptsValidator } from "convex/server";
import { getCurrentWeek } from "./utils";
import { api } from "./_generated/api";

const populateThread = async(ctx:QueryCtx, messageId:Id<"messages">) =>{
    const messages = await ctx.db
    .query("messages")
    .withIndex("by_parent_message_id",(q) =>
        q.eq("parentMessageId", messageId)
    )
    .collect();

    if(messages.length === 0){
        return{
            count:0,
            image:undefined,
            timestamp:0,
            name:"",
        };
    }

    const lastMessage = messages[messages.length - 1];
    const lastMessageMember = await populateMember(ctx, lastMessage.memberId);

    if(!lastMessageMember){
        return{
            count:0,
            image:undefined,
            timestamp:0,
            name:"",
        };
    }

    const lastMessageUser = await populateUser(ctx, lastMessageMember.userId);

    return{
        count:messages.length,
        image:lastMessageUser?.image,
        timestamp: lastMessage._creationTime,
        name: lastMessageUser?.name,
    };
};

const populateReactions = (ctx:QueryCtx, messageId:Id<"messages">)=>{
    return ctx.db
    .query("reactions")
    .withIndex("by_message_id" , (q) => q.eq("messageId", messageId))
    .collect();
}

const populateUser = (ctx:QueryCtx, userId:Id<"users">)=> {
    return ctx.db.get(userId);
}

const populateMember = (ctx:QueryCtx, memberId:Id<"members">) => {
    return ctx.db.get(memberId);
}

const getMember = async (
    ctx:QueryCtx, 
    workspaceId:Id<"workspaces">,
    userId:Id<"users">  
) => {
    return ctx.db
    .query("members")
    .withIndex("by_workspace_id_user_id", (q)=>
        q.eq("workspaceId", workspaceId).eq("userId", userId),
    )
    .unique();
}

export const update = mutation({
    args:{
        id:v.id("messages"),
        body:v.string(),
    },
    handler:async(ctx, args) => {
        const userId = await getAuthUserId(ctx);

        if(!userId){
            throw new Error("Unauthorized!");
        }

        const message = await ctx.db.get(args.id);

        if(!message){
            throw new Error("Message Not Found!");
        }

        const member = await getMember(ctx, message.workspaceId, userId);

        if(!member || member._id !== message.memberId){
            throw new Error("Unauthorized!");
        }

        await ctx.db.patch(args.id, {
            body:args.body,
            updatedAt:Date.now(),
        });

        return args.id;
    },
})

export const remove = mutation({
    args:{
        id:v.id("messages"),
    },
    handler:async(ctx, args) => {
        const userId = await getAuthUserId(ctx);

        if(!userId){
            throw new Error("Unauthorized!");
        }

        const message = await ctx.db.get(args.id);

        if(!message){
            throw new Error("Message Not Found!");
        }

        const member = await getMember(ctx, message.workspaceId, userId);

        if(!member || member._id !== message.memberId){
            throw new Error("Unauthorized!");
        }

        await ctx.db.delete(args.id);

        return args.id;
    },
});

export const getById = query({
    args:{
        id:v.id("messages"),
    },
    handler:async(ctx, args) =>{
        const userId = await getAuthUserId(ctx);
        if(!userId){
            return null;
        }
        const message = await ctx.db.get(args.id);
        if(!message){
            return null;
        }
        const currentMember = await getMember(ctx, message.workspaceId, userId);
        if(!currentMember){
            return null;
        }
        const member = await populateMember(ctx, message.memberId);
        if(!member){
            return null;
        }
        const user = await populateUser(ctx, member.userId);
        if(!user){
            return null;
        }
        const reactions = await populateReactions(ctx, message._id);

        const reactionsWithCounts = reactions.map((reaction) =>{
            return{
                ...reaction,
                count: reactions.filter((r) => r.value === reaction.value).length,
            };
        });

        const dedupedReactions = reactionsWithCounts.reduce(
            (acc, reaction) =>{
                const existingReaction = acc.find(
                    (r) => r.value === reaction.value,
                );

                if(existingReaction){
                    existingReaction.memberIds = Array.from(
                        new Set ([...existingReaction.memberIds, reaction.memberId])
                    );
                }else{
                    acc.push({...reaction, memberIds:[reaction.memberId]});
                }
                return acc;
            },

            [] as (Doc<"reactions"> & {
                count:number;
                memberIds:Id<"members">[];
            })[]
        );
        const reactionsWithoutMemberIdProperty = dedupedReactions.map(
            (reaction) => {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { memberId, ...rest } = reaction;
                return rest;
            }
        );

        return{
            ...message,
            image: message.image
                ? await ctx.storage.getUrl(message.image)
                : undefined,
            user,
            member,
            reactions:reactionsWithoutMemberIdProperty,
        };
    },
});

export const get = query ({
    args:{
        channelId:v.optional(v.id("channels")),
        conversationId :v.optional(v.id("conversations")),
        parentMessageId:v.optional(v.id("messages")),
        paginationOpts: paginationOptsValidator,
    },
    handler:async(ctx, args) =>{
        const userId = await getAuthUserId(ctx);
        if(!userId){
            return { page: [] };
        }
        let _conversationId = args.conversationId;

        if (!args.conversationId && !args.channelId && args.parentMessageId) {
            const parentMessage = await ctx.db.get(args.parentMessageId);
        
            if (!parentMessage) {
                throw new Error("Parent Message Not Found!");
            }
        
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

        return {
            ...results,
            page:(
                await Promise.all(
                    results.page.map(async(message)=>{
                        const member = await populateMember(ctx, message.memberId);
                        const user = member ? await populateUser(ctx, member.userId) : null;

                        if(!member || !user){
                            return null;
                        }

                        const reactions = await populateReactions(ctx, message._id);
                        const thread = await populateThread(ctx, message._id);
                        const image = message.image 
                            ?await ctx.storage.getUrl(message.image)
                            :undefined;

                        const reactionsWithCounts = reactions.map((reaction) =>{
                            return{
                                ...reaction,
                                count: reactions.filter((r) => r.value === reaction.value).length,
                            };
                        });

                        const dedupedReactions = reactionsWithCounts.reduce(
                            (acc, reaction) =>{
                                const existingReaction = acc.find(
                                    (r) => r.value === reaction.value,
                                );

                                if(existingReaction){
                                    existingReaction.memberIds = Array.from(
                                        new Set ([...existingReaction.memberIds, reaction.memberId])
                                    );
                                }else{
                                    acc.push({...reaction, memberIds:[reaction.memberId]});
                                }
                                return acc;
                            },

                            [] as (Doc<"reactions"> & {
                                count:number;
                                memberIds:Id<"members">[];
                            })[]
                        );

                        const reactionsWithoutMemberIdProperty = dedupedReactions.map(
                            (reaction) => {
                                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                                const { memberId, ...rest } = reaction;
                                return rest;
                            }
                        );

                        return{
                            ...message,
                            image,
                            member,
                            user,
                            reactions: reactionsWithoutMemberIdProperty,
                            threadCount: thread.count,
                            threadImage: thread.image,
                            threadName:thread.name,
                            threadTimestamp: thread.timestamp,
                        };
                    })
                )
            ).filter(
                (message) : message is NonNullable<typeof message> => message !== null
            )
        };
    }
});

export const create = mutation({
    args:{
        body:v.string(),
        image:v.optional(v.id("_storage")),
        workspaceId:v.id("workspaces"),
        channelId:v.optional(v.id("channels")),
        conversationId:v.optional(v.id("conversations")),
        parentMessageId:v.optional(v.id("messages")),
    },

    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);

        if(!userId){
            throw new Error("Unauthorized!");
        }

        const member = await getMember(ctx, args.workspaceId, userId);

        if(!member){
            throw new Error("Unauthorized!");
        }
        
        let _conversationId = args.conversationId;

        if(!args.conversationId && !args.channelId && args.parentMessageId){
            const parentMessage = await ctx.db.get(args.parentMessageId);

            if(!parentMessage){
                throw new Error("Parent Message Not Found!")
            }

            _conversationId = parentMessage.conversationId;
        }

        const messageId = await ctx.db.insert("messages",{
            memberId:member._id,
            body:args.body,
            image:args.image,
            channelId:args.channelId,
            conversationId:_conversationId,
            workspaceId:args.workspaceId,
            parentMessageId:args.parentMessageId,
            isRead: false,
        });

        // update user stats
        if (args.channelId) {
            const week = getCurrentWeek();
            const existingStats = await ctx.db
                .query("user_stats")
                .withIndex("by_workspace_channel_week", q =>
                    q.eq("workspaceId", args.workspaceId)
                     .eq("channelId", args.channelId as Id<"channels">)
                     .eq("week", week)
                )
                .filter(q => q.eq(q.field("userId"), userId))
                .first();

            if (existingStats) {
                await ctx.db.patch(existingStats._id, {
                    messageCount: existingStats.messageCount + 1
                });
            } else {
                await ctx.db.insert("user_stats", {
                    userId,
                    workspaceId: args.workspaceId,
                    channelId: args.channelId as Id<"channels">,
                    week,
                    messageCount: 1,
                    likeCount: 0,
                    helpCount: 0,
                    points: 0
                });
            }

            // === 新增：同步更新团队目标 ===
            const goals = await ctx.db
              .query("team_goals")
              .withIndex("by_workspace_channel", q =>
                q.eq("workspaceId", args.workspaceId)
                 .eq("channelId", args.channelId as Id<"channels">)
              )
              .filter(q =>
                q.eq(q.field("type"), "message") &&
                q.eq(q.field("period"), "week") &&
                q.eq(q.field("status"), "active")
              )
              .collect();
            for (const goal of goals) {
              const newCurrent = (goal.current ?? 0) + 1;
              await ctx.db.patch(goal._id, { current: newCurrent });
              if (newCurrent >= goal.target) {
                await ctx.db.patch(goal._id, { status: "completed" });
              }
            }
            // === END ===
        }

        // === 授予消息成就 ===
        const allStats = await ctx.db
          .query("user_stats")
          .filter(q => q.eq(q.field("userId"), userId))
          .collect();
        const totalMessages = allStats.reduce((sum, s) => sum + (s.messageCount ?? 0), 0);

        const firstMsgAch = await ctx.db.query("achievements").filter(q => q.eq(q.field("key"), "first_message")).first();
        const hundredMsgAch = await ctx.db.query("achievements").filter(q => q.eq(q.field("key"), "100_messages")).first();

        if (firstMsgAch) {
          const already = await ctx.db.query("user_achievements")
            .filter(q => q.and(
              q.eq(q.field("userId"), userId),
              q.eq(q.field("achievementId"), firstMsgAch._id)
            )).first();
          if (!already && totalMessages >= 1) {
            await ctx.db.insert("user_achievements", {
              userId,
              achievementId: firstMsgAch._id,
              unlockedAt: Date.now(),
              grantedAt: Date.now(),
            });
          }
        }
        if (hundredMsgAch) {
          const already = await ctx.db.query("user_achievements")
            .filter(q => q.and(
              q.eq(q.field("userId"), userId),
              q.eq(q.field("achievementId"), hundredMsgAch._id)
            )).first();
          if (!already && totalMessages >= 100) {
            await ctx.db.insert("user_achievements", {
              userId,
              achievementId: hundredMsgAch._id,
              unlockedAt: Date.now(),
              grantedAt: Date.now(),
            });
          }
        }
        // === END ===

        // 添加积分奖励
        const pointRule = await ctx.db
          .query("point_rules")
          .filter(q => q.eq(q.field("type"), "message"))
          .first();

        console.log("Found point rule:", pointRule);

        if (pointRule) {
          console.log("Adding points with rule:", pointRule);
          await ctx.runMutation(api.points.addPoints, {
            userId,
            workspaceId: args.workspaceId,
            type: "message",
            points: pointRule.points,
            description: pointRule.description,
          });
          // 给团队宠物加经验
          await ctx.runMutation(api.points.addPetExp, {
            workspaceId: args.workspaceId,
            type: "message",
            value: 1,
          });
        } else {
          console.log("No point rule found for messages");
        }

        return messageId;
    },
});


export const list = query({
  args: {
    workspaceId: v.id("workspaces"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const member = await getMember(ctx, args.workspaceId, userId);
    if (!member) return [];

    const conversations = await ctx.db
      .query("conversations")
      .withIndex("by_workspace_id", (q) =>
        q.eq("workspaceId", args.workspaceId)
      )
      .collect();

    const filtered = conversations.filter(
      (c) => c.memberOneId === member._id || c.memberTwoId === member._id
    );

    const enriched = await Promise.all(
      filtered.map(async (conversation) => {
        const otherMemberId =
          conversation.memberOneId === member._id
            ? conversation.memberTwoId
            : conversation.memberOneId;

        const otherMember = await ctx.db.get(otherMemberId);
        if (!otherMember) return null;

        const otherUser = await ctx.db.get(otherMember.userId);
        if (!otherUser) return null;

        return {
          ...conversation,
          otherMember,
          otherUser,
        };
      })
    );

    return enriched.filter(
      (c): c is NonNullable<typeof c> => c !== null
    );
  },
});

export const getUnreadCount = query({
  args: { workspaceId: v.id("workspaces") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return {};
    // 找到当前用户的 memberId
    const myMember = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", q =>
        q.eq("workspaceId", args.workspaceId).eq("userId", userId)
      )
      .unique();
    if (!myMember) return {};

    // 查询所有不是自己发的且未读的 DMS 消息
    const messages = await ctx.db
      .query("messages")
      .filter(q =>
        q.and(
          q.eq(q.field("workspaceId"), args.workspaceId),
          q.neq(q.field("memberId"), myMember._id),
          q.neq(q.field("conversationId"), null),
          q.or(
            q.eq(q.field("isRead"), false),
            q.eq(q.field("isRead"), undefined)
          )
        )
      )
      .collect();

    console.log('统计未读消息:', messages.map(m => ({
      id: m._id,
      isRead: m.isRead,
      conversationId: m.conversationId,
      memberId: m.memberId,
      body: m.body
    })));

    // 按 memberId 统计未读数
    const unreadCount: Record<string, number> = {};
    for (const msg of messages) {
      unreadCount[msg.memberId] = (unreadCount[msg.memberId] || 0) + 1;
    }
    return unreadCount;
  }
});

export const markAsRead = mutation({
  args: { conversationId: v.id("conversations"), memberId: v.id("members") },
  handler: async (ctx, args) => {
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation_id", q =>
        q.eq("conversationId", args.conversationId)
      )
      .filter(q => q.neq(q.field("memberId"), args.memberId))
      .filter(q => q.or(
        q.eq(q.field("isRead"), false),
        q.eq(q.field("isRead"), undefined)
      ))
      .collect();
    console.log('标记为已读:', messages.map(m => m._id));
    for (const msg of messages) {
      await ctx.db.patch(msg._id, { isRead: true });
    }
    return true;
  }
});

export const clearAllUnreadForMe = mutation({
  args: { workspaceId: v.id("workspaces"), memberId: v.id("members") },
  handler: async (ctx, args) => {
    const messages = await ctx.db
      .query("messages")
      .filter(q =>
        q.and(
          q.eq(q.field("workspaceId"), args.workspaceId),
          q.neq(q.field("memberId"), args.memberId),
          q.or(
            q.eq(q.field("isRead"), false),
            q.eq(q.field("isRead"), undefined)
          )
        )
      )
      .collect();
    for (const msg of messages) {
      await ctx.db.patch(msg._id, { isRead: true });
    }
    return true;
  }
});

export const getThreads = query({
  args: { 
    workspaceId: v.id("workspaces"),
    channelId: v.optional(v.id("channels"))
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const member = await getMember(ctx, args.workspaceId, userId);
    if (!member) return [];

    // Get all messages that have replies (threads)
    let messagesQuery = ctx.db
      .query("messages")
      .withIndex("by_workspace_id", (q) =>
        q.eq("workspaceId", args.workspaceId)
      )
      .filter(q => q.eq(q.field("parentMessageId"), undefined));

    // If channelId is provided, filter by channel
    if (args.channelId) {
      messagesQuery = messagesQuery.filter(q => q.eq(q.field("channelId"), args.channelId));
    }

    const allMessages = await messagesQuery.collect();

    // Filter messages that have replies
    const threadsWithReplies = [];
    for (const message of allMessages) {
      const replies = await ctx.db
        .query("messages")
        .withIndex("by_parent_message_id", (q) =>
          q.eq("parentMessageId", message._id)
        )
        .collect();

      if (replies.length > 0) {
        threadsWithReplies.push({
          message,
          replies,
          lastReply: replies[replies.length - 1],
        });
      }
    }

    // Populate thread data
    const threads = await Promise.all(
      threadsWithReplies.map(async (thread) => {
        const member = await populateMember(ctx, thread.message.memberId);
        const user = member ? await populateUser(ctx, member.userId) : null;
        
        const channel = thread.message.channelId 
          ? await ctx.db.get(thread.message.channelId)
          : null;

        const lastReplyMember = await populateMember(ctx, thread.lastReply.memberId);
        const lastReplyUser = lastReplyMember ? await populateUser(ctx, lastReplyMember.userId) : null;

        if (!member || !user) {
          return null;
        }

        return {
          _id: thread.message._id,
          body: thread.message.body,
          image: thread.message.image,
          createdAt: thread.message._creationTime,
          updatedAt: thread.message.updatedAt,
          channelId: thread.message.channelId,
          threadCount: thread.replies.length,
          lastReplyAt: thread.lastReply._creationTime,
          lastReplyUser: lastReplyUser ? {
            name: lastReplyUser.name,
            image: lastReplyUser.image,
          } : undefined,
          author: {
            name: user.name,
            image: user.image,
          },
          channel: channel ? {
            name: channel.name,
          } : {
            name: "Direct Message"
          },
          isRead: thread.message.isRead ?? false,
          isStarred: false, // TODO: Implement starred functionality
        };
      })
    );

    return threads.filter(
      (thread): thread is NonNullable<typeof thread> => thread !== null
    ).sort((a, b) => b.lastReplyAt - a.lastReplyAt);
  },
});

export const getDrafts = query({
  args: { 
    workspaceId: v.id("workspaces"),
    memberId: v.id("members")
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const member = await getMember(ctx, args.workspaceId, userId);
    if (!member || member._id !== args.memberId) return [];

    // Get all drafts for this member
    const drafts = await ctx.db
      .query("drafts")
      .withIndex("by_workspace_member", (q) =>
        q.eq("workspaceId", args.workspaceId).eq("memberId", args.memberId)
      )
      .collect();

    // Populate draft data
    const draftMessages = await Promise.all(
      drafts.map(async (draft) => {
        const channel = draft.channelId 
          ? await ctx.db.get(draft.channelId)
          : null;

        let recipient = null;
        if (draft.conversationId) {
          const conversation = await ctx.db.get(draft.conversationId);
          if (conversation) {
            const otherMemberId = conversation.memberOneId === member._id 
              ? conversation.memberTwoId 
              : conversation.memberOneId;
            const otherMember = await ctx.db.get(otherMemberId);
            if (otherMember) {
              const otherUser = await ctx.db.get(otherMember.userId);
              if (otherUser) {
                recipient = {
                  name: otherUser.name,
                  image: otherUser.image,
                };
              }
            }
          }
        }

        return {
          _id: draft._id,
          body: draft.body,
          image: draft.image,
          createdAt: draft._creationTime,
          updatedAt: draft.updatedAt,
          channelId: draft.channelId,
          conversationId: draft.conversationId,
          recipient,
          channel: channel ? {
            name: channel.name,
          } : undefined,
        };
      })
    );

    return draftMessages.sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const getSentMessages = query({
  args: { 
    workspaceId: v.id("workspaces"),
    memberId: v.id("members")
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const member = await getMember(ctx, args.workspaceId, userId);
    if (!member || member._id !== args.memberId) return [];

    // Get all messages sent by this member
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_member_id", (q) =>
        q.eq("memberId", args.memberId)
      )
      .filter(q => q.eq(q.field("workspaceId"), args.workspaceId))
      .collect();

    // Populate message data
    const sentMessages = await Promise.all(
      messages.map(async (message) => {
        const channel = message.channelId 
          ? await ctx.db.get(message.channelId)
          : null;

        let recipient = null;
        if (message.conversationId) {
          const conversation = await ctx.db.get(message.conversationId);
          if (conversation) {
            const otherMemberId = conversation.memberOneId === member._id 
              ? conversation.memberTwoId 
              : conversation.memberOneId;
            const otherMember = await ctx.db.get(otherMemberId);
            if (otherMember) {
              const otherUser = await ctx.db.get(otherMember.userId);
              if (otherUser) {
                recipient = {
                  name: otherUser.name,
                  image: otherUser.image,
                };
              }
            }
          }
        }

        // Get thread count
        const replies = await ctx.db
          .query("messages")
          .withIndex("by_parent_message_id", (q) =>
            q.eq("parentMessageId", message._id)
          )
          .collect();

        return {
          _id: message._id,
          body: message.body,
          image: message.image,
          createdAt: message._creationTime,
          updatedAt: message.updatedAt,
          channelId: message.channelId,
          conversationId: message.conversationId,
          recipient,
          channel: channel ? {
            name: channel.name,
          } : undefined,
          threadCount: replies.length,
          isRead: message.isRead ?? false,
        };
      })
    );

    return sentMessages.sort((a, b) => b.createdAt - a.createdAt);
  },
});

// Draft related mutations
export const createDraft = mutation({
  args: { 
    workspaceId: v.id("workspaces"),
    body: v.string(),
    image: v.optional(v.id("_storage")),
    channelId: v.optional(v.id("channels")),
    conversationId: v.optional(v.id("conversations")),
    parentMessageId: v.optional(v.id("messages")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Unauthorized");
    }

    const member = await getMember(ctx, args.workspaceId, userId);
    if (!member) {
      throw new Error("Unauthorized");
    }

    const draftId = await ctx.db.insert("drafts", {
      body: args.body,
      image: args.image,
      memberId: member._id,
      workspaceId: args.workspaceId,
      channelId: args.channelId,
      conversationId: args.conversationId,
      parentMessageId: args.parentMessageId,
      updatedAt: Date.now(),
    });

    return draftId;
  },
});

export const updateDraft = mutation({
  args: { 
    id: v.id("drafts"),
    body: v.string(),
    image: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Unauthorized");
    }

    const draft = await ctx.db.get(args.id);
    if (!draft) {
      throw new Error("Draft not found");
    }

    const member = await getMember(ctx, draft.workspaceId, userId);
    if (!member || member._id !== draft.memberId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.patch(args.id, {
      body: args.body,
      image: args.image,
      updatedAt: Date.now(),
    });

    return args.id;
  },
});

export const deleteDraft = mutation({
  args: { 
    id: v.id("drafts"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Unauthorized");
    }

    const draft = await ctx.db.get(args.id);
    if (!draft) {
      throw new Error("Draft not found");
    }

    const member = await getMember(ctx, draft.workspaceId, userId);
    if (!member || member._id !== draft.memberId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});

export const sendDraft = mutation({
  args: { 
    id: v.id("drafts"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Unauthorized");
    }

    const draft = await ctx.db.get(args.id);
    if (!draft) {
      throw new Error("Draft not found");
    }

    const member = await getMember(ctx, draft.workspaceId, userId);
    if (!member || member._id !== draft.memberId) {
      throw new Error("Unauthorized");
    }

    // Create message from draft
    const messageId = await ctx.db.insert("messages", {
      body: draft.body,
      image: draft.image,
      memberId: draft.memberId,
      workspaceId: draft.workspaceId,
      channelId: draft.channelId,
      conversationId: draft.conversationId,
      parentMessageId: draft.parentMessageId,
    });

    // Update user stats
    const currentWeek = getCurrentWeek();
    const existingStats = await ctx.db
      .query("user_stats")
      .withIndex("by_workspace_channel_week", (q) =>
        q.eq("workspaceId", draft.workspaceId)
         .eq("channelId", draft.channelId)
         .eq("week", currentWeek)
      )
      .filter(q => q.eq(q.field("userId"), userId))
      .first();

    if (existingStats) {
      await ctx.db.patch(existingStats._id, {
        messageCount: existingStats.messageCount + 1,
        points: (existingStats.points || 0) + 10,
      });
    } else {
      await ctx.db.insert("user_stats", {
        userId,
        workspaceId: draft.workspaceId,
        channelId: draft.channelId,
        week: currentWeek,
        messageCount: 1,
        likeCount: 0,
        helpCount: 0,
        points: 10,
      });
    }

    // Delete draft after sending
    await ctx.db.delete(args.id);

    return messageId;
  },
});
