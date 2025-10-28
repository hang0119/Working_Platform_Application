// middleware.ts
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
    console.log("Middleware: request =", request.url, "isAuth =", isAuth);
  
    if (!isPublicPage(request) && !isAuth) {
      return nextjsMiddlewareRedirect(request, "/auth");
    }
    if (isPublicPage(request) && isAuth) {
      return nextjsMiddlewareRedirect(request, "/");
    }
    return;
  });
  
  // 配置中间件匹配所有非静态资源请求
  export const config = {
    matcher: ["/((?!.*\\..*|_next).*)"],
  };
  