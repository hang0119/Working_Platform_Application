import { convexAuthNextjsMiddleware } from "@convex-dev/auth/nextjs/server";
import {}

const isPublicPage = createRouteMatcher({"/signin"})

export default convexAuthNextjsMiddleware();
 
export const config = {
  // The following matcher runs middleware on all routes
  // except static assets.
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};