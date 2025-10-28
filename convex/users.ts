import { auth } from "./auth"
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const current = query({
    args:{},
    handler:async(ctx)=>{
        const userId = await auth.getUserId(ctx);
        if(userId === null){
            return null;
        }
        return await ctx.db.get(userId);
    },
});

// Check if user exists by email
export const checkUserExists = query({
    args: {
        email: v.string(),
    },
    handler: async (ctx, args) => {
        const existingUser = await ctx.db
            .query("users")
            .filter((q) => q.eq(q.field("email"), args.email))
            .first();
        
        return {
            exists: !!existingUser,
            userId: existingUser?._id || null
        };
    },
});

export const update = mutation({
  args: {
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);

    if (!userId) {
      throw new Error("Unauthorized!");
    }

    const user = await ctx.db.get(userId);

    if (!user) {
      throw new Error("User not found!");
    }

    await ctx.db.patch(userId, {
      name: args.name,
    });

    return userId;
  },
});
