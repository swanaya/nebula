import { NextRequest, NextResponse } from 'next/server';

/**
 * Middleware to extract and validate user ID from request
 * In production, integrate with auth provider (Auth0, Clerk, etc.)
 */
export function proxy(request: NextRequest) {
  // Extract user ID from headers or query parameters for fallback
  const userId = request.headers.get('x-user-id') || request.nextUrl.searchParams.get('userId');
  
  if (!userId && request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json(
      { error: 'Unauthorized: Missing user ID' },
      { status: 401 }
    );
  }

  // Add user info to request for use in API routes
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-user-id', userId || '');

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ['/api/:path*'],
};
