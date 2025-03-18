import {
    convexAuthNextjsMiddleware,
    createRouteMatcher,
    isAuthenticatedNextjs,
    nextjsMiddlewareRedirect,
  } from "@convex-dev/auth/nextjs/server";
  import type { NextRequest } from "next/server";
  
  const isPublicPage = createRouteMatcher(["/auth"]);
  
  export default convexAuthNextjsMiddleware(async (request: NextRequest) => {
    const isAuth = await isAuthenticatedNextjs();
    console.log("Middleware: isAuth =", isAuth, "for", request.url);
  
    if (!isPublicPage(request) && !isAuth) {
      return nextjsMiddlewareRedirect(request, "/auth");
    }
    if (isPublicPage(request) && isAuth) {
      return nextjsMiddlewareRedirect(request, "/");
    }
  
    return;
  });
  
  export const config = {
    matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
  };
  