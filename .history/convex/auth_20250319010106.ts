import { convexAuth } from "@convex-dev/auth/server";
import { Github } from "@auth"
export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [],
});