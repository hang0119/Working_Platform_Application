import {
    convexAuthNextjsMiddleware,
    createRouteMatcher,
    isAuthenticatedNextjs,
    nextjsMiddlewareRedirect,
  } from "@convex-dev/auth/nextjs/server";
  import type { NextRequest } from "next/server";
  
  const isPublicPage = createRouteMatcher(["/auth"]);
  
  export default convexAuthNextjsMiddleware(async (request: NextRequest) => {
    // 使用 await 来获取布尔值
    const isAuth = await isAuthenticatedNextjs();
  
    if (!isPublicPage(request) && !isAuth) {
      return nextjsMiddlewareRedirect(request, "/auth");
    }
    if (isPublicPage(request) && isAuth) {
      return nextjsMiddlewareRedirect(request, "/");
    }
  });
  
  export const config = {
    // 让中间件匹配除静态资源外的所有路由
    matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
  };
  