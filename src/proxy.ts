import { NextResponse, type NextRequest } from 'next/server';
import { auth } from '@/lib/auth';

export async function proxy(request: NextRequest) {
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
    pathname === "/privacy" ||
    pathname === "/terms" ||
    pathname === "/login" ||
    pathname === "/signup";

  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/signup");
  const isApiRoute = pathname.startsWith("/api");

  // Rule 1: Public pages (homepage, about, contact, terms, privacy, pricing, login, signup)
  // MUST only be served on the root domain (textileops.com or localhost:3000).
  // If requested on any subdomain, redirect to the root domain.
  if (isPublicPage && !isRootDomain) {
    const baseDomain = hostname.endsWith("localhost") ? "localhost:3000" : "textileops.com";
    const protocol = request.nextUrl.protocol + "//";
    return NextResponse.redirect(new URL(`${protocol}${baseDomain}${pathname}`, request.url));
  }

  // Rule 2: If a user is already logged in, visiting login or signup page on the root domain
  // MUST redirect them directly to their role-specific dashboard.
  if (isAuthPage && session?.user) {
    const role = session.user.role?.toUpperCase();
    const baseDomain = hostname.endsWith("localhost") ? "localhost:3000" : "textileops.com";
    const protocol = request.nextUrl.protocol + "//";
    let finalUrl = "";
    
    if (role === "CLIENT_USER") {
      finalUrl = `${protocol}clients.${baseDomain}/client`;
    } else if (role === "VENDOR_USER") {
      finalUrl = `${protocol}vendors.${baseDomain}/vendor`;
    } else {
      finalUrl = `${protocol}app.${baseDomain}/dashboard`;
    }
    
    return NextResponse.redirect(new URL(finalUrl, request.url));
  }

  // Rule 3: Guard private pages when not logged in.
  // Unauthenticated requests to private routes redirect back to root domain login.
  if (!session?.user && !isPublicPage && !isApiRoute) {
    const baseDomain = hostname.endsWith("localhost") ? "localhost:3000" : "textileops.com";
    const protocol = request.nextUrl.protocol + "//";
    return NextResponse.redirect(new URL(`${protocol}${baseDomain}/login`, request.url));
  }

  // Rule 4: Enforce correct portal subdomains for logged-in users on private pages.
  if (session?.user && !isApiRoute) {
    const role = session.user.role?.toUpperCase();
    const baseDomain = hostname.endsWith("localhost") ? "localhost:3000" : "textileops.com";
    const protocol = request.nextUrl.protocol + "//";

    if (role === "CLIENT_USER") {
      if (!isClientPortal) {
        return NextResponse.redirect(new URL(`${protocol}clients.${baseDomain}/client`, request.url));
      }
    } else if (role === "VENDOR_USER") {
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
  if (isClientPortal) {
    const targetPath = pathname.startsWith("/client") ? pathname : `/client${pathname}`;
    const url = request.nextUrl.clone();
    url.pathname = targetPath;
    const response = NextResponse.rewrite(url);
    response.headers.set("x-portal-type", "client");
    return response;
  }

  if (isVendorPortal) {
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
