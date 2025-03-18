// middleware.ts
import {
    convexAuthNextjsMiddleware,
    createRouteMatcher,
    isAuthenticatedNextjs,
    nextjsMiddlewareRedirect,
  } from "@convex-dev/auth/nextjs/server";
  import type { NextRequest } from "next/server";
  
  // 你想要公开访问的路由（无需登录）
  const isPublicPage = createRouteMatcher(["/auth"]);
  
  export default convexAuthNextjsMiddleware(async (request: NextRequest) => {
    // 注意：isAuthenticatedNextjs 返回一个 Promise<boolean>
    const isAuth = await isAuthenticatedNextjs();
  
    // 如果访问的路由不是公共路由，且用户未登录，则重定向到 /auth
    if (!isPublicPage(request) && !isAuth) {
      return nextjsMiddlewareRedirect(request, "/auth");
    }
  
    // 如果访问的是公共路由，且用户已登录，则重定向到主页
    if (isPublicPage(request) && isAuth) {
      return nextjsMiddlewareRedirect(request, "/");
    }
  
    // 否则，允许正常访问
    return;
  });
  
  // 配置中间件要匹配的路由
  export const config = {
    // 排除静态资源，匹配所有其他路由
    matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
  };
  