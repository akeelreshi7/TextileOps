import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const response = NextResponse.next()

  // Protected routes that require authentication
  const protectedPaths = [
    '/dashboard',
    '/samples',
    '/approvals',
    '/revisions',
    '/projects',
    '/tasks',
    '/clients',
    '/vendors',
    '/documents',
    '/analytics',
    '/team',
    '/settings',
    '/reports',
    '/audit-logs',
    '/billing',
    '/help',
    '/integrations',
    '/notifications',
  ]

  const isAuthPage = request.nextUrl.pathname.startsWith('/login') ||
                     request.nextUrl.pathname.startsWith('/signup')

  const isProtectedPage = protectedPaths.some(path =>
    request.nextUrl.pathname.startsWith(path)
  )

  // For now, allow all access (demo mode)
  // When Auth.js is configured with real credentials, uncomment below:
  //
  // const token = await getToken({ req: request })
  //
  // if (isProtectedPage && !token) {
  //   return NextResponse.redirect(new URL('/login', request.url))
  // }
  //
  // if (isAuthPage && token) {
  //   return NextResponse.redirect(new URL('/dashboard', request.url))
  // }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
