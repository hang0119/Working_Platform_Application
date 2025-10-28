import { v } from "convex/values";
import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";

const schema = defineSchema({
  ...authTables,
  workspaces: defineTable({
    name: v.string(),
    userId: v.id("users"),
    joinCode: v.string(),
  }),
  
  // Enhanced invitations table for better invitation management
  invitations: defineTable({
    workspaceId: v.id("workspaces"),
    invitedBy: v.id("users"),
    email: v.string(),
    role: v.union(v.literal("admin"), v.literal("member")),
    status: v.union(
      v.literal("pending"), 
      v.literal("accepted"), 
      v.literal("rejected"), 
      v.literal("expired"),
      v.literal("cancelled")
    ),
    inviteToken: v.string(), // Unique token for direct link access
    expiresAt: v.number(),
    createdAt: v.number(),
    acceptedAt: v.optional(v.number()),
    message: v.optional(v.string()), // Optional personal message
  })
    .index("by_workspace_id", ["workspaceId"])
    .index("by_email", ["email"])
    .index("by_invite_token", ["inviteToken"])
    .index("by_status", ["status"])
    .index("by_workspace_status", ["workspaceId", "status"]),

  members: defineTable({
    userId: v.id("users"),
    workspaceId: v.id("workspaces"),
    role: v.union(v.literal("admin"), v.literal("member")),
  })
    .index("by_user_id", ["userId"])
    .index("by_workspace_id", ["workspaceId"])
    .index("by_workspace_id_user_id", ["workspaceId", "userId"]),
  channels: defineTable({
    name: v.string(),
    workspaceId: v.id("workspaces"),
  }).index("by_workspace_id", ["workspaceId"]),
  conversations: defineTable({
    workspaceId: v.id("workspaces"),
    memberOneId: v.id("members"),
    memberTwoId: v.id("members"),
  }).index("by_workspace_id", ["workspaceId"]),
messages: defineTable({
  body: v.string(),
  image: v.optional(v.id("_storage")),
  memberId: v.id("members"),
  workspaceId: v.id("workspaces"),
  channelId: v.optional(v.id("channels")),
  parentMessageId: v.optional(v.id("messages")),
  conversationId: v.optional(v.id("conversations")),
  updatedAt: v.optional(v.number()),
  isRead: v.optional(v.boolean()), 
})
    .index("by_workspace_id", ["workspaceId"])
    .index("by_member_id", ["memberId"])
    .index("by_channel_id", ["channelId"])
    .index("by_conversation_id", ["conversationId"])
    .index("by_parent_message_id", ["parentMessageId"])
    .index("by_channel_id_parent_message_id_conversation_id", [
      "channelId",
      "parentMessageId",
      "conversationId",
    ]),
  drafts: defineTable({
    body: v.string(),
    image: v.optional(v.id("_storage")),
    memberId: v.id("members"),
    workspaceId: v.id("workspaces"),
    channelId: v.optional(v.id("channels")),
    conversationId: v.optional(v.id("conversations")),
    parentMessageId: v.optional(v.id("messages")),
    updatedAt: v.number(),
  })
    .index("by_workspace_id", ["workspaceId"])
    .index("by_member_id", ["memberId"])
    .index("by_channel_id", ["channelId"])
    .index("by_conversation_id", ["conversationId"])
    .index("by_workspace_member", ["workspaceId", "memberId"]),
  reactions: defineTable({
    workspaceId: v.id("workspaces"),
    memberId: v.id("members"),
    value: v.string(),
    messageId: v.optional(v.id("messages")),
    postId: v.optional(v.id("anonymousPosts")),
  })
    .index("by_workspace_id", ["workspaceId"])
    .index("by_message_id", ["messageId"])
    .index("by_post_id", ["postId"])
    .index("by_member_id", ["memberId"]),
  anonymousPosts: defineTable({
    channelId: v.id("channels"),
    workspaceId: v.id("workspaces"),
    body: v.string(),
    image: v.optional(v.id("_storage")),
    createdAt: v.number(),
    backgroundStyle: v.optional(v.string()),
  })
    .index("by_channel_id", ["channelId"])
    .index("by_workspace_id", ["workspaceId"])
    .index("by_channel_createdAt", ["channelId", "createdAt"]),
  announcements: defineTable({
    workspaceId: v.id("workspaces"),
    title: v.string(),
    body: v.string(),
    authorId: v.id("members"),
    pinned: v.optional(v.boolean()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_workspace_id", ["workspaceId"])
    .index("by_workspace_id_pinned", ["workspaceId", "pinned"])
    .index("by_workspace_id_createdAt", ["workspaceId", "createdAt"]),
  tasks: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    status: v.union(v.literal("todo"), v.literal("in_progress"), v.literal("done")),
    assignedTo: v.id("members"),
    workspaceId: v.id("workspaces"),
    channelId: v.optional(v.id("channels")),
    createdAt: v.number(),
  })
    .index("by_workspace_id", ["workspaceId"])
    .index("by_channel_status", ["channelId", "status"])
    .index("by_channel_status_createdAt", ["channelId", "status", "createdAt"]),

  // ✅ Events table for Calendar Scheduling
  events: defineTable({
    workspaceId: v.id("workspaces"),
    title: v.string(),
    description: v.optional(v.string()),
    startTime: v.number(),
    endTime: v.number(),
    attendees: v.optional(v.array(v.id("members"))),
    createdBy: v.id("users"),
  })
    .index("by_workspace_id", ["workspaceId"])
    .index("by_workspace_id_startTime", ["workspaceId", "startTime"]),

  notifications: defineTable({
    userId: v.id("users"),
    type: v.string(),
    content: v.string(),
    link: v.optional(v.string()),
    isRead: v.boolean(),
    isStarred: v.optional(v.boolean()),
    createdAt: v.number(),
    metadata: v.optional(v.string()), // JSON string for storing additional data
  })
    .index("by_userId", ["userId"])
    .index("by_userId_isRead", ["userId", "isRead"])
    .index("by_userId_type", ["userId", "type"])
    .index("by_userId_isStarred", ["userId", "isStarred"]),

  user_stats: defineTable({
    userId: v.id("users"),
    workspaceId: v.id("workspaces"),
    channelId: v.optional(v.id("channels")), // Make optional for workspace-level stats
    week: v.string(),
    messageCount: v.float64(),
    likeCount: v.float64(),
    helpCount: v.float64(),
    points: v.optional(v.float64()),
  })
    .index("by_workspace_channel_week", ["workspaceId", "channelId", "week"])
    .index("by_message_count", ["messageCount"]),

  point_rules: defineTable({
    type: v.string(),
    points: v.number(),
    description: v.string(),
  }),

  point_history: defineTable({
    userId: v.id("users"),
    workspaceId: v.id("workspaces"),
    type: v.string(),
    points: v.number(),
    description: v.string(),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_workspaceId", ["workspaceId"]),

  rewards: defineTable({
    workspaceId: v.id("workspaces"),
    name: v.string(),
    description: v.string(),
    points: v.number(),
    type: v.string(),
    stock: v.optional(v.number()),
    image: v.optional(v.string()),
    status: v.string(),
  })
    .index("by_workspaceId", ["workspaceId"]),
  
  reward_redemptions: defineTable({
    userId: v.id("users"),
    workspaceId: v.id("workspaces"),
    rewardId: v.id("rewards"),
    points: v.number(),
    status: v.string(),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_workspaceId", ["workspaceId"]),

  team_goals: defineTable({
    workspaceId: v.id("workspaces"),
    channelId: v.id("channels"),
    type: v.string(),
    title: v.string(),
    description: v.optional(v.string()),
    target: v.number(),
    current: v.optional(v.number()),
    period: v.string(),
    status: v.string(),
    createdBy: v.id("users"),
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_workspace_id", ["workspaceId"])
    .index("by_workspace_channel", ["workspaceId", "channelId"])
    .index("by_workspace_status", ["workspaceId", "status"])
    .index("by_channel_type", ["channelId", "type"]),

  pet_stats: defineTable({
    workspaceId: v.id("workspaces"),
    currentPet: v.string(),
    level: v.number(),
    experience: v.number(),
    happiness: v.number(),
    hunger: v.number(),
    lastFed: v.number(),
    lastPlayed: v.number(),
    totalCare: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_workspace_id", ["workspaceId"]),

  achievements: defineTable({
    workspaceId: v.optional(v.id("workspaces")), // Make optional for global achievements
    userId: v.optional(v.id("users")), // Make optional for global achievements
    type: v.string(),
    key: v.string(),
    name: v.string(), // Add name field
    title: v.optional(v.string()), // Make title optional to fix existing data
    description: v.string(),
    icon: v.string(), // Add icon field
    progress: v.optional(v.number()), // Make optional
    target: v.optional(v.number()), // Make optional
    completed: v.optional(v.boolean()), // Make optional
    completedAt: v.optional(v.number()),
    createdAt: v.optional(v.number()), // Make optional
  })
    .index("by_workspace_id", ["workspaceId"])
    .index("by_userId", ["userId"])
    .index("by_workspace_userId", ["workspaceId", "userId"])
    .index("by_type", ["type"])
    .index("by_key", ["key"]),

  // User achievements table for tracking individual achievement unlocks
  user_achievements: defineTable({
    userId: v.id("users"),
    achievementId: v.id("achievements"),
    unlockedAt: v.optional(v.number()), // Make optional for compatibility
    grantedAt: v.number(), // Add grantedAt field that code expects
  })
    .index("by_userId", ["userId"])
    .index("by_achievementId", ["achievementId"])
    .index("by_userId_achievementId", ["userId", "achievementId"]),

  // Team pet table for workspace pet system
  team_pet: defineTable({
    workspaceId: v.id("workspaces"),
    name: v.string(),
    type: v.optional(v.string()), // Make optional for compatibility
    appearance: v.optional(v.string()), // Add appearance field
    level: v.number(),
    exp: v.number(),
    happiness: v.optional(v.number()), // Make optional for compatibility
    health: v.optional(v.number()), // Make optional for compatibility
    lastFed: v.optional(v.number()), // Make optional for compatibility
    lastCared: v.optional(v.number()), // Make optional for compatibility
    status: v.optional(v.string()), // Make optional for compatibility
    history: v.optional(v.array(v.union(
      v.object({
        action: v.string(),
        timestamp: v.number(),
        userId: v.id("users"),
      }),
      v.object({
        type: v.string(),
        value: v.number(),
        at: v.number(),
      })
    ))),
    createdAt: v.optional(v.number()), // Make optional for compatibility
    updatedAt: v.number(),
  })
    .index("by_workspace_id", ["workspaceId"]),
    
  // Emotions table for daily emotion check-ins
  emotions: defineTable({
    userId: v.string(),
    userName: v.optional(v.string()), // for display
    workspaceId: v.string(),
    channelId: v.string(),
    emotion: v.string(),
    note: v.optional(v.string()),
    anonymous: v.optional(v.boolean()),
    reactions: v.optional(v.object({ like: v.number(), comment: v.number() })),
    date: v.string(), // YYYY-MM-DD
    createdAt: v.number(),
  })
    .index("byUserChannelDate", ["userId", "channelId", "date"])
    .index("byChannelDate", ["channelId", "date"])
    .index("byUserDate", ["userId", "date"]),
});

export default schema;
