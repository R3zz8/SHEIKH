import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { getCachedSession } from '@/lib/redis';

// Security: Use strong secret from env
function getJwtSecrets(): string[] {
  const secretsEnv = process.env.JWT_SECRETS || process.env.JWT_SECRET || '';
  if (!secretsEnv) return [];
  return secretsEnv.split(',').map(s => s.trim()).filter(Boolean);
}

const hasJwtSecret = getJwtSecrets().length > 0;

// Allowed roles for protected routes (Must match Prisma UserRole enum)
type AllowedRole = 'USER' | 'ADMIN' | 'EDITOR' | 'MODERATOR' | 'SUPERADMIN' | 'SYSTEM' | 'AUTHOR';
const ALLOWED_ROLES: AllowedRole[] = ['USER', 'ADMIN', 'EDITOR', 'MODERATOR', 'SUPERADMIN', 'SYSTEM', 'AUTHOR'];

// Simple in-memory rate limiting (simulated)
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS = 150; // Requests per minute

function isRateLimited(ip: string, role?: string): boolean {
  // Admins are not rate limited
  if (role === 'ADMIN' || role === 'SUPERADMIN' || role === 'SYSTEM') return false;

  const now = Date.now();
  const record = rateLimitMap.get(ip) || { count: 0, lastReset: now };

  if (now - record.lastReset > RATE_LIMIT_WINDOW) {
    record.count = 1;
    record.lastReset = now;
    rateLimitMap.set(ip, record);
    return false;
  }

  record.count++;
  rateLimitMap.set(ip, record);
  return record.count > MAX_REQUESTS;
}

function setCurrencyCookieIfNeeded(request: NextRequest, response: NextResponse) {
  const currency = request.cookies.get('currency')?.value;
  if (!currency) {
    response.cookies.set('currency', 'USD', {
      path: '/',
      maxAge: 60 * 60 * 24 * 365, // 1 year
      sameSite: 'lax',
    });
  }
}

function addSecurityHeaders(response: NextResponse): NextResponse {
  // Security: Strict security headers
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  // Security: Content Security Policy
  response.headers.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline' blob: https://vercel.live https://va.vercel-scripts.com https://*.googletagmanager.com https://www.google-analytics.com https://ssl.google-analytics.com https://script.google.com",
      "worker-src 'self' blob:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https: blob: https://res.cloudinary.com https://raw.githack.com https://raw.githubusercontent.com",
      "connect-src 'self' https://vercel.live https://va.vercel-scripts.com https://vitals.vercel-insights.com https://www.google-analytics.com https://ssl.google-analytics.com https://*.googletagmanager.com https://script.google.com https://raw.githack.com https://raw.githubusercontent.com",
      "frame-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests",
    ].join('; ')
  );

  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // FAST PATH: Skip middleware for static assets and _next internals
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/icons/') ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.startsWith('/site.webmanifest') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const ip = request.headers.get('x-forwarded-for') || 'unknown';
  const isApiRoute = pathname.startsWith('/api');

  // Skip auth for specific API routes (handled by their own logic)
  if (
    isApiRoute && (
      pathname === '/api/health' ||
      pathname.startsWith('/api/auth') ||
      pathname.startsWith('/api/login') ||
      pathname.startsWith('/api/register') ||
      pathname.startsWith('/api/csrf') ||
      pathname.startsWith('/api/amazing-deals') ||
      pathname.startsWith('/api/units') ||
      pathname.startsWith('/api/og') ||
      pathname.startsWith('/api/mobile-carousel') ||
      pathname.startsWith('/api/market')
    )
  ) {
    const response = NextResponse.next();
    setCurrencyCookieIfNeeded(request, response);
    return addSecurityHeaders(response);
  }

  // Define public routes that don't require authentication
  const isPublicRoute = [
    '/', // Home page
    '/products',
    '/product',
    '/categories',
    '/about-us',
    '/contact',
    '/terms',
    '/privacy',
    '/article',
    '/checkout', // Allow checkout for guest users
    '/mining',
    '/referral-program',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/verify-email',
    '/verify-email-sent',
    '/system-login',
  ].some(route => pathname.startsWith(route) || pathname.startsWith(`/ar${route === '/' ? '' : route}`));

  // Allow public access to store pages
  if (isPublicRoute && !isApiRoute) {
    const response = NextResponse.next();
    setCurrencyCookieIfNeeded(request, response);
    return addSecurityHeaders(response);
  }

  // Security: Get tokens from cookies
  const accessToken = request.cookies.get('access-token')?.value;
  const refreshToken = request.cookies.get('refresh-token')?.value;

  // Only require authentication for protected routes
  const isProtectedRoute = pathname.startsWith('/dashboard') || 
                          pathname.startsWith('/admin') || 
                          pathname.startsWith('/user') ||
                          pathname.startsWith('/referral-program/dashboard') ||
                          (isApiRoute && !pathname.startsWith('/api/auth') && !pathname.startsWith('/api/login') && !pathname.startsWith('/api/register') && !pathname.startsWith('/api/csrf'));

  if (isProtectedRoute && !accessToken && !refreshToken) {
    const response = isApiRoute
      ? NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      : NextResponse.redirect(new URL('/login', request.url));
    
    setCurrencyCookieIfNeeded(request, response);
    return addSecurityHeaders(response);
  }

  let user: { id: string; email: string; role: string; sessionId: string } | null = null;
  const secrets = getJwtSecrets();

  if (accessToken && hasJwtSecret) {
    for (const secret of secrets) {
      if (secret.length < 32) continue;
      try {
        const { payload } = await jwtVerify(
          accessToken,
          new TextEncoder().encode(secret),
          {
            algorithms: ['HS256'],
            issuer: 'crypto-vault',
            audience: 'crypto-vault-users',
          },
        );
        const cached = payload.sessionId ? await getCachedSession(String(payload.sessionId)) : null;
        user = cached || (payload as unknown as { id: string; email: string; role: string; sessionId: string });
        if (user) break;
      } catch (err) {
        // Try next secret
      }
    }
  }

  // If access token failed or missing, try refresh token
  if (!user && refreshToken && hasJwtSecret) {
    for (const secret of secrets) {
      if (secret.length < 32) continue;
      try {
        const { payload } = await jwtVerify(
          refreshToken,
          new TextEncoder().encode(secret),
          {
            algorithms: ['HS256'],
            issuer: 'crypto-vault',
            audience: 'crypto-vault-refresh',
          },
        );
        const cached = payload.sessionId ? await getCachedSession(String(payload.sessionId)) : null;
        if (cached && cached.sessionId && cached.id) {
          user = cached;
          break;
        }
      } catch (err) {
        // Try next secret
      }
    }

    if (!user) {
      // If refresh token is also invalid, clear cookies and redirect to login
      const response = isApiRoute
        ? NextResponse.json({ error: 'Session expired. Please log in again.' }, { status: 401 })
        : NextResponse.redirect(new URL('/login', request.url));

      response.cookies.delete('access-token');
      response.cookies.delete('refresh-token');

      setCurrencyCookieIfNeeded(request, response);
      return addSecurityHeaders(response);
    }
  }

  // Security: Rate limiting (after user resolution so we can exempt admins)
  // Skip rate limiting for dashboard/article operations to prevent false positives
  const isArticleOperation = pathname.includes('/dashboard/articles') && 
                             (request.method === 'POST' || request.method === 'PATCH' || request.method === 'PUT');
  
  if (!isArticleOperation && isRateLimited(ip, user?.role)) {
    const response = isApiRoute
      ? NextResponse.json({ error: 'Too many requests' }, { status: 429 })
      : NextResponse.redirect(new URL('/login', request.url));
    setCurrencyCookieIfNeeded(request, response);
    return addSecurityHeaders(response);
  }

  if (!user) {
    const response = isApiRoute
      ? NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      : NextResponse.redirect(new URL('/login', request.url));
    
    setCurrencyCookieIfNeeded(request, response);
    return addSecurityHeaders(response);
  }

  // Security: Role-gate only protected app areas; allow any authenticated user for API routes
  const requiresRole = pathname.startsWith('/dashboard') || pathname.startsWith('/admin');
  if (requiresRole && !ALLOWED_ROLES.includes(user.role as AllowedRole)) {
    const response = NextResponse.redirect(new URL('/login', request.url));
    setCurrencyCookieIfNeeded(request, response);
    return addSecurityHeaders(response);
  }

  // Security: Pass user context downstream
  const response = NextResponse.next();
  response.headers.set('x-user-id', user.id);
  response.headers.set('x-user-role', user.role);
  response.headers.set('x-session-id', user.sessionId);
  setCurrencyCookieIfNeeded(request, response);

  // Handle referral referral tracking
  await handleReferralTracking(request, response);
  
  return addSecurityHeaders(response);
}

// Referral Program referral tracking
async function handleReferralTracking(request: NextRequest, response: NextResponse) {
  const refCode = request.nextUrl.searchParams.get('ref');

  if (refCode) {
    try {
      // Set cookie to track referral for the session
      response.cookies.set('referral_code', refCode, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24, // 1 day
      });

      // Asynchronously log the referral visit to the database
      const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
      const userAgent = request.headers.get('user-agent') || 'unknown';

      // Use a separate async function to avoid blocking the middleware
      (async () => {
        try {
          const { prisma } = await import('@/lib/prisma');
          const referral = await prisma.referralProgram.findUnique({ where: { referralCode: refCode } });

          if (referral) {
            await prisma.referral.create({
              data: {
                referralId: referral.id,
                ipAddress: ip,
                userAgent: userAgent,
              },
            });

            // Increment total clicks
            await prisma.referralProgram.update({
              where: { id: referral.id },
              data: { totalClicks: { increment: 1 } },
            });

            // New: Update daily stats
            const today = new Date();
            today.setUTCHours(0, 0, 0, 0);

            await prisma.referralDailyStat.upsert({
              where: {
                referralId_date: {
                  referralId: referral.id,
                  date: today,
                },
              },
              update: {
                clicks: { increment: 1 },
              },
              create: {
                referralId: referral.id,
                date: today,
                clicks: 1,
                sales: 0, // Sales are tracked separately
                commissionEarned: 0, // Commission is tracked separately
              },
            });
          }
        } catch (dbError) {
          console.error('Error logging referral visit:', dbError);
        }
      })();

    } catch (error) {
      console.error('Error in referral tracking:', error);
    }
  }
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/admin/:path*',
    '/user/:path*',
    '/api/:path*',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/system-login',
    '/verify-email-sent',
    '/',
    '/products/:path*',
    '/product/:path*',
    '/categories/:path*',
    '/about-us',
    '/contact',
    '/terms',
    '/privacy',
    '/article/:path*',
    '/checkout',
    '/mining',
    '/referral-program/:path*',
    '/ar/:path*',
  ],
};
