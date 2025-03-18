import { convexAuth } from "@convex-dev/auth/server";
import Github from "@auth/core/providers/github";

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [
    Github({
      clientId: Ov23lis0sZu8X5fY1OxG,
      clientSecret: 
    }),
  ],
});
