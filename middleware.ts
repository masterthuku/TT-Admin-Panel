// middleware.ts (root level)
import { clerkMiddleware } from '@clerk/nextjs/server';
import { createRouteMatcher } from '@clerk/nextjs/server';

const isAdminRoute = createRouteMatcher([
  '/admin(.*)',          // protects /admin and all subroutes (/admin/[id], etc.)
]);

export default clerkMiddleware(async (auth, req) => {
  // auth() is now async → we need to await it
  const { userId, redirectToSignIn } = await auth();

  // If the route is protected and user is not signed in → redirect to sign-in
  if (isAdminRoute(req) && !userId) {
    // Redirect back to the original requested URL after successful login
    return redirectToSignIn({ returnBackUrl: req.url });
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Run for API routes too (optional)
    '/(api|trpc)(.*)',
  ],
};