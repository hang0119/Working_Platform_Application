import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import { ConvexError } from "convex/values";
import GitHub from "@auth/core/providers/github";
import GoogleProvider from "@auth/core/providers/google";
import { DataModel } from "./_generated/dataModel";
import { api } from "./_generated/api";

const generateCode = () => {
  const code = Array.from(
    { length: 6 },
    () => "0123456789abcdefghijklmnopqrstuvwxyz"[Math.floor(Math.random() * 36)]
  ).join("");
  return code;
};

const Github = GitHub({
  clientId: process.env.AUTH_GITHUB_ID,
  clientSecret: process.env.AUTH_GITHUB_SECRET,
});

const Google = GoogleProvider({
  clientId: process.env.AUTH_GOOGLE_ID,
  clientSecret: process.env.AUTH_GOOGLE_SECRET,
});

const CustomPassword = Password<DataModel>({
  profile(params) {
    return {
      email: params.email as string,
      name: params.name as string,
    };
  },
  validatePasswordRequirements: (password: string) => {
    if (password.length < 6) {
      throw new ConvexError("Password must be at least 6 characters long");
    }
  },
});

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [CustomPassword, Github, Google],
  callbacks: {
    async afterUserCreatedOrUpdated(ctx, args) {
      // Use the correct user ID - existingUserId for existing users, userId for new users
      const userId = args.existingUserId || args.userId;
      
      if (!userId) {
        console.error("No user ID available in afterUserCreatedOrUpdated");
        return;
      }

      // 注释掉自动创建 workspace 的逻辑，让用户手动创建
      /*
      // 检查用户是否已有 workspace
      const existingWorkspaces = await ctx.db
        .query("workspaces")
        .filter((q) => q.eq(q.field("userId"), userId))
        .collect();

      // 如果用户没有 workspace，自动创建一个名为 "General" 的 workspace
      if (existingWorkspaces.length === 0) {
        const joinCode = generateCode();
        const workspaceId = await ctx.db.insert("workspaces", {
          name: "General",
          userId: userId,
          joinCode,
        });

        // 添加用户为 admin
        await ctx.db.insert("members", {
          userId: userId,
          workspaceId,
          role: "admin"
        });

        // 创建默认的 general 频道
        await ctx.db.insert("channels", {
          name: "general",
          workspaceId,
        });
      }
      */
    },
  },
});
