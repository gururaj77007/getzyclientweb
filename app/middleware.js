import { NextResponse } from 'next/server';

export function middleware(req) {
  const path = req.nextUrl.pathname;
  const role = req.cookies.get('role')?.value; // Optional chaining still works in JS

  if (path.startsWith('/seller') && role !== 'seller') {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (path.startsWith('/client') && role !== 'client') {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/seller/:path*', '/client/:path*'],
};
