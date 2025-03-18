import { convexAuth } from "@convex-dev/auth/server";
import Github  from "@auth/core/providers/github";

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [Github({
    clientId: process.Ov23lis0sZu8X5fY1OxG,
    clientSecret: process.env.1794d634b449fbf9d9221d5db27579564bc2d18c,
  })],
});

=Ov23lis0sZu8X5fY1OxG
1794d634b449fbf9d9221d5db27579564bc2d18c
