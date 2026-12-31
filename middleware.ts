import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Forward the pathname as a request header so server components can read it
  // (e.g. NavigationBar uses this to hide itself on auth-only routes)
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-pathname', request.nextUrl.pathname)

  let response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        // A session can span several cookies, so they are all written to one response.
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          // Pages read the refreshed session from the request, so its Cookie header has to match.
          requestHeaders.set('cookie', request.cookies.toString())
          response = NextResponse.next({ request: { headers: requestHeaders } })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )

  // A redirect must also carry a refreshed session, or the person is signed out on the next page
  const redirectTo = (path: string | URL) => {
    const redirectResponse = NextResponse.redirect(new URL(path, request.url))
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie)
    })
    return redirectResponse
  }

  // Refresh the session if it exists/is expired
  const { data: { user } } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname;

  // 1. Define Route Categories
  const isPublicAuthPage = ['/login', '/signup'].some(path => pathname.startsWith(path));
  // Opened from emails, often in a browser that is not signed in. Each page checks its own link.
  const isEmailLinkRoute = ['/auth/confirm', '/forgot-password', '/reset-password', '/unsubscribe/'].some(path => pathname.startsWith(path));
  const isPublicRoute = isPublicAuthPage || isEmailLinkRoute;
  const isOnboardingRoute = pathname.startsWith('/onboarding');
  const isSuccessPage = pathname === '/onboarding/success';

  // 2. Authentication Gate: Redirect to login if no user
  if (!user && !isPublicRoute) {
    return redirectTo('/login');
  }

  // 2b. Redirect logged-in users away from auth pages (login, signup)
  if (user && isPublicAuthPage) {
    return redirectTo('/dashboard');
  }

  // 3. Onboarding "Iron Gate" Funnel: Force onboarding if not completed
  if (user && !isPublicRoute && !isOnboardingRoute && !isSuccessPage) {
    const hasCompletedOnboarding = user.user_metadata?.has_completed_onboarding === true;
    if (!hasCompletedOnboarding) {
      return redirectTo('/onboarding');
    }
  }

  // 4. Step Resumption: If on onboarding root without a step, redirect to the last known step
  if (isOnboardingRoute && !isSuccessPage && !request.nextUrl.searchParams.has('step')) {
    const stepCookie = request.cookies.get('onboarding_step')?.value;
    if (stepCookie) {
      const step = parseInt(stepCookie, 10);
      if (!isNaN(step) && step >= 0) {
        const url = request.nextUrl.clone();
        url.searchParams.set('step', stepCookie);
        return redirectTo(url);
      }
    }
  }

  // 5. Unified Completion Guard (Iron Gate): Seal the funnel once finished
  if (user && isOnboardingRoute) {
    const hasCompletedOnboarding = user.user_metadata?.has_completed_onboarding === true;
    const hasSuccessAuth = request.cookies.get('sb_success_auth')?.value === 'true';

    // Scenario A: Attempting to access success page without a valid one-time token
    // Scenario B: Attempting to access any other onboarding route after completion
    const isUnauthorizedSuccess = isSuccessPage && !hasSuccessAuth;
    const isReenteringFunnel = !isSuccessPage && hasCompletedOnboarding;

    if (isUnauthorizedSuccess || isReenteringFunnel) {
      const redirectResponse = redirectTo('/dashboard');
      
      // Pillar: Security - Use a server-set cookie instead of forgeable URL params
      redirectResponse.cookies.set('next_notice', 'onboarding_complete', { path: '/', sameSite: 'lax', httpOnly: false });
      return redirectResponse;
    }
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public assets (svg, png, etc)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|webmanifest)$).*)',
  ],
}
