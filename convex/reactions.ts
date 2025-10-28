import { mutation, query, QueryCtx } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";
import { getCurrentWeek } from "./utils";

const getMember = async (
    ctx: QueryCtx, 
    workspaceId: Id<"workspaces">,
    userId: Id<"users">  
) => {
    return ctx.db
    .query("members")
    .withIndex("by_workspace_id_user_id", (q)=>
        q.eq("workspaceId", workspaceId).eq("userId", userId),
    )
    .unique();
}

export const toggle = mutation({
    args:{messageId:v.id("messages"), value:v.string()},
    handler:async(ctx, args) =>{
            const userId = await getAuthUserId(ctx);
        
                if(!userId){
                    throw new Error("Unauthorized!");
                }

                const message = await ctx.db.get(args.messageId)

                if(!message){
                    throw new Error("Message Not Found!");
                }

                const member = await getMember(ctx, message.workspaceId, userId);

                if(!member){
                    throw new Error("Unauthorized!");
                }

                const exsitingMessageReactionFromUser = await ctx.db
                    .query("reactions")
                    .filter((q) =>
                        q.and(
                            q.eq(q.field("messageId"),args.messageId),
                            q.eq(q.field("memberId"), member._id),
                            q.eq(q.field("value"),args.value),
                        )
                    )
                    .first();

                    if(exsitingMessageReactionFromUser){
                        await ctx.db.delete(exsitingMessageReactionFromUser._id);
                        return exsitingMessageReactionFromUser._id;
                    } else{
                        const newReactionId = await ctx.db.insert("reactions",{
                                value:args.value,
                                memberId:member._id,
                                messageId:message._id,
                                workspaceId:message.workspaceId
                            });

                        if (message.memberId && message.memberId !== member._id) {
                          const author = await ctx.db.get(message.memberId);
                          if (author && author.userId) {
                            await ctx.runMutation(api.notifications.create, {
                              userId: author.userId,
                              type: "reaction",
                              content: `Your message received a new reaction: ${args.value}`,
                              link: `/workspace/${message.workspaceId}/channel/${message.channelId ?? ""}`,
                            });
                          }
                        }

                        // === 新增：同步更新团队目标 ===
                        // 查找本频道本周期 type=like 的活跃目标
                        if (message.channelId) {
                          const week = getCurrentWeek();
                          // 1. 更新 user_stats.likeCount
                          const existingStats = await ctx.db
                            .query("user_stats")
                            .withIndex("by_workspace_channel_week", q =>
                              q.eq("workspaceId", message.workspaceId)
                               .eq("channelId", message.channelId as Id<"channels">)
                               .eq("week", week)
                            )
                            .filter(q => q.eq(q.field("userId"), userId))
                            .first();

                          if (existingStats) {
                            await ctx.db.patch(existingStats._id, {
                              likeCount: (existingStats.likeCount ?? 0) + 1
                            });
                          } else {
                            await ctx.db.insert("user_stats", {
                              userId,
                              workspaceId: message.workspaceId,
                              channelId: message.channelId as Id<"channels">,
                              week,
                              messageCount: 0,
                              likeCount: 1,
                              helpCount: 0,
                              points: 0
                            });
                          }

                          const goals = await ctx.db
                            .query("team_goals")
                            .withIndex("by_workspace_channel", q =>
                              q.eq("workspaceId", message.workspaceId)
                               .eq("channelId", message.channelId as Id<"channels">)
                            )
                            .filter(q =>
                              q.eq(q.field("type"), "like") &&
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
                        }

                        // === 新增：授予成就 ===
                        // 统计被点赞用户的总点赞数
                        if (message.memberId && message.memberId !== member._id) {
                          const author = await ctx.db.get(message.memberId);
                          const userId = author?.userId;
                          if (userId) {
                            // 统计所有 user_stats 的 likeCount
                            const allStats = await ctx.db
                              .query("user_stats")
                              .filter(q => q.eq(q.field("userId"), userId))
                              .collect();
                            const likeCount = allStats.reduce((sum, s) => sum + (s.likeCount ?? 0), 0);

                            // 查询成就定义
                            const firstLikeAch = await ctx.db.query("achievements").filter(q => q.eq(q.field("key"), "first_like")).first();
                            const hundredLikesAch = await ctx.db.query("achievements").filter(q => q.eq(q.field("key"), "100_likes")).first();

                            // 检查是否已获得
                            if (firstLikeAch) {
                              const alreadyHasFirst = await ctx.db.query("user_achievements")
                                .filter(q => q.and(
                                  q.eq(q.field("userId"), userId),
                                  q.eq(q.field("achievementId"), firstLikeAch._id)
                                )).first();
                              if (!alreadyHasFirst && likeCount >= 1) {
                                await ctx.db.insert("user_achievements", {
                                  userId,
                                  achievementId: firstLikeAch._id,
                                  unlockedAt: Date.now(),
                                  grantedAt: Date.now(),
                                });
                              }
                            }
                            if (hundredLikesAch) {
                              const alreadyHasHundred = await ctx.db.query("user_achievements")
                                .filter(q => q.and(
                                  q.eq(q.field("userId"), userId),
                                  q.eq(q.field("achievementId"), hundredLikesAch._id)
                                )).first();
                              if (!alreadyHasHundred && likeCount >= 100) {
                                await ctx.db.insert("user_achievements", {
                                  userId,
                                  achievementId: hundredLikesAch._id,
                                  unlockedAt: Date.now(),
                                  grantedAt: Date.now(),
                                });
                              }
                            }
                          }
                        }

                        // 给消息作者添加积分
                        if (message.memberId && message.memberId !== member._id) {
                          const author = await ctx.db.get(message.memberId);
                          const userId = author?.userId;
                          if (userId) {
                            const pointRule = await ctx.db
                              .query("point_rules")
                              .filter(q => q.eq(q.field("type"), "like"))
                              .first();

                            if (pointRule) {
                              await ctx.runMutation(api.points.addPoints, {
                                userId,
                                workspaceId: message.workspaceId,
                                type: "like",
                                points: pointRule.points,
                                description: pointRule.description,
                              });
                              // 给团队宠物加经验
                              await ctx.runMutation(api.points.addPetExp, {
                                workspaceId: message.workspaceId,
                                type: "like",
                                value: 2,
                              });
                            }
                          }
                        }

                        return newReactionId;
                    }
    },
})

export const addReaction = mutation({
    args: {
        postId: v.id("anonymousPosts"),
        emoji: v.string(),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);

        if (!userId) {
            throw new Error("Unauthorized!");
        }

        const post = await ctx.db.get(args.postId);

        if (!post) {
            throw new Error("Post Not Found!");
        }

        const member = await getMember(ctx, post.workspaceId, userId);

        if (!member) {
            throw new Error("Unauthorized!");
        }

        const existingReaction = await ctx.db
            .query("reactions")
            .withIndex("by_post_id", (q) => q.eq("postId", args.postId))
            .filter((q) =>
                q.and(
                    q.eq(q.field("memberId"), member._id),
                    q.eq(q.field("value"), args.emoji)
                )
            )
            .first();

        if (existingReaction) {
            await ctx.db.delete(existingReaction._id);
            return existingReaction._id;
        }

        const newReactionId = await ctx.db.insert("reactions", {
            value: args.emoji,
            memberId: member._id,
            postId: post._id,
            workspaceId: post.workspaceId,
        });

        return newReactionId;
    },
});

export const getReactions = query({
    args: {
        postId: v.id("anonymousPosts"),
    },
    handler: async (ctx, args) => {
        const userId = await getAuthUserId(ctx);

        if (!userId) {
            return [];
        }

        const post = await ctx.db.get(args.postId);

        if (!post) {
            return [];
        }

        const member = await getMember(ctx, post.workspaceId, userId);

        if (!member) {
            return [];
        }

        const reactions = await ctx.db
            .query("reactions")
            .withIndex("by_post_id", (q) => q.eq("postId", args.postId))
            .collect();

        return reactions;
    },
});