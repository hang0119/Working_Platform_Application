import { 
    convexAuthNextjsMiddleware, 
    createRouteMatcher, 
    isAuthenticatedNextjs, 
    nextjsMiddlewareRedirect 
  } from "@convex-dev/auth/nextjs/server";
  
  const isPublicPage = createRouteMatcher(["/auth"]);
  
  export default convexAuthNextjsMiddleware((request) => {
    // 需要将 request 传递给 isAuthenticatedNextjs
    if (!isPublicPage(request) && !isAuthenticatedNextjs(request)) {
      return nextjsMiddlewareRedirect(request, "/auth");
    }
    if (isPublicPage(request) && isAuthenticatedNextjs(request)) {
      return nextjsMiddlewareRedirect(request, "/");
    }
  });
  
  export const config = {
    // 以下 matcher 用于处理除静态资源之外的所有路由
    matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
  };
  