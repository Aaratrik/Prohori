import { NextResponse, type NextRequest } from 'next/server';

const locales = ['bn', 'en'];
const defaultLocale = 'bn';

/** Sends visitors without /bn or /en in the address to their language. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const current = locales.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (current) {
    // Remember the language the visitor is using for their next visit.
    if (request.cookies.get('prohori_lang')?.value === current) return;
    const response = NextResponse.next();
    response.cookies.set('prohori_lang', current, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
    return response;
  }

  const saved = request.cookies.get('prohori_lang')?.value;
  const locale = saved && locales.includes(saved) ? saved : defaultLocale;
  request.nextUrl.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Skip Next.js internals and files such as favicon.ico
  matcher: ['/((?!_next|.*\\..*).*)'],
};
