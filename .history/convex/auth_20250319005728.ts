import { convexAuth } from "@convex-dev/auth/server";
import { Goi}
 
export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [],
});