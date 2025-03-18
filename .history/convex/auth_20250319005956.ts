import { convexAuth } from "@convex-dev/auth/server";
import { Github } from "@c"
 
export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [],
});