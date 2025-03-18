import { convexAuth } from "@convex-dev/auth/server";
import { Github } from "@auth/core/pro"
export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [],
});