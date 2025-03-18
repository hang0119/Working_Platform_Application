import { convexAuth } from "@convex-dev/auth/server";
import { Github } from "@convex-dev/auth/server";
 
export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [],
});