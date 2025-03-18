import { convexAuth } from "@convex-dev/auth/server";
import Github  from "@auth/core/providers/github";

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [Github()],
  store: {
    usersTable: "users", // 确保指定 `users` 表
  }
});
