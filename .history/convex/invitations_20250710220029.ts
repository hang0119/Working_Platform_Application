import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";
import { Id } from "./_generated/dataModel";

// Helper function to generate secure invitation token
const generateInviteToken = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Send email invitation
export const sendEmailInvitation = mutation({
  args: {
    workspaceId: v.id("workspaces"),
    email: v.string(),
    role: v.union(v.literal("admin"), v.literal("member")),
    message: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Unauthorized");
    }

    // Check if user is a member of the workspace (allow any member to invite)
    const member = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", args.workspaceId).eq("userId", userId)
      )
      .unique();

    if (!member) {
      throw new Error("You must be a member of this workspace to send invitations");
    }

    // Get workspace info
    const workspace = await ctx.db.get(args.workspaceId);
    if (!workspace) {
      throw new Error("Workspace not found");
    }

    // Check if user is already invited or a member
    const existingInvitation = await ctx.db
      .query("invitations")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .filter((q) => 
        q.and(
          q.eq(q.field("workspaceId"), args.workspaceId),
          q.eq(q.field("status"), "pending")
        )
      )
      .first();

    if (existingInvitation) {
      throw new Error("User is already invited to this workspace");
    }

    // Check if user is already a member
    const existingUser = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), args.email))
      .first();

    if (existingUser) {
      const existingMember = await ctx.db
        .query("members")
        .withIndex("by_workspace_id_user_id", (q) =>
          q.eq("workspaceId", args.workspaceId).eq("userId", existingUser._id)
        )
        .unique();

      if (existingMember) {
        throw new Error("User is already a member of this workspace");
      }
    }

    // Create invitation
    const inviteToken = generateInviteToken();
    const expiresAt = Date.now() + (7 * 24 * 60 * 60 * 1000); // 7 days

    const invitationId = await ctx.db.insert("invitations", {
      workspaceId: args.workspaceId,
      invitedBy: userId,
      email: args.email,
      role: args.role,
      status: "pending",
      inviteToken,
      expiresAt,
      createdAt: Date.now(),
      message: args.message,
    });

    // Create notification for the invited user (if they exist)
    if (existingUser) {
      const inviter = await ctx.db.get(userId);
      const workspace = await ctx.db.get(args.workspaceId);
      
      await ctx.db.insert("notifications", {
        userId: existingUser._id,
        type: "workspace_invitation",
        content: `${inviter?.name || inviter?.email || "Someone"} invited you to join "${workspace?.name || "a workspace"}" as ${args.role}`,
        link: `/workspace/${args.workspaceId}`,
        isRead: false,
        createdAt: Date.now(),
        // Store invitation data for easy access
        metadata: JSON.stringify({
          invitationId: invitationId,
          workspaceId: args.workspaceId,
          workspaceName: workspace?.name,
          inviterName: inviter?.name || inviter?.email,
          role: args.role,
          message: args.message
        })
      });
    }

    return {
      invitationId,
      inviteToken,
      inviteLink: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/invite/${inviteToken}`,
      notificationCreated: !!existingUser
    };
  },
});

// Send batch email invitations
export const sendBatchInvitations = mutation({
  args: {
    workspaceId: v.id("workspaces"),
    invitations: v.array(v.object({
      email: v.string(),
      role: v.union(v.literal("admin"), v.literal("member")),
      message: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Unauthorized");
    }

    // Check if user is a member of the workspace
    const member = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", args.workspaceId).eq("userId", userId)
      )
      .unique();

    if (!member) {
      throw new Error("You must be a member of this workspace to send invitations");
    }

    const results = [];
    for (const invitation of args.invitations) {
      try {
        // Call sendEmailInvitation directly instead of using runMutation
        const inviteToken = generateInviteToken();
        const expiresAt = Date.now() + (7 * 24 * 60 * 60 * 1000);

        // Check if already invited
        const existingInvitation = await ctx.db
          .query("invitations")
          .withIndex("by_email", (q) => q.eq("email", invitation.email))
          .filter((q) => 
            q.and(
              q.eq(q.field("workspaceId"), args.workspaceId),
              q.eq(q.field("status"), "pending")
            )
          )
          .first();

        if (existingInvitation) {
          results.push({ 
            email: invitation.email, 
            success: false, 
            error: "User is already invited to this workspace" 
          });
          continue;
        }

        const invitationId = await ctx.db.insert("invitations", {
          workspaceId: args.workspaceId,
          invitedBy: userId,
          email: invitation.email,
          role: invitation.role,
          status: "pending",
          inviteToken,
          expiresAt,
          createdAt: Date.now(),
          message: invitation.message,
        });

        results.push({ 
          email: invitation.email, 
          success: true, 
          invitationId,
          inviteToken,
          inviteLink: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/invite/${inviteToken}`,
        });
      } catch (error) {
        results.push({ 
          email: invitation.email, 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
    }

    return results;
  },
});

// Accept invitation by token
export const acceptInvitation = mutation({
  args: {
    inviteToken: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Unauthorized");
    }

    // Get user info
    const user = await ctx.db.get(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Find invitation by token
    const invitation = await ctx.db
      .query("invitations")
      .withIndex("by_invite_token", (q) => q.eq("inviteToken", args.inviteToken))
      .unique();

    if (!invitation) {
      throw new Error("Invalid invitation token");
    }

    if (invitation.status !== "pending") {
      throw new Error("Invitation is no longer valid");
    }

    if (invitation.expiresAt < Date.now()) {
      // Mark as expired
      await ctx.db.patch(invitation._id, { status: "expired" });
      throw new Error("Invitation has expired");
    }

    // Check if invitation email matches user email
    if (invitation.email !== user.email) {
      throw new Error("Invitation email does not match your account email");
    }

    // Check if user is already a member
    const existingMember = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", invitation.workspaceId).eq("userId", userId)
      )
      .unique();

    if (existingMember) {
      throw new Error("You are already a member of this workspace");
    }

    // Add user as member
    await ctx.db.insert("members", {
      userId,
      workspaceId: invitation.workspaceId,
      role: invitation.role,
    });

    // Update invitation status
    await ctx.db.patch(invitation._id, {
      status: "accepted",
      acceptedAt: Date.now(),
    });

    // Mark related notifications as read
    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("type"), "workspace_invitation"))
      .collect();

    for (const notification of notifications) {
      if (notification.metadata) {
        try {
          const metadata = JSON.parse(notification.metadata);
          if (metadata.invitationId === invitation._id) {
            await ctx.db.patch(notification._id, { isRead: true });
          }
        } catch (e) {
          // Ignore JSON parse errors
        }
      }
    }

    return { workspaceId: invitation.workspaceId };
  },
});

// Accept invitation by invitation ID (from notification)
export const acceptInvitationById = mutation({
  args: {
    invitationId: v.id("invitations"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Unauthorized");
    }

    // Get user info
    const user = await ctx.db.get(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Find invitation by ID
    const invitation = await ctx.db.get(args.invitationId);
    if (!invitation) {
      throw new Error("Invitation not found");
    }

    if (invitation.status !== "pending") {
      throw new Error("Invitation is no longer valid");
    }

    if (invitation.expiresAt < Date.now()) {
      // Mark as expired
      await ctx.db.patch(invitation._id, { status: "expired" });
      throw new Error("Invitation has expired");
    }

    // Check if invitation email matches user email
    if (invitation.email !== user.email) {
      throw new Error("Invitation email does not match your account email");
    }

    // Check if user is already a member
    const existingMember = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", invitation.workspaceId).eq("userId", userId)
      )
      .unique();

    if (existingMember) {
      throw new Error("You are already a member of this workspace");
    }

    // Add user as member
    await ctx.db.insert("members", {
      userId,
      workspaceId: invitation.workspaceId,
      role: invitation.role,
    });

    // Update invitation status
    await ctx.db.patch(invitation._id, {
      status: "accepted",
      acceptedAt: Date.now(),
    });

    // Mark related notifications as read
    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("type"), "workspace_invitation"))
      .collect();

    for (const notification of notifications) {
      if (notification.metadata) {
        try {
          const metadata = JSON.parse(notification.metadata);
          if (metadata.invitationId === args.invitationId) {
            await ctx.db.patch(notification._id, { isRead: true });
          }
        } catch (e) {
          // Ignore JSON parse errors
        }
      }
    }

    return { workspaceId: invitation.workspaceId };
  },
});

// Get invitation by token (for preview)
export const getInvitationByToken = query({
  args: {
    inviteToken: v.string(),
  },
  handler: async (ctx, args) => {
    const invitation = await ctx.db
      .query("invitations")
      .withIndex("by_invite_token", (q) => q.eq("inviteToken", args.inviteToken))
      .unique();

    if (!invitation) {
      return null;
    }

    // Get workspace and inviter info
    const workspace = await ctx.db.get(invitation.workspaceId);
    const inviter = await ctx.db.get(invitation.invitedBy);

    return {
      ...invitation,
      workspace: workspace ? { name: workspace.name } : null,
      inviter: inviter ? { name: inviter.name, email: inviter.email } : null,
    };
  },
});

// Get workspace invitations (for management)
export const getWorkspaceInvitations = query({
  args: {
    workspaceId: v.id("workspaces"),
    status: v.optional(v.union(
      v.literal("pending"), 
      v.literal("accepted"), 
      v.literal("rejected"), 
      v.literal("expired"),
      v.literal("cancelled")
    )),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Unauthorized");
    }

    // Check if user is a member of the workspace
    const member = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", args.workspaceId).eq("userId", userId)
      )
      .unique();

    if (!member) {
      throw new Error("You must be a member of this workspace");
    }

    let query = ctx.db
      .query("invitations")
      .withIndex("by_workspace_id", (q) => q.eq("workspaceId", args.workspaceId));

    if (args.status) {
      query = query.filter((q) => q.eq(q.field("status"), args.status));
    }

    const invitations = await query.collect();

    // Get inviter info for each invitation
    const invitationsWithInviters = await Promise.all(
      invitations.map(async (invitation) => {
        const inviter = await ctx.db.get(invitation.invitedBy);
        return {
          ...invitation,
          inviter: inviter ? { name: inviter.name, email: inviter.email } : null,
        };
      })
    );

    return invitationsWithInviters;
  },
});

// Cancel invitation
export const cancelInvitation = mutation({
  args: {
    invitationId: v.id("invitations"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Unauthorized");
    }

    const invitation = await ctx.db.get(args.invitationId);
    if (!invitation) {
      throw new Error("Invitation not found");
    }

    // Check if user is a member of the workspace
    const member = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", invitation.workspaceId).eq("userId", userId)
      )
      .unique();

    if (!member) {
      throw new Error("You must be a member of this workspace");
    }

    if (invitation.status !== "pending") {
      throw new Error("Only pending invitations can be cancelled");
    }

    await ctx.db.patch(args.invitationId, {
      status: "cancelled",
    });

    return { success: true };
  },
});

// Resend invitation
export const resendInvitation = mutation({
  args: {
    invitationId: v.id("invitations"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Unauthorized");
    }

    const invitation = await ctx.db.get(args.invitationId);
    if (!invitation) {
      throw new Error("Invitation not found");
    }

    // Check if user is a member of the workspace
    const member = await ctx.db
      .query("members")
      .withIndex("by_workspace_id_user_id", (q) =>
        q.eq("workspaceId", invitation.workspaceId).eq("userId", userId)
      )
      .unique();

    if (!member) {
      throw new Error("You must be a member of this workspace");
    }

    if (invitation.status !== "pending") {
      throw new Error("Only pending invitations can be resent");
    }

    // Generate new token and extend expiry
    const newInviteToken = generateInviteToken();
    const newExpiresAt = Date.now() + (7 * 24 * 60 * 60 * 1000); // 7 days

    await ctx.db.patch(args.invitationId, {
      inviteToken: newInviteToken,
      expiresAt: newExpiresAt,
    });

    return {
      inviteToken: newInviteToken,
      inviteLink: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/invite/${newInviteToken}`,
    };
  },
});

// Clean up expired invitations (can be called periodically)
export const cleanupExpiredInvitations = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const expiredInvitations = await ctx.db
      .query("invitations")
      .filter((q) => 
        q.and(
          q.eq(q.field("status"), "pending"),
          q.lt(q.field("expiresAt"), now)
        )
      )
      .collect();

    for (const invitation of expiredInvitations) {
      await ctx.db.patch(invitation._id, { status: "expired" });
    }

    return { expiredCount: expiredInvitations.length };
  },
}); 