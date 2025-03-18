import { convexAuth } from "@convex-dev/auth/server";
import { Github } from "@auth/core/provider"
export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [],
});