import { getAuthUserId } from "@convex-dev/auth/server"; 
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createOrGet = mutation({
    args:{
        workspaceId:v.id("workspaces"),
        memberId:v.id("members"),
    },
    handler:async(ctx, args) => {
        const userId = await getAuthUserId(ctx);

        if(!userId){
            throw new Error("Unauthorized!");
        }

        const currentMember = await ctx.db
            .query("members")
            .withIndex("by_workspace_id_user_id",(q) =>
                q.eq("workspaceId", args.workspaceId).eq("userId",userId)
        )
        .unique();

        const otherMember = await ctx.db.get(args.memberId);

        if(!currentMember){
            throw new Error("Current member not found!");
        }

        if(!otherMember){
            throw new Error("Other member not found!");
        }

        // 检查其他成员是否在同一个工作空间
        if(otherMember.workspaceId !== args.workspaceId){
            throw new Error("Members not in the same workspace!");
        }

        const existingConversation = await ctx.db
            .query("conversations")
            .filter((q)=>q.eq(q.field("workspaceId"),args.workspaceId))
            .filter((q)=>
                q.or(
                    q.and(
                        q.eq(q.field("memberOneId"), currentMember._id),
                        q.eq(q.field("memberTwoId"), otherMember._id),  
                    ),
                    q.and(
                        q.eq(q.field("memberOneId"), otherMember._id), 
                        q.eq(q.field("memberTwoId"), currentMember._id), 
                    ),
                )
            )
            .unique();

            if(existingConversation){
                return existingConversation._id;
            }

            const conversationId = await ctx.db.insert("conversations",{
                workspaceId:args.workspaceId,
                memberOneId:currentMember._id,
                memberTwoId:otherMember._id,
            });

            return conversationId;
        },    
    });

// 新增 getById query
export const getById = query({
  args: { id: v.id("conversations") },
  handler: async (ctx, args) => {
    const conversation = await ctx.db.get(args.id);
    return conversation;
  },
});

// 新增 listMyConversations query
export const listMyConversations = query({
  args: { workspaceId: v.id("workspaces") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized!");

    // 找到当前用户的 memberId
    const myMember = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", q =>
        q.eq("workspaceId", args.workspaceId).eq("userId", userId)
      )
      .unique();
    if (!myMember) return [];

    // 找到所有和我有关的 conversations
    const conversations = await ctx.db
      .query("conversations")
      .filter(q =>
        q.or(
          q.eq(q.field("memberOneId"), myMember._id),
          q.eq(q.field("memberTwoId"), myMember._id)
        )
      )
      .collect();

    return conversations.map(c => ({
      _id: c._id,
      otherMemberId: c.memberOneId === myMember._id ? c.memberTwoId : c.memberOneId,
    }));
  }
});