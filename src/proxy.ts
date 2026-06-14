import { NextResponse, type NextRequest } from 'next/server';
import { auth } from '@/lib/auth';

export default async function proxy(request: NextRequest) {
  const host = request.headers.get("host") || "";
  const { pathname } = request.nextUrl;
  const session = await auth();

  // Normalize host (remove port in development)
  const hostname = host.split(":")[0];

  // Parse subdomain
  let subdomain = "";
  if (hostname.endsWith(".textileops.com")) {
    subdomain = hostname.replace(".textileops.com", "");
  } else if (hostname.endsWith(".localhost")) {
    subdomain = hostname.replace(".localhost", "");
  }

  // Detect portal types
  const isRootDomain = !subdomain || subdomain === "www";
  const isAppPortal = subdomain === "app";
  const isClientPortal = subdomain === "clients";
  const isVendorPortal = subdomain === "vendors";
  const isTenantPortal = !isRootDomain && !isAppPortal && !isClientPortal && !isVendorPortal;

  // Let static assets and public assets pass through
  const isPublicAsset =
    pathname.startsWith("/_next") ||
    pathname.includes(".") ||
    pathname === "/favicon.ico" ||
    pathname.startsWith("/logo.svg") ||
    pathname.startsWith("/api/auth"); // Let Auth.js endpoints pass through

  if (isPublicAsset) {
    return NextResponse.next();
  }

  const isPublicPage =
    pathname === "/" ||
    pathname === "/about" ||
    pathname === "/contact" ||
    pathname === "/pricing" ||
    pathname === "/guide" ||
    pathname === "/pricing/trial" ||
    pathname === "/privacy" ||
    pathname === "/terms" ||
    pathname === "/refund-policy" ||
    pathname === "/login" ||
    pathname === "/trial" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/blog" ||
    pathname.startsWith("/blog/");

  const isAuthPage = 
    pathname.startsWith("/login") || 
    pathname.startsWith("/trial") || 
    pathname.startsWith("/forgot-password") || 
    pathname.startsWith("/reset-password");
  const isApiRoute = pathname.startsWith("/api");
  const isInvitePage = pathname.startsWith("/invite/");
  const isDev = process.env.NODE_ENV !== "production" || hostname.endsWith("localhost");

  // Rule 1: Public pages (homepage, about, contact, terms, privacy, pricing, login, signup)
  // MUST only be served on the root domain (textileops.com or localhost:3000).
  // If requested on any subdomain, redirect to the root domain.
  // EXCEPTION: Client/vendor portals have their own auth pages and portal root.
  if (isPublicPage && !isRootDomain) {
    if (isAuthPage && (isClientPortal || isVendorPortal)) {
      // Allow — clients and vendors have their own login pages
    } else if (isClientPortal || isVendorPortal) {
      // On client/vendor portal visiting a non-auth public page (e.g. "/")
      if (!session?.user) {
        // Not logged in → redirect to this portal's own login
        return NextResponse.redirect(new URL(`/login`, request.url));
      }
      // Logged in → let it fall through to portal rewrite rules below
    } else {
      // Other subdomains (app, tenant, etc.) → redirect public pages to root domain
      const baseDomain = hostname.endsWith("localhost") ? "localhost:3000" : "textileops.com";
      const protocol = request.nextUrl.protocol + "//";
      return NextResponse.redirect(new URL(`${protocol}${baseDomain}${pathname}`, request.url));
    }
  }

  // Rule 2: If a user is already logged in, visiting login or signup page
  // MUST redirect them directly to their role-specific dashboard.
  if (isAuthPage && session?.user) {
    if (isDev) {
      // Dev: stay on localhost:3000 to avoid cookie-sharing issues across subdomains
      return NextResponse.redirect(new URL(`/dashboard`, request.url));
    }
    const role = session.user.role?.toUpperCase();
    const baseDomain = hostname.endsWith("localhost") ? "localhost:3000" : "textileops.com";
    const protocol = request.nextUrl.protocol + "//";
    let finalUrl = `${protocol}app.${baseDomain}/dashboard`;
    
    if (role === "CLIENT") {
      finalUrl = `${protocol}clients.${baseDomain}/client`;
    } else if (role === "VENDOR") {
      finalUrl = `${protocol}vendors.${baseDomain}/vendor`;
    } else {
      finalUrl = `${protocol}app.${baseDomain}/dashboard`;
    }
    
    return NextResponse.redirect(new URL(finalUrl, request.url));
  }

  // Rule 3: Guard private pages when not logged in.
  // Unauthenticated requests to private routes redirect back to login.
  if (!session?.user && !isPublicPage && !isInvitePage && !isApiRoute) {
    if (isDev) {
      return NextResponse.redirect(new URL(`/login`, request.url));
    }
    // Client/vendor portals → redirect to their own login page
    if (isClientPortal || isVendorPortal) {
      return NextResponse.redirect(new URL(`/login`, request.url));
    }
    // All other subdomains → redirect to root domain login
    const baseDomain = hostname.endsWith("localhost") ? "localhost:3000" : "textileops.com";
    const protocol = request.nextUrl.protocol + "//";
    return NextResponse.redirect(new URL(`${protocol}${baseDomain}/login`, request.url));
  }

  // Rule 3.5: Enforce Onboarding
  if (session?.user && !session.user.onboardingCompleted && !isPublicPage && !isApiRoute && pathname !== "/onboarding") {
    // Only enforce for internal roles, clients and vendors shouldn't go through onboarding
    if (session.user.role !== "CLIENT" && session.user.role !== "VENDOR") {
      if (isDev) {
        return NextResponse.redirect(new URL(`/onboarding`, request.url));
      }
      const baseDomain = hostname.endsWith("localhost") ? "localhost:3000" : "textileops.com";
      const protocol = request.nextUrl.protocol + "//";
      return NextResponse.redirect(new URL(`${protocol}app.${baseDomain}/onboarding`, request.url));
    }
  }

  // Rule 4: Enforce correct portal subdomains for logged-in users on private pages.
  // Skip entirely in dev — cookies can't be shared across localhost subdomains.
  if (session?.user && !isApiRoute && !isInvitePage && !isDev) {
    const role = session.user.role?.toUpperCase();
    const baseDomain = hostname.endsWith("localhost") ? "localhost:3000" : "textileops.com";
    const protocol = request.nextUrl.protocol + "//";

    if (role === "CLIENT") {
      if (!isClientPortal) {
        return NextResponse.redirect(new URL(`${protocol}clients.${baseDomain}/client`, request.url));
      }
    } else if (role === "VENDOR") {
      if (!isVendorPortal) {
        return NextResponse.redirect(new URL(`${protocol}vendors.${baseDomain}/vendor`, request.url));
      }
    } else {
      // Internal roles (ADMIN, COORDINATOR, etc.)
      if (isRootDomain) {
        return NextResponse.redirect(new URL(`${protocol}app.${baseDomain}/dashboard`, request.url));
      }
      
      // If they are on client/vendor portals, only allow ADMIN. Redirect other internal roles.
      if (isClientPortal && role !== "ADMIN") {
        return NextResponse.redirect(new URL(`${protocol}app.${baseDomain}/dashboard`, request.url));
      }
      if (isVendorPortal && role !== "ADMIN") {
        return NextResponse.redirect(new URL(`${protocol}app.${baseDomain}/dashboard`, request.url));
      }
    }
  }

  // Rule 5: Internal path rewrites for subdomains
  if (isClientPortal && !isApiRoute) {
    const targetPath = pathname.startsWith("/client") ? pathname : `/client${pathname}`;
    const url = request.nextUrl.clone();
    url.pathname = targetPath;
    const response = NextResponse.rewrite(url);
    response.headers.set("x-portal-type", "client");
    return response;
  }

  if (isVendorPortal && !isApiRoute) {
    const targetPath = pathname.startsWith("/vendor") ? pathname : `/vendor${pathname}`;
    const url = request.nextUrl.clone();
    url.pathname = targetPath;
    const response = NextResponse.rewrite(url);
    response.headers.set("x-portal-type", "vendor");
    return response;
  }

  if (isTenantPortal) {
    const response = NextResponse.next();
    response.headers.set("x-tenant-slug", subdomain);
    response.headers.set("x-portal-type", "tenant");
    return response;
  }

  // Default passthrough
  const response = NextResponse.next();
  if (isAppPortal) {
    response.headers.set("x-portal-type", "internal");
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|logo.svg).*)",
  ],
};
