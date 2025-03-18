import { convexAuthNextjsMiddleware, createRouteMatcher, isAuthenticatedNextjs } from "@convex-dev/auth/nextjs/server";


const isPublicPage = createRouteMatcher(["/signin"]);

export default convexAuthNextjsMiddleware((request)=>{
    if(!isPublicPage(request) && !isAuthenticatedNextjs()){
        return next
    }
});
 
export const config = {
  // The following matcher runs middleware on all routes
  // except static assets.
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};