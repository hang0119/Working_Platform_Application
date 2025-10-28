import { httpRouter } from "convex/server";
import { auth } from "./auth";
import { internal } from "./_generated/api";
import { httpAction } from "./_generated/server";
 
const http = httpRouter();
 
auth.addHttpRoutes(http);
 
// Add an endpoint to fix rewards
http.route({
  path: "/fix-rewards",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const { workspaceId } = await request.json();
      
      if (!workspaceId) {
        return new Response(JSON.stringify({ error: "workspaceId is required" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }

      // Call the clearAndReseedRewards mutation
      await ctx.runMutation(internal.points.clearAndReseedRewards, {
        workspaceId: workspaceId,
      });

      return new Response(JSON.stringify({ success: true, message: "Rewards fixed successfully" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      console.error("Error fixing rewards:", error);
      return new Response(JSON.stringify({ error: "Failed to fix rewards" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }),
});

export default http;