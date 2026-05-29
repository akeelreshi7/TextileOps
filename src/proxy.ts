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

  // Auth pages (login, signup)
  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/signup");

  if (isAuthPage) {
    if (session?.user) {
      // User is already logged in, redirect them to the correct portal based on their role
      const role = session.user.role?.toUpperCase();
      let redirectUrl = "";
      
      if (role === "CLIENT_USER") {
        redirectUrl = `http://clients.localhost:3000/`;
      } else if (role === "VENDOR_USER") {
        redirectUrl = `http://vendors.localhost:3000/`;
      } else {
        redirectUrl = `http://app.localhost:3000/dashboard`;
      }

      // Map localhost to the actual domain dynamically if running on textileops.com
      let finalUrl = redirectUrl;
      const baseDomain = hostname.endsWith("localhost") ? "localhost:3000" : "textileops.com";
      const protocol = request.nextUrl.protocol + "//";
      
      if (role === "CLIENT_USER") {
        finalUrl = `${protocol}clients.${baseDomain}/`;
      } else if (role === "VENDOR_USER") {
        finalUrl = `${protocol}vendors.${baseDomain}/`;
      } else {
        finalUrl = `${protocol}app.${baseDomain}/dashboard`;
      }
      
      return NextResponse.redirect(new URL(finalUrl, request.url));
    }
    return NextResponse.next();
  }

  // Guard private pages
  const isPublicPage =
    pathname === "/" ||
    pathname === "/about" ||
    pathname === "/contact" ||
    pathname === "/pricing" ||
    pathname === "/privacy" ||
    pathname === "/terms";

  const isApiRoute = pathname.startsWith("/api");

  // Redirect to login if user is not authenticated and is trying to access a private page
  if (!session?.user && !isPublicPage && !isApiRoute) {
    return NextResponse.redirect(new URL(`/login`, request.url));
  }

  // Redirection rules for logged-in users to enforce correct portal hostname
  if (session?.user) {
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

  // 3. Rewriting rules (Hostname mapping to folders)
  if (isClientPortal) {
    // Map clients.textileops.com/approvals -> /client/approvals
    const targetPath = pathname.startsWith("/client") ? pathname : `/client${pathname}`;
    const url = request.nextUrl.clone();
    url.pathname = targetPath;
    const response = NextResponse.rewrite(url);
    response.headers.set("x-portal-type", "client");
    return response;
  }

  if (isVendorPortal) {
    // Map vendors.textileops.com/tasks -> /vendor/tasks
    const targetPath = pathname.startsWith("/vendor") ? pathname : `/vendor${pathname}`;
    const url = request.nextUrl.clone();
    url.pathname = targetPath;
    const response = NextResponse.rewrite(url);
    response.headers.set("x-portal-type", "vendor");
    return response;
  }

  if (isTenantPortal) {
    // Pass custom company tenant slug to headers for multi-tenant mapping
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
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - logo.svg (logo)
     */
    "/((?!_next/static|_next/image|favicon.ico|logo.svg).*)",
  ],
};
