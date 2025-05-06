import { getAuthUserId } from "@convex-dev/auth/server"; 


export const createOrGet = mutation({
    args:{
        workspaceId:v.id("workspaces"),
        memberId:v.id("workspaces"),
    },
    handler:async(ctx, args) => {
        const userId = await getAuthUserId(ctx);
         
    }
})